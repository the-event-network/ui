import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  refetch: false,
  refresh: false,
  sessionExpired: false,
};

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    setRefetch: (state) => ({ ...state, refetch: !state.refetch }),
    setRefresh: (state) => ({ ...state, refresh: !state.refresh }),
    setSessionExpired: (state) => ({ ...state, sessionExpired: true }),
    clearSessionExpired: (state) => ({ ...state, sessionExpired: false }),
  },
});

export const {
  setRefetch,
  setRefresh,
  setSessionExpired,
  clearSessionExpired,
} = commonSlice.actions;
export default commonSlice.reducer;
