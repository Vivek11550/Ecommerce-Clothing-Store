import { createSlice } from "@reduxjs/toolkit";

interface UIState {
  loading: boolean;
  loginModelOpen: boolean;
}

const initialState: UIState = {
  loading: false,
  loginModelOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showLoader: (state) => {
      state.loading = true;
    },
    hideLoader: (state) => {
      state.loading = false;
    },
    openLoginModel: (state) => {
      state.loginModelOpen = true;
    },
    closeLoginModel: (state) => {
      state.loginModelOpen = false;
    },
  },
});

export const { showLoader, hideLoader, openLoginModel, closeLoginModel } =
  uiSlice.actions;
export default uiSlice.reducer;
