import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Cart, CartItem } from '../../types/consumer';
import { IProduct } from '../../types';

interface CartState extends Cart {
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  subtotal: 0,
  tax: 0,
  deliveryFee: 0,
  discount: 0,
  total: 0,
  itemCount: 0,
  lastUpdated: new Date().toISOString(),
  isLoading: false,
  error: null,
};

// Load cart from localStorage if available
const loadCartFromStorage = (): CartState => {
  try {
    const savedCart = localStorage.getItem('agrichain_cart');
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      return { ...initialState, ...parsed };
    }
  } catch (error) {
    console.error('Error loading cart from storage:', error);
  }
  return initialState;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCartFromStorage(),
  reducers: {
    // Add item to cart
    addToCart: (state, action: PayloadAction<{ product: IProduct; quantity: number; unitPrice: number; batchId: string; farmName: string }>) => {
      const { product, quantity, unitPrice, batchId, farmName } = action.payload;
      
      // Check if item already exists in cart
      const existingItemIndex = state.items.findIndex(
        item => item.product.id === product.id && item.batchId === batchId
      );

      if (existingItemIndex >= 0) {
        // Update quantity if item exists
        state.items[existingItemIndex].quantity += quantity;
        state.items[existingItemIndex].subtotal = 
          state.items[existingItemIndex].quantity * state.items[existingItemIndex].unitPrice;
      } else {
        // Add new item
        const newItem: CartItem = {
          id: `cart-item-${Date.now()}-${product.id}`,
          product,
          quantity,
          unitPrice,
          subtotal: quantity * unitPrice,
          batchId,
          farmName,
          addedAt: new Date().toISOString(),
        };
        state.items.push(newItem);
      }

      // Recalculate totals
      cartSlice.caseReducers.calculateTotals(state);
      state.lastUpdated = new Date().toISOString();
      
      // Save to localStorage
      saveCartToStorage(state);
    },

    // Update item quantity
    updateQuantity: (state, action: PayloadAction<{ itemId: string; quantity: number }>) => {
      const { itemId, quantity } = action.payload;
      const item = state.items.find(item => item.id === itemId);
      
      if (item) {
        if (quantity <= 0) {
          // Remove item if quantity is 0 or less
          state.items = state.items.filter(item => item.id !== itemId);
        } else {
          item.quantity = quantity;
          item.subtotal = item.quantity * item.unitPrice;
        }
        
        cartSlice.caseReducers.calculateTotals(state);
        state.lastUpdated = new Date().toISOString();
        saveCartToStorage(state);
      }
    },

    // Remove item from cart
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      cartSlice.caseReducers.calculateTotals(state);
      state.lastUpdated = new Date().toISOString();
      saveCartToStorage(state);
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.tax = 0;
      state.deliveryFee = 0;
      state.discount = 0;
      state.total = 0;
      state.itemCount = 0;
      state.lastUpdated = new Date().toISOString();
      localStorage.removeItem('agrichain_cart');
    },

    // Apply discount
    applyDiscount: (state, action: PayloadAction<number>) => {
      state.discount = action.payload;
      cartSlice.caseReducers.calculateTotals(state);
      saveCartToStorage(state);
    },

    // Calculate totals (internal helper)
    calculateTotals: (state) => {
      state.subtotal = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      
      // Tax calculation (5% GST)
      state.tax = state.subtotal * 0.05;
      
      // Delivery fee calculation (free for orders above ₹500)
      state.deliveryFee = state.subtotal >= 500 ? 0 : 40;
      
      // Total calculation
      state.total = state.subtotal + state.tax + state.deliveryFee - state.discount;
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

// Helper function to save cart to localStorage
const saveCartToStorage = (state: CartState) => {
  try {
    const cartData = {
      items: state.items,
      subtotal: state.subtotal,
      tax: state.tax,
      deliveryFee: state.deliveryFee,
      discount: state.discount,
      total: state.total,
      itemCount: state.itemCount,
      lastUpdated: state.lastUpdated,
    };
    localStorage.setItem('agrichain_cart', JSON.stringify(cartData));
  } catch (error) {
    console.error('Error saving cart to storage:', error);
  }
};

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyDiscount,
  calculateTotals,
  setLoading,
  setError,
} = cartSlice.actions;

export default cartSlice.reducer;
