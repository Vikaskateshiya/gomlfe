import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

// Types
interface SupportRequest {
  subject: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
}

interface SupportResponse {
  id: string;
  message: string;
  [key: string]: any;
}

// For Docker: VITE_API_BASE_URL is set to '/v1', so we use empty baseURL (endpoints already have /v1 prefix)
// For Local dev: VITE_API_BASE_URL is not set, so we use VITE_BASE_URL (e.g., 'http://localhost:8000')
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? '' // Docker: empty baseURL, use relative URLs
  : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000'); // Local dev: full base URL

class SupportApi {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('auth_token');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  /**
   * Submit a support request
   */
  async submitSupportRequest(
    subject: string,
    message: string,
    priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
  ): Promise<SupportResponse> {
    try {
      const response = await this.api.post<SupportResponse>('/v1/support/contact', {
        subject,
        message,
        priority
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting support request:', error);
      const axiosError = error as AxiosError<{ detail?: string }>;
      // Extract error message from response if available
      const errorMessage = axiosError.response?.data?.detail || 'Failed to submit support request. Please try again later.';
      throw new Error(errorMessage);
    }
  }
}

export default new SupportApi();
