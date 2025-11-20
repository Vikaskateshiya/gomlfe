import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCopy,
  FaEdit,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaCheck,
  FaFilePdf,
  FaFileWord,
  FaMagic,
  FaLock,
  FaFileAlt
} from "react-icons/fa";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import { Tag, Modal } from "antd";
import { PrimaryButton } from "../../../Components/CustomUI";
import MainLayout from "../../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../../store/hooks";
import { getSessionByAudioId, Session } from "../../../Service/SessionApi";
import AuthService from "../../../Service/AuthService";
import {
  downloadMarkdownAsDocx,
  downloadMarkdownAsPdf,
  copyMarkdownContent,
} from "../../../Utils/utils";
import { useTranslation } from "../../../i18n/useTranslation";
import "./SessionDetails.css";

const getApiBase = () => {
  return import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000') + '/api';
};

function SessionDetails() {
  const { language } = useAppSelector((state) => state.language);
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const t = useTranslation('sessionDetails');

  const [session, setSession] = useState<Session | null>(null);
  const [soapNote, setSoapNote] = useState("");
  const [editedSOAPNote, setEditedSOAPNote] = useState("");
  const [transcription, setTranscription] = useState("");
  const [editedTranscript, setEditedTranscript] = useState("");
  const [isEditingSOAP, setIsEditingSOAP] = useState(false);
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingTranscript, setIsSavingTranscript] = useState(false);
  const [isGeneratingNote, setIsGeneratingNote] = useState(false);
  const [isSigningNote, setIsSigningNote] = useState(false);
  const [showSignConfirm, setShowSignConfirm] = useState(false);

  const transcriptionContentRef = useRef<HTMLDivElement | null>(null);
  const soapNoteContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchSessionDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!sessionId) {
          setError("Session ID is required");
          return;
        }
        const fullSessionData = await getSessionByAudioId(sessionId);

        if (fullSessionData) {
          setSession(fullSessionData);
          setSoapNote(fullSessionData.notes || "");
          setEditedSOAPNote(fullSessionData.notes || "");
          // API returns doctor_patient_transcript field for the transcription
          const transcriptText = fullSessionData.doctor_patient_transcript || fullSessionData.transcription || "";
          setTranscription(transcriptText);
          setEditedTranscript(transcriptText);
        } else {
          setError("Session not found");
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error('Error fetching session details:', err);
        setError(errorMessage);
        toast.error(`Failed to load session: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchSessionDetails();
    }
  }, [sessionId]);

  const formatFullReport = () => {
    if (!session) return soapNote;

    return `
### MEDICAL REPORT
*Date:* ${new Date(session.created_at).toLocaleDateString()}

--------------------------------------------------------------------------------------------------------------

### ${t.patientInfo}
*Patient Name:* ${session.patient_name || 'Unknown'}
*Date of Birth:* ${session.patient_dob || 'N/A'}
*Age:* ${session.patient_age || 'N/A'}
${session.patient_gender ? `**Gender:** ${session.patient_gender}` : ""}
${session.patient_mrn ? `**MRN:** ${session.patient_mrn}` : ""}
*Doctor Name:* ${session.doctor_name || 'Unknown'}

--------------------------------------------------------------------------------------------------------------

${soapNote}

${session.consent_obtained ? `
---
**${t.consent}** ${session.consent_obtained}
*${t.timeStamp}* ${session.consent_timestamp || ""}
` : ""}
`;
  };

  const handleCopyTranscript = async () => {
    if (!transcriptionContentRef.current) {
      toast.error('No transcript content available');
      return;
    }

    // Check if we're in edit mode (textarea)
    const textarea = transcriptionContentRef.current.querySelector('textarea.transcript-editor') as HTMLTextAreaElement;
    
    if (textarea) {
      // In edit mode - copy from textarea
      const plainText = textarea.value;
      
      try {
        await copyMarkdownContent(plainText, { isPlainText: true });
        toast.success(t.copySuccess);
      } catch (error) {
          toast.error(t.copyError);
      }
    } else {
      // Not in edit mode - get the actual rendered HTML from the DOM
      const htmlContent = transcriptionContentRef.current.innerHTML;
      
      // Extract plain text from the HTML
      const plainText = transcriptionContentRef.current.innerText || transcriptionContentRef.current.textContent || '';

      try {
        await copyMarkdownContent(plainText, { customHtml: htmlContent });
        toast.success(t.copySuccess);
      } catch (error) {
          toast.error(t.copyError);
      }
    }
  };

  const handleCopySOAPNote = async () => {
    if (!soapNoteContentRef.current) {
      toast.error('No SOAP note content available');
      return;
    }

    // Check if we're in edit mode (textarea)
    const textarea = soapNoteContentRef.current.querySelector('textarea.soap-note-editor') as HTMLTextAreaElement;
    
    if (textarea) {
      // In edit mode - copy from textarea and convert markdown to HTML
      const plainText = textarea.value;
      
      try {
        await copyMarkdownContent(plainText);
        toast.success(t.copySuccess);
      } catch (error) {
          toast.error(t.copyError);
      }
    } else {
      // Not in edit mode - get the actual rendered HTML from the DOM (from ReactMarkdown)
      const htmlContent = soapNoteContentRef.current.innerHTML;
      
      // Extract plain text from the HTML
      const plainText = soapNoteContentRef.current.innerText || soapNoteContentRef.current.textContent || '';

      try {
        await copyMarkdownContent(plainText, { customHtml: htmlContent });
        toast.success(t.copySuccess);
      } catch (error) {
          toast.error(t.copyError);
      }
    }
  };

  const handleEditSOAP = () => {
    setIsEditingSOAP(true);
    setEditedSOAPNote(soapNote);
  };

  const handleSaveSOAPEdit = () => {
    setSoapNote(editedSOAPNote);
    setIsEditingSOAP(false);
    toast.success(t.changesSavedLocally);
  };

  const handleCancelSOAPEdit = () => {
    setIsEditingSOAP(false);
    setEditedSOAPNote(soapNote);
  };

  const handleSaveSOAPNote = async () => {
    if (!sessionId || !editedSOAPNote) return;

    try {
      setIsSaving(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/notes/${sessionId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ soap_text: editedSOAPNote }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to save notes");
      }

      // Update local state with saved version
      setSoapNote(editedSOAPNote);
      setIsEditingSOAP(false);
      toast.success(t.saveSuccess);
    } catch (error) {
      console.error(error);
      toast.error(t.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditTranscript = () => {
    setIsEditingTranscript(true);
    setEditedTranscript(transcription);
  };

  const handleSaveTranscriptEdit = () => {
    setTranscription(editedTranscript);
    setIsEditingTranscript(false);
    toast.success(t.changesSavedLocally);
  };

  const handleCancelTranscriptEdit = () => {
    setIsEditingTranscript(false);
    setEditedTranscript(transcription);
  };

  const handleSaveTranscript = async () => {
    if (!sessionId || !editedTranscript) return;

    try {
      setIsSavingTranscript(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/transcribe/${sessionId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ transcript: editedTranscript }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Transcript save error:", errorData);
        throw new Error(errorData.detail || "Failed to save transcript");
      }

      const data = await response.json();

      // Update session with edit metadata
      setSession(prev => prev ? {
        ...prev,
        transcript_edited: data.edited,
        transcript_edited_by: data.edited_by,
        transcript_edited_at: data.edited_at
      } : null);

      // Update the transcription to the saved version
      setTranscription(editedTranscript);
      setIsEditingTranscript(false);

      toast.success(t.transcriptSavedSuccess);
    } catch (error) {
      console.error(error);
      toast.error(t.transcriptSaveFailed);
    } finally {
      setIsSavingTranscript(false);
    }
  };

  const handleGenerateSOAPNote = async () => {
    if (!sessionId) return;

    try {
      setIsGeneratingNote(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/notes/${sessionId}`, {
        method: "POST",
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to generate SOAP note");
      }

      const data = await response.json();
      console.log("Generated SOAP note response:", data);
      setSoapNote(data.soap_text);
      setEditedSOAPNote(data.soap_text);
      toast.success(soapNote ? t.soapNoteRegenerated : t.soapNoteGenerated);

      // Refresh session data to get updated status
      const fullSessionData = await getSessionByAudioId(sessionId);
      if (fullSessionData) {
        setSession(fullSessionData);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : t.soapNoteGenerateFailed;
      console.error(error);
      toast.error(errorMessage);
    } finally {
      setIsGeneratingNote(false);
    }
  };

  const handleSignNoteClick = () => {
    if (!sessionId || !soapNote) {
      toast.error("No SOAP note available to sign");
      return;
    }
    setShowSignConfirm(true);
  };

  const handleSignNote = async () => {
    if (!sessionId || !soapNote) return;

    setShowSignConfirm(false);
    try {
      setIsSigningNote(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/notes/${sessionId}/sign`, {
        method: "POST",
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to sign note");
      }

      const data = await response.json();
      toast.success(t.noteSignedSuccess);

      // Refresh session data to get updated status from backend
      try {
        const refreshedSession = await getSessionByAudioId(sessionId);
        setSession(refreshedSession);
      } catch (refreshError) {
        console.error("Error refreshing session after signing:", refreshError);
        // Fallback: Update session with signed status from response
      setSession(prev => prev ? {
        ...prev,
        note_status: "signed",
        note_signed_by: data.signed_by,
        note_signed_at: data.signed_at
      } : null);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : t.noteSignFailed;
      console.error(error);
      toast.error(errorMessage);
    } finally {
      setIsSigningNote(false);
    }
  };

  const getNoteStatus = (session: any) => {
    if (session.status === "completed") {
      if (!session.notes || session.notes.trim() === "") {
        return "not_generated";
      }
      if (session.note_status === "signed") {
        return "signed";
      }
      return "draft_note";
    }
    return session.status;
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "not_generated":
        return t.notGenerated;
      case "signed":
        return t.signed;
      case "draft_note":
        return t.draftNote;
      case "completed":
        return t.completed;
      case "processing":
      case "in_progress":
        return t.processing;
      case "failed":
        return t.failed;
      case "draft":
        return t.draft;
      case "pending":
        return t.pending;
      default:
        return t.unknown;
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "not_generated":
        return "orange";
      case "signed":
        return "green";
      case "draft_note":
        return "blue";
      case "completed":
        return "green";
      case "processing":
      case "in_progress":
        return "cyan";
      case "failed":
        return "red";
      case "draft":
        return "purple";
      case "pending":
        return "geekblue";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "signed":
        return FaLock;
      case "draft_note":
        return FaEdit;
      case "draft":
        return FaFileAlt;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="new-session-container">
          <div className="text-center py-5">
            <FaSpinner className="fa-spin text-muted mb-3" size={32} />
            <p className="text-muted">{t.loading}</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !session) {
    return (
      <MainLayout>
        <div className="new-session-container">
          <div className="text-center py-5">
            <FaExclamationCircle className="text-danger mb-3" size={48} />
            <h5 className="text-danger">{t.error}</h5>
            <p className="text-muted">{error || "Session not found"}</p>
            <div className="d-flex gap-2 justify-content-center">
              <button
                className="btn btn-outline-dark"
                onClick={() => navigate("/sessions")}
              >
                {t.backToSessions}
              </button>
              <PrimaryButton
                size="medium"
                onClick={() => window.location.reload()}
              >
                {t.retry}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="new-session-container">
        {/* Header */}
        <div className="new-session-header d-flex w-100 justify-content-between align-items-center">
          <div>
            <h1 className="mb-0 fw-bold session-details-header-title">
              {t.sessionDetails}
            </h1>
            {user && (
              <div className="clinician-info mt-1 session-details-clinician-info">
                Dr. {user.full_name} <span style={{ fontWeight: "500" }}>({user.email})</span>
              </div>
            )}
          </div>
          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-secondary"
              onClick={() => navigate("/sessions")}
            >
              <FaArrowLeft className="me-2" size={16} />
              {t.backToSessions}
            </button>
            <button
              className="btn btn-outline-dark"
              onClick={() => navigate("/new-session")}
            >
              {t.newSession}
            </button>
          </div>
        </div>

        {/* Static Patient Info Banner (No Recording Controls) */}
        <div className="control-banner">
          <div className="control-banner-content">
            {/* Patient Info - Read Only */}
            <div className="control-banner-left">
              <div className="banner-patient-info-wrapper">
                <div className="d-flex flex-column gap-2 mb-2">
                  <div className="d-flex flex-column gap-2">
                    <span className="fw-bold fs-5">{session.patient_name || 'Unknown Patient'}</span>
                    {(() => {
                      const noteStatus = getNoteStatus(session);
                      const StatusIcon = getStatusIcon(noteStatus);
                      return (
                        <Tag 
                          color={getStatusColor(noteStatus)}
                          icon={StatusIcon ? <StatusIcon style={{ fontSize: '12px' }} /> : null}
                          style={{ 
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            padding: '4px 12px',
                            borderRadius: '12px',
                            alignSelf: 'flex-start',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          {getStatusText(noteStatus)}
                        </Tag>
                      );
                    })()}
                  </div>
                  {session.patient_age && (
                    <div className="d-flex align-items-center">
                      <span className="text-muted">{session.patient_age}y</span>
                    </div>
                  )}
                </div>
                {/* Additional patient details in a row if needed */}
                {(session.patient_gender || session.patient_mrn) && (
                  <div className="d-flex align-items-center gap-2 flex-wrap pt-2 border-top">
                  {session.patient_gender && (
                      <span className="text-muted small">{session.patient_gender}</span>
                  )}
                  {session.patient_mrn && (
                    <>
                        {session.patient_gender && <span className="text-muted">•</span>}
                        <span className="text-muted small">MRN: {session.patient_mrn}</span>
                    </>
                  )}
                </div>
                )}
                {/* Read-only Consent Display */}
                {session.consent_obtained && (
                  <div className="d-flex align-items-center p-2 bg-success bg-opacity-10 rounded border-start border-success border-3 mt-2">
                    <FaCheckCircle className="text-success me-2" />
                    <span className="text-muted small">
                      {t.consent} {session.consent_obtained}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Session Metadata - Right Side */}
            <div className="control-banner-right">
              <div className="d-flex flex-column gap-2 p-3 session-metadata-box rounded border-start border-3 mb-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="session-metadata-label fw-semibold small text-uppercase" style={{ minWidth: "80px" }}>{t.date}</span>
                  <span className="session-metadata-value fw-medium small">
                    {new Date(session.created_at).toLocaleDateString()} at {new Date(session.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                {session.duration_seconds !== null && session.duration_seconds !== undefined && session.duration_seconds > 0 && (
                  <div className="d-flex align-items-center gap-2">
                    <span className="session-metadata-label fw-semibold small text-uppercase" style={{ minWidth: "80px" }}>{t.duration}</span>
                    <span className="session-metadata-value fw-medium small">
                      {session.duration_seconds >= 60
                        ? `${Math.round(session.duration_seconds / 60)} min`
                        : `${Math.round(session.duration_seconds)} sec`}
                    </span>
                  </div>
                )}
                {session.doctor_name && (
                  <div className="d-flex align-items-center gap-2">
                    <span className="session-metadata-label fw-semibold small text-uppercase" style={{ minWidth: "80px" }}>{t.doctor}</span>
                    <span className="session-metadata-value fw-medium small">Dr. {session.doctor_name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content: Transcription + SOAP Note (Same Layout as NewSession) */}
        <div className="main-content-row">
          {/* Transcription Card (With Edit/Save) */}
          <div className="session-details-card transcription-card">
            <div className="session-card-header">
              <div>
                <h4 className="mb-0">{t.realtimeTranscription}</h4>
                {session?.transcript_edited && !isEditingTranscript && (
                  <small className="text-muted" style={{ fontSize: '0.85rem' }}>
                    {t.editedBy} {user?.full_name || `User ${session.transcript_edited_by}`}
                    {session.transcript_edited_at && ` on ${new Date(session.transcript_edited_at).toLocaleString()}`}
                  </small>
                )}
              </div>
              <div className="card-actions">
                {transcription && !isEditingTranscript && (
                  <>
                    <button
                      className="card-action-button"
                      onClick={handleCopyTranscript}
                      title={t.copyTranscriptTitle}
                    >
                      <FaCopy />
                    </button>
                    {session?.note_status !== "signed" && (
                      <button
                        className="card-action-button"
                        onClick={handleEditTranscript}
                        title={t.editTranscriptTitle}
                      >
                        <FaEdit />
                      </button>
                    )}
                  </>
                )}
                {isEditingTranscript && (
                  <>
                    <button
                      className="btn btn-outline-success btn-sm"
                      onClick={handleSaveTranscriptEdit}
                      title={t.saveEditsLocallyTitle}
                    >
                      <FaCheck />
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleCancelTranscriptEdit}
                      title={t.cancelTitle}
                    >
                      <FaTimes />
                    </button>
                    <button
                      className="btn btn-outline-dark btn-sm"
                      onClick={handleSaveTranscript}
                      disabled={isSavingTranscript}
                      title={t.saveToServerTitle}
                    >
                      {isSavingTranscript ? <FaSpinner className="fa-spin" /> : <FaSave />}
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="session-card-body">
              <div className="transcription-content" ref={transcriptionContentRef}>
                {!transcription ? (
                  <div className="transcription-placeholder">{t.noTranscription}</div>
                ) : isEditingTranscript ? (
                  <textarea
                    className="transcript-editor"
                    value={editedTranscript}
                    onChange={(e) => setEditedTranscript(e.target.value)}
                    rows={20}
                  />
                ) : (
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>
                    {transcription}
                  </pre>
                )}
              </div>
            </div>
          </div>

          {/* SOAP Note Card (With Edit/Save) */}
          <div className="session-details-card soap-note-card">
            <div className="session-card-header">
              <h4 className="mb-0">
                {t.generatedSOAPNote}
                {session?.note_status === "signed" && (
                  <Tag color="green" style={{ fontSize: '0.75rem', marginLeft: '8px', verticalAlign: 'middle', padding: '2px 8px', borderRadius: '8px' }}>
                    <FaLock className="me-1" /> {t.signed}
                  </Tag>
                )}
              </h4>
              <div className="card-actions">
                {/* Show Generate button when no SOAP note exists */}
                {!soapNote && transcription && session?.note_status !== "signed" && !isEditingSOAP && (
                  <button
                    className="card-action-button card-action-primary"
                    onClick={handleGenerateSOAPNote}
                    disabled={isGeneratingNote}
                    title={t.generateNoteTitle}
                  >
                    {isGeneratingNote ? <FaSpinner className="fa-spin" /> : <FaMagic />}
                  </button>
                )}

                {/* Show buttons when SOAP note exists and not editing */}
                {soapNote && !isEditingSOAP && (
                  <>
                    <button
                      className="card-action-button"
                      onClick={handleCopySOAPNote}
                      title={t.copyNoteTitle}
                    >
                      <FaCopy />
                    </button>
                    {session?.note_status !== "signed" && (
                      <button
                        className="card-action-button"
                        onClick={handleEditSOAP}
                        title={t.editNoteTitle}
                      >
                        <FaEdit />
                      </button>
                    )}
                    <button
                      className="card-action-button"
                      onClick={() => downloadMarkdownAsPdf(formatFullReport(), `soap_note_${sessionId}.pdf`)}
                      title={t.downloadPdfTitle}
                    >
                      <FaFilePdf />
                    </button>
                    <button
                      className="card-action-button"
                      onClick={() => downloadMarkdownAsDocx(formatFullReport(), `soap_note_${sessionId}.docx`)}
                      title={t.downloadWordTitle}
                    >
                      <FaFileWord />
                    </button>
                    {session?.note_status !== "signed" && (
                      <>
                        <button
                          className="card-action-button card-action-primary"
                          onClick={handleGenerateSOAPNote}
                          disabled={isGeneratingNote}
                          title={t.regenerateNoteTitle}
                        >
                          {isGeneratingNote ? <FaSpinner className="fa-spin" /> : <FaMagic />}
                        </button>
                        <button
                          className="card-action-button card-action-success"
                          onClick={handleSignNoteClick}
                          disabled={isSigningNote}
                          title={t.signNoteTitle}
                          style={{ backgroundColor: '#28a745', color: 'white' }}
                        >
                          {isSigningNote ? <FaSpinner className="fa-spin" /> : <FaLock />}
                        </button>
                      </>
                    )}
                  </>
                )}

                {/* Show editing buttons when in edit mode */}
                {isEditingSOAP && (
                  <>
                    <button
                      className="btn btn-outline-success btn-sm"
                      onClick={handleSaveSOAPEdit}
                      title={t.saveEditsLocallyTitle}
                    >
                      <FaCheck />
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleCancelSOAPEdit}
                      title={t.cancelTitle}
                    >
                      <FaTimes />
                    </button>
                    <button
                      className="btn btn-outline-dark btn-sm"
                      onClick={handleSaveSOAPNote}
                      disabled={isSaving}
                      title={t.saveToServerTitle}
                    >
                      {isSaving ? <FaSpinner className="fa-spin" /> : <FaSave />}
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="session-card-body">
              <div className="soap-note-content" ref={soapNoteContentRef}>
                {!soapNote ? (
                  <div className="soap-note-placeholder">{t.noNotes}</div>
                ) : isEditingSOAP ? (
                  <textarea
                    className="soap-note-editor"
                    value={editedSOAPNote}
                    onChange={(e) => setEditedSOAPNote(e.target.value)}
                    rows={20}
                  />
                ) : (
                  <ReactMarkdown>{soapNote}</ReactMarkdown>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sign Note Confirmation Modal */}
      <Modal
        open={showSignConfirm}
        title={t.signNoteConfirmTitle || "Confirm Sign Note"}
        onOk={handleSignNote}
        onCancel={() => setShowSignConfirm(false)}
        okText={t.signNote || "Sign Note"}
        cancelText={t.cancel || "Cancel"}
        okButtonProps={{ danger: false, style: { backgroundColor: '#28a745', borderColor: '#28a745' } }}
      >
        <p>{t.signNoteConfirmMessage || "Are you sure you want to sign this SOAP note? This action cannot be undone."}</p>
      </Modal>
    </MainLayout>
  );
}

export default SessionDetails;
