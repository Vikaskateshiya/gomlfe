import { useEffect, ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { checkAuth, setShowInactivityWarning, continueSession } from '../store/slices/authSlice';
import AuthService from '../Service/AuthService';
import InactivityWarningModal from './Modal/InactivityWarningModal';

interface AuthInitializerProps {
  children: ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useAppDispatch();
  const { ready, showInactivityWarning } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Set up inactivity warning callback
    AuthService.setWarningCallback(() => {
      dispatch(setShowInactivityWarning(true));
    });

    // Check if user is already authenticated
    dispatch(checkAuth());
  }, [dispatch]);

  const handleContinueSession = (): void => {
    dispatch(continueSession());
  };

  // Show loading spinner while checking auth
  if (!ready) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {showInactivityWarning && (
        <InactivityWarningModal
          show={showInactivityWarning}
          onContinue={handleContinueSession}
          remainingTime={5 * 60 * 1000} // 5 minutes in milliseconds
        />
      )}
    </>
  );
}
