import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Row, Col } from "react-bootstrap";
import { 
  FaArrowLeft, 
  FaEdit, 
  FaUser, 
  FaPhone, 
  FaEnvelope, 
  FaCalendarAlt, 
  FaIdCard,
  FaMapMarkerAlt,
  FaHeartbeat,
  FaExclamationTriangle,
  FaPills,
  FaUserMd
} from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import MainLayout from "../../Components/Layouts/MainLayout";
import { toast } from "react-toastify";
import { getPatient, Patient } from "../../Service/PatientApi";
import { useTranslation } from "../../i18n/useTranslation";
import "./PatientDetails.css";

const PatientDetails = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('patientDetails');
  
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatientDetails = async () => {
      if (!patientId) {
        setError("Patient ID is required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const patientData = await getPatient(patientId);
        setPatient(patientData);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error('Error fetching patient details:', err);
        setError(errorMessage);
        toast.error(`Failed to load patient details: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientDetails();
  }, [patientId]);

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Not given";
    try {
      return new Date(dateString).toLocaleDateString(language === "fr" ? "fr-FR" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch {
      return dateString;
    }
  };

  const handleEdit = () => {
    if (patient?.id) {
      navigate(`/patients/edit/${patient.id}`);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="patient-details-container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading patient details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !patient) {
    return (
      <MainLayout>
        <div className="patient-details-container">
          <div className="text-center py-5">
            <FaUser size={48} className="text-muted mb-3" />
            <h5 className="text-muted">{error || "Patient not found"}</h5>
            <button 
              className="btn btn-primary mt-3"
              onClick={() => navigate("/patients")}
            >
              <FaArrowLeft className="me-2" />
              Back to Patients
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="patient-details-container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-outline-secondary"
              onClick={() => navigate("/patients")}
            >
              <FaArrowLeft className="me-2" />
              Back
            </button>
            <h1 className="mb-0 fw-bold" style={{ color: "var(--color-text-primary)" }}>
              {t.patientDetails}
            </h1>
          </div>
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={handleEdit}
          >
            <FaEdit size={16} />
            {t.editPatient}
          </button>
        </div>

        {/* Patient Information Cards */}
        <Row className="g-4">
          {/* Basic Information */}
          <Col md={6}>
            <Card className="h-100" style={{ border: "2px solid #e9ecef", borderRadius: "12px" }}>
              <Card.Header className="bg-primary text-white">
                <h5 className="mb-0 d-flex align-items-center gap-2">
                  <FaUser />
                  {t.basicInformation}
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="patient-detail-item">
                  <strong>{t.patientName}:</strong>
                  <span className={!patient.patient_name ? "text-muted-italic" : ""}>{patient.patient_name || "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong>{t.dateOfBirth}:</strong>
                  <span className={!patient.patient_dob ? "text-muted-italic" : ""}>{formatDate(patient.patient_dob)}</span>
                </div>
                <div className="patient-detail-item">
                  <strong>{t.age}:</strong>
                  <span className={!patient.patient_age ? "text-muted-italic" : ""}>{patient.patient_age ? `${patient.patient_age} years` : "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong>{t.gender}:</strong>
                  <span className={!patient.patient_gender ? "text-muted-italic" : ""}>{patient.patient_gender || "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong>{t.mrn}:</strong>
                  <span className={!patient.patient_mrn ? "text-muted-italic" : ""}>
                    {patient.patient_mrn || "Not given"}
                  </span>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Contact Information */}
          <Col md={6}>
            <Card className="h-100" style={{ border: "2px solid #e9ecef", borderRadius: "12px" }}>
              <Card.Header className="bg-info text-white">
                <h5 className="mb-0 d-flex align-items-center gap-2">
                  <FaPhone />
                  {t.contactInformation}
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="patient-detail-item">
                  <strong><FaPhone className="me-2" />{t.phone}:</strong>
                  <span className={!patient.patient_phone ? "text-muted-italic" : ""}>{patient.patient_phone || "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong><FaEnvelope className="me-2" />{t.email}:</strong>
                  <span className={!patient.patient_email ? "text-muted-italic" : ""}>{patient.patient_email || "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong><FaMapMarkerAlt className="me-2" />{t.address}:</strong>
                  <span className={!patient.patient_address ? "text-muted-italic" : ""}>{patient.patient_address || "Not given"}</span>
                </div>
                <div className="patient-detail-item">
                  <strong><FaUserMd className="me-2" />{t.emergencyContact}:</strong>
                  <span className={!patient.emergency_contact ? "text-muted-italic" : ""}>{patient.emergency_contact || "Not given"}</span>
                </div>
                {patient.emergency_phone && (
                  <div className="patient-detail-item">
                    <strong>{t.emergencyPhone}:</strong>
                    <span>{patient.emergency_phone}</span>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Medical Information */}
          <Col md={12}>
            <Card style={{ border: "2px solid #e9ecef", borderRadius: "12px" }}>
              <Card.Header className="bg-danger text-white">
                <h5 className="mb-0 d-flex align-items-center gap-2">
                  <FaHeartbeat />
                  {t.medicalInformation}
                </h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={4}>
                    <div className="patient-detail-section">
                      <h6 className="d-flex align-items-center gap-2 mb-3">
                        <FaHeartbeat className="text-primary" />
                        {t.medicalHistory}
                      </h6>
                      <div className="patient-detail-content">
                        {patient.medical_history ? (
                          <p>{patient.medical_history}</p>
                        ) : (
                          <p className="text-muted">{t.noInformation}</p>
                        )}
                      </div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="patient-detail-section">
                      <h6 className="d-flex align-items-center gap-2 mb-3">
                        <FaExclamationTriangle className="text-warning" />
                        {t.allergies}
                      </h6>
                      <div className="patient-detail-content">
                        {patient.allergies ? (
                          <p>{patient.allergies}</p>
                        ) : (
                          <p className="text-muted">{t.noInformation}</p>
                        )}
                      </div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="patient-detail-section">
                      <h6 className="d-flex align-items-center gap-2 mb-3">
                        <FaPills className="text-success" />
                        {t.medications}
                      </h6>
                      <div className="patient-detail-content">
                        {patient.medications ? (
                          <p>{patient.medications}</p>
                        ) : (
                          <p className="text-muted">{t.noInformation}</p>
                        )}
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>

          {/* Metadata */}
          <Col md={12}>
            <Card>
              <Card.Header className="bg-secondary text-white">
                <h5 className="mb-0">{t.metadata}</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <div className="patient-detail-item">
                      <strong>{t.createdAt}:</strong>
                      <span>{formatDate(patient.created_at)}</span>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="patient-detail-item">
                      <strong>{t.updatedAt}:</strong>
                      <span>{formatDate(patient.updated_at)}</span>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </MainLayout>
  );
};

export default PatientDetails;

