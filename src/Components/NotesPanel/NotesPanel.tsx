import { useState, useEffect } from "react";
import { FaCopy, FaEdit, FaSave, FaTimes } from "react-icons/fa";
import { IoMdDownload } from "react-icons/io";
import "./NotesPanel.css";
import SubHeading from "../Subheading";
import { WiStars } from "react-icons/wi";
import ReactMarkdown from "react-markdown";
import { toast } from "react-toastify";
import AuthService from "../../Service/AuthService";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { closeNotesPanel } from "../../store/slices/audioInfoSlice";
import { useNavigate } from "react-router-dom";
import {
  downloadMarkdownAsDocx,
  downloadMarkdownAsTxt,
  downloadMarkdownAsPdf,
} from "../../Utils/utils";
import Dropdown from "react-bootstrap/Dropdown";
import { Modal } from "react-bootstrap";
import { useTranslation } from "../../i18n/useTranslation";

// Helper to get API base URL
const getApiBase = (): string => {
  return import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000') + '/api';
};

const NotesPanel = () => {
  const dispatch = useAppDispatch();
  const { notesData, audioId } = useAppSelector((state) => state.audioInfo);
  const { patientInfo } = useAppSelector((state) => state.patient);
  const t = useTranslation('notesPanel') as {
    patientInfo: string;
    name: string;
    dob: string;
    age: string;
    gender: string;
    mrn: string;
    provider: string;
    consent: string;
    timeStamp: string;
  };
  const [text, setText] = useState<string>(notesData || "");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);

  useEffect(() => {
    setText(notesData || "");
  }, [notesData]);

  // Format full report (used for copy & download)
  const formatFullReport = (): string => {
    if (!patientInfo) return text;

    return `
### MEDICAL REPORT
*Date:* ${new Date().toLocaleDateString()}

--------------------------------------------------------------------------------------------------------------


### ${t.patientInfo}
*${t.name}:* ${patientInfo.name || ''}
*${t.dob}:* ${patientInfo.dob || ''}
*${t.age}:* ${patientInfo.age || ''}
${patientInfo.gender ? `**${t.gender}:** ${patientInfo.gender}` : ""}
${patientInfo.mrn ? `**${t.mrn}:** ${patientInfo.mrn}` : ""}
*${t.provider}:* ${patientInfo.provider || ''}

--------------------------------------------------------------------------------------------------------------


${text}

${
  patientInfo?.consent
    ? `
---
**${t.consent}** ${patientInfo.consent}
*${t.timeStamp}* ${patientInfo.timeStamp || ""}
*${t.provider}:* ${patientInfo.provider || ''}
${patientInfo.mrn ? `**${t.mrn}:** ${patientInfo.mrn}` : ""}
`
    : ""
}
`;
  };

  const handleCopyNotesOnly = (): void => {
    navigator.clipboard.writeText(text);
    toast.success("Notes copied to clipboard!");
  };

  const handleCopyWithPatientInfo = (): void => {
    const fullReport = formatFullReport();
    navigator.clipboard.writeText(fullReport);
    toast.success("Full report with patient info copied to clipboard!");
  };

  const handleEdit = (): void => {
    setIsEditing(true);
  };

  const handleCancelEdit = (): void => {
    setText(notesData || "");
    setIsEditing(false);
  };

  const handleSave = async (): Promise<void> => {
    try {
      setLoading(true);

      const payload = {
        soap_text: text,
      };

      const token = AuthService.getToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${getApiBase()}/notes/${audioId}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Failed to save notes");

      const updated = await response.json();

      setText(updated.soap_text);
      setIsEditing(false);
      toast.success("Notes saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save notes");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = (): void => {
    dispatch(closeNotesPanel());
  };

  return (
    <div className="notes-panel">
      <div className="notes-panel-header">
        <SubHeading icon={<WiStars />} text="SOAP Notes" />
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={handleClose}
          aria-label="Close notes panel"
        >
          <FaTimes />
        </button>
      </div>

      <div className="notes-panel-content">
        {isEditing ? (
          <textarea
            className="form-control"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={20}
            style={{ fontFamily: "monospace", resize: "vertical" }}
          />
        ) : (
          <div className="notes-display" style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        )}
      </div>

      <div className="notes-panel-footer">
        {isEditing ? (
          <>
            <button className="btn btn-secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
          </>
        ) : (
          <>
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="copy-dropdown">
                <FaCopy /> Copy
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={handleCopyNotesOnly}>
                  Copy Notes Only
                </Dropdown.Item>
                <Dropdown.Item onClick={handleCopyWithPatientInfo}>
                  Copy with Patient Info
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="download-dropdown">
                <IoMdDownload /> Download
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => {
                  const fullReport = formatFullReport();
                  downloadMarkdownAsTxt(fullReport, `notes_${audioId}.txt`);
                }}>
                  Download as TXT
                </Dropdown.Item>
                <Dropdown.Item onClick={() => {
                  const fullReport = formatFullReport();
                  downloadMarkdownAsPdf(fullReport, `notes_${audioId}.pdf`);
                }}>
                  Download as PDF
                </Dropdown.Item>
                <Dropdown.Item onClick={() => {
                  const fullReport = formatFullReport();
                  downloadMarkdownAsDocx(fullReport, `notes_${audioId}.docx`);
                }}>
                  Download as DOCX
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <button className="btn btn-outline-primary" onClick={handleEdit}>
              <FaEdit /> Edit
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default NotesPanel;
