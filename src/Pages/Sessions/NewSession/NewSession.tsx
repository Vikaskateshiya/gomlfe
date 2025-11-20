import React, { useState, useEffect, useRef } from "react";
import {
  FaMicrophone,
  FaPause,
  FaCloudUploadAlt,
  FaSearch,
  FaSave,
  FaFilePdf,
  FaFileWord,
  FaFileAlt,
  FaCopy,
  FaTimes,
  FaEdit,
  FaCheck,
  FaMagic,
  FaPlay,
  FaSpinner,
} from "react-icons/fa";
import { HiOutlineStopCircle } from "react-icons/hi2";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Form, Spinner } from "react-bootstrap";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { setPatientInfo } from "../../../store/slices/patientSlice";
import { setLanguage } from "../../../store/slices/languageSlice";
import {
  setTranscription,
  setAudioId,
  setIsLive,
} from "../../../store/slices/audioInfoSlice";
import MainLayout from "../../../Components/Layouts/MainLayout";
import PatientSelection from "../../../Components/PatientSelection/PatientSelection";
import { PrimaryButton } from "../../../Components/CustomUI";
import {
  createPatient,
  updatePatientInfo,
  getPatients,
  Patient,
} from "../../../Service/PatientApi";
import { useRecordingApi } from "../../../Service/RecordingApi";
import {
  getClaudeTranscription,
  uploadAudio,
  trimAudio,
  pollTranscriptionStatus,
  cancelTranscription,
} from "../../../Service/UploadApi";
import ReactMarkdown from "react-markdown";
import {
  downloadMarkdownAsDocx,
  downloadMarkdownAsTxt,
  downloadMarkdownAsPdf,
  copyToClipboardWithFormatting,
  markdownToHtml,
} from "../../../Utils/utils";
import AuthService from "../../../Service/AuthService";
import { useTranslation } from "../../../i18n/useTranslation";
import "./NewSession.css";

// Extended Patient type for NewSession with doctor_name
type PatientWithDoctor = Patient & {
  doctor_name?: string | null;
};

interface PatientData {
  patient_name: string;
  patient_dob?: string;
  patient_gender?: string;
  patient_age?: string | number;
  patient_mrn?: string;
  patient_phone?: string;
  patient_email?: string;
  patient_address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  medical_history?: string;
  allergies?: string;
  medications?: string;
  doctor_name?: string;
}

// Inner component that uses Redux
const NewSessionContent = () => {
  const dispatch = useAppDispatch();
  const { patientInfo } = useAppSelector((state) => state.patient);
  const { language } = useAppSelector((state) => state.language);
  const { user } = useAppSelector((state) => state.auth);
  const { transcription, audioId, isLive } = useAppSelector(
    (state) => state.audioInfo
  );
  const navigate = useNavigate();
  const location = useLocation();
  const t = useTranslation("newSession");

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isCreatingPatient, setIsCreatingPatient] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<Date | null>(
    null
  );
  const [consentGiven, setConsentGiven] = useState(false);
  const [soapNote, setSoapNote] = useState("");
  const [isGeneratingNote, setIsGeneratingNote] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [conversationLanguage, setConversationLanguage] = useState("en-US");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditingSOAP, setIsEditingSOAP] = useState(false);
  const [editedSOAPNote, setEditedSOAPNote] = useState("");
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [editedTranscript, setEditedTranscript] = useState("");
  const [isSavingTranscript, setIsSavingTranscript] = useState(false);

  // Upload modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAudioURL, setUploadAudioURL] = useState<string | null>(null);
  const [uploadApiLanguage, setUploadApiLanguage] = useState("");
  const [isUploadLoading, setIsUploadLoading] = useState(false);
  const [uploadLoadingText, setUploadLoadingText] = useState("");
  const [isTrimMode, setIsTrimMode] = useState(false);
  const [uploadAudioDuration, setUploadAudioDuration] = useState(0);
  const [trimRange, setTrimRange] = useState<[number, number]>([0, 0]);
  const [isUploadPlaying, setIsUploadPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedAudioId, setUploadedAudioId] = useState<string | null>(null);
  const [transcriptionInProgress, setTranscriptionInProgress] = useState(false);
  const [transcriptionAudioId, setTranscriptionAudioId] = useState<
    string | null
  >(null);

  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const uploadAudioRef = useRef<HTMLAudioElement | null>(null);
  const cancelTranscriptionRef = useRef<{
    toastId: string | number;
    audioId: string;
  } | null>(null);

  // Build WebSocket URL - matches API base URL logic
  const getWebSocketUrl = () => {
    if (import.meta.env.VITE_WS_BASE_URL) {
      return import.meta.env.VITE_WS_BASE_URL;
    }
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    return `${protocol}//${host}/api/stt/realtime`;
  };

  const wsBaseUrl = getWebSocketUrl();
  
  // Debug logging
  // console.log("WebSocket URL Debug:", {
  //   VITE_WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL,
  //   VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  //   VITE_BASE_URL: import.meta.env.VITE_BASE_URL,
  //   windowLocationHost: window.location.host,
  //   windowLocationHostname: window.location.hostname,
  //   computedWsBaseUrl: wsBaseUrl,
  // });
  
  // Add JWT token to WebSocket URL for authentication
  const token = AuthService.getToken();
  const wsUrl = `${wsBaseUrl}?language_code=${conversationLanguage}&token=${encodeURIComponent(
    token || ""
  )}`;
  const { start, pause, stop } = useRecordingApi(
    wsUrl,
    patientInfo?.name || "",
    patientInfo?.provider || ""
  );

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    const patientInfo = {
      name: patient.patient_name || "",
      dob: patient.patient_dob,
      age: patient.patient_age,
      gender: patient.patient_gender,
      mrn: patient.patient_mrn,
      provider:
        (patient as PatientWithDoctor).doctor_name ||
        user?.name ||
        user?.email ||
        "Dr. Admin",
    };
    dispatch(setPatientInfo(patientInfo));
    setIsCreatingPatient(false);
    toast.success(
      language === "en"
        ? "Patient selected successfully!"
        : "Patient sélectionné avec succès !"
    );
  };

  const handleNewPatient = async (patientData: Partial<Patient>) => {
    try {
      setIsCreatingPatient(true);
      const newPatient = await createPatient(patientData);
      setSelectedPatient(newPatient);
      const patientInfo = {
        name: newPatient.patient_name || "",
        dob: newPatient.patient_dob,
        age: newPatient.patient_age,
        gender: newPatient.patient_gender,
        mrn: newPatient.patient_mrn,
        provider:
          (newPatient as PatientWithDoctor).doctor_name ||
          user?.name ||
          user?.email ||
          "Dr. Admin",
      };
      dispatch(setPatientInfo(patientInfo));
      toast.success(
        language === "en"
          ? "Patient created successfully!"
          : "Patient créé avec succès !"
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      console.error("Error creating patient:", error);
      toast.error(
        language === "en"
          ? `Failed to create patient: ${errorMessage}`
          : `Échec de la création du patient : ${errorMessage}`
      );
    } finally {
      setIsCreatingPatient(false);
    }
  };

  const handleStartRecording = async () => {
    if (!patientInfo) {
      toast.error("Please select a patient before starting recording");
      return;
    }
    
    if (!consentGiven) {
      toast.error("Please confirm consent before recording");
      return;
    }

    if (!isRecording) {
      dispatch(setTranscription({ final: "", partial: "" }));
      try {
        const res = await start();
        if (res) {
          setIsRecording(true);
          setIsPaused(false);
          dispatch(setIsLive(true));
          setRecordingStartTime(new Date());
          recordingTimeoutRef.current = setTimeout(() => {
            handleStopRecording();
            toast.info("Recording stopped automatically after 30 minutes.");
          }, 30 * 60 * 1000);
        } else {
          toast.error("Failed to start recording. Please try again.");
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        console.error("Error in handleStartRecording:", error);
        toast.error("Failed to start recording: " + errorMessage);
      }
    } else {
      pause(false);
      setIsPaused(false);
    }
  };

  const handlePauseRecording = () => {
    pause(true);
    setIsPaused(true);
  };

  const handleStopRecording = async () => {
    setIsRecording(false);
    setIsPaused(false);
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }
    await stop();
    dispatch(setIsLive(false));

    const duration = recordingStartTime
      ? (Date.now() - recordingStartTime.getTime()) / 1000
      : 0;
    if (duration < 15) {
      toast.warning(
        "Audio is too short to process. Please record at least 15 seconds."
      );
      return;
    }

    setIsProcessing(true);
    toast.info("Recording stopped. Processing transcription...");

    // Start diarization and poll for completion
    setTimeout(async () => {
      try {
        // Start the diarization job
        const startResponse = await getClaudeTranscription(
          audioId || "",
          conversationLanguage,
          patientInfo?.name || "",
          patientInfo?.provider || ""
        );
        console.log("Diarization job started:", startResponse);

        // Poll for completion
        const pollInterval = 2000; // Poll every 2 seconds
        const maxAttempts = 60; // Max 2 minutes
        let attempts = 0;

        const pollStatus = async () => {
          attempts++;
          console.log(`Polling attempt ${attempts}/${maxAttempts}`);

          const statusResponse = await pollTranscriptionStatus(audioId || "");
          console.log("Status response:", statusResponse);

          if (
            statusResponse.status.toLowerCase() === "completed" &&
            statusResponse.transcript
          ) {
            // Success - update UI with final diarized transcript
            dispatch(
              setTranscription({
                final: statusResponse.transcript,
                partial: "",
              })
            );
            toast.success(
              "Transcription ready! Redirecting to session details..."
            );
            setIsProcessing(false);
            
            // Navigate to session details page after a short delay
            if (audioId) {
              setTimeout(() => {
                navigate(`/session/${audioId}`);
              }, 1500);
            }
          } else if (statusResponse.status.toLowerCase() === "failed") {
            // Failed
            toast.error(
              statusResponse.error_message ||
                "Transcription failed. Please try again."
            );
            setIsProcessing(false);
          } else if (attempts >= maxAttempts) {
            // Timeout
            toast.error(
              "Transcription is taking longer than expected. Please check back later."
            );
            setIsProcessing(false);
          } else {
            // Still processing - poll again
            setTimeout(pollStatus, pollInterval);
          }
        };

        // Start polling
        setTimeout(pollStatus, pollInterval);
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Error fetching final transcription. Please try again.";
        console.error("Error fetching transcription:", error);
        toast.error(errorMessage);
        setIsProcessing(false);
      }
    }, 3000);
  };

  const generateSOAPNote = async () => {
    if (!audioId) {
      toast.error("No audio session available. Please record first.");
      return;
    }

    try {
      setIsGeneratingNote(true);
      toast.info("Generating SOAP note...");
      const token = AuthService.getToken();
      const headers: { Authorization?: string } = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${getApiBase()}/notes/${audioId}`, {
        method: "POST",
        headers,
      });

      if (!res.ok) throw new Error("Failed to generate SOAP notes");
      const data = await res.json();
      setSoapNote(data.soap_text);
      setEditedSOAPNote(data.soap_text);
      toast.success("SOAP note generated successfully!");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error generating SOAP notes. Please try again.";
      console.error("Error generating SOAP notes:", error);
      toast.error(errorMessage);
    } finally {
      setIsGeneratingNote(false);
    }
  };

  const handleEditSOAP = () => {
    setIsEditingSOAP(true);
    setEditedSOAPNote(soapNote);
  };

  const handleSaveSOAPEdit = () => {
    setSoapNote(editedSOAPNote);
    setIsEditingSOAP(false);
    toast.success("Changes saved locally. Click Save to persist to server.");
  };

  const handleCancelSOAPEdit = () => {
    setIsEditingSOAP(false);
    setEditedSOAPNote(soapNote);
  };

  const handleEditTranscript = () => {
    setIsEditingTranscript(true);
    setEditedTranscript(transcription.final);
  };

  const handleSaveTranscriptEdit = async () => {
    if (!audioId || !editedTranscript) return;

    try {
      setIsSavingTranscript(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/transcribe/${audioId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ transcript: editedTranscript }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to save transcript");
      }

      dispatch(setTranscription({ ...transcription, final: editedTranscript }));
      setIsEditingTranscript(false);
      toast.success(
        "Transcript updated successfully. You can now generate SOAP note."
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save transcript";
      console.error(error);
      toast.error(errorMessage);
    } finally {
      setIsSavingTranscript(false);
    }
  };

  const handleCancelTranscriptEdit = () => {
    setIsEditingTranscript(false);
    setEditedTranscript(transcription.final);
  };

  const handleSaveSOAPNote = async () => {
    if (!audioId || !soapNote) return;
    
    try {
      setIsSaving(true);
      const token = AuthService.getToken();
      const headers: { "Content-Type": string; Authorization?: string } = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${getApiBase()}/notes/${audioId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ soap_text: soapNote }),
      });

      if (!response.ok) throw new Error("Failed to save notes");
      toast.success(t.saveSuccess);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : t.saveError;
      console.error(error);
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const formatFullReport = () => {
    if (!patientInfo) return soapNote;
    return `
### MEDICAL REPORT
*Date:* ${new Date().toLocaleDateString()}

--------------------------------------------------------------------------------------------------------------

### ${t.patientInfo}
*${t.name}:* ${patientInfo.name}
*${t.dob}:* ${patientInfo.dob}
*${t.age}:* ${patientInfo.age}
${patientInfo.gender ? `**${t.gender}:** ${patientInfo.gender}` : ""}
${patientInfo.mrn ? `**${t.mrn}:** ${patientInfo.mrn}` : ""}
*${t.provider}:* ${patientInfo.provider}

--------------------------------------------------------------------------------------------------------------

${soapNote}
`;
  };

  const getApiBase = () => {
    return import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL
      : (import.meta.env.VITE_BASE_URL || "http://localhost:8000") + "/api";
  };

  const transcriptionContentRef = useRef<HTMLDivElement | null>(null);
  const soapNoteContentRef = useRef<HTMLDivElement | null>(null);

  // Timer management - update elapsed time every second when recording
  useEffect(() => {
    if (isRecording && !isPaused) {
      // Start timer
      timerIntervalRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      // Clear timer when paused or stopped
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      // Reset elapsed time when recording stops completely
      if (!isRecording) {
        setElapsedTime(0);
      }
    }

    // Cleanup on unmount
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording, isPaused]);

  // Initialize patient from Redux if available (e.g., when coming from Patients page)
  useEffect(() => {
    const initializePatient = async () => {
      // If patientInfo exists in Redux (set from Patients page), search for the patient
      if (patientInfo && patientInfo.name) {
        try {
          // Search for the patient by name to get the full patient object
          const response = await getPatients({ search: patientInfo.name, limit: 10 });
          const patients = response?.patients || [];
          
          // Try to find exact match by name, or by MRN if available
          let foundPatient = patients.find(
            (p) => p.patient_name?.toLowerCase() === patientInfo.name?.toLowerCase()
          );
          
          if (!foundPatient && patientInfo.mrn) {
            foundPatient = patients.find(
              (p) => p.patient_mrn === patientInfo.mrn
            );
          }
          
          if (foundPatient) {
            setSelectedPatient(foundPatient);
            // Update patientInfo with full patient data
            const updatedPatientInfo = {
              name: foundPatient.patient_name || "",
              dob: foundPatient.patient_dob,
              age: foundPatient.patient_age,
              gender: foundPatient.patient_gender,
              mrn: foundPatient.patient_mrn,
              provider: patientInfo.provider || user?.name || user?.email || "Dr. Admin",
            };
            dispatch(setPatientInfo(updatedPatientInfo));
          } else {
            // If patient not found, create a minimal patient object from patientInfo
            const patientFromInfo: Patient = {
              id: "0",
              patient_name: patientInfo.name,
              patient_dob: patientInfo.dob || undefined,
              patient_age: patientInfo.age ? (typeof patientInfo.age === 'number' ? patientInfo.age : parseInt(String(patientInfo.age), 10)) : undefined,
              patient_gender: patientInfo.gender || undefined,
              patient_mrn: patientInfo.mrn || undefined,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
            setSelectedPatient(patientFromInfo);
          }
          setConsentGiven(false);
        } catch (error) {
          console.error("Error searching for patient:", error);
          // Fallback to creating patient object from patientInfo
          const patientFromInfo: Patient = {
            id: "0",
            patient_name: patientInfo.name,
            patient_dob: patientInfo.dob || undefined,
            patient_age: patientInfo.age ? (typeof patientInfo.age === 'number' ? patientInfo.age : parseInt(String(patientInfo.age), 10)) : undefined,
            patient_gender: patientInfo.gender || undefined,
            patient_mrn: patientInfo.mrn || undefined,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setSelectedPatient(patientFromInfo);
          setConsentGiven(false);
        }
      } else {
        // Only clear if no patientInfo exists
        setSelectedPatient(null);
        setConsentGiven(false);
      }
    };
    
    initializePatient();
    
    // Clear transcription and audio info on mount
    dispatch(setTranscription({ final: "", partial: "" }));
    dispatch(setAudioId(null));
    dispatch(setIsLive(false));
    setSoapNote("");
  }, [dispatch]); // Only run on mount, don't depend on patientInfo to avoid clearing it

  // Clear patient selection when navigating away from /new-session routes
  useEffect(() => {
    // Cleanup function: clear patient info when component unmounts
    // This ensures patient selection is cleared when navigating away
    // If user comes back with a new patient selection (from Patients page),
    // the initialization useEffect will restore it
    return () => {
      dispatch(setPatientInfo(null));
      setSelectedPatient(null);
    };
  }, [location.pathname, dispatch]);

  // Auto-scroll transcription when new content is added - show full conversation from beginning
  useEffect(() => {
    if (transcriptionContentRef.current && (transcription.final || transcription.partial)) {
      // Use requestAnimationFrame to ensure DOM is updated before scrolling
      requestAnimationFrame(() => {
        if (transcriptionContentRef.current) {
          // Always scroll to bottom to show latest content, but keep full history visible
      transcriptionContentRef.current.scrollTop =
        transcriptionContentRef.current.scrollHeight;
        }
      });
    }
  }, [transcription.final, transcription.partial]);

  // Log transcription state every second when recording
  useEffect(() => {
    if (isRecording && (transcription.final || transcription.partial)) {
      const logInterval = setInterval(() => {
        const finalText = transcription.final || "";
        const partialText = transcription.partial || "";
        const fullText = finalText + (partialText ? (finalText ? " " : "") + partialText : "");
        console.log("🎤 [Real-time Transcription Status]:", {
          finalLength: finalText.length,
          partialLength: partialText.length,
          fullLength: fullText.length,
          finalText: finalText.substring(Math.max(0, finalText.length - 100)), // Last 100 chars
          partialText: partialText,
          fullText: fullText.substring(Math.max(0, fullText.length - 150)), // Last 150 chars
          timestamp: new Date().toISOString()
        });
      }, 1000); // Log every second

      return () => clearInterval(logInterval);
    }
  }, [isRecording, transcription.final, transcription.partial]);

  // Format elapsed time as MM:SS
  const formatElapsedTime = () => {
    const minutes = Math.floor(elapsedTime / 60);
    const seconds = elapsedTime % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  // Check if we're in warning period (last 2 minutes before 30 min timeout)
  const isTimeWarning = elapsedTime >= 28 * 60; // 28 minutes
  const remainingSeconds = 30 * 60 - elapsedTime;
  const warningMinutes = Math.floor(remainingSeconds / 60);
  const warningSeconds = remainingSeconds % 60;

  // Copy transcript to clipboard with HTML formatting
  const handleCopyTranscript = async () => {
    if (!transcriptionContentRef.current) {
      toast.error("No transcript content available");
      return;
    }

    // Get the actual rendered HTML from the DOM
    const htmlContent = transcriptionContentRef.current.innerHTML;

    // Extract plain text from the HTML
    const plainText =
      transcriptionContentRef.current.innerText ||
      transcriptionContentRef.current.textContent ||
      "";

    try {
      await copyToClipboardWithFormatting(plainText, htmlContent);
      toast.success("Transcript copied to clipboard!");
    } catch (error) {
      // Fallback to plain text if HTML copy fails
      try {
        await navigator.clipboard.writeText(plainText);
        toast.success("Transcript copied to clipboard!");
      } catch (err) {
        toast.error("Failed to copy transcript");
      }
    }
  };

  // Copy SOAP note to clipboard with HTML formatting
  const handleCopySOAPNote = async () => {
    if (!soapNoteContentRef.current) {
      toast.error("No SOAP note content available");
      return;
    }

    // Check if we're in edit mode (textarea)
    const textarea = soapNoteContentRef.current.querySelector(
      "textarea.soap-note-editor"
    ) as HTMLTextAreaElement;

    if (textarea) {
      // In edit mode - copy from textarea and convert markdown to HTML
      const plainText = textarea.value;
      const htmlContent = markdownToHtml(plainText);

      try {
        await copyToClipboardWithFormatting(plainText, htmlContent);
        toast.success("SOAP note copied to clipboard!");
      } catch (error) {
        // Fallback to plain text if HTML copy fails
        try {
          await navigator.clipboard.writeText(plainText);
          toast.success("SOAP note copied to clipboard!");
        } catch (err) {
          toast.error("Failed to copy SOAP note");
        }
      }
    } else {
      // Not in edit mode - get the actual rendered HTML from the DOM (from ReactMarkdown)
      const htmlContent = soapNoteContentRef.current.innerHTML;

      // Extract plain text from the HTML
      const plainText =
        soapNoteContentRef.current.innerText ||
        soapNoteContentRef.current.textContent ||
        "";

      try {
        await copyToClipboardWithFormatting(plainText, htmlContent);
        toast.success("SOAP note copied to clipboard!");
      } catch (error) {
        // Fallback to plain text if HTML copy fails
        try {
          await navigator.clipboard.writeText(plainText);
          toast.success("SOAP note copied to clipboard!");
        } catch (err) {
          toast.error("Failed to copy SOAP note");
        }
      }
    }
  };

  // Clear patient selection and reset session
  const handleClearPatient = () => {
    if (isRecording) {
      toast.error("Please stop recording before changing patient");
      return;
    }
    dispatch(setPatientInfo(null));
    setSelectedPatient(null);
    dispatch(setTranscription({ final: "", partial: "" }));
    setSoapNote("");
    toast.info("Patient selection cleared. Please select a new patient.");
  };

  // Upload modal handlers
  const handleOpenUploadModal = () => {
    if (!patientInfo) {
      toast.error("Please select a patient before uploading audio");
      return;
    }
    setShowUploadModal(true);
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
    setUploadFile(null);
    setUploadAudioURL(null);
    setUploadApiLanguage("");
    setIsTrimMode(false);
    setTrimRange([0, 0]);
    setUploadedAudioId(null);
  };

  const handleUploadAudioFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "audio/*";

    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        const audio = document.createElement("audio");
        audio.src = URL.createObjectURL(file);

        audio.onloadedmetadata = () => {
          if (audio.duration > 1800) {
            toast.error("File must be less than 30 minutes.");
            return;
          }
          setUploadFile(file);
          const url = URL.createObjectURL(file);
          setUploadAudioURL(url);

          const audioEl = new Audio(url);
          audioEl.addEventListener("loadedmetadata", () => {
            setUploadAudioDuration(audioEl.duration);
            setTrimRange([0, audioEl.duration]);
          });

          // Don't upload automatically - wait for user to click Transcribe button
        };
      }
    };

    input.click();
  };

  const handleUploadAudioAPI = async (file: File) => {
    if (!file) return;

    setIsUploadLoading(true);
    setUploadLoadingText("Uploading audio...");

    try {
      const data = await uploadAudio(file);

      if (data.audio_id) {
        setUploadedAudioId(data.audio_id);
        dispatch(setAudioId(data.audio_id));

        // Update patient information if available
        if (patientInfo && (patientInfo.name || patientInfo.provider)) {
          try {
            await updatePatientInfo(data.audio_id, {
              patient_name: patientInfo.name,
              patient_dob: patientInfo.dob,
              patient_gender: patientInfo.gender,
              patient_age: patientInfo.age,
              patient_mrn: patientInfo.mrn,
              doctor_name: patientInfo.provider,
            });
            console.log("Patient information updated successfully");
          } catch (err) {
            console.error("Failed to update patient information:", err);
            // Don't fail the upload if patient info update fails
          }
        }

        // Show success toast only once here
        toast.success("Audio uploaded successfully!");
      } else {
        toast.error("Audio ID not found from server");
      }
    } catch (err) {
      setUploadFile(null);
      // Error toast is already shown by uploadAudio function
      console.error("Upload error:", err);
    } finally {
      setIsUploadLoading(false);
      setUploadLoadingText("");
    }
  };

  const handleCancelTranscription = async (
    audioId: string,
    toastId: string | number
  ) => {
    try {
      console.log("🛑 Cancelling transcription for audioId:", audioId);

      // Call the cancel API
      const response = await cancelTranscription(audioId);
      console.log("Cancel response:", response);

      // Clear state
      setTranscriptionInProgress(false);
      setTranscriptionAudioId(null);

      // Dismiss the info toast
      if (toastId) {
        toast.dismiss(toastId);
      }

      // Show success message
      toast.warning("Transcription cancelled", { autoClose: 5000 });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to cancel";
      console.error("Error cancelling transcription:", err);
      toast.error(`Failed to cancel: ${errorMessage}`);
    }
  };

  const handleUploadTranscribe = async () => {
    console.log(
      "🔵 handleUploadTranscribe called - audioId:",
      uploadedAudioId,
      "language:",
      uploadApiLanguage
    );

    // If no file uploaded yet, upload it first
    if (!uploadFile) {
      toast.warn(t.selectAudioFileFirst || "Please select an audio file first");
      return;
    }

    if (!uploadApiLanguage) {
      toast.warn(t.selectLanguageFirst || "Please select a language first");
      return;
    }

    // Upload the file if not already uploaded
    let audioIdToUse = uploadedAudioId;
    
    if (!audioIdToUse) {
      setIsUploadLoading(true);
      setUploadLoadingText(t.uploadingAudio || "Uploading audio...");
      
      try {
        const data = await uploadAudio(uploadFile);
        
        if (data.audio_id) {
          audioIdToUse = data.audio_id;
          setUploadedAudioId(audioIdToUse);
          dispatch(setAudioId(audioIdToUse));
          
          // Update patient information if available
          if (patientInfo && (patientInfo.name || patientInfo.provider)) {
            try {
              await updatePatientInfo(audioIdToUse, {
                patient_name: patientInfo.name,
                patient_dob: patientInfo.dob,
                patient_gender: patientInfo.gender,
                patient_age: patientInfo.age,
                patient_mrn: patientInfo.mrn,
                doctor_name: patientInfo.provider,
              });
              console.log("Patient information updated successfully");
            } catch (err) {
              console.error("Failed to update patient information:", err);
            }
          }
          
          toast.success(t.audioUploadedSuccess || "Audio uploaded successfully!");
        } else {
          toast.error(t.audioIdNotFound || "Audio ID not found from server");
          setIsUploadLoading(false);
          setUploadLoadingText("");
          return;
        }
      } catch (err) {
        console.error("Upload error:", err);
        const errorMessage = err instanceof Error ? err.message : (t.uploadError || "Error uploading audio");
        toast.error(errorMessage);
        setIsUploadLoading(false);
        setUploadLoadingText("");
        return;
      }
    }

    if (!audioIdToUse) {
      toast.error(t.audioIdNotAvailable || "Audio ID not available");
      setIsUploadLoading(false);
      setUploadLoadingText("");
      return;
    }

    // If audio was trimmed, apply the trim before transcribing
    if (trimRange[0] !== 0 || Math.abs(trimRange[1] - uploadAudioDuration) > 0.1) {
      setIsUploadLoading(true);
      setUploadLoadingText(t.applyingTrim || "Applying trim to audio...");
      
      try {
        const trimResult = await trimAudio(audioIdToUse, trimRange[0], trimRange[1]);
        toast.success(t.audioTrimmedSuccess || "Audio trimmed successfully");
        setIsTrimMode(false);
        
        // Update duration to reflect trimmed duration
        const trimmedDuration = trimRange[1] - trimRange[0];
        setUploadAudioDuration(trimmedDuration);
        
        // If result contains duration_seconds, use that (more accurate)
        if (trimResult?.duration_seconds) {
          setUploadAudioDuration(trimResult.duration_seconds);
        }
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : (t.trimError || "Error while trimming audio");
        console.error("Trim API error:", err);
        toast.error(errorMessage);
        setIsUploadLoading(false);
        setUploadLoadingText("");
        return;
      }
    }

    console.log("🟢 Starting transcription request...");
    setIsUploadLoading(true);
    setUploadLoadingText(t.startingTranscription || "Starting transcription...");

    try {

      console.log("📤 Calling getClaudeTranscription with:", {
        uploadedAudioId,
        uploadApiLanguage,
      });

      // Start the background transcription job
      const startResponse = await getClaudeTranscription(
        audioIdToUse,
        uploadApiLanguage,
        patientInfo?.name || "",
        patientInfo?.provider || ""
      );

      console.log("📥 Transcription response received:", startResponse);
      console.log("Response status:", startResponse?.status);

      // If already completed, set transcript immediately
      if (startResponse.status === "COMPLETED" && startResponse.transcript) {
        dispatch(
          setTranscription({ final: startResponse.transcript, partial: "" })
        );
        toast.success(t.transcriptionCompleted || "Transcription completed");
        setIsUploadLoading(false);
        setUploadLoadingText("");
        handleCloseUploadModal();
        return;
      }

      // Transcription started in background - show dismissible message
      console.log("Setting background processing message");
      setUploadLoadingText("");
      setTranscriptionInProgress(true);
      setTranscriptionAudioId(audioIdToUse);

      // Show toast that transcription is processing in background with cancel option
      const toastId = toast.info(
        <div>
          <div>{t.transcriptionProcessing || "Transcription is processing in the background."}</div>
          <div style={{ fontSize: "12px", marginTop: "5px" }}>
            {t.transcriptionTimeNote || "This may take 10-20 minutes for large files."}
          </div>
          <button
            onClick={() => {
              if (audioIdToUse) {
                handleCancelTranscription(audioIdToUse, toastId);
              }
            }}
            style={{
              marginTop: "10px",
              padding: "5px 10px",
              background: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {t.cancelTranscription || "Cancel Transcription"}
          </button>
        </div>,
        { autoClose: false, closeButton: true }
      );

      // Store toast ID for later dismissal
      if (audioIdToUse) {
        cancelTranscriptionRef.current = { toastId, audioId: audioIdToUse };
      }

      // Close the upload modal immediately - user can continue working
      handleCloseUploadModal();
      setIsUploadLoading(false);

      // Poll for status in background (non-blocking)
      pollTranscriptionStatus(audioIdToUse, (status) => {
          // Progress callback - log progress
          console.log("Transcription status update:", status);
      })
      .then((finalStatus) => {
        // Transcription completed successfully
        setTranscriptionInProgress(false);
        setTranscriptionAudioId(null);

        // Dismiss the info toast
        if (cancelTranscriptionRef.current?.toastId) {
          toast.dismiss(cancelTranscriptionRef.current.toastId);
        }

        if (finalStatus.transcript) {
            // Navigate to session details page
            toast.success(
              t.transcriptionCompletedSuccess || "Transcription completed successfully! Redirecting to session details...",
              {
                autoClose: 3000,
              }
            );

            // Navigate after a short delay to allow toast to show
            setTimeout(() => {
              if (audioIdToUse) {
                navigate(`/session/${audioIdToUse}`);
        } else {
                navigate("/sessions");
              }
            }, 1000);
          } else {
            throw new Error(
              "Transcription completed but no transcript available"
            );
        }
      })
      .catch((err) => {
        // Transcription failed
        setTranscriptionInProgress(false);
        setTranscriptionAudioId(null);

        // Dismiss the info toast
        if (cancelTranscriptionRef.current?.toastId) {
          toast.dismiss(cancelTranscriptionRef.current.toastId);
        }

        const errorMessage = err.message || "Transcription failed";
        // Only show error if not cancelled
          if (
            !errorMessage.includes("cancelled") &&
            !errorMessage.includes("CANCELLED")
          ) {
          toast.error(`Transcription failed: ${errorMessage}`, {
              autoClose: 7000,
          });
        }
        console.error("Background transcription error:", err);
      });
    } catch (err: unknown) {
      // Error starting transcription
      const errorMessage =
        err instanceof Error ? err.message : (t.transcriptionError || "Error while transcribing audio");
      toast.error(`${t.failedToStartTranscription || "Failed to start transcription"}: ${errorMessage}`);
      console.error("Transcription start error:", err);
      setIsUploadLoading(false);
      setUploadLoadingText("");
    }
  };

  const handleApplyTrim = async () => {
    if (!uploadFile) {
      toast.warn("Please select an audio file first");
      return;
    }

    setIsUploadLoading(true);
    setUploadLoadingText("Applying trim...");

    try {
      // If not uploaded yet, upload first
      let audioIdToUse = uploadedAudioId;
      
      if (!audioIdToUse) {
        setUploadLoadingText("Uploading audio...");
        const data = await uploadAudio(uploadFile);
        
        if (data.audio_id) {
          audioIdToUse = data.audio_id;
          setUploadedAudioId(audioIdToUse);
          dispatch(setAudioId(audioIdToUse));
          
          // Update patient information if available
          if (patientInfo && (patientInfo.name || patientInfo.provider)) {
    try {
              await updatePatientInfo(audioIdToUse, {
                patient_name: patientInfo.name,
                patient_dob: patientInfo.dob,
                patient_gender: patientInfo.gender,
                patient_age: patientInfo.age,
                patient_mrn: patientInfo.mrn,
                doctor_name: patientInfo.provider,
              });
            } catch (err) {
              console.error("Failed to update patient information:", err);
            }
          }
        } else {
          toast.error("Audio ID not found from server");
          setIsUploadLoading(false);
          setUploadLoadingText("");
          return;
        }
      }

      if (!audioIdToUse) {
        toast.error("Audio ID not available");
        setIsUploadLoading(false);
        setUploadLoadingText("");
        return;
      }

      // Apply trim
      setUploadLoadingText("Applying trim to audio...");
      const result = await trimAudio(audioIdToUse, trimRange[0], trimRange[1]);
      toast.success("Audio trimmed successfully");
      setIsTrimMode(false);
      
      // Update duration to reflect trimmed duration
      const trimmedDuration = trimRange[1] - trimRange[0];
      setUploadAudioDuration(trimmedDuration);
      
      // If result contains duration_seconds, use that (more accurate)
      if (result?.duration_seconds) {
        setUploadAudioDuration(result.duration_seconds);
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Error while trimming audio";
      console.error("Trim API error:", err);
      toast.error(errorMessage);
    } finally {
      setIsUploadLoading(false);
      setUploadLoadingText("");
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const playUploadAudio = () => {
    if (!uploadAudioRef.current) return;
    uploadAudioRef.current.currentTime = trimRange[0];
    uploadAudioRef.current.play();
    setIsUploadPlaying(true);
  };

  const pauseUploadAudio = () => {
    if (uploadAudioRef.current) {
      uploadAudioRef.current.pause();
      setIsUploadPlaying(false);
    }
  };

  const handleUploadFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("audio/")) {
      const audio = document.createElement("audio");
      audio.src = URL.createObjectURL(file);
      audio.onloadedmetadata = () => {
        if (audio.duration > 1800) {
          toast.error("File must be less than 30 minutes.");
          return;
        }
        setUploadFile(file);
        const url = URL.createObjectURL(file);
        setUploadAudioURL(url);

        const audioEl = new Audio(url);
        audioEl.addEventListener("loadedmetadata", () => {
          setUploadAudioDuration(audioEl.duration);
          setTrimRange([0, audioEl.duration]);
        });

        // Don't upload automatically - wait for user to click Transcribe button
      };
    } else {
      toast.error("Please drop a valid audio file");
    }
  };

  return (
    <div className="new-session-container">
      {/* Header */}
      <div className="new-session-header d-flex w-100 justify-content-between align-items-center">
        <div>
          <h1 className="mb-0 fw-bold" style={{ color: "#0A0A23" }}>
            {t.newSession}
          </h1>
          {user && (
            <div
              className="clinician-info mt-1"
              style={{ fontSize: "0.9rem", color: "#6c757d" }}
            >
              Dr. {user.full_name}{" "}
              <span style={{ fontWeight: "500" }}>({user.email})</span>
            </div>
          )}
        </div>
        <PrimaryButton
          size="medium"
          onClick={() => navigate("/sessions")}
        >
          View All Sessions
        </PrimaryButton>
      </div>

      {/* Unified Control Banner - Patient Search/Info + Recording Controls */}
      <div className="control-banner">
        <div className="control-banner-content">
          {/* Left Side: Patient Search or Info */}
          <div className="control-banner-left">
            {!patientInfo ? (
              <PatientSelection
                onPatientSelect={handlePatientSelect}
                onNewPatient={handleNewPatient}
                selectedPatient={selectedPatient || undefined}
                language={language}
                translations={t}
                isCreatingPatient={isCreatingPatient}
                compactMode={true}
              />
            ) : (
              <div className="banner-patient-info-wrapper">
                <div className="banner-patient-info">
                  {isRecording && (
                    <span className="recording-status-badge">
                      <span className="recording-pulse"></span>
                      REC
                    </span>
                  )}
                  <span className="banner-patient-name">
                    {patientInfo.name}
                  </span>
                  {patientInfo.age && (
                    <>
                      <span className="banner-separator">•</span>
                      <span className="banner-patient-detail">
                        {patientInfo.age}y
                      </span>
                    </>
                  )}
                  {patientInfo.gender && (
                    <>
                      <span className="banner-separator">•</span>
                      <span className="banner-patient-detail">
                        {patientInfo.gender}
                      </span>
                    </>
                  )}
                  {!isRecording && (
                    <button
                      className="banner-change-button"
                      onClick={handleClearPatient}
                      title="Change Patient"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
                <Form.Check
                  type="checkbox"
                  id="consent-checkbox-banner"
                  label={t.consent}
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="banner-consent-checkbox"
                />
              </div>
            )}
          </div>

          {/* Right Side: Recording Controls */}
          <div className="control-banner-right">
            <div className="banner-recording-controls">
              {patientInfo && (
                <Form.Select
                  value={conversationLanguage}
                  onChange={(e) => setConversationLanguage(e.target.value)}
                  disabled={isRecording}
                  className="banner-language-select"
                  title="Conversation Language"
                >
                  <option value="en-US">English</option>
                  <option value="fr-CA">Français (CA)</option>
                  <option value="fr-FR">Français (FR)</option>
                  <option value="ar-SA">العربية</option>
                  <option value="es-ES">Español</option>
                  <option value="pt-BR">Português</option>
                  <option value="zh-CN">中文</option>
                </Form.Select>
              )}
              {!isRecording ? (
                <button
                  className="banner-rec-button banner-rec-primary"
                  onClick={handleStartRecording}
                  disabled={!patientInfo || !consentGiven}
                  title={t.start}
                >
                  <FaMicrophone size={20} />
                </button>
              ) : isPaused ? (
                <button
                  className="banner-rec-button banner-rec-primary"
                  onClick={handleStartRecording}
                  title={t.continue}
                >
                  <FaMicrophone size={20} />
                </button>
              ) : (
                <button
                  className="banner-rec-button banner-rec-primary banner-rec-active"
                  onClick={handlePauseRecording}
                  title={t.pause}
                >
                  <FaPause size={20} />
                </button>
              )}
              {isRecording && (
                <button
                  className="banner-rec-button banner-rec-secondary"
                  onClick={handleStopRecording}
                  title={t.stop}
                >
                  <HiOutlineStopCircle size={22} />
                </button>
              )}
              <button
                className="banner-rec-button banner-rec-secondary"
                onClick={handleOpenUploadModal}
                title={t.uploadAudio}
                disabled={isRecording}
              >
                <FaCloudUploadAlt size={20} />
              </button>
            </div>
            {/* Recording Timer */}
            {isRecording && (
              <div
                className={`banner-timer ${
                  isTimeWarning ? "banner-timer-warning" : ""
                }`}
              >
                <span className="banner-timer-value">
                  {formatElapsedTime()}
                </span>
                {isTimeWarning && (
                  <span className="banner-timer-countdown">
                    -{warningMinutes}:{String(warningSeconds).padStart(2, "0")}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Transcription + SOAP Note */}
      <div className="main-content-row">
        {/* Real-time Transcription Card */}
        <div className="session-card transcription-card">
          <div className="session-card-header">
            <h4 className="mb-0">
              {t.realtimeTranscription}
              {isProcessing && (
                <span className="processing-badge ms-2">
                  <span className="processing-spinner"></span>
                  Processing...
                </span>
              )}
            </h4>
            <div className="card-actions">
              {transcription.final && !isEditingTranscript && (
                <>
                  <button
                    className="card-action-button"
                    onClick={handleCopyTranscript}
                    title="Copy transcript to clipboard"
                  >
                    <FaCopy />
                  </button>
                  <button
                    className="card-action-button"
                    onClick={handleEditTranscript}
                    title="Edit transcript"
                  >
                    <FaEdit />
                  </button>
                </>
              )}
              {isEditingTranscript && (
                <>
                  <button
                    className="card-action-button card-action-success"
                    onClick={handleSaveTranscriptEdit}
                    disabled={isSavingTranscript}
                    title="Save changes"
                  >
                    {isSavingTranscript ? (
                      <FaSpinner className="spinner" />
                    ) : (
                      <FaCheck />
                    )}
                  </button>
                  <button
                    className="card-action-button card-action-cancel"
                    onClick={handleCancelTranscriptEdit}
                    disabled={isSavingTranscript}
                    title="Cancel"
                  >
                    <FaTimes />
                  </button>
                </>
              )}
              {!soapNote && transcription.final && !isEditingTranscript && (
                <button
                  className="card-action-button card-action-primary"
                  onClick={generateSOAPNote}
                  disabled={isProcessing || isGeneratingNote}
                  title={
                    isProcessing
                      ? "Wait for processing to complete"
                      : "Generate SOAP Note"
                  }
                >
                  <FaMagic /> Generate
                </button>
              )}
            </div>
          </div>
          <div className="session-card-body">
            <div
              className="transcription-content"
              ref={transcriptionContentRef}
            >
              {(() => {
                // Show full accumulated text in real-time (final + partial)
                const finalText = transcription.final || "";
                const partialText = transcription.partial || "";
                // Combine final and partial to show full real-time transcription
                const fullText = finalText + (partialText ? (finalText ? " " : "") + partialText : "");

                if (!fullText.trim() && !isEditingTranscript) {
                  return (
                <div className="transcription-placeholder">
                  {t.noTranscription}
                </div>
                  );
                }

                if (isEditingTranscript) {
                  return (
                <textarea
                  className="transcript-editor"
                  value={editedTranscript}
                  onChange={(e) => setEditedTranscript(e.target.value)}
                  rows={20}
                />
                  );
                }

                return (
                  <pre
                    key={`transcript-${transcription.final?.length || 0}-${transcription.partial?.length || 0}`}
                    style={{
                      whiteSpace: "pre-wrap",
                      fontFamily: "inherit",
                      margin: 0,
                      wordWrap: "break-word",
                      padding: 0,
                      minHeight: "100%",
                    }}
                  >
                    {fullText}
                  </pre>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Generated SOAP Note Card */}
        <div className="session-card soap-note-card">
          <div className="session-card-header">
            <h4 className="mb-0">
              {t.generatedSOAPNote}
              {isGeneratingNote && (
                <span className="processing-badge ms-2">
                  <span className="processing-spinner"></span>
                  Generating...
                </span>
              )}
            </h4>
            <div className="card-actions">
              {soapNote && !isEditingSOAP && (
                <>
                  <button
                    className="card-action-button"
                    onClick={handleCopySOAPNote}
                    title="Copy SOAP note to clipboard"
                  >
                    <FaCopy />
                  </button>
                  <button
                    className="card-action-button"
                    onClick={handleEditSOAP}
                    title="Edit note"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="card-action-button"
                    onClick={() =>
                      downloadMarkdownAsPdf(
                        formatFullReport(),
                        `soap_note_${audioId || "note"}.pdf`
                      )
                    }
                    title={t.downloadAsPDF}
                  >
                    <FaFilePdf />
                  </button>
                  <button
                    className="card-action-button"
                    onClick={() =>
                      downloadMarkdownAsDocx(
                        formatFullReport(),
                        `soap_note_${audioId || "note"}.docx`
                      )
                    }
                    title={t.downloadAsWord}
                  >
                    <FaFileWord />
                  </button>
                </>
              )}
              {isEditingSOAP && (
                <>
                  <button
                    className="card-action-button card-action-success"
                    onClick={handleSaveSOAPEdit}
                    title="Save edits"
                  >
                    <FaCheck />
                  </button>
                  <button
                    className="card-action-button card-action-cancel"
                    onClick={handleCancelSOAPEdit}
                    title="Cancel"
                  >
                    <FaTimes />
                  </button>
                  <button
                    className="card-action-button card-action-save"
                    onClick={handleSaveSOAPNote}
                    disabled={isSaving || !audioId}
                    title={t.save}
                  >
                    <FaSave />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="session-card-body">
            <div className="soap-note-content" ref={soapNoteContentRef}>
              {isGeneratingNote ? (
                <div className="soap-note-placeholder">{t.generating}</div>
              ) : !soapNote ? (
                <div className="soap-note-placeholder">
                  {transcription.final
                    ? "Click 'Generate' in the transcription card to create SOAP note"
                    : "Complete recording to enable SOAP note generation"}
                </div>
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

      {/* Upload Audio Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={handleCloseUploadModal}>
          <div
            className="modal-content"
            style={{ maxWidth: "600px" }}
            onClick={(e) => e.stopPropagation()}
      >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <h5
                style={{
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <FaCloudUploadAlt />
            {t.uploadAudio}
              </h5>
              <button
                onClick={handleCloseUploadModal}
                aria-label="Close"
                style={{
                  border: "none",
                  background: "none",
                  fontSize: "1.25rem",
                  cursor: "pointer",
                  opacity: 0.6,
                  color: "var(--color-text-secondary)",
                  padding: "0.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "32px",
                  height: "32px",
                  borderRadius: "4px",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = "1";
                  e.currentTarget.style.backgroundColor =
                    "var(--color-bg-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = "0.6";
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <FaTimes />
              </button>
            </div>

            <div style={{ position: "relative" }}>
          {!uploadFile ? (
            <div
              className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
              onClick={handleUploadAudioFile}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleUploadFileDrop}
            >
              <div className="upload-dropzone-content">
                <FaCloudUploadAlt size={64} className="upload-icon" />
                <h5 className="upload-title">{t.upload}</h5>
                <p className="upload-subtitle">
                  Drag & drop or click to upload
                </p>
                <p className="upload-hint">Maximum file size: 30 minutes</p>
              </div>
            </div>
          ) : !isTrimMode ? (
            <>
              <div className="upload-audio-preview">
                <audio
                  controls
                  src={uploadAudioURL || undefined}
                  className="w-100 mb-3"
                />
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="upload-file-info">
                    <p className="mb-0 fw-semibold">{uploadFile.name}</p>
                    <small className="text-muted">
                      {(uploadFile.size / (1024 * 1024)).toFixed(2)} MB
                    </small>
                  </div>
                </div>
              </div>
              <Form.Select
                value={uploadApiLanguage}
                onChange={(e) => setUploadApiLanguage(e.target.value)}
                className="mb-3 upload-language-select"
              >
                <option value="">Choose Language</option>
                <option value="en-US">English</option>
                <option value="fr-CA">French (Canada)</option>
                <option value="fr-FR">French (France)</option>
                <option value="ar-SA">Arabic</option>
                <option value="es-ES">Spanish</option>
                <option value="pt-BR">Portuguese</option>
                <option value="zh-CN">Chinese</option>
              </Form.Select>
                  <div className="modal-actions">
                <button
                      className="btn btn-secondary"
                      onClick={handleCloseUploadModal}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-outline-dark"
                  onClick={() => setIsTrimMode(true)}
                >
                  <FaEdit className="me-2" />
                  Trim Audio
                </button>
                    <PrimaryButton
                      size="medium"
                      icon={<FaMagic />}
                  onClick={handleUploadTranscribe}
                      disabled={!uploadFile || !uploadApiLanguage}
                >
                  Transcribe
                    </PrimaryButton>
              </div>
            </>
          ) : (
            <>
              <audio
                ref={uploadAudioRef}
                src={uploadAudioURL || undefined}
                hidden
              />
              <div className="upload-trim-section">
                <div className="d-flex justify-content-between mb-2">
                  <span className="trim-time-label">
                    Start: {formatTime(trimRange[0])}
                  </span>
                  <span className="trim-time-label">
                    End: {formatTime(trimRange[1])}
                  </span>
                </div>
                    <div className="d-flex justify-content-center mb-2">
                      <span className="trim-time-label" style={{ fontWeight: 600 }}>
                        Duration: {formatTime(trimRange[1] - trimRange[0])}
                      </span>
                    </div>
                <Slider
                  range
                  min={0}
                  max={uploadAudioDuration}
                  step={0.1}
                  value={trimRange}
                  onChange={(value) => {
                    if (Array.isArray(value) && value.length === 2) {
                      setTrimRange([value[0], value[1]]);
                    }
                  }}
                  trackStyle={[{ backgroundColor: "#6F42C1" }]}
                  handleStyle={[{ borderColor: "#6F42C1" }]}
                />
              </div>
                  <div className="modal-actions">
                {!isUploadPlaying ? (
                  <button
                        className="btn btn-outline-dark"
                    onClick={playUploadAudio}
                        style={{ height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <FaPlay className="me-2" />
                    Play
                  </button>
                ) : (
                  <button
                        className="btn btn-outline-dark"
                    onClick={pauseUploadAudio}
                        style={{ height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <FaPause className="me-2" />
                    Pause
                  </button>
                )}
                <button
                      className="btn btn-secondary"
                  onClick={() => setIsTrimMode(false)}
                      style={{ height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <FaTimes className="me-2" />
                  Cancel
                </button>
                    <button
                      className="btn btn-outline-dark"
                      onClick={handleApplyTrim}
                      style={{ height: "38px", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                    >
                      <FaSave />
                      Save Trim
                    </button>
              </div>
            </>
          )}

          {isUploadLoading && (
            <div className="upload-loading-overlay">
              <Spinner animation="border" role="status" />
              <p className="mt-3 mb-0">
                {uploadLoadingText || "Processing..."}
              </p>
            </div>
          )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function NewSession() {
  return (
    <MainLayout>
      <NewSessionContent />
    </MainLayout>
  );
}

export default NewSession;
