import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaExclamationTriangle } from "react-icons/fa";
import { Table, Input, Select, Button, Space, Tag, Tooltip, Modal } from "antd";
import type { ColumnsType } from "antd/es/table";
import { SearchOutlined, EyeOutlined, PlusOutlined, DeleteOutlined, UserOutlined, EditOutlined } from "@ant-design/icons";
import { PrimaryButton } from "../../Components/CustomUI";
import "antd/dist/reset.css";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setPatientInfo } from "../../store/slices/patientSlice";
import MainLayout from "../../Components/Layouts/MainLayout";
import { toast } from "react-toastify";
import { getPatients, deletePatient, Patient } from "../../Service/PatientApi";
import { useTranslation } from "../../i18n/useTranslation";
import { truncateText } from "../../Utils/utils";
import "../../assets/styles/louna-table-styles.css";
import "./Patients.css";

const Patients = () => {
  const dispatch = useAppDispatch();
  const { language } = useAppSelector((state) => state.language);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const t = useTranslation("patients");

  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | number | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // New state for filtering
  const [genderFilter, setGenderFilter] = useState("all");
  const [ageRangeFilter, setAgeRangeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [medicalConditionsFilter, setMedicalConditionsFilter] = useState("");
  const [allergiesFilter, setAllergiesFilter] = useState(false);
  const [medicationsFilter, setMedicationsFilter] = useState(false);
  const [sortBy, setSortBy] = useState("nameAZ");
  // const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Only fetch data if user is authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const loadPatients = async () => {
      setLoading(true);
      try {
        const response = await getPatients({ limit: 100, offset: 0 });
        console.log("Patients API response:", response);
        console.log("Patients array:", response?.patients);
        const patientsArray = response?.patients || [];
        console.log("Setting patients:", patientsArray.length, patientsArray);
        setPatients(patientsArray);
        setFilteredPatients(patientsArray);
      } catch (error) {
        console.error("Error loading patients:", error);
        toast.error(t.errorLoading);
      } finally {
        setLoading(false);
      }
    };

    loadPatients();
  }, [isAuthenticated, t.errorLoading]);

  useEffect(() => {
    let filtered = [...patients];

    console.log("Filtering patients. Total:", patients.length, "Filters:", {
      searchTerm,
      genderFilter,
      ageRangeFilter,
      statusFilter,
      medicalConditionsFilter,
      allergiesFilter,
      medicationsFilter,
      sortBy,
    });

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (patient) =>
          patient.patient_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          patient.patient_mrn
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          patient.patient_email
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
      console.log("After search filter:", filtered.length);
    }

    // Apply gender filter
    if (genderFilter !== "all") {
      filtered = filtered.filter(
        (patient) => patient.patient_gender === genderFilter
      );
    }

    // Apply age range filter
    if (ageRangeFilter !== "all") {
      filtered = filtered.filter((patient) => {
        const age = patient.patient_age ?? 0;
        switch (ageRangeFilter) {
          case "0-18":
            return age >= 0 && age <= 18;
          case "18-30":
            return age >= 18 && age <= 30;
          case "30-50":
            return age >= 30 && age <= 50;
          case "50-70":
            return age >= 50 && age <= 70;
          case "70+":
            return age >= 70;
          default:
            return true;
        }
      });
    }

    // Apply status filter (active/inactive based on recent activity)
    if (statusFilter !== "all") {
      filtered = filtered.filter((patient) => {
        // For now, consider all patients as active
        // In a real app, this would check last appointment or activity date
        // If statusFilter is "active", show all patients (all are considered active)
        // If statusFilter is "inactive", show none (since we don't have inactive logic yet)
        return statusFilter === "active";
      });
    }

    // Apply medical conditions filter
    if (medicalConditionsFilter) {
      filtered = filtered.filter((patient) =>
        patient.medical_history
          ?.toLowerCase()
          .includes(medicalConditionsFilter.toLowerCase())
      );
    }

    // Apply allergies filter
    if (allergiesFilter) {
      filtered = filtered.filter(
        (patient) => patient.allergies && patient.allergies.trim() !== ""
      );
    }

    // Apply medications filter
    if (medicationsFilter) {
      filtered = filtered.filter(
        (patient) => patient.medications && patient.medications.trim() !== ""
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "nameAZ":
          return (a.patient_name || "").localeCompare(b.patient_name || "");
        case "nameZA":
          return (b.patient_name || "").localeCompare(a.patient_name || "");
        case "youngest":
          return (a.patient_age ?? 0) - (b.patient_age ?? 0);
        case "oldest":
          return (b.patient_age ?? 0) - (a.patient_age ?? 0);
        case "recentlyAdded":
          return (
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
          );
        case "recentlyUpdated":
          return (
            new Date(b.updated_at || 0).getTime() -
            new Date(a.updated_at || 0).getTime()
          );
        default:
          return 0;
      }
    });

    console.log("Final filtered patients:", filtered.length);
    setFilteredPatients(filtered);
  }, [
    searchTerm,
    patients,
    genderFilter,
    ageRangeFilter,
    statusFilter,
    medicalConditionsFilter,
    allergiesFilter,
    medicationsFilter,
    sortBy,
  ]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleClearFilters = () => {
    setGenderFilter("all");
    setAgeRangeFilter("all");
    setStatusFilter("all");
    setMedicalConditionsFilter("");
    setAllergiesFilter(false);
    setMedicationsFilter(false);
    setSortBy("nameAZ");
  };

  const handleNewSessionWithPatient = (patient: Patient) => {
    // Set patient info in context for NewSession page to use
    const patientInfo = {
      name: patient.patient_name || "",
      dob: patient.patient_dob,
      age: patient.patient_age,
      gender: patient.patient_gender,
      mrn: patient.patient_mrn,
      provider:
        patient.doctor_name || user?.full_name || user?.email || "Dr. Admin",
    };
    dispatch(setPatientInfo(patientInfo));

    // Navigate to new session page
    navigate("/new-session");

    // Show success message
    toast.success(
      language === "en"
        ? `Starting new session with ${patient.patient_name}`
        : `Démarrage d'une nouvelle session avec ${patient.patient_name}`
    );
  };

  const handleAddPatient = () => {
    navigate("/patients/new");
  };

  const handleViewPatient = (patient: Patient) => {
    if (patient.id) {
      navigate(`/patients/view/${patient.id}`);
    }
  };

  const handleEditPatient = (patient: Patient) => {
    if (patient.id) {
      navigate(`/patients/edit/${patient.id}`);
    }
  };

  const handleDeletePatient = async (patientId: string | number) => {
      try {
        await deletePatient(patientId);
        setPatients((prev) => prev.filter((p) => p.id !== patientId));
      setFilteredPatients((prev) => prev.filter((p) => p.id !== patientId));
      setShowDeleteConfirm(null);
      setDeleteConfirmText("");
        toast.success(t.patientDeleted);
      } catch (error) {
        console.error("Error deleting patient:", error);
        toast.error(t.errorDeleting);
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Not given";
    return new Date(dateString).toLocaleDateString();
  };

  // Define table columns
  const columns: ColumnsType<Patient> = [
    {
      title: t.patientName || "Patient Name",
      width: 180,
      dataIndex: "patient_name",
      key: "patient_name",
      sorter: (a, b) => (a.patient_name || "").localeCompare(b.patient_name || ""),
      render: (text: string) => (
        <div style={{ fontWeight: 600 }} title={text || "Not given"}>
          {truncateText(text, 24) || "Not given"}
        </div>
      ),
    },
    {
      title: t.gender || "Gender",
      dataIndex: "patient_gender",
      key: "patient_gender",
      width: 120,
      responsive: ['md'],
      render: (text: string) => (
        <Tag color={text === "Male" ? "blue" : text === "Female" ? "pink" : "default"}>
          {text || "Not given"}
        </Tag>
      ),
    },
    {
      title: t.age || "Age",
      dataIndex: "patient_age",
      key: "patient_age",
      width: 100,
      responsive: ['md'],
      sorter: (a, b) => (a.patient_age ?? 0) - (b.patient_age ?? 0),
      render: (age: number) => age ? `${age}` : "Not given",
    },
    {
      title: t.phone || "Phone",
      dataIndex: "patient_phone",
      key: "patient_phone",
      width: 150,
      responsive: ['md'],
      render: (text: string) => text || "-",
    },
    {
      title: t.email || "Email",
      dataIndex: "patient_email",
      key: "patient_email",
      width: 200,
      responsive: ['md'],
      render: (text: string) => text || "-",
    },
    {
      title: t.actions || "Actions",
      key: "actions",
      width: 240,
      fixed: "right",
      render: (_, record: Patient) => (
        <Space size="small">
          <Tooltip title={t.viewDetails}>
            <Button
              type="default"
              icon={<EyeOutlined />}
              onClick={() => handleViewPatient(record)}
              size="middle"
              className="border"
            />
          </Tooltip>
          <Tooltip title={t.editPatient || "Edit Patient"}>
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => handleEditPatient(record)}
              size="middle"
              className="border"
            />
          </Tooltip>
          <Tooltip title={t.newSession}>
            <Button
              type="default"
              icon={<PlusOutlined />}
              onClick={() => handleNewSessionWithPatient(record)}
              size="middle"
              className="border"
            />
          </Tooltip>
          <Tooltip title={t.delete}>
            <Button
              type="default"
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                if (record.id) {
                  setShowDeleteConfirm(record.id);
                }
              }}
              size="middle"
              className="border"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="patients-container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1
            className="fw-bold mb-0"
            style={{ color: "var(--louna-text-primary)" }}
          >
            {t.patients}
          </h1>
          <PrimaryButton
            size="large"
            icon={<PlusOutlined />}
            onClick={handleAddPatient}
          >
            {t.addNewPatient}
          </PrimaryButton>
        </div>

        {/* Search and Filter Bar */}
        <div style={{ marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Input
                placeholder={t.searchPatients}
            prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={handleSearchChange}
            style={{ maxWidth: 300 }}
            allowClear
            className="patients-search-input"
          />
          <Select
              value={genderFilter}
            onChange={setGenderFilter}
            style={{ width: 150 }}
            options={[
              { label: t.allGenders, value: "all" },
              { label: t.male, value: "Male" },
              { label: t.female, value: "Female" },
              { label: t.other, value: "Other" },
            ]}
          />
          <Select
                value={sortBy}
            onChange={setSortBy}
            style={{ width: 180 }}
            options={[
              { label: t.nameAZ, value: "nameAZ" },
              { label: t.nameZA, value: "nameZA" },
              { label: t.youngestFirst, value: "youngest" },
              { label: t.oldestFirst, value: "oldest" },
              { label: t.recentlyAdded, value: "recentlyAdded" },
              { label: t.recentlyUpdated, value: "recentlyUpdated" },
            ]}
          />
        </div>

        {/* Patients Table */}
        <Table
          columns={columns}
          dataSource={filteredPatients}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${t.total || "Total"}: ${total}`,
          }}
          scroll={{ x: "max-content" }}
          locale={{
            emptyText: (
              <div className="d-flex flex-column align-items-center justify-content-center" style={{ padding: "60px 20px", minHeight: "300px" }}>
                <UserOutlined style={{ fontSize: 64, color: "#bfbfbf", marginBottom: "1rem" }} />
                <div className="text-muted mb-2" style={{ fontSize: "1rem", fontWeight: 500 }}>{t.noPatients}</div>
                <div className="text-muted mb-4" style={{ fontSize: "0.875rem" }}>
              {searchTerm
                ? "Try adjusting your search terms"
                : "Add your first patient to get started"}
                </div>
                {!searchTerm && (
                  <PrimaryButton size="large" icon={<PlusOutlined />} onClick={handleAddPatient}>
                    {t.addNewPatient}
                  </PrimaryButton>
                )}
              </div>
            ),
          }}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          title={
            <span>
              <FaExclamationTriangle style={{ color: "#ff4d4f", marginRight: 8 }} />
              {t.deletePatient || "Delete Patient"}
            </span>
          }
          open={!!showDeleteConfirm}
          onCancel={() => {
            setShowDeleteConfirm(null);
            setDeleteConfirmText("");
          }}
          footer={[
            <Button
              key="cancel"
              onClick={() => {
                setShowDeleteConfirm(null);
                setDeleteConfirmText("");
              }}
                  >
              {t.cancel || "Cancel"}
            </Button>,
            <Button
              key="delete"
              type="primary"
              danger
                    onClick={() => {
                if (showDeleteConfirm && deleteConfirmText === "delete") {
                  handleDeletePatient(showDeleteConfirm);
                      }
                    }}
              disabled={deleteConfirmText !== "delete" || !showDeleteConfirm}
            >
              {t.delete || "Delete"}
            </Button>,
          ]}
        >
          <p style={{ color: "#ff4d4f", marginBottom: 16, fontWeight: "500" }}>
            {t.deleteWarning || "This action cannot be undone. All patient data will be permanently deleted."}
          </p>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              {t.deleteInstruction || "Type 'delete' to confirm:"}
            </label>
            <Input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="delete"
              autoFocus
            />
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default Patients;
