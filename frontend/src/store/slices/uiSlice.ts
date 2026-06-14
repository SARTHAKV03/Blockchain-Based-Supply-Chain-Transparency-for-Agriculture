import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark' | 'auto';
  sidebarCollapsed: boolean;
  language: string;
  loading: {
    global: boolean;
    components: Record<string, boolean>;
  };
  modals: {
    isProductModalOpen: boolean;
    isEventModalOpen: boolean;
    isProfileModalOpen: boolean;
  };
  alerts: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    autoClose?: boolean;
  }>;
  preferences: {
    itemsPerPage: number;
    defaultView: 'grid' | 'list';
    showTutorials: boolean;
    autoSave: boolean;
  };
}

const initialState: UIState = {
  theme: 'light',
  sidebarCollapsed: false,
  language: 'en',
  loading: {
    global: false,
    components: {},
  },
  modals: {
    isProductModalOpen: false,
    isEventModalOpen: false,
    isProfileModalOpen: false,
  },
  alerts: [],
  preferences: {
    itemsPerPage: 20,
    defaultView: 'grid',
    showTutorials: true,
    autoSave: true,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'auto'>) => {
      state.theme = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setComponentLoading: (state, action: PayloadAction<{ component: string; loading: boolean }>) => {
      state.loading.components[action.payload.component] = action.payload.loading;
    },
    openModal: (state, action: PayloadAction<keyof typeof initialState.modals>) => {
      state.modals[action.payload] = true;
    },
    closeModal: (state, action: PayloadAction<keyof typeof initialState.modals>) => {
      state.modals[action.payload] = false;
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key as keyof typeof state.modals] = false;
      });
    },
    addAlert: (state, action: PayloadAction<Omit<UIState['alerts'][0], 'id'>>) => {
      const alert = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.alerts.push(alert);
    },
    removeAlert: (state, action: PayloadAction<string>) => {
      state.alerts = state.alerts.filter(alert => alert.id !== action.payload);
    },
    clearAlerts: (state) => {
      state.alerts = [];
    },
    setPreferences: (state, action: PayloadAction<Partial<typeof initialState.preferences>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    resetUI: (state) => {
      return { ...initialState, theme: state.theme, language: state.language };
    },
  },
});

export const {
  setTheme,
  toggleSidebar,
  setSidebarCollapsed,
  setLanguage,
  setGlobalLoading,
  setComponentLoading,
  openModal,
  closeModal,
  closeAllModals,
  addAlert,
  removeAlert,
  clearAlerts,
  setPreferences,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;