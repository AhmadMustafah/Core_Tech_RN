import { createSlice } from '@reduxjs/toolkit';

interface LoadingState {
  pending: number;
}

const initialState: LoadingState = {
  pending: 0,
};

const loadingSlice = createSlice({
  name: 'loading',
  initialState,
  reducers: {
    beginRequest: state => {
      state.pending += 1;
    },
    endRequest: state => {
      state.pending = Math.max(0, state.pending - 1);
    },
    resetRequests: state => {
      state.pending = 0;
    },
  },
});

export const { beginRequest, endRequest, resetRequests } = loadingSlice.actions;
export const selectIsAppLoading = (state: { loading: LoadingState }) =>
  state.loading.pending > 0;

export default loadingSlice.reducer;
