import React, { useState, useEffect, useCallback } from 'react';
import { Form, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { FaSearch, FaUserPlus, FaUser } from 'react-icons/fa';
import { getPatients, Patient } from '../../Service/PatientApi';
import { toast } from 'react-toastify';

interface PatientData {
  patient_name: string;
  patient_dob: string;
  patient_gender: string;
  patient_age: string;
  patient_mrn: string;
  patient_phone: string;
  patient_email: string;
  patient_address: string;
  emergency_contact: string;
  emergency_phone: string;
  medical_history: string;
  allergies: string;
  medications: string;
}

interface PatientSelectionProps {
  onPatientSelect: (patient: Patient) => void;
  onNewPatient: (patientData: Partial<Patient>) => void;
  selectedPatient?: Patient | null | undefined;
  language?: string;
  translations?: Record<string, string>;
  isCreatingPatient?: boolean;
  compactMode?: boolean;
}

const PatientSelection: React.FC<PatientSelectionProps> = ({
  onPatientSelect,
  onNewPatient,
  selectedPatient,
  translations = {},
  isCreatingPatient = false,
  compactMode = false
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewPatientForm, setShowNewPatientForm] = useState<boolean>(false);
  const [newPatientData, setNewPatientData] = useState<PatientData>({
    patient_name: '',
    patient_dob: '',
    patient_gender: '',
    patient_age: '',
    patient_mrn: '',
    patient_phone: '',
    patient_email: '',
    patient_address: '',
    emergency_contact: '',
    emergency_phone: '',
    medical_history: '',
    allergies: '',
    medications: ''
  });

  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (searchValue: string) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (searchValue.trim()) {
            searchPatients(searchValue);
          } else {
            setPatients([]);
          }
        }, 300);
      };
    })(),
    []
  );

  useEffect(() => {
    if (searchTerm) {
      debouncedSearch(searchTerm);
    } else {
      setPatients([]);
    }
  }, [searchTerm, debouncedSearch]);

  const searchPatients = async (search: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await getPatients({ search, limit: 10 });
      setPatients((response.patients || []) as Patient[]);
    } catch (err: any) {
      console.error('Error searching patients:', err);
      setError(err.message || 'Failed to search patients');
      toast.error(`Search failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = (patient: Patient): void => {
    onPatientSelect(patient);
    setSearchTerm('');
    setPatients([]);
  };

  const handleNewPatientToggle = (): void => {
    setShowNewPatientForm(!showNewPatientForm);
    if (!showNewPatientForm) {
      setSearchTerm('');
      setPatients([]);
    }
  };

  const handleNewPatientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    if (name === 'patient_dob') {
      const birthDate = new Date(value);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }
      setNewPatientData(prev => ({
        ...prev,
        patient_dob: value,
        patient_age: calculatedAge >= 0 ? calculatedAge.toString() : '',
      }));
    } else {
      setNewPatientData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleQuickCreatePatient = (name: string): void => {
    if (!name || name.trim() === '') {
      toast.error('Patient name is required');
      return;
    }

    // Create patient with just the name
    const patientData: Partial<Patient> = {
      patient_name: name.trim(),
      patient_dob: undefined,
      patient_gender: undefined,
      patient_age: undefined,
      patient_mrn: undefined,
      patient_phone: undefined,
      patient_email: undefined,
      patient_address: undefined,
      emergency_contact: undefined,
      emergency_phone: undefined,
      medical_history: undefined,
      allergies: undefined,
      medications: undefined
    };

    onNewPatient(patientData);
    setSearchTerm('');
    setPatients([]);
  };

  const handleCreateNewPatient = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    // Validate required fields
    if (!newPatientData.patient_name || newPatientData.patient_name.trim() === '') {
      toast.error('Patient name is required');
      return;
    }

    // Filter out empty strings and convert to null for optional fields
    const cleanedData = Object.keys(newPatientData).reduce((acc: Record<string, any>, key) => {
      const value = newPatientData[key as keyof PatientData];
      if (key === 'patient_name') {
        // patient_name is required, so keep it as is
        acc[key] = value.trim();
      } else if (key === 'patient_age') {
        // Convert age to number or null
        if (value === '' || value === null || value === undefined) {
          acc[key] = null;
        } else {
          acc[key] = parseInt(value, 10) || null;
        }
      } else if (value === '' || value === null || value === undefined) {
        // Convert empty strings to null for optional fields
        acc[key] = null;
      } else {
        acc[key] = value;
      }
      return acc;
    }, {});

    onNewPatient(cleanedData);
    setShowNewPatientForm(false);
    setNewPatientData({
      patient_name: '',
      patient_dob: '',
      patient_gender: '',
      patient_age: '',
      patient_mrn: '',
      patient_phone: '',
      patient_email: '',
      patient_address: '',
      emergency_contact: '',
      emergency_phone: '',
      medical_history: '',
      allergies: '',
      medications: ''
    });
  };

  // Calculate age from DOB in years and months format
  const calculateAgeFromDOB = (dob: string | undefined): string => {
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

  // Get display age for a patient (from DOB if available, otherwise from patient_age)
  const getDisplayAge = (patient: Patient): string => {
    if (patient.patient_dob) {
      const calculatedAge = calculateAgeFromDOB(patient.patient_dob);
      return calculatedAge || "Not given";
    }
    if (patient.patient_age) {
      const age = typeof patient.patient_age === 'number' ? patient.patient_age : parseInt(patient.patient_age);
      if (!isNaN(age) && age >= 0) {
        return `${age} ${age === 1 ? 'year' : 'years'}`;
      }
    }
    return "Not given";
  };

  const t: Record<string, string> = {
    selectPatient: 'Select Existing Patient',
    createNewPatient: 'Create New Patient',
    searchPatients: 'Search patients by name or MRN...',
    noPatientsFound: 'No patients found',
    patientName: 'Patient Name',
    dob: 'Date of Birth',
    age: 'Age',
    gender: 'Gender',
    mrn: 'MRN',
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    emergencyContact: 'Emergency Contact',
    emergencyPhone: 'Emergency Phone',
    medicalHistory: 'Medical History',
    allergies: 'Allergies',
    medications: 'Medications',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    select: 'Select',
    create: 'Create Patient',
    cancel: 'Cancel',
    ...translations
  };

  // Compact mode for banner
  if (compactMode) {
    return (
      <div className="patient-selection-compact">
        <Form.Group className="mb-0">
          <div className="position-relative d-flex align-items-center" style={{ gap: "0.5rem" }}>
            <FaSearch className="compact-search-icon" />
            <Form.Control
              type="text"
              placeholder="Search patient or type name to create..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="compact-search-input"
            />
            {loading && (
              <Spinner
                animation="border"
                size="sm"
                className="compact-search-spinner"
              />
            )}
          </div>
        </Form.Group>

        {/* Dropdown results */}
        {searchTerm && (patients.length > 0 || (!loading && patients.length === 0)) && (
          <div className="compact-results-dropdown">
            {patients.length > 0 ? (
              patients.slice(0, 5).map((patient) => (
                <div
                  key={patient.id}
                  className="compact-result-item"
                  onClick={() => handlePatientSelect(patient)}
                >
                  <div className="compact-result-name">{patient.patient_name || "Unknown"}</div>
                  <div className="compact-result-details">
                    {(() => {
                      const displayAge = getDisplayAge(patient);
                      const hasGender = patient.patient_gender;
                      return (
                        <>
                          {displayAge}
                          {displayAge && hasGender && ' • '}
                          {hasGender || ''}
                        </>
                      );
                    })()}
                  </div>
                </div>
              ))
            ) : (
              <div
                className="compact-result-item compact-create-item"
                onClick={() => handleQuickCreatePatient(searchTerm)}
              >
                <FaUserPlus className="me-2" />
                <span>Create "{searchTerm}"</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Full mode for card view
  return (
    <div className="patient-selection">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0" style={{ color: "#0A0A23" }}>
          {selectedPatient ? t.selectPatient : t.createNewPatient}
        </h5>
        <Button
          variant={showNewPatientForm ? "outline-primary" : "primary"}
          onClick={handleNewPatientToggle}
          size="sm"
        >
          {showNewPatientForm ? (
            <>
              <FaUser className="me-1" />
              {t.selectPatient}
            </>
          ) : (
            <>
              <FaUserPlus className="me-1" />
              {t.createNewPatient}
            </>
          )}
        </Button>
      </div>

      {!showNewPatientForm ? (
        <div className="patient-search">
          <Form.Group className="mb-3">
            <Form.Label>{t.searchPatients}</Form.Label>
            <div className="d-flex align-items-center" style={{ gap: "0.5rem" }}>
              <FaSearch className="text-muted" />
              <Form.Control
                type="text"
                placeholder={t.searchPatients}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {loading && (
                <Spinner
                  animation="border"
                  size="sm"
                />
              )}
            </div>
          </Form.Group>

          {error && (
            <Alert variant="danger" className="mb-3">
              {error}
            </Alert>
          )}

          {patients.length > 0 && (
            <div className="patient-list">
              {patients.map((patient) => (
                <div
                  key={patient.id}
                  className="patient-item p-3 mb-2 border rounded cursor-pointer"
                  style={{ 
                    backgroundColor: selectedPatient?.id === patient.id ? '#e3f2fd' : '#f8f9fa',
                    cursor: 'pointer'
                  }}
                  onClick={() => handlePatientSelect(patient)}
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="mb-1">{patient.patient_name || "Unknown"}</h6>
                      <small className="text-muted">
                        {patient.patient_mrn && `MRN: ${patient.patient_mrn}`}
                        {patient.patient_dob && ` • DOB: ${new Date(patient.patient_dob).toLocaleDateString()}`}
                        {(() => {
                          const displayAge = getDisplayAge(patient);
                          return displayAge ? ` • Age: ${displayAge}` : '';
                        })()}
                      </small>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePatientSelect(patient);
                      }}
                    >
                      {t.select}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchTerm && patients.length === 0 && !loading && (
            <div className="text-center py-3">
              <p className="text-muted mb-3">{t.noPatientsFound}</p>
              <Button
                variant="primary"
                onClick={() => {
                  setNewPatientData({ ...newPatientData, patient_name: searchTerm });
                  setShowNewPatientForm(true);
                }}
              >
                <FaUserPlus className="me-2" />
                Create "{searchTerm}" as New Patient
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="new-patient-form">
          <Form onSubmit={handleCreateNewPatient}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.patientName} *</Form.Label>
                  <Form.Control
                    type="text"
                    name="patient_name"
                    value={newPatientData.patient_name}
                    onChange={handleNewPatientChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.dob}</Form.Label>
                  <Form.Control
                    type="date"
                    name="patient_dob"
                    value={newPatientData.patient_dob}
                    onChange={handleNewPatientChange}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.age}</Form.Label>
                  <Form.Control
                    type="number"
                    name="patient_age"
                    value={newPatientData.patient_age}
                    onChange={handleNewPatientChange}
                    readOnly
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.gender}</Form.Label>
                  <Form.Select
                    name="patient_gender"
                    value={newPatientData.patient_gender}
                    onChange={handleNewPatientChange}
                  >
                    <option value="">Select</option>
                    <option value="Male">{t.male}</option>
                    <option value="Female">{t.female}</option>
                    <option value="Other">{t.other}</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.mrn}</Form.Label>
                  <Form.Control
                    type="text"
                    name="patient_mrn"
                    value={newPatientData.patient_mrn}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.phone}</Form.Label>
                  <Form.Control
                    type="tel"
                    name="patient_phone"
                    value={newPatientData.patient_phone}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.email}</Form.Label>
                  <Form.Control
                    type="email"
                    name="patient_email"
                    value={newPatientData.patient_email}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.address}</Form.Label>
                  <Form.Control
                    type="text"
                    name="patient_address"
                    value={newPatientData.patient_address}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.emergencyContact}</Form.Label>
                  <Form.Control
                    type="text"
                    name="emergency_contact"
                    value={newPatientData.emergency_contact}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.emergencyPhone}</Form.Label>
                  <Form.Control
                    type="tel"
                    name="emergency_phone"
                    value={newPatientData.emergency_phone}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.medicalHistory}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="medical_history"
                    value={newPatientData.medical_history}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.allergies}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="allergies"
                    value={newPatientData.allergies}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>{t.medications}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="medications"
                    value={newPatientData.medications}
                    onChange={handleNewPatientChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button
                variant="outline-secondary"
                onClick={handleNewPatientToggle}
                disabled={isCreatingPatient}
              >
                {t.cancel}
              </Button>
              <Button type="submit" variant="primary" disabled={isCreatingPatient}>
                {isCreatingPatient ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  t.create
                )}
              </Button>
            </div>
          </Form>
        </div>
      )}
    </div>
  );
};

export default PatientSelection;
