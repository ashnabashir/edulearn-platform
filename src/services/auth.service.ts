import { apiService } from './api';
import { 
  User, 
  LoginCredentials, 
  RegisterData, 
  AuthResponse,
  PasswordResetRequest,
  PasswordResetConfirm,
  TwoFactorSetup,
  TwoFactorVerify
} from '../types';

/**
 * Authentication Service
 * Handles user authentication, registration, and account management
 */
class AuthService {
  /**
   * Login user with credentials
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>('/auth/login', credentials);
      
      if (response.data.success && response.data.data) {
        // Store tokens
        apiService.setToken(response.data.data.token);
        if (response.data.data.refreshToken) {
          localStorage.setItem('refresh_token', response.data.data.refreshToken);
        }
        
        // Store user data
        this.storeUser(response.data.data.user);
      }
      
      return response.data.data!;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>('/auth/register', data);
      
      if (response.data.success && response.data.data) {
        // Store tokens
        apiService.setToken(response.data.data.token);
        if (response.data.data.refreshToken) {
          localStorage.setItem('refresh_token', response.data.data.refreshToken);
        }
        
        // Store user data
        this.storeUser(response.data.data.user);
      }
      
      return response.data.data!;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      apiService.clearAuth();
      localStorage.removeItem('user_data');
      localStorage.removeItem('user_preferences');
    }
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<string> {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiService.post<{ token: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken }
      );

      if (response.data.success && response.data.data) {
        apiService.setToken(response.data.data.token);
        localStorage.setItem('refresh_token', response.data.data.refreshToken);
        return response.data.data.token;
      }

      throw new Error('Token refresh failed');
    } catch (error) {
      console.error('Token refresh error:', error);
      apiService.clearAuth();
      throw error;
    }
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiService.get<User>('/auth/me');
      
      if (response.data.success && response.data.data) {
        this.storeUser(response.data.data);
        return response.data.data;
      }

      throw new Error('Failed to get current user');
    } catch (error) {
      console.error('Get current user error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    try {
      const response = await apiService.patch<User>(`/users/${userId}`, updates);
      
      if (response.data.success && response.data.data) {
        this.storeUser(response.data.data);
        return response.data.data;
      }

      throw new Error('Failed to update profile');
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(
    userId: string, 
    currentPassword: string, 
    newPassword: string
  ): Promise<void> {
    try {
      await apiService.post(`/auth/change-password`, {
        userId,
        currentPassword,
        newPassword,
      });
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(data: PasswordResetRequest): Promise<void> {
    try {
      await apiService.post('/auth/password-reset/request', data);
    } catch (error) {
      console.error('Password reset request error:', error);
      throw error;
    }
  }

  /**
   * Confirm password reset with token
   */
  async confirmPasswordReset(data: PasswordResetConfirm): Promise<void> {
    try {
      await apiService.post('/auth/password-reset/confirm', data);
    } catch (error) {
      console.error('Password reset confirm error:', error);
      throw error;
    }
  }

  /**
   * Verify email address
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      await apiService.post('/auth/verify-email', { token });
    } catch (error) {
      console.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string): Promise<void> {
    try {
      await apiService.post('/auth/resend-verification', { email });
    } catch (error) {
      console.error('Resend verification error:', error);
      throw error;
    }
  }

  /**
   * Setup two-factor authentication
   */
  async setupTwoFactor(): Promise<TwoFactorSetup> {
    try {
      const response = await apiService.post<TwoFactorSetup>('/auth/2fa/setup');
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }

      throw new Error('Failed to setup 2FA');
    } catch (error) {
      console.error('2FA setup error:', error);
      throw error;
    }
  }

  /**
   * Verify and enable two-factor authentication
   */
  async verifyTwoFactor(data: TwoFactorVerify): Promise<void> {
    try {
      await apiService.post('/auth/2fa/verify', data);
    } catch (error) {
      console.error('2FA verification error:', error);
      throw error;
    }
  }

  /**
   * Disable two-factor authentication
   */
  async disableTwoFactor(password: string): Promise<void> {
    try {
      await apiService.post('/auth/2fa/disable', { password });
    } catch (error) {
      console.error('2FA disable error:', error);
      throw error;
    }
  }

  /**
   * Verify 2FA code during login
   */
  async verifyTwoFactorLogin(userId: string, code: string): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>('/auth/2fa/login', {
        userId,
        code,
      });

      if (response.data.success && response.data.data) {
        apiService.setToken(response.data.data.token);
        if (response.data.data.refreshToken) {
          localStorage.setItem('refresh_token', response.data.data.refreshToken);
        }
        this.storeUser(response.data.data.user);
        return response.data.data;
      }

      throw new Error('2FA login verification failed');
    } catch (error) {
      console.error('2FA login error:', error);
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = apiService.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  /**
   * Check if token is expired
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000;
      return Date.now() >= expirationTime;
    } catch (error) {
      return true;
    }
  }

  /**
   * Store user data in local storage
   */
  private storeUser(user: User): void {
    localStorage.setItem('user_data', JSON.stringify(user));
  }

  /**
   * Get stored user data
   */
  getStoredUser(): User | null {
    try {
      const userData = localStorage.getItem('user_data');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing stored user data:', error);
      return null;
    }
  }

  /**
   * Update stored user data
   */
  updateStoredUser(updates: Partial<User>): void {
    const currentUser = this.getStoredUser();
    if (currentUser) {
      this.storeUser({ ...currentUser, ...updates });
    }
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    const user = this.getStoredUser();
    return user ? user.role === role : false;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    const user = this.getStoredUser();
    return user ? roles.includes(user.role) : false;
  }

  /**
   * Get user preferences
   */
  getUserPreferences(): Record<string, any> {
    try {
      const preferences = localStorage.getItem('user_preferences');
      return preferences ? JSON.parse(preferences) : {};
    } catch (error) {
      console.error('Error parsing user preferences:', error);
      return {};
    }
  }

  /**
   * Update user preferences
   */
  updateUserPreferences(preferences: Record<string, any>): void {
    const current = this.getUserPreferences();
    localStorage.setItem('user_preferences', JSON.stringify({ ...current, ...preferences }));
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
