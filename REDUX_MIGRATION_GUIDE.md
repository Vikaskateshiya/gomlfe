# Redux Migration Guide

This document outlines the migration from React Context API to Redux Toolkit.

## Migration Pattern

### Before (Context API):
```javascript
import { useContext } from "react";
import { AuthContext } from "../ContextProviders/AuthContext";
import { LanguageContext } from "../ContextProviders/LanguageContext";
import { PatientContext } from "../ContextProviders/PatientContext";
import { useAudioInfo } from "../ContextProviders/AudioInfoContext";

const MyComponent = () => {
  const { user, isAuthenticated, login, logout } = useContext(AuthContext);
  const { language, setLanguage } = useContext(LanguageContext);
  const { patientInfo, setPatientInfo } = useContext(PatientContext);
  const { transcription, audioId, setAudioId } = useAudioInfo();
  
  // Usage
  setLanguage("en");
  setPatientInfo(patient);
};
```

### After (Redux Toolkit):
```javascript
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { loginUser, logoutUser } from "../store/slices/authSlice";
import { setLanguage } from "../store/slices/languageSlice";
import { setPatientInfo } from "../store/slices/patientSlice";
import { setAudioId, setTranscription } from "../store/slices/audioInfoSlice";

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const { patientInfo } = useAppSelector((state) => state.patient);
  const { transcription, audioId } = useAppSelector((state) => state.audioInfo);
  
  // Usage
  dispatch(setLanguage("en"));
  dispatch(setPatientInfo(patient));
};
```

## Redux Slices

### Auth Slice (`store/slices/authSlice.js`)
- **State**: `isAuthenticated`, `user`, `ready`, `showInactivityWarning`
- **Actions**: `loginUser`, `registerUser`, `logoutUser`, `checkAuth`, `getCurrentUser`, `updateProfile`, `setUser`, `setShowInactivityWarning`, `continueSession`

### Language Slice (`store/slices/languageSlice.js`)
- **State**: `language` (persisted to localStorage)
- **Actions**: `setLanguage(lang)`

### Patient Slice (`store/slices/patientSlice.js`)
- **State**: `patientInfo`
- **Actions**: `setPatientInfo(patient)`, `clearPatientInfo()`

### AudioInfo Slice (`store/slices/audioInfoSlice.js`)
- **State**: `transcription`, `audioId`, `isLive`, `isTranscribing`, `notesData`, `showNotesPanel`
- **Actions**: 
  - `setTranscription({ final, partial })`
  - `setFinalTranscription(text)`
  - `setPartialTranscription(text)`
  - `setAudioId(id)`
  - `setIsLive(boolean)`
  - `setIsTranscribing(boolean)`
  - `openNotesPanel(notes)`
  - `closeNotesPanel()`
  - `resetAudioInfo()`

## Files Updated

✅ **Completed:**
- `src/main.jsx` - Added Redux Provider
- `src/App.jsx` - Removed Context Providers, added AuthInitializer
- `src/Components/AuthInitializer.jsx` - New component for auth initialization
- `src/Components/RegularUserRoute.jsx`
- `src/Components/SuperAdminRoute.jsx`
- `src/Components/ProtectedRoute.jsx`
- `src/Pages/Login/Login.jsx`
- `src/Pages/Register/Register.jsx`
- `src/Pages/Home/Home.jsx`
- `src/Components/TopHeader/TopHeader.jsx`
- `src/Pages/NewSession/NewSession.jsx`

## Files Still Needing Updates

The following files still use Context API and need to be migrated:

### Pages:
- `src/Pages/Sessions/Sessions.jsx` - Uses AuthContext, LanguageContext, PatientContext
- `src/Pages/SessionDetails/SessionDetails.jsx` - Uses AuthContext, LanguageContext, PatientContext
- `src/Pages/Patients/Patients.jsx` - Uses AuthContext, LanguageContext, PatientContext
- `src/Pages/Patients/PatientForm.jsx` - Uses LanguageContext
- `src/Pages/Search/Search.jsx` - Uses LanguageContext
- `src/Pages/Settings/Settings.jsx` - Uses LanguageContext
- `src/Pages/Settings/AccountSettings.jsx` - Uses LanguageContext, AuthContext
- `src/Pages/Help/Help.jsx` - Uses LanguageContext
- `src/Pages/Help/ContactSupport.jsx` - Uses LanguageContext, AuthContext
- `src/Pages/ForgotPassword/ForgotPassword.jsx` - Uses LanguageContext
- `src/Pages/UploadAudio/UploadAudio.jsx` - Uses AudioInfoContext

### Components:
- `src/Components/transcribe.jsx` - Uses PatientContext, AudioInfoContext
- `src/Components/UploadComponent.jsx` - Uses PatientContext, AudioInfoContext
- `src/Components/NotesPanel/NotesPanel.jsx` - Uses AudioInfoContext
- `src/Components/UserProfileSettings/UserProfileSettings.jsx` - Uses AuthContext, LanguageContext
- `src/Components/Workflow/Workflow.jsx` - Uses LanguageContext
- `src/Components/UseCases/UseCases.jsx` - Uses LanguageContext
- `src/Components/Testimonials/Testimonials.jsx` - Uses LanguageContext
- `src/Components/SocialProof/SocialProof.jsx` - Uses LanguageContext
- `src/Service/RecordingApi.js` - Uses AudioInfoContext

## Migration Steps for Remaining Files

1. **Remove Context imports:**
   ```javascript
   // Remove these
   import { useContext } from "react";
   import { AuthContext } from "../ContextProviders/AuthContext";
   import { LanguageContext } from "../ContextProviders/LanguageContext";
   import { PatientContext } from "../ContextProviders/PatientContext";
   import { useAudioInfo } from "../ContextProviders/AudioInfoContext";
   ```

2. **Add Redux imports:**
   ```javascript
   import { useAppDispatch, useAppSelector } from "../store/hooks";
   import { /* specific actions */ } from "../store/slices/[sliceName]";
   ```

3. **Replace useContext calls:**
   ```javascript
   // Before
   const { user, isAuthenticated } = useContext(AuthContext);
   
   // After
   const { user, isAuthenticated } = useAppSelector((state) => state.auth);
   ```

4. **Replace setter calls:**
   ```javascript
   // Before
   setLanguage("en");
   
   // After
   dispatch(setLanguage("en"));
   ```

5. **Remove Context Provider wrappers:**
   ```javascript
   // Before
   <PatientProvider>
     <MyComponent />
   </PatientProvider>
   
   // After
   <MyComponent />
   ```

## Testing Checklist

- [ ] Login/Logout works correctly
- [ ] Language switching persists
- [ ] Patient selection works
- [ ] Audio recording and transcription work
- [ ] All protected routes work
- [ ] Super admin routes work
- [ ] Inactivity warning modal appears
- [ ] All forms submit correctly

## Notes

- The Redux store is configured in `src/store/store.js`
- Custom hooks are available in `src/store/hooks.js`
- All slices are in `src/store/slices/`
- The old Context Provider files can be removed after migration is complete

