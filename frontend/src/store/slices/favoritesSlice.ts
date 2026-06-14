/**
 * Favorites Redux Slice
 * Manages favorite products state
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { favoriteService, FavoriteItem } from '../../services/favoriteService';
import { IProduct } from '../../types';

interface FavoritesState {
  items: FavoriteItem[];
  favoriteIds: string[];
  loading: boolean;
  error: string | null;
}

const initialState: FavoritesState = {
  items: [],
  favoriteIds: [],
  loading: false,
  error: null,
};

// Async Thunks
export const loadFavorites = createAsyncThunk(
  'favorites/loadFavorites',
  async (userId: string) => {
    const favorites = await favoriteService.getFavorites(userId);
    return favorites;
  }
);

export const addToFavorites = createAsyncThunk(
  'favorites/addToFavorites',
  async ({ userId, product }: { userId: string; product: IProduct }) => {
    const favorite = await favoriteService.addFavorite(userId, product);
    return favorite;
  }
);

export const removeFromFavorites = createAsyncThunk(
  'favorites/removeFromFavorites',
  async ({ userId, productId }: { userId: string; productId: string }) => {
    await favoriteService.removeFavorite(userId, productId);
    return productId;
  }
);

export const clearAllFavorites = createAsyncThunk(
  'favorites/clearAllFavorites',
  async (userId: string) => {
    await favoriteService.clearFavorites(userId);
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    resetFavorites: (state) => {
      state.items = [];
      state.favoriteIds = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load Favorites
      .addCase(loadFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadFavorites.fulfilled, (state, action: PayloadAction<FavoriteItem[]>) => {
        state.loading = false;
        state.items = action.payload;
        state.favoriteIds = action.payload.map(fav => fav.productId);
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load favorites';
      })
      // Add to Favorites
      .addCase(addToFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToFavorites.fulfilled, (state, action: PayloadAction<FavoriteItem>) => {
        state.loading = false;
        // Check if not already in array
        const exists = state.items.find(item => item.id === action.payload.id);
        if (!exists) {
          state.items.push(action.payload);
          state.favoriteIds.push(action.payload.productId);
        }
      })
      .addCase(addToFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add favorite';
      })
      // Remove from Favorites
      .addCase(removeFromFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromFavorites.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.items = state.items.filter(item => item.productId !== action.payload);
        state.favoriteIds = state.favoriteIds.filter(id => id !== action.payload);
      })
      .addCase(removeFromFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to remove favorite';
      })
      // Clear All Favorites
      .addCase(clearAllFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearAllFavorites.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
        state.favoriteIds = [];
      })
      .addCase(clearAllFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to clear favorites';
      });
  },
});

export const { resetFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
