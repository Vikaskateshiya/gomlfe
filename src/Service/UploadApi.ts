import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AuthService from "./AuthService";

// Types
interface UploadResponse {
  audio_id: string;
  message?: string;
  [key: string]: any;
}

interface TranscriptionResponse {
  audio_id: string;
  status: string;
  message?: string;
  [key: string]: any;
}

interface TranscriptionStatus {
  status: string;
  progress_percentage?: number;
  started_at?: string;
  completed_at?: string;
  error_message?: string;
  transcript?: string;
  [key: string]: any;
}

// Helper to get API base URL (Docker: '/v1', Local dev: 'http://localhost:8000/v1')
const getApiBase = (): string => {
  return import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000') + '/v1';
};

export async function uploadAudio(file: File): Promise<UploadResponse> {
  try {
    const audioform = new FormData();
    audioform.append("file", file);

    const token = AuthService.getToken();
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const uploadUrl = `${getApiBase()}/audio/upload`;
    console.log("🎵 Upload API Debug:", {
      url: uploadUrl,
      apiBase: getApiBase(),
      hasToken: !!token,
      fileSize: file.size,
      fileType: file.type
    });

    const response = await fetch(
      uploadUrl,
      {
        method: "POST",
        headers,
        body: audioform,
      }
    );

    console.log("🎵 Upload Response:", {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      ok: response.ok
    });

    if (!response.ok) {
      const responseText = await response.text();
      console.log("🎵 Upload Error Response (first 500 chars):", responseText.substring(0, 500));

      let errorData: { message?: string };
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: `Server returned HTML error page (${response.status})` };
      }
      toast.error(`Upload failed: ${errorData.message || response.statusText}`);
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json() as UploadResponse;
    // Don't show toast here - let the calling component handle it
    return data;
  } catch (error) {
    toast.error("Error uploading audio. Please try again.");
    console.error("Upload error:", error);
    throw error;
  }
}

export const transcribeAudio = async (audioId: string, language: string): Promise<TranscriptionResponse> => {
  try {
    const token = AuthService.getToken();
    const headers: Record<string, string> = {};
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${getApiBase()}/transcribe/raw?audio_id=${audioId}&language_code=${language}`,
      { headers }
    );

    if (!response.ok) {
      const data = await response.json() as { message?: string };
      toast.error(`Transcription failed: ${data.message || response.statusText}`);
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    toast.success("Transcription started");
    return response.json() as Promise<TranscriptionResponse>;
  } catch (error) {
    toast.error("Error starting transcription");
    console.error("Transcription error:", error);
    throw error;
  }
};

export const getClaudeTranscription = async (
  audioId: string,
  language: string,
  name: string,
  provider: string
): Promise<TranscriptionResponse> => {
  const url = `${getApiBase()}/transcribe/diarization`;

  const payload = {
    audio_id: audioId,
    language_code: language,
    doctor_name: provider,
    patient_name: name,
  };

  console.log("🌐 API: getClaudeTranscription called");
  console.log("   URL:", url);
  console.log("   Payload:", payload);

  try {
    const token = AuthService.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    console.log("📡 API: Making fetch request to", url);

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    console.log("📡 API: Response received - status:", response.status, "ok:", response.ok);

    if (!response.ok) {
      const data = await response.json().catch(() => ({})) as { detail?: string; message?: string };
      console.error("❌ API: Non-OK response:", { status: response.status, data });
      throw new Error(
        `HTTP error! Status: ${response.status}, Message: ${data.detail || data.message || "Unknown error"}`
      );
    }

    const responseData = await response.json() as TranscriptionResponse;
    console.log("✅ API: Response data:", responseData);
    return responseData;
  } catch (error) {
    console.error("❌ API: Claude transcription error:", error);
    throw error;
  }
};

/**
 * Poll for transcription status
 * Returns status object with: status, progress_percentage, started_at, completed_at, error_message, transcript
 */
export const getTranscriptionStatus = async (audioId: string): Promise<TranscriptionStatus> => {
  try {
    const token = AuthService.getToken();
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${getApiBase()}/transcribe/status/${audioId}`,
      { headers }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({})) as { detail?: string; message?: string };
      throw new Error(
        `HTTP error! Status: ${response.status}, Message: ${data.detail || data.message || "Unknown error"}`
      );
    }

    return response.json() as Promise<TranscriptionStatus>;
  } catch (error) {
    console.error("Get transcription status error:", error);
    throw error;
  }
};

/**
 * Poll for transcription completion with automatic retries
 * Polls every 5 seconds until status is COMPLETED or FAILED
 */
export const pollTranscriptionStatus = async (
  audioId: string,
  onProgress?: (status: TranscriptionStatus) => void,
  maxAttempts: number = 360
): Promise<TranscriptionStatus> => {
  let attempts = 0;

  const poll = async (): Promise<TranscriptionStatus> => {
    attempts++;

    if (attempts > maxAttempts) {
      throw new Error("Transcription polling timeout - exceeded maximum attempts");
    }

    const status = await getTranscriptionStatus(audioId);

    // Call progress callback if provided
    if (onProgress) {
      onProgress(status);
    }

    // Check if completed or failed
    if (status.status === "COMPLETED" || status.status === "completed") {
      return status;
    }

    if (status.status === "FAILED" || status.status === "failed") {
      throw new Error(status.error_message || "Transcription failed");
    }

    // Wait 5 seconds before next poll
    await new Promise((resolve) => setTimeout(resolve, 5000));

    // Continue polling
    return poll();
  };

  return poll();
};

/**
 * Cancel a transcription job
 */
export const cancelTranscription = async (audioId: string): Promise<any> => {
  try {
    const token = AuthService.getToken();
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${getApiBase()}/transcribe/${audioId}/cancel`,
      {
        method: "DELETE",
        headers
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({})) as { detail?: string; message?: string };
      throw new Error(
        `HTTP error! Status: ${response.status}, Message: ${data.detail || data.message || "Unknown error"}`
      );
    }

    return response.json();
  } catch (error) {
    console.error("Cancel transcription error:", error);
    throw error;
  }
};

export const trimAudio = async (audioId: string, startTime: number, endTime: number): Promise<any> => {
  try {
    const payload = {
      audio_id: audioId,
      start_time: startTime,
      end_time: endTime,
    };

    const token = AuthService.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${getApiBase()}/audio/trim`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const data = await response.json() as { detail?: string; message?: string };
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error("Trim error:", error);
    throw error;
  }
};
