import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { IHarvest, HarvestState, HarvestFilters, QualityGrade, HarvestStatus } from '../../types';
import { harvestAPI } from '../../services/api';

const initialState: HarvestState = {
  harvests: [],
  currentHarvest: null,
  isLoading: false,
  error: null,
  filters: {
    cropType: '',
    status: '',
    qualityGrade: '',
    searchTerm: '',
    dateRange: null,
  },
  pagination: {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 10,
  },
};

// Sample harvest data for development
const initialSampleHarvests: IHarvest[] = [
  {
    id: '1',
    cropType: 'vegetables',
    harvestDate: '2024-11-01',
    quantity: 500,
    unit: 'kg',
    fieldName: 'North Field A1',
    plotLocation: '40.7128,-74.0060',
    qualityGrade: QualityGrade.A,
    notes: 'Premium quality tomatoes, harvested at peak ripeness',
    status: HarvestStatus.CONVERTED,
    farmerId: 'farmer_1',
    farmerName: 'John Smith',
    farmName: 'Green Valley Farm',
    createdAt: '2024-11-01T08:00:00Z',
    updatedAt: '2024-11-01T08:00:00Z',
    convertedToProducts: ['product_1'],
    totalConverted: 300,
  },
  {
    id: '2',
    cropType: 'fruits',
    harvestDate: '2024-10-28',
    quantity: 200,
    unit: 'kg',
    fieldName: 'South Orchard B2',
    plotLocation: '40.7589,-73.9851',
    qualityGrade: QualityGrade.A,
    notes: 'Organic apples, perfect for premium market',
    status: HarvestStatus.HARVESTED,
    farmerId: 'farmer_1',
    farmerName: 'John Smith',
    farmName: 'Green Valley Farm',
    createdAt: '2024-10-28T10:30:00Z',
    updatedAt: '2024-10-28T10:30:00Z',
  },
  {
    id: '3',
    cropType: 'vegetables',
    harvestDate: '2024-10-25',
    quantity: 150,
    unit: 'kg',
    fieldName: 'East Field C1',
    qualityGrade: QualityGrade.B,
    notes: 'Good quality carrots, stored and ready for processing',
    status: HarvestStatus.STORAGE,
    farmerId: 'farmer_1',
    farmerName: 'John Smith',
    farmName: 'Green Valley Farm',
    createdAt: '2024-10-25T14:15:00Z',
    updatedAt: '2024-10-25T14:15:00Z',
  },
  {
    id: '4',
    cropType: 'vegetables',
    harvestDate: '2024-11-15',
    quantity: 300,
    unit: 'kg',
    fieldName: 'West Field D1',
    qualityGrade: QualityGrade.A,
    notes: 'Corn crop still growing, expected harvest in 2 weeks',
    status: HarvestStatus.FARMING,
    farmerId: 'farmer_1',
    farmerName: 'John Smith',
    farmName: 'Green Valley Farm',
    createdAt: '2024-11-01T09:00:00Z',
    updatedAt: '2024-11-01T09:00:00Z',
  }
];

// Create a mutable data store to avoid readonly issues
class HarvestDataStore {
  private harvests: IHarvest[] = [];

  constructor(initialData: IHarvest[]) {
    // Try to load existing data from localStorage first
    try {
      const stored = localStorage.getItem('harvests');
      if (stored) {
        this.harvests = JSON.parse(stored);
        console.log('✅ Loaded existing harvests from localStorage:', this.harvests.length, 'items');
      } else {
        this.harvests = [...initialData];
        this.syncToLocalStorage();
        console.log('✅ Initialized harvests with sample data:', this.harvests.length, 'items');
      }
    } catch (error) {
      console.error('Error loading harvests from localStorage, using initial data:', error);
      this.harvests = [...initialData];
      this.syncToLocalStorage();
    }
  }

  private syncToLocalStorage(): void {
    try {
      localStorage.setItem('harvests', JSON.stringify(this.harvests));
    } catch (error) {
      console.error('Error syncing harvests to localStorage:', error);
    }
  }

  getAll(): IHarvest[] {
    // Always check for updates from localStorage before returning data
    this.refreshFromLocalStorage();
    return [...this.harvests];
  }

  private refreshFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem('harvests');
      if (stored) {
        const parsedHarvests = JSON.parse(stored);
        // Only update if the data has actually changed
        if (JSON.stringify(parsedHarvests) !== JSON.stringify(this.harvests)) {
          this.harvests = parsedHarvests;
          console.log('🔄 Refreshed harvest data from localStorage');
        }
      }
    } catch (error) {
      console.error('Error refreshing harvests from localStorage:', error);
    }
  }

  findById(id: string): IHarvest | undefined {
    // Refresh from localStorage to get latest data
    this.refreshFromLocalStorage();
    return this.harvests.find(h => h.id === id);
  }

  add(harvest: IHarvest): void {
    this.harvests.unshift(harvest);
    this.syncToLocalStorage();
  }

  update(id: string, updates: Partial<IHarvest>): IHarvest | null {
    const index = this.harvests.findIndex(h => h.id === id);
    if (index === -1) return null;
    
    this.harvests[index] = { ...this.harvests[index], ...updates };
    this.syncToLocalStorage();
    return this.harvests[index];
  }

  remove(id: string): boolean {
    const index = this.harvests.findIndex(h => h.id === id);
    if (index === -1) return false;
    
    this.harvests.splice(index, 1);
    this.syncToLocalStorage();
    return true;
  }
}

// Create the mutable data store
const harvestStore = new HarvestDataStore(initialSampleHarvests);

// Async thunks for API operations (currently using mock data)
export const fetchHarvests = createAsyncThunk(
  'harvests/fetchHarvests',
  async (filters: Partial<HarvestFilters> | undefined = {}, { rejectWithValue }) => {
    try {
      console.log('📦 Fetching harvests from backend...');
      const response = await harvestAPI.getHarvests(filters);
      const data: any = response.data.data;
      console.log('✅ Received harvests:', data);
      
      const harvestsArray = Array.isArray(data) ? data : (data.harvests || []);
      const result = {
        harvests: harvestsArray,
        totalItems: data.totalItems || harvestsArray.length,
        totalPages: data.totalPages || Math.ceil(harvestsArray.length / 10),
      };
      console.log('📊 Returning to Redux:', result);
      return result;
    } catch (error: any) {
      console.error('❌ Error fetching harvests:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchHarvestById = createAsyncThunk(
  'harvests/fetchHarvestById',
  async (id: string, { rejectWithValue }) => {
    try {
      console.log('📦 Fetching harvest by ID:', id);
      const response = await harvestAPI.getHarvestById(id);
      const harvest: IHarvest = response.data.data as IHarvest;
      console.log('✅ Received harvest:', harvest);
      return harvest;
    } catch (error: any) {
      console.error('❌ Error fetching harvest:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const createHarvest = createAsyncThunk(
  'harvests/createHarvest',
  async (harvestData: Omit<IHarvest, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      console.log('🌾 Creating harvest via API:', harvestData);
      const response = await harvestAPI.createHarvest(harvestData);
      const harvest: IHarvest = response.data.data as IHarvest;
      console.log('✅ Harvest created:', harvest);
      return harvest;
    } catch (error: any) {
      console.error('❌ Error creating harvest:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateHarvest = createAsyncThunk(
  'harvests/updateHarvest',
  async ({ id, updates }: { id: string; updates: Partial<IHarvest> }, { rejectWithValue }) => {
    try {
      console.log('🔄 Updating harvest via API:', id, updates);
      const response = await harvestAPI.updateHarvest(id, updates);
      const harvest: IHarvest = response.data.data as IHarvest;
      console.log('✅ Harvest updated:', harvest);
      return harvest;
    } catch (error: any) {
      console.error('❌ Error updating harvest:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const deleteHarvest = createAsyncThunk(
  'harvests/deleteHarvest',
  async (id: string, { rejectWithValue }) => {
    try {
      console.log('🗑️ Deleting harvest via API:', id);
      await harvestAPI.deleteHarvest(id);
      console.log('✅ Harvest deleted');
      return id;
    } catch (error: any) {
      console.error('❌ Error deleting harvest:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

const harvestSlice = createSlice({
  name: 'harvests',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<HarvestFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setCurrentHarvest: (state, action: PayloadAction<IHarvest | null>) => {
      state.currentHarvest = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateHarvestQualityGrade: (state, action: PayloadAction<{ harvestId: string; qualityGrade: QualityGrade; updatedAt?: string }>) => {
      const { harvestId, qualityGrade, updatedAt } = action.payload;
      
      // Update in harvests array
      const harvestIndex = state.harvests.findIndex(h => h.id === harvestId);
      if (harvestIndex !== -1) {
        state.harvests[harvestIndex].qualityGrade = qualityGrade;
        state.harvests[harvestIndex].updatedAt = updatedAt || new Date().toISOString();
        
        // Also update the HarvestDataStore to keep everything in sync
        harvestStore.update(harvestId, {
          qualityGrade,
          updatedAt: state.harvests[harvestIndex].updatedAt
        });
      }
      
      // Update current harvest if it matches
      if (state.currentHarvest?.id === harvestId) {
        state.currentHarvest.qualityGrade = qualityGrade;
        state.currentHarvest.updatedAt = updatedAt || new Date().toISOString();
      }
      
      console.log(`🔄 Redux: Updated harvest ${harvestId} quality grade to ${qualityGrade}`);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch harvests
      .addCase(fetchHarvests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHarvests.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload: any = action.payload;
        console.log('💾 Redux storing harvests:', payload);
        state.harvests = payload.harvests || [];
        state.pagination.totalItems = payload.totalItems || 0;
        state.pagination.totalPages = payload.totalPages || 1;
        console.log('✅ Redux state updated, harvests count:', state.harvests.length);
      })
      .addCase(fetchHarvests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch harvests';
      })
      
      // Fetch harvest by ID
      .addCase(fetchHarvestById.fulfilled, (state, action) => {
        state.currentHarvest = action.payload as IHarvest;
      })
      
      // Create harvest
      .addCase(createHarvest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createHarvest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.harvests.unshift(action.payload as IHarvest);
        state.pagination.totalItems += 1;
      })
      .addCase(createHarvest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create harvest';
      })
      
      // Update harvest
      .addCase(updateHarvest.fulfilled, (state, action) => {
        const harvest = action.payload as IHarvest;
        const index = state.harvests.findIndex(h => h.id === harvest.id);
        if (index !== -1) {
          state.harvests[index] = harvest;
        }
        if (state.currentHarvest?.id === harvest.id) {
          state.currentHarvest = harvest;
        }
      })
      
      // Delete harvest
      .addCase(deleteHarvest.fulfilled, (state, action) => {
        state.harvests = state.harvests.filter(h => h.id !== action.payload);
        if (state.currentHarvest?.id === action.payload) {
          state.currentHarvest = null;
        }
        state.pagination.totalItems -= 1;
      });
  },
});

export const { setFilters, resetFilters, setCurrentHarvest, clearError, updateHarvestQualityGrade } = harvestSlice.actions;
export default harvestSlice.reducer;