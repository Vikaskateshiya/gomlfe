import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { FaCopy, FaEdit, FaSave } from "react-icons/fa";
import { IoMdDownload } from "react-icons/io";
import "./NotesModal.css";
import SubHeading from "../Subheading";
import { WiStars } from "react-icons/wi";
import ReactMarkdown from "react-markdown";
import { toast } from "react-toastify";
import AuthService from "../../Service/AuthService";

// Helper to get API base URL (Docker: '/api', Local dev: 'http://localhost:8000/api')
const getApiBase = (): string => {
  return import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000') + '/api';
};

import { useAppSelector } from "../../store/hooks";
import { useNavigate } from "react-router-dom";
import {
  downloadMarkdownAsDocx,
  downloadMarkdownAsTxt,
  downloadMarkdownAsPdf,
} from "../../Utils/utils";
import Dropdown from "react-bootstrap/Dropdown";
import { useTranslation } from "../../i18n/useTranslation";

interface NotesModalProps {
  show: boolean;
  handleClose: () => void;
  notes: string;
  audioId: string;
}

const NotesModal = ({ show, handleClose, notes, audioId }: NotesModalProps) => {
  const [text, setText] = useState<string>(notes);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const { patientInfo } = useAppSelector((state) => state.patient);
  const t = useTranslation('notesModal') as {
    patientInfo: string;
    name: string;
    dob: string;
    age: string;
    gender: string;
    mrn: string;
    provider: string;
    consent: string;
    timeStamp: string;
    copySuccess: string;
    saveSuccess: string;
    saveError: string;
  };

  useEffect(() => {
    setText(notes);
  }, [notes]);

  // 🔹 Format full report (used for copy & download)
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

  const handleCopy = (): void => {
    const fullReport = formatFullReport();
    navigator.clipboard.writeText(fullReport);
    toast.success(t.copySuccess);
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

  const handleDownload = (): void => {
    const fullReport = formatFullReport();
    downloadMarkdownAsDocx(fullReport, `notes_${audioId}`);
  };

  const handleCancelEdit = (): void => {
    setText(notes); // revert to original notes
    setIsEditing(false); // switch back to view mode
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
      toast.success(t.saveSuccess);
    } catch (error) {
      console.error(error);
      toast.error(t.saveError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <SubHeading icon={<WiStars />} text="SOAP Notes" />
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isEditing ? (
          <textarea
            className="form-control"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={15}
            style={{ fontFamily: "monospace" }}
          />
        ) : (
          <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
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
                <Dropdown.Item onClick={handleDownload}>
                  Download as DOCX
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <button className="btn btn-outline-primary" onClick={handleEdit}>
              <FaEdit /> Edit
            </button>
            <button className="btn btn-secondary" onClick={handleClose}>
              Close
            </button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
};

export default NotesModal;
