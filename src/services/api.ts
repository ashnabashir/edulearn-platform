import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse, PaginatedResponse, ApiError } from '../types';

/**
 * Base API Configuration
 * Centralized API client with interceptors for request/response handling
 */
class ApiService {
  private axiosInstance: AxiosInstance;
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // Add authentication token if available
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }

        // Add timestamp to prevent caching
        if (config.method === 'get') {
          config.params = {
            ...config.params,
            _t: Date.now(),
          };
        }

        // Log request in development
        if (import.meta.env.DEV) {
          console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, {
            params: config.params,
            data: config.data,
          });
        }

        return config;
      },
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        // Log response in development
        if (import.meta.env.DEV) {
          console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
        }

        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Handle 401 Unauthorized - try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = this.getRefreshToken();
            if (refreshToken) {
              const response = await this.post<{ token: string }>('/auth/refresh', {
                refreshToken,
              });

              if (response.data.token) {
                this.setToken(response.data.token);
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${response.data.token}`;
                return this.axiosInstance(originalRequest);
              }
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            this.clearAuth();
            window.location.href = '/login';
            return Promise.reject(this.handleError(refreshError as AxiosError));
          }
        }

        // Handle 403 Forbidden
        if (error.response?.status === 403) {
          console.error('Access denied:', error.response.data);
        }

        // Handle 404 Not Found
        if (error.response?.status === 404) {
          console.error('Resource not found:', error.config?.url);
        }

        // Handle 500 Server Error
        if (error.response?.status && error.response.status >= 500) {
          console.error('Server error:', error.response.data);
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * Handle and format errors
   */
  private handleError(error: AxiosError): ApiError {
    const apiError: ApiError = {
      message: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      status: error.response?.status || 500,
    };

    if (error.response) {
      // Server responded with error status
      const data = error.response.data as any;
      apiError.message = data.message || error.message;
      apiError.code = data.code || `HTTP_${error.response.status}`;
      apiError.details = data.details;
    } else if (error.request) {
      // Request made but no response received
      apiError.message = 'No response from server. Please check your connection.';
      apiError.code = 'NETWORK_ERROR';
    } else {
      // Error in request configuration
      apiError.message = error.message;
      apiError.code = 'REQUEST_ERROR';
    }

    console.error('API Error:', apiError);
    return apiError;
  }

  /**
   * Set authentication token
   */
  public setToken(token: string): void {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  /**
   * Get stored token
   */
  public getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  /**
   * Get refresh token
   */
  private getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  /**
   * Clear authentication
   */
  public clearAuth(): void {
    this.token = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
  }

  /**
   * Generic GET request
   */
  public async get<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.get<ApiResponse<T>>(url, config);
  }

  /**
   * Generic POST request
   */
  public async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.post<ApiResponse<T>>(url, data, config);
  }

  /**
   * Generic PUT request
   */
  public async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.put<ApiResponse<T>>(url, data, config);
  }

  /**
   * Generic PATCH request
   */
  public async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.patch<ApiResponse<T>>(url, data, config);
  }

  /**
   * Generic DELETE request
   */
  public async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.delete<ApiResponse<T>>(url, config);
  }

  /**
   * Upload file with progress tracking
   */
  public async uploadFile<T = any>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<AxiosResponse<ApiResponse<T>>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.axiosInstance.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Download file
   */
  public async downloadFile(url: string, filename: string): Promise<void> {
    const response = await this.axiosInstance.get(url, {
      responseType: 'blob',
    });

    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(link.href);
  }

  /**
   * Paginated GET request
   */
  public async getPaginated<T = any>(
    url: string,
    page: number = 1,
    limit: number = 20,
    params?: Record<string, any>
  ): Promise<AxiosResponse<PaginatedResponse<T>>> {
    return this.axiosInstance.get<PaginatedResponse<T>>(url, {
      params: {
        page,
        limit,
        ...params,
      },
    });
  }

  /**
   * Batch requests
   */
  public async batchRequests<T = any>(
    requests: Array<() => Promise<AxiosResponse<ApiResponse<T>>>>
  ): Promise<Array<ApiResponse<T>>> {
    const responses = await Promise.allSettled(requests.map((req) => req()));
    
    return responses.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value.data;
      } else {
        console.error(`Batch request ${index} failed:`, result.reason);
        return {
          success: false,
          message: 'Request failed',
          data: null as T,
        };
      }
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
