import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { FaClock, FaExclamationTriangle } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./InactivityWarningModal.css";

interface InactivityWarningModalProps {
  show: boolean;
  onContinue: () => void;
  remainingTime: number;
}

const InactivityWarningModal = ({ show, onContinue, remainingTime }: InactivityWarningModalProps) => {
  const t = useTranslation('inactivityWarning') as {
    title: string;
    message: string;
    timeRemaining: string;
    logoutButton: string;
    continueButton: string;
  };
  const [timeLeft, setTimeLeft] = useState<number>(remainingTime);

  // Define logout handler before using it in useEffect
  const handleLogoutNow = (): void => {
    // Force logout immediately
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_user');
    window.location.href = '/';
  };

  useEffect(() => {
    if (show && remainingTime > 0) {
      setTimeLeft(remainingTime);

      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1000) {
            clearInterval(interval);
            // Auto-logout when countdown reaches 0
            handleLogoutNow();
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [show, remainingTime]);

  const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <Modal
      show={show}
      onHide={() => {}} // Prevent closing by clicking outside
      backdrop="static" // Prevent closing by clicking backdrop
      keyboard={false} // Prevent closing with Esc key
      centered
      className="inactivity-warning-modal"
    >
      <Modal.Header className="inactivity-warning-header">
        <div className="d-flex align-items-center gap-3">
          <div className="warning-icon-container">
            <FaExclamationTriangle size={24} />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
        </div>
      </Modal.Header>
      <Modal.Body className="inactivity-warning-body">
        <p className="warning-message">{t.message}</p>

        <div className="countdown-container">
          <div className="countdown-icon">
            <FaClock size={32} />
          </div>
          <div className="countdown-text">
            <div className="countdown-label">{t.timeRemaining}</div>
            <div className="countdown-time">{formatTime(timeLeft)}</div>
          </div>
        </div>

        <div className="warning-actions">
          <button
            className="btn btn-secondary logout-btn"
            onClick={handleLogoutNow}
          >
            {t.logoutButton}
          </button>
          <button
            className="btn btn-primary continue-btn"
            onClick={onContinue}
          >
            {t.continueButton}
          </button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default InactivityWarningModal;
