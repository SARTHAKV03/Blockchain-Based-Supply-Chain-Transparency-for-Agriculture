import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  IQualityInspection, 
  IQualityState, 
  QualityInspectionFilters,
  QualityInspectionType,
  QualityInspectionStatus,
  QualityGrade
} from '../../types';
import { qualityService } from '../../services/qualityService';

// Initial state
const initialFilters: QualityInspectionFilters = {
  inspectionType: '',
  status: '',
  grade: '',
  searchTerm: '',
  dateRange: null,
  inspectorId: ''
};

const initialState: IQualityState = {
  inspections: [],
  currentInspection: null,
  isLoading: false,
  error: null,
  filters: initialFilters,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  }
};

// Async thunks
export const fetchQualityInspections = createAsyncThunk(
  'quality/fetchInspections',
  async (params?: { page?: number; filters?: Partial<QualityInspectionFilters> }) => {
    const response = await qualityService.getInspections(params);
    return response.data;
  }
);

export const fetchQualityInspectionById = createAsyncThunk(
  'quality/fetchInspectionById',
  async (id: string) => {
    const response = await qualityService.getInspectionById(id);
    return response.data;
  }
);

export const createQualityInspection = createAsyncThunk(
  'quality/createInspection',
  async (inspectionData: Partial<IQualityInspection>) => {
    const response = await qualityService.createInspection(inspectionData);
    return response.data;
  }
);

export const updateQualityInspection = createAsyncThunk(
  'quality/updateInspection',
  async ({ id, updates }: { id: string; updates: Partial<IQualityInspection> }) => {
    const response = await qualityService.updateInspection(id, updates);
    return response.data;
  }
);

export const deleteQualityInspection = createAsyncThunk(
  'quality/deleteInspection',
  async (id: string) => {
    await qualityService.deleteInspection(id);
    return id;
  }
);

export const submitToBlockchain = createAsyncThunk(
  'quality/submitToBlockchain',
  async (id: string) => {
    const response = await qualityService.submitToBlockchain(id);
    return response.data;
  }
);

// Quality slice
const qualitySlice = createSlice({
  name: 'quality',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<QualityInspectionFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialFilters;
    },
    setCurrentInspection: (state, action: PayloadAction<IQualityInspection | null>) => {
      state.currentInspection = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setPagination: (state, action: PayloadAction<Partial<typeof initialState.pagination>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    }
  },
  extraReducers: (builder) => {
    // Fetch inspections
    builder
      .addCase(fetchQualityInspections.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQualityInspections.fulfilled, (state, action) => {
        state.isLoading = false;
        state.inspections = action.payload.inspections || [];
        state.pagination = {
          currentPage: action.payload.currentPage || 1,
          totalPages: action.payload.totalPages || 1,
          totalItems: action.payload.totalItems || 0,
          itemsPerPage: action.payload.itemsPerPage || 10
        };
      })
      .addCase(fetchQualityInspections.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch quality inspections';
        state.inspections = [];
      });

    // Fetch inspection by ID
    builder
      .addCase(fetchQualityInspectionById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQualityInspectionById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentInspection = action.payload;
      })
      .addCase(fetchQualityInspectionById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch quality inspection';
        state.currentInspection = null;
      });

    // Create inspection
    builder
      .addCase(createQualityInspection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createQualityInspection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.inspections.unshift(action.payload);
        state.currentInspection = action.payload;
        state.pagination.totalItems += 1;
      })
      .addCase(createQualityInspection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create quality inspection';
      });

    // Update inspection
    builder
      .addCase(updateQualityInspection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateQualityInspection.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.inspections.findIndex(inspection => inspection.id === action.payload.id);
        if (index !== -1) {
          state.inspections[index] = action.payload;
        }
        if (state.currentInspection?.id === action.payload.id) {
          state.currentInspection = action.payload;
        }
      })
      .addCase(updateQualityInspection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update quality inspection';
      });

    // Delete inspection
    builder
      .addCase(deleteQualityInspection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteQualityInspection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.inspections = state.inspections.filter(inspection => inspection.id !== action.payload);
        if (state.currentInspection?.id === action.payload) {
          state.currentInspection = null;
        }
        state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1);
      })
      .addCase(deleteQualityInspection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to delete quality inspection';
      });

    // Submit to blockchain
    builder
      .addCase(submitToBlockchain.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitToBlockchain.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.inspections.findIndex(inspection => inspection.id === action.payload.id);
        if (index !== -1) {
          state.inspections[index] = action.payload;
        }
        if (state.currentInspection?.id === action.payload.id) {
          state.currentInspection = action.payload;
        }
      })
      .addCase(submitToBlockchain.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to submit to blockchain';
      });
  }
});

export const {
  setFilters,
  clearFilters,
  setCurrentInspection,
  clearError,
  setPagination
} = qualitySlice.actions;

export default qualitySlice.reducer;