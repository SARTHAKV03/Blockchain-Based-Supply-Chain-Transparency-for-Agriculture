import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { IProduct, ProductStatus, ProductType } from '../../types';
import { productAPI } from '../../services/api';

interface ProductState {
  products: IProduct[];
  currentProduct: IProduct | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    type: ProductType | '';
    status: ProductStatus | '';
    searchTerm: string;
    dateRange: { start: string; end: string } | null;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const initialState: ProductState = {
  products: [],
  currentProduct: null,
  isLoading: false,
  error: null,
  filters: {
    type: '',
    status: '',
    searchTerm: '',
    dateRange: null,
  },
  pagination: {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 20,
  },
};

// Simple approach: Initialize products directly in the store
const sampleProducts: IProduct[] = [
  {
    id: 'prod-001',
    name: 'Organic Tomatoes',
    type: ProductType.VEGETABLES,
    batchNumber: 'TOM-2025-001',
    description: 'Fresh organic tomatoes harvested from certified organic farm',
    images: ['https://images.unsplash.com/photo-1546470427-e4870b1c4025?w=400'],
    origin: {
      farmName: 'Green Valley Organic Farm',
      farmerName: 'John Smith',
      harvestDate: '2025-01-15',
      coordinates: { latitude: 40.7128, longitude: -74.0060 },
      farmingMethod: 'organic',
      certifications: ['USDA Organic']
    },
    currentOwner: 'user-001',
    status: ProductStatus.PACKAGED,
    qrCode: 'QR-TOM-001',
    certifications: [],
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z'
  },
  {
    id: 'prod-002',
    name: 'Fresh Apples',
    type: ProductType.FRUITS,
    batchNumber: 'APP-2025-002',
    description: 'Crisp red apples from mountain orchards',
    images: ['https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400'],
    origin: {
      farmName: 'Mountain View Orchards',
      farmerName: 'Mary Johnson',
      harvestDate: '2025-01-10',
      coordinates: { latitude: 39.7392, longitude: -104.9903 },
      farmingMethod: 'conventional',
      certifications: ['Good Agricultural Practices']
    },
    currentOwner: 'user-001',
    status: ProductStatus.PACKAGED,
    qrCode: 'QR-APP-002',
    certifications: [],
    createdAt: '2025-01-10T08:30:00Z',
    updatedAt: '2025-01-16T14:20:00Z'
  },
  {
    id: 'prod-003',
    name: 'Organic Carrots',
    type: ProductType.VEGETABLES,
    batchNumber: 'CAR-2025-003',
    description: 'Sweet organic carrots, perfect for fresh consumption and cooking',
    images: ['https://images.unsplash.com/photo-1447175008436-054170c2e979?w=400'],
    origin: {
      farmName: 'Sunrise Organic Fields',
      farmerName: 'Linda Wilson',
      harvestDate: '2025-01-18',
      coordinates: { latitude: 34.0522, longitude: -118.2437 },
      farmingMethod: 'organic',
      certifications: ['USDA Organic', 'Rainforest Alliance']
    },
    currentOwner: 'user-001',
    status: ProductStatus.RETAIL_READY,
    qrCode: 'QR-CAR-003',
    certifications: [],
    createdAt: '2025-01-18T11:20:00Z',
    updatedAt: '2025-01-19T13:30:00Z'
  },
  {
    id: 'prod-004',
    name: 'Fresh Strawberries',
    type: ProductType.FRUITS,
    batchNumber: 'STR-2025-004',
    description: 'Juicy red strawberries, hand-picked at peak ripeness',
    images: ['https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400'],
    origin: {
      farmName: 'Berry Delight Farm',
      farmerName: 'Carlos Rodriguez',
      harvestDate: '2025-01-20',
      coordinates: { latitude: 36.7783, longitude: -119.4179 },
      farmingMethod: 'conventional',
      certifications: ['Good Agricultural Practices', 'Food Safety Certified']
    },
    currentOwner: 'user-001',
    status: ProductStatus.RETAIL_READY,
    qrCode: 'QR-STR-004',
    certifications: [],
    createdAt: '2025-01-20T07:15:00Z',
    updatedAt: '2025-01-20T07:15:00Z'
  },
  {
    id: 'prod-005',
    name: 'Fresh Spinach',
    type: ProductType.VEGETABLES,
    batchNumber: 'SPN-2025-005',
    description: 'Tender baby spinach leaves, rich in nutrients and freshly harvested',
    images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400'],
    origin: {
      farmName: 'Green Leaf Gardens',
      farmerName: 'Sarah Chen',
      harvestDate: '2025-01-22',
      coordinates: { latitude: 37.7749, longitude: -122.4194 },
      farmingMethod: 'hydroponic',
      certifications: ['Hydroponic Certified', 'Pesticide Free']
    },
    currentOwner: 'user-001',
    status: ProductStatus.DISTRIBUTED,
    qrCode: 'QR-SPN-005',
    certifications: [],
    createdAt: '2025-01-22T09:45:00Z',
    updatedAt: '2025-01-22T15:20:00Z'
  },
  {
    id: 'prod-006',
    name: 'Freshly Converted Corn',
    type: ProductType.VEGETABLES,
    batchNumber: 'CORN-2025-006',
    description: 'Fresh corn converted from harvest - ready for next stage processing',
    images: ['https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400'],
    origin: {
      farmName: 'Green Valley Farm',
      farmerName: 'John Smith',
      harvestDate: '2025-01-25',
      coordinates: { latitude: 40.7128, longitude: -74.0060 },
      farmingMethod: 'organic',
      certifications: ['USDA Organic']
    },
    currentOwner: 'user-001',
    status: ProductStatus.READY_PRODUCT,
    qrCode: 'QR-CORN-006',
    certifications: [],
    createdAt: '2025-01-25T12:00:00Z',
    updatedAt: '2025-01-25T12:00:00Z'
  }
];

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params: any, { rejectWithValue }) => {
    try {
      console.log('📦 Fetching products from backend...');
      // Call real backend API
      const response = await productAPI.getProducts();
      console.log('📦 Products API response:', response.data);
      
      const responseData: any = response.data;
      
      if (responseData.success && responseData.data) {
        console.log('✓ Received', responseData.data.length, 'products');
        
        // Transform backend products to match frontend structure
        const transformedProducts = responseData.data.map((product: any) => ({
          ...product,
          // Map productType to type
          type: product.productType || product.type || 'GRAINS',
          // Transform status from backend format (READY_PRODUCT) to frontend format (ready_product)
          status: product.status ? product.status.toLowerCase() : 'ready_product',
          // Ensure images array exists
          images: product.images || [],
          // Create origin object from flat fields
          origin: {
            farmName: product.farmName || 'Unknown Farm',
            farmerName: product.farmerName || 'Unknown Farmer',
            farmLocation: product.farmLocation || 'Unknown Location',
            coordinates: {
              latitude: product.farmLatitude || 0,
              longitude: product.farmLongitude || 0
            },
            farmingMethod: product.farmingMethod || 'CONVENTIONAL',
            certifications: product.certifications || []
          },
          // Add default values for missing fields
          quantity: product.quantity || 0,
          unit: product.unit || 'kg',
          pricePerUnit: product.pricePerUnit || 0,
          currency: product.currency || 'INR',
          // Transform currentOwner object to string
          currentOwner: typeof product.currentOwner === 'object' && product.currentOwner 
            ? `${product.currentOwner.firstName || ''} ${product.currentOwner.lastName || ''}`.trim() || product.currentOwner.email || 'Unknown Owner'
            : product.currentOwner || 'Unknown Owner',
          // Transform producer object to string (if exists)
          producer: typeof product.producer === 'object' && product.producer
            ? `${product.producer.firstName || ''} ${product.producer.lastName || ''}`.trim() || product.producer.email || 'Unknown Producer'
            : product.producer || product.farmerName || 'Unknown Producer'
        }));
        
        return {
          products: transformedProducts,
          total: transformedProducts.length,
          page: 1,
          limit: 20
        };
      }
      
      console.error('❌ Invalid response structure:', responseData);
      throw new Error('Invalid response from server');
    } catch (error: any) {
      console.error('❌ Error fetching products:', error);
      console.error('Response data:', error.response?.data);
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch products');
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId: string, { rejectWithValue }) => {
    try {
      console.log('📦 Fetching product by ID:', productId);
      // Call real backend API
      const response = await productAPI.getProductById(productId);
      console.log('📦 Product API response:', response.data);
      
      const responseData: any = response.data;
      
      if (responseData.success && responseData.data) {
        const product = responseData.data;
        console.log('✓ Received product:', product.name);
        
        // Transform backend product to match frontend structure
        const transformedProduct = {
          ...product,
          // Map productType to type
          type: product.productType || product.type || 'GRAINS',
          // Transform status from backend format (READY_PRODUCT) to frontend format (ready_product)
          status: product.status ? product.status.toLowerCase() : 'ready_product',
          // Ensure images array exists
          images: product.images || [],
          // Create origin object from flat fields
          origin: {
            farmName: product.farmName || 'Unknown Farm',
            farmerName: product.farmerName || 'Unknown Farmer',
            farmLocation: product.farmLocation || 'Unknown Location',
            coordinates: {
              latitude: product.farmLatitude || 0,
              longitude: product.farmLongitude || 0
            },
            farmingMethod: product.farmingMethod || 'CONVENTIONAL',
            certifications: product.certifications || []
          },
          // Add default values for missing fields
          quantity: product.quantity || 0,
          unit: product.unit || 'kg',
          pricePerUnit: product.pricePerUnit || 0,
          currency: product.currency || 'INR',
          // Transform currentOwner object to string
          currentOwner: typeof product.currentOwner === 'object' && product.currentOwner 
            ? `${product.currentOwner.firstName || ''} ${product.currentOwner.lastName || ''}`.trim() || product.currentOwner.email || 'Unknown Owner'
            : product.currentOwner || 'Unknown Owner',
          // Transform producer object to string (if exists)
          producer: typeof product.producer === 'object' && product.producer
            ? `${product.producer.firstName || ''} ${product.producer.lastName || ''}`.trim() || product.producer.email || 'Unknown Producer'
            : product.producer || product.farmerName || 'Unknown Producer'
        };
        
        return transformedProduct;
      }
      
      console.error('❌ Invalid response structure:', responseData);
      throw new Error('Product not found');
    } catch (error: any) {
      console.error('❌ Error fetching product:', error);
      console.error('Response data:', error.response?.data);
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch product');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData: any, { rejectWithValue }) => {
    try {
      console.log('📦 Creating product:', productData);
      
      // If product has harvestId, use the from-harvest API endpoint
      if (productData.harvestId) {
        console.log('🌾 Creating product from harvest:', productData.harvestId);
        const harvestData = {
          harvestId: productData.harvestId,
          quantity: productData.quantity || 1,
          name: productData.name,
          description: productData.description || '',
          category: productData.category || productData.type || 'GRAINS',
          pricePerUnit: productData.pricePerUnit || 100,
          images: productData.images || [],
          certifications: productData.certifications || []
        };
        console.log('📤 Sending to API:', harvestData);
        const response = await productAPI.createProductFromHarvest(harvestData);
        console.log('✓ Product created from harvest:', response.data);
        
        const responseData: any = response.data;
        if (responseData.success && responseData.data) {
          const product = responseData.data;
          // Transform the product to match frontend structure
          return {
            ...product,
            type: product.productType || product.type || 'GRAINS',
            status: product.status ? product.status.toLowerCase() : 'ready_product',
            images: product.images || [],
            origin: {
              farmName: product.farmName || 'Unknown Farm',
              farmerName: product.farmerName || 'Unknown Farmer',
              farmLocation: product.farmLocation || '',
              harvestDate: product.harvestDate,
              coordinates: {
                latitude: product.farmLatitude || 0,
                longitude: product.farmLongitude || 0
              },
              farmingMethod: product.farmingMethod || 'CONVENTIONAL',
              certifications: product.certifications || []
            }
          };
        }
      } else {
        // Create product directly (not from harvest)
        console.log('📦 Creating product directly');
        const response = await productAPI.createProduct(productData);
        console.log('✓ Product created:', response.data);
        
        const responseData: any = response.data;
        if (responseData.success && responseData.data) {
          return responseData.data;
        }
      }
      
      throw new Error('Invalid response from server');
    } catch (error: any) {
      console.error('❌ Error creating product:', error);
      console.error('Error response:', error.response?.data);
      
      // Handle validation errors
      if (error.response?.data?.errors) {
        const validationErrors = error.response.data.errors.map((err: any) => err.msg || err.message).join(', ');
        return rejectWithValue(`Validation error: ${validationErrors}`);
      }
      
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as any;
      const currentProduct = state.products.products.find((p: IProduct) => p.id === id);
      
      if (!currentProduct) {
        throw new Error('Product not found');
      }
      
      const updatedProduct = {
        ...currentProduct,
        ...data,
        id,
        updatedAt: new Date().toISOString()
      };
      
      return updatedProduct;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId: string, { rejectWithValue }) => {
    try {
      return productId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete product');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentProduct: (state, action: PayloadAction<IProduct | null>) => {
      state.currentProduct = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.currentPage = action.payload;
    },
    clearProducts: (state) => {
      state.products = [];
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products;
        state.pagination = {
          ...state.pagination,
          totalItems: action.payload.total,
          totalPages: Math.ceil(action.payload.total / action.payload.limit),
          currentPage: action.payload.page,
          itemsPerPage: action.payload.limit,
        };
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
        state.pagination.totalItems += 1;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.currentProduct?.id === action.payload.id) {
          state.currentProduct = action.payload;
        }
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p.id !== action.payload);
        if (state.currentProduct?.id === action.payload) {
          state.currentProduct = null;
        }
        state.pagination.totalItems -= 1;
      });
  },
});

export const {
  clearError,
  setCurrentProduct,
  setFilters,
  resetFilters,
  setPage,
  clearProducts,
} = productSlice.actions;

export default productSlice.reducer;