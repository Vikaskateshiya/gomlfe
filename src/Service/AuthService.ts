import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

// Types
interface User {
  id: string;
  email: string;
  full_name: string;
  role?: string;
  [key: string]: any;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  organization_name?: string;
  [key: string]: any;
}

interface ProfileUpdateData {
  full_name?: string;
  email?: string;
  [key: string]: any;
}

interface PasswordResetResponse {
  success: boolean;
  message?: string;
  error?: string;
}

// For Docker: VITE_API_BASE_URL is set to '/v1', so we use empty baseURL (endpoints already have /v1 prefix)
// For Local dev: VITE_API_BASE_URL is not set, so we use VITE_BASE_URL (e.g., 'http://localhost:8000')
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? '' // Docker: empty baseURL, use relative URLs
  : (import.meta.env.VITE_BASE_URL || 'http://localhost:8000'); // Local dev: full base URL

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

class AuthService {
  private api: AxiosInstance;
  private inactivityTimer: NodeJS.Timeout | null = null;
  private warningTimer: NodeJS.Timeout | null = null;
  private readonly INACTIVITY_TIMEOUT = 60 * 60 * 1000; // 60 minutes in milliseconds
  private readonly WARNING_TIMEOUT = 55 * 60 * 1000; // 55 minutes - show warning 5 min before logout
  private warningCallback: (() => void) | null = null;
  private activityHandler: (() => void) | null = null;
  private activityEvents: string[] | null = null;
  private isRefreshingToken: boolean = false;
  private isLoggingOut: boolean = false;
  private refreshTokenPromise: Promise<LoginResponse> | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Initialize inactivity timer
    this.setupInactivityTimer();

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Don't add auth token if we're logging out or if it's a logout/refresh request
        const requestUrl = config.url || '';
        const isLogoutRequest = requestUrl.includes('/auth/logout');
        const isRefreshRequest = requestUrl.includes('/auth/refresh');
        
        // If we're logging out, don't add token and don't retry
        if (this.isLoggingOut || isLogoutRequest) {
          // Clear tokens immediately for logout requests
          if (isLogoutRequest) {
            config.headers = config.headers || {};
            // Don't add Authorization header for logout
          }
          return config;
        }
        
        const token = this.getToken();
        console.log('AuthService Request Interceptor:', {
          url: config.url,
          hasToken: !!token,
          tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
          isExpired: token ? this.isTokenExpired(token) : 'No token',
          isLoggingOut: this.isLoggingOut,
          isRefreshing: this.isRefreshingToken
        });
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle 401 errors globally
    this.api.interceptors.response.use(
      (response) => {
        // Reset inactivity timer on successful API calls
        this.resetInactivityTimer();
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;
        
        console.log('AuthService Response Interceptor:', {
          status: error.response?.status,
          url: originalRequest?.url,
          hasRetry: originalRequest?._retry,
          errorData: error.response?.data
        });
        
        // Check if this is a 401 error
        if (error.response && error.response.status === 401) {
          const requestUrl = originalRequest?.url || '';
          
          // If we're already logging out, don't do anything
          if (this.isLoggingOut) {
            console.log('Already logging out, rejecting request');
            return Promise.reject(error);
          }
          
          // Don't try to refresh token for auth endpoints (login, register, refresh, logout)
          // These endpoints should handle their own errors
          const isAuthEndpoint = requestUrl.includes('/auth/login') || 
                                requestUrl.includes('/auth/register') || 
                                requestUrl.includes('/auth/refresh') ||
                                requestUrl.includes('/auth/logout');
          
          if (isAuthEndpoint) {
            // For login/register, let the error propagate so the component can show toast
            // For refresh/logout endpoint, logout immediately
            if (requestUrl.includes('/auth/refresh') || requestUrl.includes('/auth/logout')) {
              console.log(`${requestUrl.includes('/auth/refresh') ? 'Refresh' : 'Logout'} endpoint returned 401 - tokens invalid/expired, logging out`);
              // Clear tokens immediately and redirect
              this.clearTokensAndRedirect();
              return Promise.reject(error);
            }
            // For login/register, just reject the error so the component can handle it
            return Promise.reject(error);
          }
          
          // For other 401 errors (authenticated endpoints), try to refresh the token (but only once)
          if (!originalRequest._retry && !this.isRefreshingToken) {
            console.log('Handling 401 error - attempting token refresh');
            originalRequest._retry = true;
            
            try {
              // Try to refresh the token (this will handle concurrent requests)
              console.log('Attempting to refresh access token...');
              await this.refreshAccessToken();
              
              // Update the authorization header with new token
              const newToken = this.getToken();
              if (originalRequest.headers && newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
              }
              console.log('Token refreshed, retrying request with new token');
              
              // Retry the original request
              return this.api(originalRequest);
            } catch (refreshError) {
              console.log('Token refresh failed, logging out user:', refreshError);
              // Refresh failed - logout user and redirect
              this.clearTokensAndRedirect();
              return Promise.reject(refreshError);
            }
          } else if (this.isRefreshingToken) {
            // If we're already refreshing, wait for it to complete
            console.log('Token refresh already in progress, waiting...');
            try {
              await this.refreshTokenPromise;
              const newToken = this.getToken();
              if (originalRequest.headers && newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
              }
              return this.api(originalRequest);
            } catch (refreshError) {
              this.clearTokensAndRedirect();
              return Promise.reject(refreshError);
            }
          } else {
            // Already retried, logout
            console.log('Request already retried, logging out');
            this.clearTokensAndRedirect();
            return Promise.reject(error);
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  /**
   * Login user with email and password
   */
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    try {
      const response = await this.api.post<LoginResponse>('/v1/auth/login', {
        email,
        password,
      });
      
      const { access_token, refresh_token, user } = response.data;
      
      // Store tokens and user data in localStorage
      localStorage.setItem('auth_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      // Start inactivity timer
      this.setupInactivityTimer();
      
      return { token: access_token, user };
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Register new user
   */
  async register(userData: RegisterData): Promise<{ token: string; user: User }> {
    try {
      const response = await this.api.post<LoginResponse>('/v1/auth/register', userData);
      
      const { access_token, refresh_token, user } = response.data;
      
      // Store tokens and user data in localStorage
      localStorage.setItem('auth_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      // Start inactivity timer
      this.setupInactivityTimer();
      
      return { token: access_token, user };
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Request password reset by sending OTP code to email
   */
  async requestPasswordReset(email: string, language: string = 'en'): Promise<PasswordResetResponse> {
    try {
      const response = await this.api.post<{ message: string }>('/v1/auth/forgot-password', {
        email,
        language,
      });

      return { success: true, message: response.data.message };
    } catch (error) {
      const axiosError = error as AxiosError<{ detail?: string }>;
      const errorMessage = axiosError.response?.data?.detail || 'Failed to send reset code';
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Verify OTP code and reset password
   */
  async verifyOTPAndReset(email: string, otpCode: string, newPassword: string): Promise<PasswordResetResponse> {
    try {
      const response = await this.api.post<{ message: string }>('/v1/auth/verify-reset-otp', {
        email,
        otp_code: otpCode,
        new_password: newPassword,
      });

      return { success: true, message: response.data.message };
    } catch (error) {
      const axiosError = error as AxiosError<{ detail?: string }>;
      const errorMessage = axiosError.response?.data?.detail || 'Failed to reset password';
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<User> {
    try {
      const token = this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await this.api.get<User>('/v1/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const user = response.data;
      
      // Update stored user data
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      return user;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Update user profile (name and/or email)
   */
  async updateProfile(profileData: ProfileUpdateData): Promise<User> {
    try {
      const response = await this.api.put<User>('/v1/auth/me', profileData);
      const user = response.data;
      
      // Update stored user data
      localStorage.setItem('auth_user', JSON.stringify(user));
      
      return user;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Change user password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    try {
      const response = await this.api.post<{ message: string }>('/v1/auth/me/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(): Promise<LoginResponse> {
    // If already refreshing, return the existing promise
    if (this.isRefreshingToken && this.refreshTokenPromise) {
      console.log('Token refresh already in progress, returning existing promise');
      return this.refreshTokenPromise;
    }

    // Set flag and create promise
    this.isRefreshingToken = true;
    this.refreshTokenPromise = (async () => {
      try {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await this.api.post<LoginResponse>('/v1/auth/refresh', {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token, user } = response.data;

        // Store new tokens and user data
        localStorage.setItem('auth_token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        localStorage.setItem('auth_user', JSON.stringify(user));

        // Reset flags on success
        this.isRefreshingToken = false;
        this.refreshTokenPromise = null;

        return { access_token, refresh_token, user };
      } catch (error) {
        // Reset flags on error
        this.isRefreshingToken = false;
        this.refreshTokenPromise = null;
        
        // If refresh fails, don't call logout here (let the interceptor handle it)
        throw this.handleError(error as AxiosError);
      }
    })();

    return this.refreshTokenPromise;
  }

  /**
   * Clear tokens and redirect to login (used when tokens are invalid)
   */
  private clearTokensAndRedirect(): void {
    if (this.isLoggingOut) {
      return; // Already logging out, prevent multiple calls
    }
    
    this.isLoggingOut = true;
    console.log('Clearing tokens and redirecting to login...');
    
    // Clear tokens immediately
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_user');
    this.clearInactivityTimer();
    
    // Reset flags
    this.isRefreshingToken = false;
    this.refreshTokenPromise = null;
    
    // Redirect to login page
    if (window.location.pathname !== '/') {
      window.location.href = '/';
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    if (this.isLoggingOut) {
      return; // Already logging out
    }
    
    this.isLoggingOut = true;
    
    try {
      const refreshToken = this.getRefreshToken();
      if (refreshToken) {
        // Call backend logout to revoke refresh token
        // Use a timeout to prevent hanging
        await Promise.race([
          this.api.post('/v1/auth/logout', {
            refresh_token: refreshToken,
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Logout timeout')), 3000)
          )
        ]);
      }
    } catch (error) {
      // Continue with logout even if backend call fails
      console.error('Backend logout failed:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('auth_user');
      this.clearInactivityTimer();
      
      // Reset flags
      this.isRefreshingToken = false;
      this.refreshTokenPromise = null;
      this.isLoggingOut = false;
    }
  }

  /**
   * Get stored authentication token
   */
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  /**
   * Get stored refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  /**
   * Get stored user data
   */
  getUser(): User | null {
    const userStr = localStorage.getItem('auth_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    const refreshToken = this.getRefreshToken();
    const user = this.getUser();
    
    // User is authenticated if they have both tokens and user data
    return !!(token && refreshToken && user);
  }

  /**
   * Check if JWT token is expired
   */
  isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as { exp?: number };
      const currentTime = Date.now() / 1000;
      return payload.exp ? payload.exp < currentTime : true;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true; // If we can't parse the token, consider it expired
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
      
      // For 401 errors, provide more specific messages
      if (status === 401) {
        const message = errorData?.detail || errorData?.message || 'Invalid credentials. Please check your email and password.';
        return new Error(message);
      }
      
      const message = errorData?.detail || errorData?.message || 'An error occurred';
      return new Error(message);
    } else if (error.request) {
      // Network error
      return new Error('Network error. Please check your connection.');
    } else {
      // Other error
      return new Error(error.message || 'An unexpected error occurred');
    }
  }

  /**
   * Setup inactivity timer to automatically logout after 60 minutes
   */
  setupInactivityTimer(): void {
    // Prevent duplicate setup
    if (this.activityHandler) {
      return;
    }

    // Set up event listeners for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

    // Store the handler as a class property so we can remove it later
    this.activityHandler = () => {
      // Clear existing timers
      if (this.inactivityTimer) {
        clearTimeout(this.inactivityTimer);
      }
      if (this.warningTimer) {
        clearTimeout(this.warningTimer);
      }

      // Start warning timer (5 minutes before logout)
      this.warningTimer = setTimeout(() => {
        console.log('Showing inactivity warning (5 minutes remaining)...');
        if (this.warningCallback) {
          this.warningCallback();
        }
      }, this.WARNING_TIMEOUT);

      // Start logout timer (60 minutes)
      this.inactivityTimer = setTimeout(() => {
        console.log('User inactive for 60 minutes, logging out...');
        this.logout();
        // Redirect to login page
        window.location.href = '/';
      }, this.INACTIVITY_TIMEOUT);
    };

    // Store events list for cleanup
    this.activityEvents = events;

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, this.activityHandler!, true);
    });

    // Start the timer
    this.activityHandler();
  }

  /**
   * Clear the inactivity timer and remove event listeners
   */
  clearInactivityTimer(): void {
    // Clear the timeouts
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
    if (this.warningTimer) {
      clearTimeout(this.warningTimer);
      this.warningTimer = null;
    }

    // Remove all event listeners
    if (this.activityHandler && this.activityEvents) {
      this.activityEvents.forEach(event => {
        document.removeEventListener(event, this.activityHandler!, true);
      });
      this.activityHandler = null;
      this.activityEvents = null;
    }
  }

  /**
   * Set callback for inactivity warning
   */
  setWarningCallback(callback: () => void): void {
    this.warningCallback = callback;
  }

  /**
   * Reset the inactivity timer (call this on successful API calls)
   */
  resetInactivityTimer(): void {
    if (this.isAuthenticated() && this.activityHandler) {
      // Trigger the activity handler to reset the timer
      this.activityHandler();
    }
  }
}

const authServiceInstance = new AuthService();

// Export standalone functions for convenience
export const requestPasswordReset = (email: string, language: string = 'en'): Promise<PasswordResetResponse> =>
  authServiceInstance.requestPasswordReset(email, language);

export const verifyOTPAndReset = (email: string, otpCode: string, newPassword: string): Promise<PasswordResetResponse> =>
  authServiceInstance.verifyOTPAndReset(email, otpCode, newPassword);

export default authServiceInstance;
