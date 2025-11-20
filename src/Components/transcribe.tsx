import React, { useEffect, useState } from "react";
import { FaCopy, FaRegFileAlt } from "react-icons/fa";
import BlueTopCard from "./BlueTopCard";
import SubHeading from "./Subheading";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setTranscription, openNotesPanel } from "../store/slices/audioInfoSlice";
import { Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import "../assets/styles/common.css";
import AuthService from "../Service/AuthService";
import { getClaudeTranscription } from "../Service/UploadApi";
import { useLocation } from "react-router-dom";
import { useTranslation } from "../i18n/useTranslation";

// Helper to get API base URL (Docker: '/api', Local dev: 'http://localhost:8000/api')
const getApiBase = () => {
  return import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000') + '/api';
};

function Transcribe() {
  const dispatch = useAppDispatch();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRedoing, setIsRedoing] = useState(false);

  const { transcription, audioId, isLive, isTranscribing } = useAppSelector((state) => state.audioInfo);
  const { language } = useAppSelector((state) => state.language);
  const { patientInfo } = useAppSelector((state) => state.patient);
  const t = useTranslation('transcribe');
  const location = useLocation()

  const handleGenerateShow = async () => {
    if (!audioId) {
      toast.warning(t.uploadFirst);
      return;
    }

    try {
      setIsGenerating(true);
      const token = AuthService.getToken();
      const headers: { Authorization?: string } = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${getApiBase()}/notes/${audioId}`, {
        method: "POST",
        headers
      });
      if (!res.ok) throw new Error("Failed to generate SOAP notes");
      const data = await res.json();
      dispatch(openNotesPanel(data.soap_text));
    } catch (error) {
      console.error("Error generating SOAP notes:", error);
      toast.warning(t.generateError);
    } finally {
      setIsGenerating(false);
    }
  };

  // const handleRedoTranscribe = async () => {
  //   if (!audioId) {
  //     toast.warning(t.noAudio);
  //     return;
  //   }

  //   const redoLang = language === "fr-CA" ? "en-US" : "fr-CA";

  //   try {
  //     setIsRedoing(true);
  //     const data = await getClaudeTranscription(audioId, redoLang, patientInfo?.name, patientInfo?.provider);
  //     setTranscription({ final: data.doctor_patient_transcript, partial: "" });
  //     toast.success(t.transcriptionSuccess);
  //   } catch (error) {
  //     console.error("Redo transcription error:", error);
  //     toast.error(t.transcriptionError);
  //   } finally {
  //     setIsRedoing(false);
  //   }
  // };

  const handleCopy = () => {
    const textToCopy = `${transcription.final || ""} ${transcription.partial || ""}`.trim();
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      toast.info(t.copied);
    } else {
      toast.warning(t.noText);
    }
  };

  if (!transcription.final && !transcription.partial) return null;

  return (
    <BlueTopCard>
      <SubHeading icon={FaRegFileAlt} title={t.transcription} subtitle={t.subtitle} />

      <div className="card-body">
        {/* Diarization in progress indicator */}
        {isTranscribing && (
          <div className="alert alert-info d-flex align-items-center mb-3" role="alert">
            <Spinner animation="border" size="sm" className="me-2" style={{ color: "#0A0A23" }} />
            <div>
              <strong>Finalizing transcription...</strong>
              <br />
              <small>Adding speaker labels and formatting. Your text will update automatically when ready.</small>
            </div>
          </div>
        )}

        <div
          className="border rounded-4 bg-white d-flex flex-column position-relative"
          style={{ minHeight: "250px" }}
        >
          <div
            className="position-absolute d-flex"
            style={{ top: "10px", right: "10px" }}
          >
            <button
              className="border-0 rounded-pill d-flex align-items-center justify-content-center"
              style={{ width: "40px", height: "30px", backgroundColor: "#6F42C1" }}
              onClick={handleCopy}
              disabled={isTranscribing}
            >
              <FaCopy size={18} color="#fff" />
            </button>
          </div>

          <textarea
            className="form-control border-0 bg-transparent flex-grow-1 p-3 mt-2"
            placeholder={t.placeholder}
            value={`${transcription.final || ""} ${transcription.partial || ""}`}
            readOnly
            style={{
              outline: "none",
              boxShadow: "none",
              resize: "none",
              minHeight: "450px",
              opacity: isTranscribing ? 0.6 : 1
            }}
          />
        </div>

        <div className="d-flex justify-content-end mt-3 gap-2">
          <button
            className="btn text-white px-4 rounded-pill"
            onClick={handleGenerateShow}
            style={{ background: "#0A0A23" }}
            disabled={isLive|| isGenerating || isRedoing}
          >
            {isGenerating ? t.generating : t.generate}
          </button>

          {/* {location.pathname !== '/upload'&&
          <button
            className="btn text-white px-4 rounded-pill"
            onClick={handleRedoTranscribe}
            style={{ background: "#28a745" }}
            disabled={isLive|| isGenerating || isRedoing}
          >
            {isRedoing ? t.redoTranscribing : t.redo}
          </button>
          } */}
        </div>

        {(isGenerating || isRedoing) && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(255,255,255,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1050,
            }}
          >
            <Spinner animation="border" role="status" style={{ color: "#0A0A23" }} />
            <p className="ms-2 m-0 p-0 loading-text">
              {isGenerating ? t.generating : t.redoTranscribing}
            </p>
          </div>
        )}
      </div>
    </BlueTopCard>
  );
}

export default Transcribe;
