import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IOrganization } from '../../types';

interface OrganizationState {
  organizations: IOrganization[];
  currentOrganization: IOrganization | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: OrganizationState = {
  organizations: [],
  currentOrganization: null,
  isLoading: false,
  error: null,
};

const organizationSlice = createSlice({
  name: 'organizations',
  initialState,
  reducers: {
    setOrganizations: (state, action: PayloadAction<IOrganization[]>) => {
      state.organizations = action.payload;
    },
    setCurrentOrganization: (state, action: PayloadAction<IOrganization | null>) => {
      state.currentOrganization = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { setOrganizations, setCurrentOrganization, clearError } = organizationSlice.actions;
export default organizationSlice.reducer;