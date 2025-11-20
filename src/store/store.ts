import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import patientReducer from './slices/patientSlice';
import languageReducer from './slices/languageSlice';
import audioInfoReducer from './slices/audioInfoSlice';
import themeReducer from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    patient: patientReducer,
    language: languageReducer,
    audioInfo: audioInfoReducer,
    theme: themeReducer,
  },
});

// Make store available globally for inactivity warning callback
declare global {
  interface Window {
    __REDUX_STORE__?: typeof store;
  }
}

if (typeof window !== 'undefined') {
  window.__REDUX_STORE__ = store;
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

