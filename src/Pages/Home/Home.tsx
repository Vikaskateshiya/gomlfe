import { useState, useEffect } from "react";
import {
  HiOutlineChartBar,
  HiOutlineUserGroup,
  HiOutlineDocumentText,
  HiOutlineClock,
} from "react-icons/hi2";
import { FaSpinner } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setLanguage } from "../../store/slices/languageSlice";
import MainLayout from "../../Components/Layouts/MainLayout";
import { PrimaryButton } from "../../Components/CustomUI";
import {
  getFormattedSessions,
  FormattedSession,
} from "../../Service/SessionApi";
import { getPatients, PatientListResponse } from "../../Service/PatientApi";
import { toast } from "react-toastify";
import { useTranslation } from "../../i18n/useTranslation";
import "./Home.css";
function Home() {
  const dispatch = useAppDispatch();
  // const { language } = useAppSelector((state) => state.language);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.theme);
  const navigate = useNavigate();
  const location = useLocation();
  const t = useTranslation("home");

  // State management for dashboard data
  const [sessions, setSessions] = useState<FormattedSession[]>([]);
  const [patients, setPatients] = useState<PatientListResponse["patients"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalTranscriptions: 0,
    totalPatients: 0,
    lastActivity: "--",
  });

  const handleLanguageChange = (lang: string) => {
    if (lang === "en" || lang === "fr") {
      dispatch(setLanguage(lang));
    }
  };

  const handleNewSession = () => {
    navigate("/new-session");
  };

  // Fetch data from API on component mount and when navigating to home page
  useEffect(() => {
    // Only fetch data if user is authenticated
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch sessions and patients data in parallel
        const [sessionsData, patientsData] = await Promise.all([
          getFormattedSessions({ limit: 100, offset: 0 }),
          getPatients({ limit: 100, offset: 0 }),
        ]);

        // console.log("Dashboard - Sessions data:", sessionsData);
        // console.log("Dashboard - Patients data:", patientsData);
        // console.log("Dashboard - Patients array:", patientsData?.patients);

        setSessions(sessionsData || []);
        setPatients(patientsData?.patients || []);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        console.error("Error fetching dashboard data:", err);
        setError(errorMessage);
        toast.error(`Failed to load dashboard data: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAuthenticated, location.pathname]);

  // Calculate statistics from fetched data
  useEffect(() => {
    const calculateStats = () => {
      const sessionsArray = sessions || [];
      const patientsArray = patients || [];
      const totalSessions = sessionsArray.length;
      const totalTranscriptions = sessionsArray.filter(
        (s) => s.status === "completed"
      ).length;
      const totalPatients = patientsArray.length;
      const lastActivity =
        sessionsArray.length > 0 && sessionsArray[0]?.created_at
          ? new Date(sessionsArray[0].created_at).toLocaleDateString()
          : "--";

      console.log(
        "Calculating stats - Patients:",
        totalPatients,
        "Sessions:",
        totalSessions
      );

      setStats({
        totalSessions,
        totalTranscriptions,
        totalPatients,
        lastActivity,
      });
    };

    // Always calculate stats, even if arrays are empty (to show 0 counts)
    calculateStats();
  }, [sessions, patients]);

  return (
    <MainLayout>
      {/* Dashboard Content */}
      <div className="fade-in">
        {/* Welcome Section */}
        <div className="text-center mb-5">
          <div className="d-flex align-items-center justify-content-center gap-3 mb-3 flex-wrap">
            <h1
              className="fw-bold mb-0"
              style={{ color: "var(--louna-text-primary)" }}
            >
              {t.welcome}
            </h1>
            <img
              src={
                theme === "dark"
                  ? "/logos/LounaAI-Logos-Final-TransparentBackground/Dark-Logo.png"
                  : "/logos/LounaAI-Logos-Final-TransparentBackground/Light-Logo.png"
              }
              alt="Louna AI"
              style={{
                height: "140px",
                objectFit: "contain",
                maxWidth: "250px",
                cursor: "pointer",
                transition: "opacity 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            />
          </div>
          <p className="fs-5 dashboard-subtitle">{t.subtitle}</p>
        </div>

        {/* Quick Stats */}
        <div className="row mb-5">
          <div className="col-12 col-sm-6 col-md-3 mb-3">
            <div
              className="h-100 dashboard-stat-card"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/sessions")}
            >
              <div className="dashboard-stat-card-body text-center">
                <HiOutlineChartBar
                  size={32}
                  className="mb-3 dashboard-stat-icon"
                />
                <h5 className="fw-bold mb-1 dashboard-stat-value">
                  {loading ? (
                    <FaSpinner className="fa-spin" />
                  ) : (
                    stats.totalSessions
                  )}
                </h5>
                <p className="text-muted mb-0 dashboard-stat-label">
                  {t.totalSessions}
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-md-3 mb-3">
            <div className="h-100 dashboard-stat-card">
              <div className="dashboard-stat-card-body text-center">
                <HiOutlineDocumentText
                  size={32}
                  className="mb-3 dashboard-stat-icon"
                />
                <h5 className="fw-bold mb-1 dashboard-stat-value">
                  {loading ? (
                    <FaSpinner className="fa-spin" />
                  ) : (
                    stats.totalTranscriptions
                  )}
                </h5>
                <p className="text-muted mb-0 dashboard-stat-label">
                  {t.totalTranscriptions}
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-md-3 mb-3">
            <div
              className="h-100 dashboard-stat-card"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/patients")}
            >
              <div className="dashboard-stat-card-body text-center">
                <HiOutlineUserGroup
                  size={32}
                  className="mb-3 dashboard-stat-icon"
                />
                <h5 className="fw-bold mb-1 dashboard-stat-value">
                  {loading ? (
                    <FaSpinner className="fa-spin" />
                  ) : (
                    stats.totalPatients
                  )}
                </h5>
                <p className="text-muted mb-0 dashboard-stat-label">
                  {t.totalPatients}
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-md-3 mb-3">
            <div className="h-100 dashboard-stat-card">
              <div className="dashboard-stat-card-body text-center">
                <HiOutlineClock
                  size={32}
                  className="mb-3 dashboard-stat-icon"
                />
                <h5 className="fw-bold mb-1 dashboard-stat-value">
                  {loading ? (
                    <FaSpinner className="fa-spin" />
                  ) : (
                    stats.lastActivity
                  )}
                </h5>
                <p className="text-muted mb-0 dashboard-stat-label">
                  {t.lastActivity}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="row">
          <div className="col-12">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
              <h3
                className="fw-bold mb-0"
                style={{ color: "var(--louna-text-primary)" }}
              >
                {t.sessions}
              </h3>
              <div className="d-flex gap-2 flex-shrink-0">
                <button
                  className="btn btn-outline-primary"
                  onClick={() => navigate("/sessions")}
                  style={{
                    whiteSpace: "nowrap",
                    borderColor: "var(--louna-primary)",
                    color: "var(--louna-primary)",
                  }}
                >
                  {t.viewAllSessions}
                </button>
                <PrimaryButton
                  size="medium"
                  onClick={handleNewSession}
                  style={{ whiteSpace: "nowrap" }}
                >
                  {t.startNew}
                </PrimaryButton>
              </div>
            </div>
            {loading ? (
              <div className="card recent-session-card">
                <div className="card-body text-center py-5">
                  <FaSpinner className="fa-spin mb-3" size={48} />
                  <h5>{t.loadingSessions}</h5>
                </div>
              </div>
            ) : error ? (
              <div className="card recent-session-card">
                <div className="card-body text-center py-5">
                  <HiOutlineDocumentText size={48} className="mb-3" />
                  <h5>{t.errorLoadingSessions}</h5>
                  <p className="text-muted">{error}</p>
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => window.location.reload()}
                    style={{
                      borderColor: "var(--louna-primary)",
                      color: "var(--louna-primary)",
                    }}
                  >
                    {t.retry}
                  </button>
                </div>
              </div>
            ) : sessions.length === 0 ? (
              <div className="card recent-session-card">
                <div className="card-body text-center py-5">
                  <HiOutlineDocumentText size={48} className="mb-3" />
                  <h5>{t.noSessions}</h5>
                  <p className="text-muted">{t.startFirstSession}</p>
                </div>
              </div>
            ) : (
              <div className="row">
                {sessions.slice(0, 5).map((session) => {
                  const getStatusBadge = (status: string) => {
                    const statusConfig: Record<
                      string,
                      { color: string; text: string }
                    > = {
                      completed: { color: "success", text: "Completed" },
                      in_progress: { color: "primary", text: "Processing" },
                      processing: { color: "primary", text: "Processing" },
                      failed: { color: "danger", text: "Failed" },
                      pending: { color: "warning", text: "Pending" },
                    };
                    const config = statusConfig[status] || {
                      color: "secondary",
                      text: status,
                    };
                    return (
                      <span className={`badge bg-${config.color}`}>
                        {config.text}
                      </span>
                    );
                  };

                  return (
                    <div key={session.id} className="col-12 mb-3">
                      <div
                        className="card h-100 recent-session-card"
                        style={{ cursor: "pointer" }}
                        onClick={() => navigate(`/session/${session.audio_id}`)}
                      >
                        <div className="card-body">
                          <div className="row align-items-center g-3">
                            <div className="col-12 col-md-3">
                              <div className="d-flex align-items-center">
                                <HiOutlineUserGroup className="me-2" />
                                <div>
                                  <h6 className="mb-0 fw-bold">
                                    {session.patientName}
                                  </h6>
                                  <small className="text-muted">
                                    {session.doctorName}
                                  </small>
                                </div>
                              </div>
                            </div>
                            <div className="col-6 col-md-2">
                              <small className="d-block text-muted">Date</small>
                              <div className="fw-bold">{session.date}</div>
                            </div>
                            <div className="col-6 col-md-2">
                              <small className="d-block text-muted">Time</small>
                              <div className="fw-bold">{session.time}</div>
                            </div>
                            <div className="col-6 col-md-2">
                              <small className="d-block text-muted">
                                Duration
                              </small>
                              <div className="fw-bold">{session.duration}</div>
                            </div>
                            <div className="col-6 col-md-3 text-start text-md-end">
                              {getStatusBadge(session.status)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Home;
