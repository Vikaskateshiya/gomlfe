import { AxiosInstance, AxiosError } from 'axios';
import AuthService from "./AuthService";

// Types
export interface Session {
  id: string;
  audio_id: string;
  patient_name?: string;
  doctor_name?: string;
  created_at: string;
  duration_seconds?: number;
  status: string;
  original_filename?: string;
  notes?: string;
  note_status?: string;
  note_signed_by?: string;
  note_signed_at?: string;
  doctor_patient_transcript?: string;
  transcription?: string;
  patient_dob?: string;
  patient_age?: number;
  patient_gender?: string;
  patient_mrn?: string;
  consent_obtained?: boolean;
  consent_timestamp?: string;
  transcript_edited?: boolean;
  transcript_edited_by?: string;
  transcript_edited_at?: string;
  [key: string]: any;
}

interface SessionQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
}

interface SessionListResponse {
  sessions: Session[];
  total: number;
  limit: number;
  offset: number;
}

export interface FormattedSession {
  id: string;
  audio_id: string;
  patientName: string;
  doctorName: string;
  created_at: string;
  date: string;
  time: string;
  duration: string;
  status: string;
  originalFilename?: string;
  notes?: string;
  note_status?: string;
  note_signed_by?: string;
  note_signed_at?: string;
}

class SessionApiService {
  private api: AxiosInstance;

  constructor() {
    // Uses AuthService.api which has the correct baseURL configured
    this.api = (AuthService as any).api;
  }

  /**
   * Get user's session history for timeline
   */
  async getSessions(params: SessionQueryParams = {}): Promise<SessionListResponse> {
    try {
      const { limit = 20, offset = 0, search } = params;
      
      // Debug authentication status
      const token = AuthService.getToken();
      const isAuth = AuthService.isAuthenticated();
      console.log('SessionApi Debug:', {
        hasToken: !!token,
        isAuthenticated: isAuth,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
        params: { limit, offset, search }
      });
      
      const requestParams: Record<string, any> = { limit, offset };
      if (search) {
        requestParams.search = search;
      }
      
      const response = await this.api.get<SessionListResponse>('/v1/sessions/list', {
        params: requestParams
      });
      
      return response.data;
    } catch (error) {
      console.error('Error fetching sessions:', error);
      const axiosError = error as AxiosError;
      console.error('Error details:', {
        status: axiosError.response?.status,
        statusText: axiosError.response?.statusText,
        data: axiosError.response?.data,
        headers: axiosError.response?.headers
      });
      throw this.handleError(axiosError);
    }
  }

  /**
   * Get a specific session by audio_id
   */
  async getSessionByAudioId(audioId: string): Promise<Session> {
    try {
      const response = await this.api.get<Session>(`/v1/sessions/${audioId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching session ${audioId}:`, error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Delete a session by audio_id
   */
  async deleteSession(audioId: string): Promise<any> {
    try {
      const response = await this.api.delete(`/v1/sessions/${audioId}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting session ${audioId}:`, error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Format session data for timeline display
   */
  formatSessionForTimeline(session: Session): FormattedSession {
    const createdDate = new Date(session.created_at);

    return {
      id: session.id,
      audio_id: session.audio_id,
      patientName: session.patient_name || 'Unknown Patient',
      doctorName: session.doctor_name || 'Unknown Doctor',
      created_at: session.created_at, // Keep original timestamp for accurate date calculations
      date: createdDate.toISOString().split('T')[0], // YYYY-MM-DD
      time: createdDate.toTimeString().split(' ')[0].slice(0, 5), // HH:MM
      duration: session.duration_seconds
        ? session.duration_seconds >= 60
          ? `${Math.round(session.duration_seconds / 60)} min`
          : `${Math.round(session.duration_seconds)} sec`
        : 'Unknown',
      status: session.status,
      originalFilename: session.original_filename,
      notes: session.notes,
      note_status: session.note_status,
      note_signed_by: session.note_signed_by,
      note_signed_at: session.note_signed_at
    };
  }

  /**
   * Get sessions formatted for timeline
   */
  async getFormattedSessions(params: SessionQueryParams = {}): Promise<FormattedSession[]> {
    try {
      const response = await this.getSessions(params);
      return response.sessions.map(session => this.formatSessionForTimeline(session));
    } catch (error) {
      console.error('Error fetching formatted sessions:', error);
      throw error;
    }
  }

  /**
   * Handle API errors
   */
  private handleError(error: AxiosError): Error {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      const errorData = data as { detail?: string; message?: string };
      return new Error(`API Error ${status}: ${errorData?.detail || errorData?.message || 'Unknown error'}`);
    } else if (error.request) {
      // Request was made but no response received
      return new Error('Network error: No response from server');
    } else {
      // Something else happened
      return new Error(`Request error: ${error.message}`);
    }
  }
}

// Create singleton instance
const sessionApiService = new SessionApiService();

// Export both the class and instance
export default SessionApiService;
export { sessionApiService };

// Convenience functions
export const getSessions = (params?: SessionQueryParams): Promise<SessionListResponse> => 
  sessionApiService.getSessions(params);

export const getFormattedSessions = (params?: SessionQueryParams): Promise<FormattedSession[]> => 
  sessionApiService.getFormattedSessions(params);

export const getSessionByAudioId = (audioId: string): Promise<Session> => 
  sessionApiService.getSessionByAudioId(audioId);

export const deleteSession = (audioId: string): Promise<any> => 
  sessionApiService.deleteSession(audioId);

// Debug function to check authentication status
export const debugAuthStatus = () => {
  const token = AuthService.getToken();
  const refreshToken = AuthService.getRefreshToken();
  const user = AuthService.getUser();
  const isAuth = AuthService.isAuthenticated();
  const isExpired = token ? AuthService.isTokenExpired(token) : 'No token';
  
  console.log('=== AUTHENTICATION DEBUG ===');
  console.log('Token exists:', !!token);
  console.log('Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
  console.log('Token expired:', isExpired);
  console.log('Refresh token exists:', !!refreshToken);
  console.log('User data exists:', !!user);
  console.log('Is authenticated:', isAuth);
  console.log('User data:', user);
  console.log('===========================');
  
  return {
    hasToken: !!token,
    tokenExpired: isExpired,
    hasRefreshToken: !!refreshToken,
    hasUser: !!user,
    isAuthenticated: isAuth,
    user
  };
};

// Test function to manually test the sessions API
export const testSessionsAPI = async (): Promise<SessionListResponse> => {
  console.log('=== TESTING SESSIONS API ===');
  try {
    const result = await getSessions({ limit: 5, offset: 0 });
    console.log('Sessions API test successful:', result);
    return result;
  } catch (error) {
    console.error('Sessions API test failed:', error);
    throw error;
  }
};
