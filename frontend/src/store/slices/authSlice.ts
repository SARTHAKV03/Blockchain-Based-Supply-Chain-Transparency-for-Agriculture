import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { IUser, IApiResponse, UserRole } from '../../types';
import { authAPI } from '../../services/api';

// Auth-specific response types
interface LoginResponse {
  user: IUser;
  token: string;
}

interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginAttempts: number;
  lastLoginAttempt: number | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  loginAttempts: 0,
  lastLoginAttempt: null,
};

// Async thunks for authentication
export const loginUser = createAsyncThunk<LoginResponse, { email: string; password: string; rememberMe?: boolean }>(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      // Call real backend API
      const response = await authAPI.login({
        email: credentials.email,
        password: credentials.password
      });
      
      // Extract user and token from response
      const responseData: any = response.data;
      const { user, tokens } = responseData.data;
      const token = tokens.accessToken;
      
      // Store token based on rememberMe preference
      if (credentials.rememberMe) {
        localStorage.setItem('token', token);
        console.log('✓ Token stored in localStorage');
      } else {
        sessionStorage.setItem('token', token);
        console.log('✓ Token stored in sessionStorage');
      }
      console.log('✓ Token length:', token.length);
      console.log('✓ Token preview:', token.substring(0, 50) + '...');
      
      // Map backend user to frontend IUser type
      const mappedUser: IUser = {
        id: user.id,
        email: user.email,
        role: user.role.toLowerCase() as UserRole,
        profile: {
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          phone: user.phone || '',
          avatar: user.profileImageUrl || '',
          address: {
            street: '',
            city: '',
            state: '',
            country: 'India',
            zipCode: ''
          },
          preferences: {
            language: 'en',
            timezone: 'Asia/Kolkata',
            notifications: {
              email: true,
              push: true,
              sms: false,
              inApp: true
            },
            theme: 'light'
          }
        },
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        lastLoginAt: new Date().toISOString()
      };
      
      return { user: mappedUser, token };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return rejectWithValue(errorMessage);
    }
  }
);

export const registerUser = createAsyncThunk<LoginResponse, any>(
  'auth/registerUser',
  async (userData: any, { rejectWithValue }) => {
    try {
      // Mock registration for development - replace with actual API call later
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
      
      // Create mock user from registration data
      const mockUser: IUser = {
        id: 'user-' + Date.now(),
        email: userData.email,
        role: userData.role || UserRole.CONSUMER,
        profile: {
          firstName: userData.firstName || 'New',
          lastName: userData.lastName || 'User',
          phone: userData.phone || '',
          avatar: '',
          address: {
            street: '',
            city: '',
            state: '',
            country: 'India',
            zipCode: ''
          },
          preferences: {
            language: 'en',
            timezone: 'Asia/Kolkata',
            notifications: {
              email: true,
              push: true,
              sms: false,
              inApp: true
            },
            theme: 'light'
          }
        },
        isVerified: false,
        createdAt: new Date().toISOString()
      };
      
      const mockToken = 'mock-jwt-token-' + Date.now();
      localStorage.setItem('token', mockToken);
      
      return { user: mockUser, token: mockToken };
    } catch (error: any) {
      return rejectWithValue('Mock registration failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await authAPI.logout();
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
  }
);

export const forgotPassword = createAsyncThunk<string, string>(
  'auth/forgotPassword',
  async (email, { rejectWithValue }) => {
    try {
      const response = await authAPI.forgotPassword(email);
      return response.data.message || 'Password reset email sent successfully';
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send reset email');
    }
  }
);

export const resetPassword = createAsyncThunk<string, { token: string; password: string }>(
  'auth/resetPassword',
  async (data, { rejectWithValue }) => {
    try {
      const response = await authAPI.resetPassword(data.token, data.password);
      return response.data.message || 'Password reset successfully';
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reset password');
    }
  }
);

export const verifyToken = createAsyncThunk<IUser, void>(
  'auth/verifyToken',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }
      const response = await authAPI.verifyToken();
      const verifyData = response.data as IApiResponse<IUser>;
      return verifyData.data;
    } catch (error: any) {
      localStorage.removeItem('token');
      return rejectWithValue(error.response?.data?.message || 'Token verification failed');
    }
  }
);

export const updateProfile = createAsyncThunk<IUser, Partial<IUser>>(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      const userData = response.data as IApiResponse<IUser>;
      return userData.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Profile update failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetLoginAttempts: (state) => {
      state.loginAttempts = 0;
      state.lastLoginAttempt = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
        state.loginAttempts = 0;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.loginAttempts += 1;
        state.lastLoginAttempt = Date.now();
      })
      
      // Register cases
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        // Don't auto-login after registration, redirect to login
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Logout cases
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // Still clear auth data even if logout API fails
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      
      // Token verification cases
      .addCase(verifyToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(verifyToken.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      
      // Update profile cases
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetLoginAttempts, setLoading, clearAuth } = authSlice.actions;
export default authSlice.reducer;