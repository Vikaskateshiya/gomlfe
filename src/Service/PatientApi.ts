import { AxiosInstance, AxiosError } from "axios";
import AuthService from "./AuthService";

// Types
export interface Patient {
  id?: string;
  patient_name?: string;
  patient_dob?: string;
  patient_gender?: string;
  patient_age?: number;
  patient_mrn?: string;
  patient_phone?: string;
  patient_email?: string;
  patient_address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  medical_history?: string;
  allergies?: string;
  medications?: string;
  [key: string]: any;
}

interface PatientQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
}

export interface PatientListResponse {
  patients: Patient[];
  total: number;
  limit: number;
  offset: number;
}

interface PatientInfo {
  patient_name?: string;
  patient_dob?: string;
  patient_gender?: string;
  patient_age?: number;
  patient_mrn?: string;
  doctor_name?: string;
  [key: string]: any;
}

class PatientApiService {
  private api: AxiosInstance;

  constructor() {
    // Uses AuthService.api which has the correct baseURL configured
    this.api = (AuthService as any).api;
  }

  /**
   * Get all patients for the current organization
   */
  async getPatients(
    params: PatientQueryParams = {}
  ): Promise<PatientListResponse> {
    try {
      const response = await this.api.get<PatientListResponse | Patient[]>(
        "/v1/patients/",
        { params }
      );
      // console.log('PatientApi - Raw response:', response);
      // console.log('PatientApi - Response data:', response.data);

      // Handle case where API returns array directly instead of wrapped object
      if (Array.isArray(response.data)) {
        console.log(
          "PatientApi - Response is array, wrapping in PatientListResponse"
        );
        return {
          patients: response.data,
          total: response.data.length,
          limit: params.limit || response.data.length,
          offset: params.offset || 0,
        };
      }

      // Normal case: response is already PatientListResponse
      return response.data as PatientListResponse;
    } catch (error) {
      console.error("Error fetching patients:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Get a specific patient by ID
   */
  async getPatient(patientId: string | number): Promise<Patient> {
    try {
      const response = await this.api.get<Patient>(`/v1/patients/${patientId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching patient:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Create a new patient
   */
  async createPatient(patientData: Partial<Patient>): Promise<Patient> {
    try {
      const response = await this.api.post<Patient>(
        "/v1/patients/",
        patientData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating patient:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Update an existing patient
   */
  async updatePatient(
    patientId: string | number,
    patientData: Partial<Patient>
  ): Promise<Patient> {
    try {
      const response = await this.api.put<Patient>(
        `/v1/patients/${patientId}`,
        patientData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating patient:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Delete a patient
   */
  async deletePatient(patientId: string | number): Promise<void> {
    try {
      await this.api.delete(`/v1/patients/${patientId}`);
    } catch (error) {
      console.error("Error deleting patient:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Update patient information for an audio file
   */
  async updatePatientInfo(
    audioId: string,
    patientInfo: PatientInfo
  ): Promise<any> {
    try {
      const response = await this.api.put(
        `/v1/audio/${audioId}/patient-info`,
        patientInfo
      );
      return response.data;
    } catch (error) {
      console.error("Error updating patient info:", error);
      throw this.handleError(error as AxiosError);
    }
  }

  private handleError(error: AxiosError): Error {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const errorData = error.response.data as {
        detail?: string | Array<{ loc?: string[]; msg?: string }>;
        message?: string;
      };

      let message = error.response.statusText;

      // Try to extract meaningful error message
      if (errorData) {
      // Handle validation errors (422)
        if (error.response.status === 422 && errorData.detail) {
        if (Array.isArray(errorData.detail)) {
          // Pydantic validation errors
          const validationErrors = errorData.detail
            .map(
              (err) =>
                `${err.loc ? err.loc.join(".") : "field"}: ${
                  err.msg || "Invalid value"
                }`
            )
            .join(", ");
            message = validationErrors;
        } else if (typeof errorData.detail === "string") {
            // Check if it's not just a language code (like "fr", "en")
            if (errorData.detail.length > 2 || !/^[a-z]{2}$/i.test(errorData.detail)) {
              message = errorData.detail;
        }
      }
        } else if (errorData.message && typeof errorData.message === "string") {
          message = errorData.message;
        } else if (errorData.detail && typeof errorData.detail === "string") {
          // Check if it's not just a language code
          if (errorData.detail.length > 2 || !/^[a-z]{2}$/i.test(errorData.detail)) {
            message = errorData.detail;
          }
        }
      }

      return new Error(message);
    } else if (error.request) {
      // The request was made but no response was received
      return new Error("Network Error: No response from server.");
    } else {
      // Something happened in setting up the request that triggered an Error
      return new Error(`Error: ${error.message}`);
    }
  }
}

const patientApiService = new PatientApiService();

// Export individual functions for convenience
export const getPatients = (
  params?: PatientQueryParams
): Promise<PatientListResponse> => patientApiService.getPatients(params);

export const getPatient = (patientId: string | number): Promise<Patient> =>
  patientApiService.getPatient(patientId);

export const createPatient = (
  patientData: Partial<Patient>
): Promise<Patient> => patientApiService.createPatient(patientData);

export const updatePatient = (
  patientId: string | number,
  patientData: Partial<Patient>
): Promise<Patient> => patientApiService.updatePatient(patientId, patientData);

export const deletePatient = (patientId: string | number): Promise<void> =>
  patientApiService.deletePatient(patientId);

export const updatePatientInfo = (
  audioId: string,
  patientInfo: PatientInfo
): Promise<any> => patientApiService.updatePatientInfo(audioId, patientInfo);

export default patientApiService;
