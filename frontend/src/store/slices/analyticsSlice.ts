import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IAnalytics } from '../../types';

interface AnalyticsState {
  data: IAnalytics | null;
  isLoading: boolean;
  error: string | null;
  dateRange: { start: string; end: string };
}

const initialState: AnalyticsState = {
  data: null,
  isLoading: false,
  error: null,
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0], // Today
  },
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setAnalyticsData: (state, action: PayloadAction<IAnalytics>) => {
      state.data = action.payload;
    },
    setDateRange: (state, action: PayloadAction<{ start: string; end: string }>) => {
      state.dateRange = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setAnalyticsData,
  setDateRange,
  setLoading,
  setError,
  clearError,
} = analyticsSlice.actions;

export default analyticsSlice.reducer;