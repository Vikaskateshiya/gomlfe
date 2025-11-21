import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFileAlt,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaTimesCircle,
  FaMagic,
  FaLock,
  FaEdit,
  FaClock
} from "react-icons/fa";
import { toast } from "react-toastify";
import { Table, Input, Select, Button, Space, Tag, Tooltip, Modal } from "antd";
import type { ColumnsType } from "antd/es/table";
import { SearchOutlined, EyeOutlined, CopyOutlined, DownloadOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { PrimaryButton } from "../../Components/CustomUI";
import "antd/dist/reset.css";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { getFormattedSessions, deleteSession, FormattedSession, getSessionByAudioId } from "../../Service/SessionApi";
import { useTranslation } from "../../i18n/useTranslation";
import { copyMarkdownContent, truncateText, downloadMarkdownAsDocx } from "../../Utils/utils";
import "../../assets/styles/louna-table-styles.css";
import "./Sessions.css";

function Sessions() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const t = useTranslation('sessions');

  const [sessions, setSessions] = useState<FormattedSession[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<FormattedSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Determine note-specific status for completed sessions
  const getNoteStatus = (session: any) => {
    // If session is completed, check for note status
    if (session.status === "completed") {
      // Check if notes exist
      if (!session.notes || session.notes.trim() === "") {
        return "not_generated";
      }
      // If notes exist, check if signed or draft
      if (session.note_status === "signed") {
        return "signed";
      }
      return "draft_note";
    }
    // For non-completed sessions, return the regular status
    return session.status;
  };

  // Fetch sessions from API
  useEffect(() => {
    // Only fetch data if user is authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchSessions = async () => {
      try {
        setLoading(true);
        setError(null);
        const sessionData = await getFormattedSessions({ limit: 100, offset: 0 });
        setSessions(sessionData || []);
        setFilteredSessions(sessionData || []);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error('Error fetching sessions:', err);
        setError(errorMessage);
        toast.error(`Failed to load sessions: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [isAuthenticated]);

  // Filter and sort sessions
  useEffect(() => {
    let filtered = [...sessions];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(session =>
        session.patientName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(session => {
        const noteStatus = getNoteStatus(session);
        // Filter by note status (signed or draft_note) or by session status
        if (statusFilter === "signed") {
          return noteStatus === "signed";
        } else if (statusFilter === "draft") {
          return noteStatus === "draft_note" || noteStatus === "draft";
        }
        return false;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "oldest":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "patientAZ":
          return a.patientName.localeCompare(b.patientName);
        case "patientZA":
          return b.patientName.localeCompare(a.patientName);
        case "longest":
          return parseInt(b.duration) - parseInt(a.duration);
        case "shortest":
          return parseInt(a.duration) - parseInt(b.duration);
        default:
          return 0;
      }
    });

    setFilteredSessions(filtered);
  }, [sessions, searchTerm, statusFilter, sortBy]);

  const handleNewSession = () => {
    navigate("/new-session");
  };

  const handleViewSession = (session: any) => {
    // Navigate to session details using audio_id
    navigate(`/session/${session.audio_id}`);
  };

  const handleCopyNotes = async (session: any) => {
    try {
      let notes = session.notes;
      
      // If notes are not available in the session object, fetch them
      if (!notes || notes.trim() === "") {
        try {
          const sessionDetails = await getSessionByAudioId(session.audio_id);
          notes = sessionDetails.notes;
        } catch (fetchError) {
          console.error("Error fetching session details:", fetchError);
          toast.error("Failed to fetch notes for this session");
          return;
        }
      }
      
      if (!notes || notes.trim() === "") {
        toast.error("No notes available for this session");
        return;
      }
      
      // Use common helper function to copy markdown content (SOAP notes are in markdown format)
      await copyMarkdownContent(notes);
      toast.success(t.copySuccess);
    } catch (error) {
      console.error("Error copying notes:", error);
      toast.error(t.copyError);
    }
  };

  const handleDownloadNotes = async (session: any) => {
    try {
      let notes = session.notes;
      
      // If notes are not available in the session object, fetch them
      if (!notes || notes.trim() === "") {
        try {
          const sessionDetails = await getSessionByAudioId(session.audio_id);
          notes = sessionDetails.notes;
        } catch (fetchError) {
          console.error("Error fetching session details:", fetchError);
          toast.error("Failed to fetch notes for this session");
          return;
        }
      }
      
      if (!notes || notes.trim() === "") {
        toast.error("No notes available for this session");
        return;
      }
      
      // Generate filename with patient name and date
      const patientName = session.patientName || "patient";
      const date = session.date || new Date().toISOString().split('T')[0];
      const filename = `SOAP_${patientName.replace(/\s+/g, '_')}_${date}`;
      
      // Download as DOCX
      await downloadMarkdownAsDocx(notes, filename);
      toast.success(t.downloadSuccess || "Notes downloaded successfully!");
    } catch (error) {
      console.error("Error downloading notes:", error);
      toast.error(t.downloadError || "Failed to download notes");
    }
  };

  const handleNewSessionWithPatient = (session: any) => {
    // Navigate to new session with patient info pre-filled
    navigate("/new-session", { 
      state: { 
        patientInfo: {
          name: session.patientName,
          // Add other patient info if available
        }
      }
    });
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      // Find the session to get the audio_id
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        toast.error("Session not found");
        return;
      }

      // Call the delete API with audio_id
      await deleteSession(session.audio_id);

      // Refresh the sessions list
      const sessionData = await getFormattedSessions({ limit: 100, offset: 0 });
      setSessions(sessionData);
      setFilteredSessions(sessionData);

      // Reset modal state
      setShowDeleteConfirm(null);
      setDeleteConfirmText("");

      toast.success(t.deleteSuccess);
    } catch (error) {
      console.error("Error deleting session:", error);
      toast.error(t.deleteError);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "not_generated":
        return FaMagic;
      case "signed":
        return FaLock;
      case "draft_note":
        return FaEdit;
      case "completed":
        return FaCheckCircle;
      case "processing":
      case "in_progress":
        return FaSpinner;
      case "failed":
        return FaTimesCircle;
      case "draft":
        return FaFileAlt;
      case "pending":
        return FaClock;
      default:
        return FaClock;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "not_generated":
        return t.notGenerated;
      case "signed":
        return t.signed;
      case "draft_note":
        return t.draftNote;
      case "completed":
        return t.completed;
      case "processing":
      case "in_progress":
        return t.processing;
      case "failed":
        return t.failed;
      case "draft":
        return t.draft;
      case "pending":
        return t.pending;
      default:
        return "Unknown";
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "not_generated":
        return "orange";
      case "signed":
        return "green";
      case "draft_note":
        return "blue";
      case "completed":
        return "green";
      case "processing":
      case "in_progress":
        return "cyan";
      case "failed":
        return "red";
      case "draft":
        return "purple";
      case "pending":
        return "geekblue";
      default:
        return "default";
    }
  };

  // Define table columns
  const columns: ColumnsType<FormattedSession> = [
    {
      title: t.patientName || "Patient",
      dataIndex: "patientName",
      key: "patientName",
      sorter: (a, b) => a.patientName.localeCompare(b.patientName),
      render: (text: string, record: FormattedSession) => (
        <div>
          <div style={{ fontWeight: 600, marginBottom: "4px" }} title={text}>
            {truncateText(text, 24)}
          </div>
          <div className="d-none d-md-block" style={{ fontSize: "12px", color: "#8c8c8c" }}>
            {t.createdOn || "Created on"} {record.date} {t.at || "at"} {record.time}
          </div>
        </div>
      ),
    },
    {
      title: t.status || "Status",
      dataIndex: "status",
      key: "status",
      width: 150,
      responsive: ['md'],
      filters: [
        { text: t.signed || "Signed", value: "signed" },
        { text: t.draftNote || "Draft", value: "draft" },
      ],
      onFilter: (value, record) => {
        const noteStatus = getNoteStatus(record);
        if (value === "signed") {
          return noteStatus === "signed";
        } else if (value === "draft") {
          return noteStatus === "draft_note" || noteStatus === "draft";
        }
        return false;
      },
      render: (_, record: FormattedSession) => {
        const noteStatus = getNoteStatus(record);
        const StatusIcon = getStatusIcon(noteStatus);
        const statusColor = getStatusColor(noteStatus);
        return (
          <Tag 
            color={statusColor} 
            icon={StatusIcon ? <StatusIcon style={{ fontSize: '12px' }} /> : null}
            style={{ 
              fontSize: '0.875rem',
              fontWeight: 500,
              padding: '4px 12px',
              borderRadius: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {getStatusText(noteStatus)}
          </Tag>
        );
      },
    },
    {
      title: t.duration || "Duration",
      dataIndex: "duration",
      key: "duration",
      width: 100,
      responsive: ['md'],
      sorter: (a, b) => parseInt(a.duration) - parseInt(b.duration),
    },
    {
      title: t.doctor || "Doctor",
      dataIndex: "doctorName",
      key: "doctorName",
      width: 180,
      responsive: ['md'],
      render: (text: string) => text || "-",
    },
    {
      title: t.actions || "Actions",
      key: "actions",
      width: 240,
      fixed: "right",
      render: (_, record: FormattedSession) => (
        <Space size="small">
          <Tooltip title={t.viewDetails}>
            <Button
              type="default"
              icon={<EyeOutlined />}
              onClick={() => handleViewSession(record)}
              size="middle"
              className="border"
            />
          </Tooltip>
          {record.status === "completed" && (
            <>
              <Tooltip title={t.copyNotes}>
                <Button
                  type="default"
                  icon={<CopyOutlined />}
                  onClick={() => handleCopyNotes(record)}
                  size="middle"
                  className="border"
                />
              </Tooltip>
              <Tooltip title={t.downloadNotes}>
                <Button
                  type="default"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownloadNotes(record)}
                  size="middle"
                  className="border"
                />
              </Tooltip>
            </>
          )}
          {record.status === "failed" && (
            <Tooltip title={t.retrySession}>
              <Button
                type="default"
                icon={<PlusOutlined />}
                onClick={() => handleNewSessionWithPatient(record)}
                size="middle"
                className="border"
              />
            </Tooltip>
          )}
          <Tooltip title={t.deleteSession}>
            <Button
              type="default"
              danger
              icon={<DeleteOutlined />}
              onClick={() => setShowDeleteConfirm(record.id)}
              size="middle"
              className="border"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="sessions-container">
          <div className="text-center py-5">
            <FaSpinner className="fa-spin text-muted mb-3" size={32} />
            <p className="text-muted">{t.loadingSessions}</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="sessions-container">
          <div className="text-center py-5">
            <FaExclamationCircle className="text-danger mb-3" size={48} />
            <h5 className="text-danger">Error Loading Sessions</h5>
            <p className="text-muted">{error}</p>
            <button 
              className="btn btn-outline-dark"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="sessions-container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="fw-bold mb-0" style={{ color: "var(--louna-text-primary)" }}>
            {t.sessions}
          </h1>
          <PrimaryButton
            size="large"
            icon={<PlusOutlined />}
            onClick={handleNewSession}
          >
            {t.newSession}
          </PrimaryButton>
        </div>

        {/* Search and Filter Bar */}
        <div style={{ marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Input
                placeholder={t.searchSessions}
            prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            style={{ maxWidth: 300 }}
            allowClear
            className="sessions-search-input"
          />
          <Select
              value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            options={[
              { label: t.allSessions, value: "all" },
              { label: t.signed || "Signed", value: "signed" },
              { label: t.draftNote || "Draft", value: "draft" },
            ]}
          />
          <Select
              value={sortBy}
            onChange={setSortBy}
            style={{ width: 150 }}
            options={[
              { label: t.newestFirst, value: "newest" },
              { label: t.oldestFirst, value: "oldest" },
              { label: t.patientAZ, value: "patientAZ" },
              { label: t.patientZA, value: "patientZA" },
              { label: t.longestFirst, value: "longest" },
              { label: t.shortestFirst, value: "shortest" },
            ]}
          />
        </div>

        {/* Sessions Table */}
        <Table
          columns={columns}
          dataSource={filteredSessions}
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
                <FaFileAlt size={64} className="mb-3" style={{ color: "#bfbfbf" }} />
                <div className="text-muted mb-2" style={{ fontSize: "1rem", fontWeight: 500 }}>{t.noSessions}</div>
                <div className="text-muted mb-4" style={{ fontSize: "0.875rem" }}>{t.startFirst}</div>
                <PrimaryButton size="large" icon={<PlusOutlined />} onClick={handleNewSession}>
                  {t.newSession}
                </PrimaryButton>
              </div>
            ),
          }}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          title={t.deleteConfirm}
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
                    if (showDeleteConfirm) {
                      handleDeleteSession(showDeleteConfirm);
                    }
                  }}
                  disabled={deleteConfirmText !== "delete" || !showDeleteConfirm}
            >
              {t.delete || "Delete"}
            </Button>,
          ]}
        >
          <p style={{ color: "#ff4d4f", marginBottom: 16, fontWeight: "500" }}>{t.deleteWarning}</p>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              {t.deleteInstruction}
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
}

export default Sessions;
