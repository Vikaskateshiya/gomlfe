import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Initialize language from localStorage or default to 'en'
const getInitialLanguage = (): 'en' | 'fr' => {
  if (typeof window !== 'undefined') {
    const savedLanguage = localStorage.getItem('louna_language');
    return (savedLanguage === 'fr' ? 'fr' : 'en') as 'en' | 'fr';
  }
  return 'en';
};

interface LanguageState {
  language: 'en' | 'fr';
}

const initialState: LanguageState = {
  language: getInitialLanguage(),
};

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<'en' | 'fr'>) => {
      state.language = action.payload;
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('louna_language', action.payload);
      }
    },
  },
});

export const { setLanguage } = languageSlice.actions;
export default languageSlice.reducer;

