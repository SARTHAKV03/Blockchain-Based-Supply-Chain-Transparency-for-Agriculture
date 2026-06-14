import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ISupplyChainEvent, EventType } from '../../types';

interface SupplyChainState {
  events: ISupplyChainEvent[];
  productEvents: Record<string, ISupplyChainEvent[]>;
  isLoading: boolean;
  error: string | null;
  filters: {
    eventType: EventType | '';
    dateRange: { start: string; end: string } | null;
    organizationId: string;
  };
}

const initialState: SupplyChainState = {
  events: [],
  productEvents: {},
  isLoading: false,
  error: null,
  filters: {
    eventType: '',
    dateRange: null,
    organizationId: '',
  },
};

export const fetchSupplyChainEvents = createAsyncThunk(
  'supplyChain/fetchEvents',
  async (productId: string, { rejectWithValue }) => {
    try {
      // Mock response
      return [];
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch events');
    }
  }
);

export const addSupplyChainEvent = createAsyncThunk(
  'supplyChain/addEvent',
  async (eventData: any, { rejectWithValue }) => {
    try {
      // Mock response
      const mockEvent: ISupplyChainEvent = {
        id: 'new-event-id',
        ...eventData,
        timestamp: new Date().toISOString(),
        status: 'confirmed' as const
      };
      return mockEvent;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add event');
    }
  }
);

const supplyChainSlice = createSlice({
  name: 'supplyChain',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSupplyChainEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSupplyChainEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchSupplyChainEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(addSupplyChainEvent.fulfilled, (state, action) => {
        state.events.unshift(action.payload);
      });
  },
});

export const { clearError, setFilters, resetFilters } = supplyChainSlice.actions;
export default supplyChainSlice.reducer;