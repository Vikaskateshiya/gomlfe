# Frontend Authentication Setup

This document describes the authentication system implemented in the React frontend.

## Overview

The frontend now includes a complete JWT-based authentication system that integrates with the backend API.

## Components Implemented

### 1. AuthService (`src/Service/AuthService.js`)
- Handles all authentication API calls
- Manages JWT token storage in localStorage
- Provides methods for login, register, getCurrentUser, and logout
- Includes error handling and token validation

### 2. AuthContext (`src/ContextProviders/AuthContext.jsx`)
- Global authentication state management
- Axios interceptors for automatic JWT token attachment
- 401 response handling for automatic logout
- User data persistence across browser sessions

### 3. Login Page (`src/Pages/Login/Login.jsx`)
- Updated to use email/password instead of hardcoded credentials
- Real-time form validation
- Loading states and error handling
- Link to registration page

### 4. Registration Page (`src/Pages/Register/Register.jsx`)
- Complete registration form with validation
- Password strength indicator
- Organization name field for multitenancy
- Success/error handling

### 5. Header Component (`src/Components/Header.jsx`)
- Displays user information (name, organization)
- Logout button with confirmation
- Responsive design for mobile devices

### 6. Routing (`src/App.jsx`)
- Added `/register` route
- Protected routes require valid JWT token
- Automatic redirects for unauthenticated users

## Environment Configuration

Create a `.env` file in the frontend root directory:

```env
VITE_BASE_URL=http://localhost:8000
```

## Dependencies Added

- `axios`: For HTTP requests to the backend API

## Authentication Flow

1. **Registration**: User creates account with email, password, full name, and organization
2. **Login**: User authenticates with email/password, receives JWT token
3. **Token Storage**: JWT token stored in localStorage for persistence
4. **API Requests**: All requests automatically include JWT token in Authorization header
5. **Token Validation**: Backend validates token on each request
6. **Auto-logout**: Invalid/expired tokens trigger automatic logout

## Security Features

- JWT tokens stored securely in localStorage
- Automatic token validation on app startup
- 401 response handling for expired tokens
- Form validation on both client and server side
- Password strength requirements

## Testing

To test the authentication flow:

1. Start the backend server (port 8000)
2. Start the frontend development server (`npm run dev`)
3. Navigate to the application
4. Try registering a new account
5. Login with the created account
6. Verify protected routes require authentication
7. Test logout functionality

## API Endpoints Used

- `POST /v1/auth/register` - User registration
- `POST /v1/auth/login` - User login
- `GET /v1/auth/me` - Get current user info

## Error Handling

- Network errors show user-friendly messages
- Validation errors display field-specific feedback
- 401 errors trigger automatic logout
- Loading states prevent multiple submissions
