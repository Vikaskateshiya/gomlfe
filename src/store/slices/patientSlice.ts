import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Patient {
  id?: string;
  name?: string;
  dob?: string;
  age?: number;
  gender?: string;
  mrn?: string;
  phone?: string;
  email?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  medical_history?: string;
  allergies?: string;
  medications?: string;
  [key: string]: any;
}

interface PatientState {
  patientInfo: Patient | null;
}

const initialState: PatientState = {
  patientInfo: null,
};

const patientSlice = createSlice({
  name: 'patient',
  initialState,
  reducers: {
    setPatientInfo: (state, action: PayloadAction<Patient | null>) => {
      state.patientInfo = action.payload;
    },
    clearPatientInfo: (state) => {
      state.patientInfo = null;
    },
  },
});

export const { setPatientInfo, clearPatientInfo } = patientSlice.actions;
export default patientSlice.reducer;

