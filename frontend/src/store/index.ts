import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

// Import reducers
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import harvestReducer from './slices/harvestSlice';
import orderReducer from './slices/orderSlice';
import supplyChainReducer from './slices/supplyChainSlice';
import organizationReducer from './slices/organizationSlice';
import notificationReducer from './slices/notificationSlice';
import analyticsReducer from './slices/analyticsSlice';
import uiReducer from './slices/uiSlice';
import qualityReducer from './slices/qualitySlice';
import cartReducer from './slices/cartSlice';
import consumerOrdersReducer from './slices/ordersSlice';
import favoritesReducer from './slices/favoritesSlice';

// Persist configuration
const persistConfig = {
  key: 'agrichain',
  storage,
  whitelist: ['auth', 'ui', 'cart', 'consumerOrders', 'favorites'], // Persist auth, UI, cart, consumer orders, and favorites state
  blacklist: ['products', 'harvests', 'orders', 'supplyChain', 'notifications', 'quality'], // Don't persist these (fresh data on reload)
};

// Root reducer combining all feature reducers
const rootReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  harvests: harvestReducer,
  orders: orderReducer,
  supplyChain: supplyChainReducer,
  organizations: organizationReducer,
  notifications: notificationReducer,
  analytics: analyticsReducer,
  ui: uiReducer,
  quality: qualityReducer,
  cart: cartReducer,
  consumerOrders: consumerOrdersReducer,
  favorites: favoritesReducer,
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store with middleware
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        ignoredPaths: ['items.dates'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Create persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks for use throughout the app
export { useAppDispatch, useAppSelector } from './hooks';