import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Row, Col, Card, Breadcrumb } from "react-bootstrap";
import { FaSave, FaTimes, FaUser, FaPhone, FaHeartbeat } from "react-icons/fa";
import MainLayout from "../../Components/Layouts/MainLayout";
import { toast } from "react-toastify";
import {
  getPatient,
  createPatient,
  updatePatient,
  Patient,
} from "../../Service/PatientApi";
import { useTranslation } from "../../i18n/useTranslation";
import "./PatientForm.css";

const FIELD_LIMITS = {
  patient_name: 40,
  patient_mrn: 30,
  patient_phone: 20,
  patient_email: 255,
  patient_address: 2000,
  emergency_contact: 40,
  emergency_phone: 20,
  medical_history: 5000,
  allergies: 2000,
  medications: 2000,
};

const PatientForm = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const t = useTranslation("patientForm");
  
  const isEditMode = Boolean(patientId);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    patient_name: "",
    patient_dob: "",
    patient_age: "",
    patient_gender: "",
    patient_mrn: "",
    patient_phone: "",
    patient_email: "",
    patient_address: "",
    emergency_contact: "",
    emergency_phone: "",
    medical_history: "",
    allergies: "",
    medications: "",
  });

  const getMaxDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
  };

  const calculateAgeYears = (dob: string): number | undefined => {
    if (!dob) return undefined;
    const today = new Date();
    const birth = new Date(dob);
    let years = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      years--;
    }
    return years >= 0 ? years : undefined;
  };

  const calculateAge = (dob: string) => {
    if (!dob) return "";
    const today = new Date();
    const birth = new Date(dob);
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    
    // Adjust if birthday hasn't occurred this year
    if (months < 0 || (months === 0 && today.getDate() < birth.getDate())) {
      years--;
      months += 12;
    }
    
    // Adjust months if the day hasn't occurred this month
    if (today.getDate() < birth.getDate()) {
      months--;
      if (months < 0) {
        months += 12;
        years--;
      }
    }
    
    if (years < 0) return ""; // Invalid date (future)
    
    if (years === 0) {
      return months === 0 ? "Less than 1 month" : `${months} ${months === 1 ? 'month' : 'months'}`;
    }
    
    if (months === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`;
    }
    
    return `${years} ${years === 1 ? 'year' : 'years'} ${months} ${months === 1 ? 'month' : 'months'}`;
  };

  const handleFormChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    const limit = FIELD_LIMITS[name as keyof typeof FIELD_LIMITS];
    if (limit && value.length > limit) return;

    // Validate phone numbers - only allow numbers, spaces, hyphens, and plus sign
    if (name === "patient_phone" || name === "emergency_phone") {
      // Allow only digits, spaces, hyphens, and plus sign
      const phoneRegex = /^[0-9\s\-\+]*$/;
      if (value && !phoneRegex.test(value)) {
        return; // Don't update if invalid character
      }
    }

    // Validate MRN - only allow alphanumeric characters
    if (name === "patient_mrn") {
      const mrnRegex = /^[a-zA-Z0-9]*$/;
      if (value && !mrnRegex.test(value)) {
        return; // Don't update if invalid character
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "patient_dob" ? { patient_age: calculateAge(value) } : {}),
    }));
  };

  useEffect(() => {
    if (!isEditMode || !patientId) return;

      setLoading(true);
      getPatient(patientId)
      .then((data) => {
        if (!data) {
            toast.error("Patient not found");
          return navigate("/patients");
          }
        setFormData({
          patient_name: data.patient_name || "",
          patient_dob: data.patient_dob || "",
          patient_age: data.patient_dob ? calculateAge(data.patient_dob) : "",
          patient_gender: data.patient_gender || "",
          patient_mrn: data.patient_mrn || "",
          patient_phone: data.patient_phone || "",
          patient_email: data.patient_email || "",
          patient_address: data.patient_address || "",
          emergency_contact: data.emergency_contact || "",
          emergency_phone: data.emergency_phone || "",
          medical_history: data.medical_history || "",
          allergies: data.allergies || "",
          medications: data.medications || "",
        });
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  // Recalculate age when DOB changes (for both new and edit modes)
  useEffect(() => {
    if (formData.patient_dob) {
      const calculatedAge = calculateAge(formData.patient_dob);
      if (calculatedAge !== formData.patient_age) {
        setFormData((prev) => ({
          ...prev,
          patient_age: calculatedAge,
        }));
      }
    } else if (formData.patient_age) {
      // Clear age if DOB is cleared
      setFormData((prev) => ({
        ...prev,
        patient_age: "",
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.patient_dob, formData.patient_age]);

  // Email validation function
  const validateEmail = (email: string): boolean => {
    if (!email || !email.trim()) return true; // Empty is valid (optional field)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};

    // Trim and validate patient name
    const trimmedName = formData.patient_name?.trim() || "";
    
    if (!trimmedName) {
      newErrors.patient_name = t.patientNameRequired || "Patient name is required";
    } else if (trimmedName.length > 40) {
      newErrors.patient_name = `${t.patientName} ${t.exceedsLimit} 40 ${t.characters}`;
    }

    // Validate phone numbers - format and length
    if (formData.patient_phone) {
      const phoneRegex = /^[0-9\s\-\+]+$/;
      if (!phoneRegex.test(formData.patient_phone)) {
        newErrors.patient_phone = t.invalidPhone || "Phone number can only contain numbers, spaces, hyphens, and plus sign";
      } else if (formData.patient_phone.length > 20) {
        newErrors.patient_phone = `${t.phone} ${t.exceedsLimit} 20 ${t.characters}`;
      }
    }

    if (formData.emergency_phone) {
      const phoneRegex = /^[0-9\s\-\+]+$/;
      if (!phoneRegex.test(formData.emergency_phone)) {
        newErrors.emergency_phone = t.invalidPhone || "Phone number can only contain numbers, spaces, hyphens, and plus sign";
      } else if (formData.emergency_phone.length > 20) {
        newErrors.emergency_phone = `${t.emergencyPhone} ${t.exceedsLimit} 20 ${t.characters}`;
      }
    }

    // Validate MRN - alphanumeric only
    if (formData.patient_mrn) {
      const mrnRegex = /^[a-zA-Z0-9]+$/;
      if (!mrnRegex.test(formData.patient_mrn)) {
        newErrors.patient_mrn = t.invalidMRN || "MRN can only contain letters and numbers";
      } else if (formData.patient_mrn.length > 30) {
        newErrors.patient_mrn = `MRN ${t.exceedsLimit} 30 ${t.characters}`;
      }
    }

    // Validate emergency contact name
    if (formData.emergency_contact && formData.emergency_contact.length > 40) {
      newErrors.emergency_contact = `${t.emergencyContactName} ${t.exceedsLimit} 40 ${t.characters}`;
    }

    // Validate email format
    if (formData.patient_email && !validateEmail(formData.patient_email)) {
      newErrors.patient_email = t.invalidEmail || "Invalid email format";
    }

    // Validate date of birth (cannot be in the future)
    if (formData.patient_dob) {
      const dobDate = new Date(formData.patient_dob);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare dates only
      if (dobDate > today) {
        newErrors.patient_dob = t.invalidDateOfBirth || "Date of birth cannot be in the future";
      }
    }

    // If there are validation errors, show them and return
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);
      return;
    }

    // Clear any previous errors
    setErrors({});

    const payload: Partial<Patient> = {
      ...formData,
      patient_name: trimmedName, // Use trimmed name
      patient_email: formData.patient_email?.trim() || undefined, // Trim email
      patient_age: formData.patient_dob ? calculateAgeYears(formData.patient_dob) : undefined,
    };

    setSaving(true);

    try {
      if (isEditMode) {
        await updatePatient(patientId!, payload);
        toast.success(t.patientUpdated || "Patient updated successfully");
      } else {
        await createPatient(payload);
        toast.success(t.patientAdded || "Patient added successfully");
      }
      navigate("/patients");
    } catch (err: any) {
      // Extract error message from various possible formats
      let errorMessage = t.errorSaving || "Error saving patient";
      
      if (err?.response?.data) {
        const errorData = err.response.data;
        
        // Handle Pydantic validation errors (422)
        if (err.response.status === 422) {
          if (Array.isArray(errorData.detail)) {
            // Pydantic validation errors array
            const firstError = errorData.detail[0];
            if (firstError?.msg) {
              errorMessage = firstError.msg;
            } else if (typeof firstError === 'string') {
              errorMessage = firstError;
            }
          } else if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } else if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } else if (err?.message) {
        // Extract message from Error object (remove "API Error XXX: " prefix if present)
        errorMessage = err.message.replace(/^API Error \d+: /, '');
      }
      
      toast.error(errorMessage);
      
      // Set field errors if provided by backend
      if (err?.response?.data?.errors) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <div className="patient-form-container">
        <Breadcrumb className="mb-3">
          <Breadcrumb.Item href="/home">Dashboard</Breadcrumb.Item>
          <Breadcrumb.Item href="/patients">Patients</Breadcrumb.Item>
          <Breadcrumb.Item active>
            {isEditMode ? t.editPatient : t.addPatient}
          </Breadcrumb.Item>
        </Breadcrumb>

        {/* ONE MAIN CARD */}
        <Card className="main-card">
          <Card.Body>
            {/* ACTION BUTTONS CARD - AT TOP */}
            <div className="footer-card mb-4">
              <div className="footer-icon">
                <FaSave />
              </div>
              <div className="flex-grow-1">
                <h5 className="mb-1">{isEditMode ? t.editPatient : t.addPatient}</h5>
                <p className="text-muted small mb-0 d-none d-md-block">
                  {isEditMode ? (t.editPatientDescription || "Update patient information") : (t.addPatientDescription || "Add a new patient to the system")}
              </p>
            </div>
              <div className="d-flex gap-2 flex-md-row flex-column w-100 w-md-auto">
                <button
                  className="btn btn-outline-secondary btn-cancel"
                  style={{
                    borderColor: "var(--louna-primary)",
                    color: "var(--louna-text-primary)",
                    backgroundColor: "transparent",
                    fontFamily: "var(--louna-font-primary)",
                    fontWeight: "var(--font-weight-semibold)"
                  }}
                  onClick={() => navigate("/patients")}
                >
                  <FaTimes className="me-2" />
                  {t.cancel || "Cancel"}
                </button>
                <button
                  className="btn-save"
                  style={{
                    backgroundColor: "var(--louna-primary)",
                    color: "white",
                    borderColor: "var(--louna-primary)",
                    fontFamily: "var(--louna-font-primary)",
                    fontWeight: "var(--font-weight-semibold)"
                  }}
                disabled={saving}
                  onClick={handleSave}
                >
                  <div className="save-icon-wrapper">
                    {saving ? (
                      <div className="spinner-border spinner-border-sm text-white" role="status" style={{ width: "16px", height: "16px" }}>
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    ) : (
                      <FaSave />
                    )}
            </div>
                  <span>{saving ? (t.saving || "Saving...") : (isEditMode ? (t.updatePatient || "Update Patient") : (t.addPatient || "Add Patient"))}</span>
                </button>
          </div>
        </div>

            {/* 2-COLUMN LAYOUT SECTIONS */}
            <Row>
              {/* LEFT: BASIC INFO */}
              <Col lg={6} className="section-wrapper">
                <div className="section">
                  <div className="section-title">
                    <FaUser className="me-2" /> {t.basicInfo}
                  </div>
                  <div className="section-bar blue"></div>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.patientName} *</Form.Label>
                      <Form.Control
                        name="patient_name"
                        value={formData.patient_name}
                        onChange={handleFormChange}
                      isInvalid={!!errors.patient_name}
                        required
                      maxLength={40}
                      onBlur={(e) => {
                        // Trim on blur
                        const trimmed = e.target.value.trim();
                        if (trimmed !== formData.patient_name) {
                          handleFormChange({ target: { name: "patient_name", value: trimmed } } as any);
                        }
                      }}
                    />
                    {errors.patient_name && (
                      <Form.Control.Feedback type="invalid" className="d-block">
                        {errors.patient_name}
                      </Form.Control.Feedback>
                    )}
                    </Form.Group>

                  <Row>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.dateOfBirth}</Form.Label>
                      <Form.Control
                        type="date"
                        name="patient_dob"
                        value={formData.patient_dob}
                        onChange={handleFormChange}
                          max={getMaxDate()}
                          isInvalid={!!errors.patient_dob}
                      />
                        {errors.patient_dob && (
                          <Form.Control.Feedback type="invalid" className="d-block">
                            {errors.patient_dob}
                          </Form.Control.Feedback>
                        )}
                    </Form.Group>
                  </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.age}</Form.Label>
                      <Form.Control
                          value={formData.patient_age || ""} 
                        readOnly
                          placeholder={formData.patient_dob ? "" : "Select date of birth"}
                          className={formData.patient_age ? "" : "text-muted"}
                      />
                    </Form.Group>
                  </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.gender}</Form.Label>
                      <Form.Select
                        name="patient_gender"
                        value={formData.patient_gender}
                        onChange={handleFormChange}
                      >
                        <option value="">{t.selectGender}</option>
                        <option value="Male">{t.male}</option>
                        <option value="Female">{t.female}</option>
                        <option value="Other">{t.other}</option>
                      </Form.Select>
                    </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.mrn}</Form.Label>
                      <Form.Control
                        name="patient_mrn"
                        value={formData.patient_mrn}
                        onChange={handleFormChange}
                      maxLength={30}
                      />
                    </Form.Group>

                  <Row>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.phone}</Form.Label>
                      <Form.Control
                        name="patient_phone"
                        value={formData.patient_phone}
                        onChange={handleFormChange}
                          maxLength={20}
                          isInvalid={!!errors.patient_phone}
                      />
                        {errors.patient_phone && (
                          <Form.Control.Feedback type="invalid" className="d-block">
                            {errors.patient_phone}
                          </Form.Control.Feedback>
                        )}
                    </Form.Group>
                  </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.email}</Form.Label>
                      <Form.Control
                        type="email"
                        name="patient_email"
                        value={formData.patient_email}
                        onChange={handleFormChange}
                          maxLength={255}
                          isInvalid={!!errors.patient_email}
                      />
                        {errors.patient_email && (
                          <Form.Control.Feedback type="invalid" className="d-block">
                            {errors.patient_email}
                          </Form.Control.Feedback>
                        )}
                    </Form.Group>
                  </Col>
                </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.address}</Form.Label>
                      <Form.Control
                        as="textarea"
                      rows={2}
                        name="patient_address"
                        value={formData.patient_address}
                        onChange={handleFormChange}
                      maxLength={2000}
                      />
                    </Form.Group>

                  {/* EMERGENCY */}
                  <div className="section-title mt-4">
                    <FaPhone className="me-2" /> {t.emergencyContact}
              </div>
                  <div className="section-bar red"></div>

                  <Row>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.emergencyContactName}</Form.Label>
                      <Form.Control
                        name="emergency_contact"
                        value={formData.emergency_contact}
                        onChange={handleFormChange}
                          maxLength={40}
                          isInvalid={!!errors.emergency_contact}
                      />
                        {errors.emergency_contact && (
                          <Form.Control.Feedback type="invalid" className="d-block">
                            {errors.emergency_contact}
                          </Form.Control.Feedback>
                        )}
                    </Form.Group>
                  </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.emergencyPhone}</Form.Label>
                      <Form.Control
                        name="emergency_phone"
                        value={formData.emergency_phone}
                        onChange={handleFormChange}
                          maxLength={20}
                          isInvalid={!!errors.emergency_phone}
                      />
                        {errors.emergency_phone && (
                          <Form.Control.Feedback type="invalid" className="d-block">
                            {errors.emergency_phone}
                          </Form.Control.Feedback>
                        )}
                    </Form.Group>
                  </Col>
                </Row>
              </div>
              </Col>

              {/* RIGHT: MEDICAL INFO */}
              <Col lg={6} className="section-wrapper">
                <div className="section">
                  <div className="section-title">
                    <FaHeartbeat className="me-2" /> {t.medicalInfo}
                  </div>

                  <div className="section-bar green"></div>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.medicalHistory}</Form.Label>
                      <Form.Control
                        as="textarea"
                      rows={3}
                        name="medical_history"
                        value={formData.medical_history}
                        onChange={handleFormChange}
                      maxLength={5000}
                      />
                    </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.allergies}</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="allergies"
                        value={formData.allergies}
                        onChange={handleFormChange}
                      maxLength={2000}
                      />
                    </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>{t.medications}</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="medications"
                        value={formData.medications}
                        onChange={handleFormChange}
                      maxLength={2000}
                      />
                    </Form.Group>
                </div>
                  </Col>
                </Row>
          </Card.Body>
        </Card>
      </div>
    </MainLayout>
  );
};

export default PatientForm;
