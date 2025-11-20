import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Transcription {
  final: string;
  partial: string;
}

interface AudioInfoState {
  transcription: Transcription;
  audioId: string | null;
  isLive: boolean;
  isTranscribing: boolean;
  notesData: string | null;
  showNotesPanel: boolean;
}

const initialState: AudioInfoState = {
  transcription: {
    final: '',
    partial: '',
  },
  audioId: null,
  isLive: false,
  isTranscribing: false,
  notesData: null,
  showNotesPanel: false,
};

const audioInfoSlice = createSlice({
  name: 'audioInfo',
  initialState,
  reducers: {
    setTranscription: (state, action: PayloadAction<Transcription>) => {
      state.transcription = action.payload;
    },
    setFinalTranscription: (state, action: PayloadAction<string>) => {
      state.transcription.final = action.payload;
    },
    setPartialTranscription: (state, action: PayloadAction<string>) => {
      state.transcription.partial = action.payload;
    },
    setAudioId: (state, action: PayloadAction<string | null>) => {
      state.audioId = action.payload;
      if (action.payload) {
        console.log('🎧 Updated audioId:', action.payload);
      }
    },
    setIsLive: (state, action: PayloadAction<boolean>) => {
      state.isLive = action.payload;
    },
    setIsTranscribing: (state, action: PayloadAction<boolean>) => {
      state.isTranscribing = action.payload;
    },
    setNotesData: (state, action: PayloadAction<string | null>) => {
      state.notesData = action.payload;
    },
    openNotesPanel: (state, action: PayloadAction<string | null>) => {
      state.notesData = action.payload;
      state.showNotesPanel = true;
    },
    closeNotesPanel: (state) => {
      state.showNotesPanel = false;
    },
    resetAudioInfo: (state) => {
      state.transcription = { final: '', partial: '' };
      state.audioId = null;
      state.isLive = false;
      state.isTranscribing = false;
      state.notesData = null;
      state.showNotesPanel = false;
    },
  },
});

export const {
  setTranscription,
  setFinalTranscription,
  setPartialTranscription,
  setAudioId,
  setIsLive,
  setIsTranscribing,
  setNotesData,
  openNotesPanel,
  closeNotesPanel,
  resetAudioInfo,
} = audioInfoSlice.actions;
export default audioInfoSlice.reducer;

