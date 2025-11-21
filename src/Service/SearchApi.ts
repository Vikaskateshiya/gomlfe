import { AxiosInstance, AxiosError } from 'axios';
import AuthService from "./AuthService";
import { getFormattedSessions, FormattedSession } from "./SessionApi";
import { getPatients, PatientListResponse } from "./PatientApi";

export interface SearchResults {
  sessions: FormattedSession[];
  patients: any[];
  notes: FormattedSession[];
  total: number;
}

class SearchApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = (AuthService as any).api;
  }

  /**
   * Search across all types (Sessions, Patients, Notes)
   */
  async searchAll(query: string, limit: number = 10): Promise<SearchResults> {
    if (!query || query.trim() === "") {
      return {
        sessions: [],
        patients: [],
        notes: [],
        total: 0
      };
    }

    try {
      const [sessions, patients, notes] = await Promise.all([
        this.searchSessions(query, limit),
        this.searchPatients(query, limit),
        this.searchNotes(query, limit)
      ]);

      return {
        sessions: sessions || [],
        patients: patients || [],
        notes: notes || [],
        total: (sessions?.length || 0) + (patients?.length || 0) + (notes?.length || 0)
      };
    } catch (error) {
      console.error("Error in searchAll:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Search sessions by patient name, doctor name, or notes content
   */
  async searchSessions(query: string, limit: number = 10): Promise<FormattedSession[]> {
    if (!query || query.trim() === "") {
      return [];
    }

    try {
      const sessions = await getFormattedSessions({ 
        limit, 
        offset: 0,
        search: query.trim()
      });
      return sessions;
    } catch (error) {
      console.error("Error searching sessions:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Search patients by name, MRN, or email
   */
  async searchPatients(query: string, limit: number = 10): Promise<any[]> {
    if (!query || query.trim() === "") {
      return [];
    }

    try {
      const response = await getPatients({ 
        limit, 
        offset: 0,
        search: query.trim()
      });
      return response.patients || [];
    } catch (error) {
      console.error("Error searching patients:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Search within SOAP notes content
   * This searches sessions that have notes containing the query
   */
  async searchNotes(query: string, limit: number = 10): Promise<FormattedSession[]> {
    if (!query || query.trim() === "") {
      return [];
    }

    try {
      // Use backend search which already includes notes content
      // Filter to only return sessions that have notes
      const sessions = await getFormattedSessions({ 
        limit: limit * 2, // Get more to ensure we have enough with notes
        offset: 0,
        search: query.trim()
      });

      // Filter sessions that have notes containing the query
      const queryLower = query.toLowerCase();
      const matchingSessions = sessions
        .filter(session => {
          if (!session.notes) return false;
          return session.notes.toLowerCase().includes(queryLower);
        })
        .slice(0, limit);

      return matchingSessions;
    } catch (error) {
      console.error("Error searching notes:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Handle API errors
   */
  private handleError(error: AxiosError): Error {
    if (error.response) {
      const { status, data } = error.response;
      const errorData = data as { detail?: string; message?: string };
      return new Error(`API Error ${status}: ${errorData?.detail || errorData?.message || "Unknown error"}`);
    } else if (error.request) {
      return new Error("Network error: No response from server");
    } else {
      return new Error(`Request error: ${error.message}`);
    }
  }
}

// Create singleton instance
const searchApiService = new SearchApiService();

// Export both the class and instance
export default SearchApiService;
export { searchApiService };

// Convenience functions
export const searchAll = (query: string, limit?: number): Promise<SearchResults> => 
  searchApiService.searchAll(query, limit);

export const searchSessions = (query: string, limit?: number): Promise<FormattedSession[]> => 
  searchApiService.searchSessions(query, limit);

export const searchPatients = (query: string, limit?: number): Promise<any[]> => 
  searchApiService.searchPatients(query, limit);

export const searchNotes = (query: string, limit?: number): Promise<FormattedSession[]> => 
  searchApiService.searchNotes(query, limit);
