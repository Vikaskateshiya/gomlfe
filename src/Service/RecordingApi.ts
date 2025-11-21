import { useRef, RefObject } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setTranscription, setAudioId } from "../store/slices/audioInfoSlice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AuthService from "./AuthService";
import patientApiService from "./PatientApi";

interface RecordingApiReturn {
  start: () => Promise<boolean>;
  pause: (shouldPause: boolean) => void;
  stop: (quietMs?: number) => Promise<boolean>;
  uploadTranslateAudio: () => Promise<boolean>;
}

export const useRecordingApi = (
  wsUrl: string,
  name: string,
  provider: string
): RecordingApiReturn => {
  const dispatch = useAppDispatch();
  const audioInfo = useAppSelector((state) => state.audioInfo);
  const audioId = audioInfo.audioId;

  const socketRef: RefObject<WebSocket | null> = useRef<WebSocket | null>(null);
  const audioContextRef: RefObject<AudioContext | null> =
    useRef<AudioContext | null>(null);
  const workletNodeRef: RefObject<AudioWorkletNode | null> =
    useRef<AudioWorkletNode | null>(null);
  const sourceRef: RefObject<MediaStreamAudioSourceNode | null> =
    useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef: RefObject<MediaStream | null> = useRef<MediaStream | null>(
    null
  );

  const recordedChunksRef = useRef<ArrayBuffer[]>([]);
  const finalAudioBlobRef = useRef<Blob | null>(null);
  const audioIdRef = useRef<string | null>(null); // Store audio_id in ref for synchronous access
  const accumulatedFinalRef = useRef<string>(""); // Track accumulated final transcription

  const isRecordingRef = useRef<boolean>(false);
  const isPausedRef = useRef<boolean>(false);
  const lastMessageTimeRef = useRef<number>(Date.now());

  const start = async (): Promise<boolean> => {
    if (isRecordingRef.current) {
      toast.info("Recording already in progress");
      return false;
    }

    // Reset audio_id and accumulated transcription for new recording session
    audioIdRef.current = null;
    accumulatedFinalRef.current = "";
    // Also reset Redux state
    dispatch(setTranscription({ final: "", partial: "" }));

    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      audioContextRef.current = new AudioContext({ sampleRate: 16000 });

      await audioContextRef.current.audioWorklet.addModule(
        "/RecorderWorklet.js"
      );

      sourceRef.current = audioContextRef.current.createMediaStreamSource(
        streamRef.current
      );
      workletNodeRef.current = new AudioWorkletNode(
        audioContextRef.current,
        "recorder-worklet"
      );

      recordedChunksRef.current = [];

      // Validate WebSocket URL
      if (!wsUrl || wsUrl.includes("undefined")) {
        console.error("Invalid WebSocket URL:", wsUrl);
        toast.error("WebSocket URL is not configured properly");
        return false;
      }

      return new Promise<boolean>((resolve, reject) => {
        socketRef.current = new WebSocket(wsUrl);

        socketRef.current!.onopen = () => {
          const payload = {
            type: "metadata",
            doctor_name: provider,
            patient_name: name,
          };
          socketRef.current!.send(JSON.stringify(payload));

          // 🔹 Capture PCM chunks from AudioWorklet
          workletNodeRef.current!.port.onmessage = (event: MessageEvent) => {
            const arrayBuffer = event.data as ArrayBuffer;
            if (arrayBuffer && !isPausedRef.current) {
              if (socketRef.current?.readyState === WebSocket.OPEN) {
                socketRef.current.send(arrayBuffer);
              }

              recordedChunksRef.current.push(arrayBuffer);
            }
          };

          // 🔹 Handle transcription updates
          socketRef.current!.onmessage = (event: MessageEvent) => {
            try {
              lastMessageTimeRef.current = Date.now();
              const data = JSON.parse(event.data as string) as {
                audio_id?: string;
                transcript?: string;
                is_partial?: boolean;
              };

              if (data.audio_id) {
                audioIdRef.current = data.audio_id; // Store in ref for synchronous access
                dispatch(setAudioId(data.audio_id)); // Also update Redux store for other components
              }

              const transcript = data.transcript;
              const isPartial = data.is_partial;
              if (!transcript) return;

              // Use ref to track accumulated final text (more reliable than Redux state)
              const currentFinal = accumulatedFinalRef.current;

              if (isPartial) {
                // For partial transcripts, keep final and update partial
                // We'll show final + partial together in real-time
                dispatch(
                  setTranscription({
                    final: currentFinal,
                    partial: transcript,
                  })
                );
                // Log partial transcription
                const fullText =
                  currentFinal +
                  (transcript ? (currentFinal ? " " : "") + transcript : "");
                // console.log("📝 [Partial Transcription]:", transcript);
                // console.log("📝 [Accumulated Final (from ref)]:", currentFinal);
                // console.log("📝 [Full Text (Final + Partial)]:", fullText);
              } else {
                // For final transcripts, append to final and clear partial
                // The transcript from server is the new chunk to append
                const accumulatedFinal =
                  currentFinal +
                  (transcript ? (currentFinal ? " " : "") + transcript : "");

                // Update ref with accumulated final
                accumulatedFinalRef.current = accumulatedFinal;

                dispatch(
                  setTranscription({
                    final: accumulatedFinal,
                    partial: "",
                  })
                );
                // Log final transcription
                // console.log("✅ [Final Transcription Chunk]:", transcript);
                // console.log(
                //   "✅ [Accumulated Final (updated in ref)]:",
                //   accumulatedFinal
                // );
                // console.log(
                //   "✅ [Full Transcription Length]:",
                //   accumulatedFinal.length,
                //   "characters"
                // );
              }
            } catch (error) {
              console.error("Error parsing transcription:", error);
              toast.warn("Received non-JSON transcription data");
              // Use ref for accumulation
              const currentFinal = accumulatedFinalRef.current;
              const newFinal = currentFinal + (event.data as string) + " ";
              accumulatedFinalRef.current = newFinal;
              dispatch(
                setTranscription({
                  final: newFinal,
                  partial: audioInfo.transcription.partial,
                })
              );
            }
          };

          sourceRef.current!.connect(workletNodeRef.current!);

          isRecordingRef.current = true;
          toast.success("Recording started");
          resolve(true);
        };

        socketRef.current!.onerror = (err: Event) => {
          console.error("WebSocket error:", err);
          console.error("WebSocket error details:", {
            type: err.type,
            target: err.target,
            readyState: socketRef.current?.readyState,
          });
          toast.error("WebSocket connection failed");
          reject(err);
        };
      });
    } catch (err) {
      console.error("Error starting recording:", err);
      toast.error("Mic permission denied or setup failed");
      forceStop();
      return false;
    }
  };

  const pause = (shouldPause: boolean): void => {
    if (!isRecordingRef.current) return;
    isPausedRef.current = shouldPause;
    toast.info(shouldPause ? "Recording paused" : "Recording resumed");
  };

  const forceStop = (): void => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.close();
    }

    [sourceRef, workletNodeRef, streamRef].forEach((ref) => {
      if (ref.current) {
        if (
          "disconnect" in ref.current &&
          typeof ref.current.disconnect === "function"
        ) {
          ref.current.disconnect();
        }
        (ref as any).current = null;
      }
    });

    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close();
    }

    audioContextRef.current = null;
    isRecordingRef.current = false;
    isPausedRef.current = false;
    // Don't reset accumulatedFinalRef here - keep it for display after recording stops
  };

  const stop = async (quietMs: number = 5000): Promise<boolean> => {
    if (!isRecordingRef.current) return false;

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      if (audioContextRef.current.state !== "closed") {
        await audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }

    isRecordingRef.current = false;
    isPausedRef.current = false;

    return new Promise<boolean>((resolve, reject) => {
      const checkInterval = 200;
      const check = async (): Promise<void> => {
        const timeSinceLastMsg = Date.now() - lastMessageTimeRef.current;
        if (timeSinceLastMsg >= quietMs) {
          forceStop();
          toast.success("Recording stopped");

          const worker = new Worker("/wavEncoderWorker.js");
          worker.postMessage({
            buffers: recordedChunksRef.current,
            sampleRate: 16000,
          });

          worker.onmessage = async (e: MessageEvent) => {
            finalAudioBlobRef.current = e.data as Blob;
            try {
              await uploadTranslateAudio();
              resolve(true);
            } catch (err) {
              console.error("Error uploading audio:", err);
              reject(err);
            } finally {
              worker.terminate();
            }
          };
        } else {
          setTimeout(check, checkInterval);
        }
      };
      check();
    });
  };

  const uploadTranslateAudio = async (): Promise<boolean> => {
    if (!finalAudioBlobRef.current) {
      toast.error("No audio to upload!");
      return false;
    }

    const audioFile = new File([finalAudioBlobRef.current], "recording.wav", {
      type: "audio/wav",
    });

    try {
      // Use audioIdRef for synchronous access (audioId state might not be updated yet)
      const currentAudioId = audioIdRef.current || audioId;

      if (!currentAudioId) {
        toast.error("Session ID not available. Please try again.");
        return false;
      }

      const formData = new FormData();
      formData.append("file", audioFile);
      formData.append("audio_id", currentAudioId);

      const token = AuthService.getToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // Use VITE_API_BASE_URL if defined (Docker: '/v1'), otherwise use VITE_BASE_URL (Local dev: 'http://localhost:8000')
      const apiBase = import.meta.env.VITE_API_BASE_URL
        ? import.meta.env.VITE_API_BASE_URL
        : (import.meta.env.VITE_BASE_URL || "http://localhost:8000") + "/v1";

      const response = await fetch(`${apiBase}/audio/store`, {
        method: "POST",
        headers,
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");
      await response.json();
      toast.success("Audio uploaded successfully!");

      // Update patient information if available
      if (name || provider) {
        try {
          await patientApiService.updatePatientInfo(currentAudioId, {
            patient_name: name,
            doctor_name: provider,
          });
        } catch (err: any) {
          console.error("Failed to update patient information:", err);
          // Don't fail the upload if patient info update fails
        }
      }

      return true;
    } catch (error) {
      console.error("Error uploading audio:", error);
      toast.error("Failed to upload audio");
      return false;
    }
  };

  return { start, pause, stop, uploadTranslateAudio };
};

function createWavHeader(dataLength: number, sampleRate: number): Uint8Array {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string): void => {
    for (let i = 0; i < str.length; i++)
      view.setUint8(offset + i, str.charCodeAt(i));
  };

  const numChannels = 1;
  const bitsPerSample = 16;

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
  view.setUint16(32, numChannels * (bitsPerSample / 8), true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, "data");
  view.setUint32(40, dataLength, true);

  return new Uint8Array(buffer);
}
