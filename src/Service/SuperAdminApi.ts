import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

// Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  organization_id?: string;
  organization_name?: string;
  created_at: string;
  [key: string]: any;
}

export interface Organization {
  id: string;
  name: string;
  slug?: string;
  created_at: string;
  user_count?: number;
  active_user_count?: number;
  admin_count?: number;
  is_active?: boolean;
  [key: string]: any;
}

interface QueryParams {
  limit?: number;
  offset?: number;
  search?: string;
  [key: string]: any;
}

interface UsersResponse {
  users: User[];
  total: number;
  limit: number;
  offset: number;
}

export interface OrganizationsResponse {
  organizations: Organization[];
  total: number;
  limit: number;
  offset: number;
}

// For Docker: VITE_API_BASE_URL is set to '/v1', so we use empty baseURL (endpoints already have /v1 prefix)
// For Local dev: VITE_API_BASE_URL is not set, so we use VITE_BASE_URL (e.g., 'http://localhost:8000')
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? '' // Docker: empty baseURL, use relative URLs
  : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000'); // Local dev: full base URL

class SuperAdminApi {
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
   * Get all users across all organizations
   */
  async getAllUsers(params: QueryParams = {}): Promise<UsersResponse> {
    try {
      const response = await this.api.get<UsersResponse>('/v1/super-admin/users', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw error;
    }
  }

  /**
   * Get user details by ID
   */
  async getUserDetails(userId: string): Promise<User> {
    try {
      const response = await this.api.get<User>(`/v1/super-admin/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  }

  /**
   * Update user role
   */
  async updateUserRole(userId: string, role: string): Promise<User> {
    try {
      const response = await this.api.put<User>(`/v1/super-admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }

  /**
   * Update user status (activate/deactivate)
   */
  async updateUserStatus(userId: string, isActive: boolean): Promise<User> {
    try {
      const response = await this.api.put<User>(`/v1/super-admin/users/${userId}/status`, { is_active: isActive });
      return response.data;
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  }

  /**
   * Get all organizations
   */
  async getAllOrganizations(params: QueryParams = {}): Promise<OrganizationsResponse> {
    try {
      const response = await this.api.get<OrganizationsResponse>('/v1/super-admin/organizations', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching organizations:', error);
      throw error;
    }
  }

  /**
   * Get users in a specific organization
   */
  async getOrganizationUsers(orgId: string, params: QueryParams = {}): Promise<UsersResponse> {
    try {
      const response = await this.api.get<UsersResponse>(`/v1/super-admin/organizations/${orgId}/users`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching organization users:', error);
      throw error;
    }
  }

  /**
   * Get platform-wide analytics
   */
  async getPlatformAnalytics(): Promise<any> {
    try {
      const response = await this.api.get('/v1/super-admin/analytics/platform');
      return response.data;
    } catch (error) {
      console.error('Error fetching platform analytics:', error);
      throw error;
    }
  }

  /**
   * Get registration trends
   */
  async getRegistrationTrends(days: number = 30): Promise<any> {
    try {
      const response = await this.api.get('/v1/super-admin/analytics/registrations', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching registration trends:', error);
      throw error;
    }
  }

  /**
   * Get organization metrics
   */
  async getOrganizationMetrics(): Promise<any> {
    try {
      const response = await this.api.get('/v1/super-admin/analytics/organizations');
      return response.data;
    } catch (error) {
      console.error('Error fetching organization metrics:', error);
      throw error;
    }
  }
}

export default new SuperAdminApi();
