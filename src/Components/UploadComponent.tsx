import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import BlueTopCard from "./BlueTopCard";
import { MdMicNone } from "react-icons/md";
import { RxCross1 } from "react-icons/rx";
import Button from "./Button";
import { FaCloudUploadAlt, FaPlay, FaPause, FaSave, FaTimes } from "react-icons/fa";
import SubHeading from "./Subheading";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setAudioId, setTranscription } from "../store/slices/audioInfoSlice";
import { setLanguage } from "../store/slices/languageSlice";
import { Spinner, Form } from "react-bootstrap";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { uploadAudio, trimAudio, getClaudeTranscription, pollTranscriptionStatus } from "../Service/UploadApi";
import { updatePatientInfo } from "../Service/PatientApi";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LanguageToggle from "../Components/ToggleButton/ToggleButton"; // ✅ import this if not already
import { useTranslation } from "../i18n/useTranslation";

interface UploadComponentProps {
  file: File | null;
}

const UploadComponent: React.FC<UploadComponentProps> = ({ file }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [enableTranscribe, setEnableTranscribe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiLanguage, setApiLanguage] = useState("");
  const [isTrimMode, setIsTrimMode] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [trimRange, setTrimRange] = useState<[number, number]>([0, 0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showBackgroundMessage, setShowBackgroundMessage] = useState(false);


  const dispatch = useAppDispatch();
  const { audioId } = useAppSelector((state) => state.audioInfo);
  const { language } = useAppSelector((state) => state.language);
  const { patientInfo } = useAppSelector((state) => state.patient);
  const t = useTranslation('uploadComponent');
  const audioRef = useRef<HTMLAudioElement>(null);
  const didInit = useRef(false);

  // ✅ Language toggle handler
  const handleLanguageChange = (lang: string) => {
    if (lang === 'en' || lang === 'fr') {
      dispatch(setLanguage(lang));
      toast.info(`Language set to ${lang === "en" ? "English" : "Français"}`);
    }
  };

  // Initialize selected file if passed
  useEffect(() => {
    if (!didInit.current && file) {
      setSelectedFile(file);
      didInit.current = true;
    }
  }, [file]);

  // Generate audio URL and upload when selectedFile changes
  useEffect(() => {
    if (!selectedFile) return;

    const url = URL.createObjectURL(selectedFile);
    setAudioURL(url);

    const audio = new Audio(url);
    audio.addEventListener("loadedmetadata", () => {
      setAudioDuration(audio.duration);
      setTrimRange([0, audio.duration]);
    });

    handleUploadAudioAPI(selectedFile);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Upload audio to API
  const handleUploadAudioAPI = async (file: File) => {
    if (!file) return;

    setIsLoading(true);
    setLoadingText(t.uploading);

    try {
      const data = await uploadAudio(file);

      if (data.audio_id) {
        dispatch(setAudioId(data.audio_id));
        setEnableTranscribe(true);
        
        // Update patient information if available
        if (patientInfo && (patientInfo.name || patientInfo.provider)) {
          try {
            await updatePatientInfo(data.audio_id, {
              patient_name: patientInfo.name,
              patient_dob: patientInfo.dob,
              patient_gender: patientInfo.gender,
              patient_age: patientInfo.age,
              patient_mrn: patientInfo.mrn,
              doctor_name: patientInfo.provider
            });
            console.log("Patient information updated successfully");
          } catch (err: unknown) {
            console.error("Failed to update patient information:", err);
            // Don't fail the upload if patient info update fails
          }
        }
      } else {
        toast.error(t.notFound);
      }
    } catch (err: unknown) {
      selectedFile && setSelectedFile(null);
      const errorMessage = err instanceof Error ? err.message : t.errorUpload;
      toast.error(errorMessage);
      console.error("Upload error:", err);
    } finally {
      setIsLoading(false);
      setLoadingText("");
    }
  };

  // For API language dropdown
  const handleAPILanguageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => setApiLanguage(e.target.value);

  // Get transcription from API (now async with background processing)
  const handleGetTranscribe = async () => {
    console.log("🔵 handleGetTranscribe called - audioId:", audioId, "language:", apiLanguage);

    if (!audioId || !apiLanguage) {
      console.log("⚠️ Missing audioId or apiLanguage");
      toast.warn(t.warnUpload);
      return;
    }

    console.log("🟢 Starting transcription request...");
    setIsLoading(true);
    setLoadingText("Starting transcription...");

    try {
      console.log("📤 Calling getClaudeTranscription with:", { audioId, apiLanguage });

      // Start the background transcription job
      if (!apiLanguage || !audioId) {
        toast.warn(t.warnUpload);
        return;
      }
      const startResponse = await getClaudeTranscription(
        audioId,
        apiLanguage,
        patientInfo?.name || "",
        patientInfo?.provider || ""
      );

      console.log("📥 Transcription response received:", startResponse);
      console.log("Response status:", startResponse?.status);

      // If already completed, set transcript immediately
      if (startResponse.status === "COMPLETED" && startResponse.transcript) {
        dispatch(setTranscription({ final: startResponse.transcript, partial: "" }));
        toast.success(t.successTranscribe);
        setIsLoading(false);
        setLoadingText("");
        return;
      }

      // Transcription started in background - show dismissible message
      console.log("Setting showBackgroundMessage to true");
      setShowBackgroundMessage(true);
      setLoadingText(""); // Clear the "Starting transcription..." text

      // Poll for status in background (non-blocking)
      pollTranscriptionStatus(
        audioId,
        (status) => {
          // Progress callback - log progress
          console.log("Transcription status update:", status);
        }
      )
      .then((finalStatus) => {
        // Transcription completed successfully
        if (finalStatus.transcript) {
          dispatch(setTranscription({ final: finalStatus.transcript, partial: "" }));
          setIsLoading(false);
          setLoadingText("");
          setShowBackgroundMessage(false);
          toast.success("Transcription completed successfully! The transcript is now available.", {
            autoClose: 7000
          });
        } else {
          throw new Error("Transcription completed but no transcript available");
        }
      })
      .catch((err: unknown) => {
        // Transcription failed
        setIsLoading(false);
        setLoadingText("");
        setShowBackgroundMessage(false);
        const errorMessage = err instanceof Error ? err.message : "Transcription failed";
        toast.error(`Transcription failed: ${errorMessage}`, {
          autoClose: 7000
        });
        console.error("Background transcription error:", err);
      });

    } catch (err: unknown) {
      // Error starting transcription
      const errorMessage = err instanceof Error ? err.message : t.errorTranscribe;
      toast.error(`Failed to start transcription: ${errorMessage}`);
      console.error("Transcription start error:", err);
      setIsLoading(false);
      setLoadingText("");
    }
  };

  // Handle audio file selection
  const handleUploadAudio = () => {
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
            toast.error(t.errorDuration);
            return;
          }
          setSelectedFile(file);
        };
      }
    };

    input.click();
  };

  // Cancel/reset
  const handleCancel = () => {
    setSelectedFile(null);
    setAudioURL(null);
    dispatch(setAudioId(null));
    dispatch(setTranscription({ final: "", partial: "" }));
    setEnableTranscribe(false);
    setApiLanguage("");
    setIsTrimMode(false);
    setTrimRange([0, 0]);
    toast.info(t.clear);
  };

  // Audio playback controls
  const playAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = trimRange[0];
    audioRef.current.play();
    setIsPlaying(true);
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const audioBufferToWav = async (audioBuffer: AudioBuffer) => {
    const numOfChan = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numOfChan * 2 + 44;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    let offset = 0;
    writeString(offset, "RIFF"); offset += 4;
    view.setUint32(offset, length - 8, true); offset += 4;
    writeString(offset, "WAVE"); offset += 4;
    writeString(offset, "fmt "); offset += 4;
    view.setUint32(offset, 16, true); offset += 4;
    view.setUint16(offset, 1, true); offset += 2;
    view.setUint16(offset, numOfChan, true); offset += 2;
    view.setUint32(offset, audioBuffer.sampleRate, true); offset += 4;
    view.setUint32(offset, audioBuffer.sampleRate * numOfChan * 2, true); offset += 4;
    view.setUint16(offset, numOfChan * 2, true); offset += 2;
    view.setUint16(offset, 16, true); offset += 2;
    writeString(offset, "data"); offset += 4;
    view.setUint32(offset, length - offset - 4, true); offset += 4;

    for (let i = 0; i < audioBuffer.length; i++) {
      for (let ch = 0; ch < numOfChan; ch++) {
        let sample = audioBuffer.getChannelData(ch)[i] * 0x7fff;
        view.setInt16(offset, sample, true);
        offset += 2;
      }
    }

    return new Blob([buffer], { type: "audio/wav" });
  };

  // Apply trim
  const applyTrim = async () => {
    if (!selectedFile || !audioId) {
      toast.warn(t.warnTrim);
      return;
    }

    setIsLoading(true);
    setLoadingText(t.trimming);

    try {
      await trimAudio(audioId, trimRange[0], trimRange[1]);
      toast.success(t.successTrim);
    } catch (err: unknown) {
      console.error("Trim API error:", err);
      toast.error(t.errorTrim);
      return;
    } finally {
      setIsLoading(false);
      setLoadingText("");
    }

    const arrayBuffer = await selectedFile.arrayBuffer();
    const audioCtx = new AudioContext();
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const sampleRate = decoded.sampleRate;

    const startSample = Math.floor(trimRange[0] * sampleRate);
    const endSample = Math.floor(trimRange[1] * sampleRate);

    const trimmedBuffer = audioCtx.createBuffer(
      decoded.numberOfChannels,
      endSample - startSample,
      sampleRate
    );

    for (let i = 0; i < decoded.numberOfChannels; i++) {
      trimmedBuffer.copyToChannel(
        decoded.getChannelData(i).subarray(startSample, endSample),
        i
      );
    }

    const trimmedBlob = await audioBufferToWav(trimmedBuffer);
    const trimmedFile = new File([trimmedBlob], "trimmed-audio.wav", { type: "audio/wav" });

    setAudioURL(URL.createObjectURL(trimmedFile));
    setTrimRange([0, trimmedBuffer.duration]);
    setIsTrimMode(false);
  };

  return (
    <>
      {/* ✅ Language Toggle */}
      <div className="d-flex w-100 justify-content-end pe-4">
        <LanguageToggle language={language} handleLanguageChange={handleLanguageChange} />
      </div>

      <BlueTopCard>
      <SubHeading icon={MdMicNone} title={t.title} subtitle={t.subtitle} />
      <div className="upload-container">
        {!selectedFile ? (
  <div
    className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
    onClick={handleUploadAudio}
    onDragOver={(e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(true);
    }}
    onDragLeave={() => setIsDragging(false)}
    onDrop={(e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("audio/")) {
        const audio = document.createElement("audio");
        audio.src = URL.createObjectURL(file);
        audio.onloadedmetadata = () => {
          if (audio.duration > 1800) {
            toast.error(t.errorDuration);
            return;
          }
          setSelectedFile(file);
        };
      } else {
        toast.error("Please drop a valid audio file");
      }
    }}
  >
    <FaCloudUploadAlt size={40} color="#0A0A23" />
    <p className="mt-2">{t.upload}</p>
    <small className="text-muted">Drag & drop or click to upload</small>
  </div>
) : !isTrimMode ? (

          <>
            <audio controls src={audioURL || undefined} className="audio-player" />
            <div className="file-info">
              <p className="file-name">{selectedFile.name}</p>
              <RxCross1 size={20} onClick={handleCancel} style={{ cursor: "pointer" }} />
            </div>
            <Form.Select value={apiLanguage} onChange={(e) => setApiLanguage(e.target.value)} className="language-select">
              <option value="">Choose Language</option>
              <option value="en-US">English</option>
              <option value="fr-CA">French</option>
            </Form.Select>
            <div className="btn-group">
              <Button variant="primary" text={t.trim} onClick={() => setIsTrimMode(true)} />
              <Button variant="primary" text={t.transcribe} onClick={handleGetTranscribe} disabled={!enableTranscribe || !apiLanguage} />
            </div>
          </>
        ) : (
          <>
            <audio ref={audioRef} src={audioURL || undefined} hidden />
            <div className="trim-section">
              <div className="time-labels">
                <span>{formatTime(trimRange[0])}</span>
                <span>{formatTime(trimRange[1])}</span>
              </div>
              <Slider
                range
                min={0}
                max={audioDuration}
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
            <div className="btn-group">
              {!isPlaying ? (
                <Button variant="primary" text={t.play} icon={FaPlay} onClick={playAudio} />
              ) : (
                <Button variant="primary" text={t.pause} icon={FaPause} onClick={pauseAudio} />
              )}
              <Button variant="primary" text={t.save} icon={FaSave} onClick={applyTrim} />
              <Button variant="primary" text={t.cancel} icon={FaTimes} onClick={() => setIsTrimMode(false)} />
            </div>
          </>
        )}
      </div>

      {isLoading && ReactDOM.createPortal(
        <div
          className="overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            background: 'rgba(255,255,255,0.8)',
            zIndex: 9999
          }}
          onClick={() => {
            console.log("Overlay clicked, showBackgroundMessage:", showBackgroundMessage);
          }}
        >
          {(() => {
            console.log("Rendering overlay - showBackgroundMessage:", showBackgroundMessage, "isLoading:", isLoading);
            return showBackgroundMessage;
          })() ? (
            <div style={{
              textAlign: "center",
              padding: "30px",
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              maxWidth: "500px"
            }}>
              <div style={{ fontSize: "20px", fontWeight: "600", marginBottom: "20px", color: "#28a745" }}>
                ✓ Transcription Started
              </div>
              <div style={{ fontSize: "15px", lineHeight: "1.7", marginBottom: "20px", color: "#555" }}>
                Your audio is being processed in the background.
                <br />
                This may take 10-20 minutes for large files.
              </div>
              <div style={{ fontSize: "14px", fontStyle: "italic", color: "#888", paddingTop: "15px", borderTop: "1px solid #eee" }}>
                You can close this window and continue working.
                <br />
                We'll notify you when the transcription is ready.
              </div>
            </div>
          ) : (
            <>
              <Spinner animation="border" role="status" style={{ color: "#0A0A23" }} />
              <p className="ms-2 m-0 p-0 loading-text">{loadingText || t.processing}</p>
            </>
          )}
        </div>,
        document.body
      )}

      {/* ✅ Responsive Styles */}
      <style>
        {`
        .upload-container {
          padding: 1.5rem;
          width: 75%;
          margin: auto;
          text-align: center;
          display:flex;
          justify-content: center;
          align-items: center;
          flex-direction:column;
         
        }
        .audio-player {
          width: 80%;
          margin-bottom: 0.75rem;
        }
        .file-info {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 1rem;
          word-break: break-word;
        }
        .file-name {
          font-size: 0.95rem;
          margin: 0;
          text-align: center;
          max-width: 100%;
        }
        .language-select {
          max-width: 300px;
          margin: 0 auto 1rem;
          width: 100%;
        }
       .btn-group {
  display: flex;
  flex-wrap: nowrap; /* prevent wrapping on desktop */
  gap: 0.5rem;
  justify-content: center;
  flex-direction: row; /* ensure horizontal layout */
}

        .trim-section {
          margin-bottom: 1rem;
            width: 100%; 
        }
        .time-labels {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
        }
        .overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255,255,255,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          z-index: 1050;
        }
          .upload-dropzone {
  border: 2px dashed #0A0A23;
  border-radius: 10px;
  padding: 2rem;
  width: 80%;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  transition: all 0.3s ease;
}

.upload-dropzone.dragging {
  background-color: #e6f4fa;
  border-color: #2b8bb4;
}

.upload-dropzone:hover {
  background-color: #f0faff;
}


        /* ✅ Responsive tweaks */
        @media (max-width: 768px) {
          .upload-container {
            width: 75%;
            padding: 1rem;
          }
          .file-name {
            font-size: 0.85rem;
          }
          .language-select {
            font-size: 0.9rem;
            max-width: 100%;
          }
          .btn-group button {
            flex: 1 1 45%;
          }
        }
        @media (max-width: 480px) {
          .upload-container {
            width: 100%;
            padding: 0.75rem;
          }
          .btn-group {
            flex-wrap:wrap;
            gap: 0.6rem;
          }
          .time-labels {
            font-size: 0.8rem;
          }
          .file-name {
            font-size: 0.8rem;
          }
          .loading-text {
            font-size: 0.85rem;
          }
        }
        `}
      </style>
    </BlueTopCard>
</>    

  );
};

export default UploadComponent;
