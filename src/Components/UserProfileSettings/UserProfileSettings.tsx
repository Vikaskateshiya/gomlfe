import React, { useState, useEffect } from "react";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaSave } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setUser, updateProfile } from "../../store/slices/authSlice";
import AuthService from "../../Service/AuthService";
import { useTranslation } from "../../i18n/useTranslation";
import { PrimaryButton } from "../CustomUI";
import "./UserProfileSettings.css";

const UserProfileSettings = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('userProfileSettings');
  
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<{
    full_name: string;
    email: string;
  }>({
    full_name: "",
    email: ""
  });
  const [passwordData, setPasswordData] = useState<{
    current_password: string;
    new_password: string;
    confirm_password: string;
  }>({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [showPasswords, setShowPasswords] = useState<{
    current: boolean;
    new: boolean;
    confirm: boolean;
  }>({
    current: false,
    new: false,
    confirm: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.full_name || "",
        email: user.email || ""
      });
    }
  }, [user]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const validateProfile = (): Record<string, string> => {
    const newErrors: Record<string, string> = {};
    if (!profileData.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }
    if (!profileData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      newErrors.email = "Invalid email format";
    }
    return newErrors;
  };

  const validatePassword = (): Record<string, string> => {
    const newErrors: Record<string, string> = {};
    if (!passwordData.current_password) {
      newErrors.current_password = "Current password is required";
    }
    if (!passwordData.new_password) {
      newErrors.new_password = "New password is required";
    } else if (passwordData.new_password.length < 8) {
      newErrors.new_password = "Password must be at least 8 characters";
    }
    if (!passwordData.confirm_password) {
      newErrors.confirm_password = "Please confirm your new password";
    } else if (passwordData.new_password !== passwordData.confirm_password) {
      newErrors.confirm_password = t.passwordMismatch;
    }
    return newErrors;
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateProfile();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await dispatch(updateProfile(profileData));
      toast.success(t.profileUpdated);
      setErrors({});
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      toast.error(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validatePassword();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await AuthService.changePassword(passwordData.current_password, passwordData.new_password);
      toast.success(t.passwordChanged);
      setPasswordData({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });
      setErrors({});
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to change password";
      toast.error(errorMessage);
      setErrors({ password: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile-settings">
      <div className="row">
        {/* Left Column - Profile Update */}
        <div className="col-lg-6">
          <div className="profile-section">
            <h3 className="mb-3">
          {t.updateProfile}
        </h3>
        <form onSubmit={handleUpdateProfile}>
          <div className="mb-3">
                <label htmlFor="full_name" className="form-label fw-medium small">
              <FaUser className="me-2" />
              {t.fullName}
            </label>
            <input
              type="text"
                  className={`form-control form-control-sm ${errors.full_name ? "is-invalid" : ""}`}
              id="full_name"
              name="full_name"
              value={profileData.full_name}
              onChange={handleProfileChange}
              placeholder={t.fullName}
            />
            {errors.full_name && (
              <div className="invalid-feedback">{errors.full_name}</div>
            )}
          </div>

          <div className="mb-3">
                <label htmlFor="email" className="form-label fw-medium small">
              <FaEnvelope className="me-2" />
              {t.email}
            </label>
            <input
              type="email"
                  className={`form-control form-control-sm ${errors.email ? "is-invalid" : ""}`}
              id="email"
              name="email"
              value={profileData.email}
              onChange={handleProfileChange}
              placeholder={t.email}
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email}</div>
            )}
          </div>

          {errors.submit && (
            <div className="alert alert-danger" role="alert">
              {errors.submit}
            </div>
          )}

          <PrimaryButton
            type="submit"
            icon={<FaSave />}
            disabled={loading}
            size="medium"
          >
            {loading ? t.updating : t.save}
          </PrimaryButton>
        </form>
          </div>
      </div>

        {/* Right Column - Password Change */}
        <div className="col-lg-6">
      <div className="password-section">
            <h3 className="mb-3">
          {t.changePassword}
        </h3>
        <form onSubmit={handleChangePassword}>
          <div className="mb-3">
                <label htmlFor="current_password" className="form-label fw-medium small">
              <FaLock className="me-2" />
              {t.currentPassword}
            </label>
            <div className="position-relative">
              <input
                type={showPasswords.current ? "text" : "password"}
                    className={`form-control form-control-sm ${errors.current_password ? "is-invalid" : ""}`}
                id="current_password"
                name="current_password"
                value={passwordData.current_password}
                onChange={handlePasswordChange}
                placeholder={t.currentPassword}
              />
              <button
                type="button"
                    className="btn btn-link position-absolute end-0 top-50 translate-middle-y p-2"
                onClick={() => togglePasswordVisibility("current")}
              >
                {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.current_password && (
              <div className="invalid-feedback">{errors.current_password}</div>
            )}
          </div>

          <div className="mb-3">
                <label htmlFor="new_password" className="form-label fw-medium small">
              <FaLock className="me-2" />
              {t.newPassword}
            </label>
            <div className="position-relative">
              <input
                type={showPasswords.new ? "text" : "password"}
                    className={`form-control form-control-sm ${errors.new_password ? "is-invalid" : ""}`}
                id="new_password"
                name="new_password"
                value={passwordData.new_password}
                onChange={handlePasswordChange}
                placeholder={t.newPassword}
              />
              <button
                type="button"
                    className="btn btn-link position-absolute end-0 top-50 translate-middle-y p-2"
                onClick={() => togglePasswordVisibility("new")}
              >
                {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.new_password && (
              <div className="invalid-feedback">{errors.new_password}</div>
            )}
          </div>

          <div className="mb-3">
                <label htmlFor="confirm_password" className="form-label fw-medium small">
              <FaLock className="me-2" />
              {t.confirmPassword}
            </label>
            <div className="position-relative">
              <input
                type={showPasswords.confirm ? "text" : "password"}
                    className={`form-control form-control-sm ${errors.confirm_password ? "is-invalid" : ""}`}
                id="confirm_password"
                name="confirm_password"
                value={passwordData.confirm_password}
                onChange={handlePasswordChange}
                placeholder={t.confirmPassword}
              />
              <button
                type="button"
                    className="btn btn-link position-absolute end-0 top-50 translate-middle-y p-2"
                onClick={() => togglePasswordVisibility("confirm")}
              >
                {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirm_password && (
              <div className="invalid-feedback">{errors.confirm_password}</div>
            )}
          </div>

          {errors.password && (
            <div className="alert alert-danger" role="alert">
              {errors.password}
            </div>
          )}

          <PrimaryButton
            type="submit"
            icon={<FaLock />}
            disabled={loading}
            size="medium"
          >
            {loading ? t.changing : t.changePassword}
          </PrimaryButton>
        </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileSettings;

