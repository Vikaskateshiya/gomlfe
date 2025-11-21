import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaSearch, FaFileAlt, FaUser, FaStickyNote, FaSpinner, FaArrowRight } from "react-icons/fa";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { searchAll, SearchResults } from "../../Service/SearchApi";
import { useTranslation } from "../../i18n/useTranslation";
import "./Search.css";

const Search = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('search');
  const query = searchParams.get("q") || "";

  const [results, setResults] = useState<SearchResults>({
    sessions: [],
    patients: [],
    notes: [],
    total: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const performSearch = async () => {
      if (!query || query.trim() === "") {
        setResults({ sessions: [], patients: [], notes: [], total: 0 });
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const searchResults = await searchAll(query.trim(), 10);
        setResults(searchResults);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error("Search error:", err);
        setError(errorMessage);
        setResults({ sessions: [], patients: [], notes: [], total: 0 });
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [query]);

  const handleSessionClick = (audioId: string) => {
    navigate(`/session/${audioId}`);
  };

  const handlePatientClick = (patientId: string) => {
    navigate(`/patients`);
    // Could navigate to patient detail page if it exists
  };

  const handleNoteClick = (audioId: string) => {
    navigate(`/session/${audioId}`);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(language === "fr" ? "fr-FR" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      completed: "#28a745",
      processing: "#ffc107",
      failed: "#dc3545",
      pending: "#6c757d",
      draft: "#17a2b8"
    };

    return (
      <span
        style={{
          padding: "4px 8px",
          borderRadius: "4px",
          fontSize: "0.75rem",
          fontWeight: "600",
          backgroundColor: statusColors[status as keyof typeof statusColors] || "#6c757d",
          color: "white",
          textTransform: "capitalize"
        }}
      >
        {status}
      </span>
    );
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <MainLayout>
      <div className="search-page" style={{ padding: "2rem", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header */}
        <div className="mb-4">
          <h1 className="mb-2" style={{ color: "#0A0A23", fontSize: "2rem", fontWeight: "700" }}>
            <FaSearch className="me-2" style={{ color: "#0A0A23" }} />
            {t.searchResults}
          </h1>
          {query && (
            <p className="text-muted mb-0">
              {loading ? t.loading : `${results?.total || 0} ${(results?.total || 0) === 1 ? "result" : "results"} for "${query}"`}
            </p>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-5">
            <FaSpinner className="fa-spin" size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
            <p className="text-muted">{t.loading}</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="alert alert-danger" role="alert">
            {t.error}: {error}
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <>
            {/* Sessions Results */}
            {results?.sessions && results.sessions.length > 0 && (
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 style={{ color: "#0A0A23", fontSize: "1.5rem", fontWeight: "600" }}>
                    <FaFileAlt className="me-2" />
                    {t.sessions} ({results.sessions.length})
                  </h2>
                  <button
                    className="btn btn-link p-0"
                    onClick={() => navigate("/sessions")}
                    style={{ textDecoration: "none", color: "#0A0A23", fontWeight: "500" }}
                  >
                    {t.viewAll} <FaArrowRight className="ms-1" />
                  </button>
                </div>
                <div className="row g-3">
                  {results.sessions.map((session) => (
                    <div key={session.audio_id} className="col-md-6 col-lg-4">
                      <div
                        className="search-result-card"
                        onClick={() => handleSessionClick(session.audio_id)}
                        style={{
                          padding: "1.5rem",
                          border: "1px solid #e9ecef",
                          borderRadius: "12px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          backgroundColor: "#ffffff",
                          height: "100%"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#6F42C1";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#e9ecef";
                          e.currentTarget.style.boxShadow = "none";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h4 style={{ color: "#0A0A23", fontSize: "1.1rem", fontWeight: "600", margin: 0 }}>
                            {session.patientName || "Unknown Patient"}
                          </h4>
                          {getStatusBadge(session.status)}
                        </div>
                        <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                          {t.doctorName}: {session.doctorName || "N/A"}
                        </p>
                        <div className="d-flex gap-3 text-muted" style={{ fontSize: "0.85rem" }}>
                          <span>{t.date}: {formatDate(session.date)}</span>
                          <span>{t.duration}: {session.duration}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Patients Results */}
            {results?.patients && results.patients.length > 0 && (
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 style={{ color: "#0A0A23", fontSize: "1.5rem", fontWeight: "600" }}>
                    <FaUser className="me-2" />
                    {t.patients} ({results.patients.length})
                  </h2>
                  <button
                    className="btn btn-link p-0"
                    onClick={() => navigate("/patients")}
                    style={{ textDecoration: "none", color: "#0A0A23", fontWeight: "500" }}
                  >
                    {t.viewAll} <FaArrowRight className="ms-1" />
                  </button>
                </div>
                <div className="row g-3">
                  {results.patients.map((patient) => (
                    <div key={patient.id} className="col-md-6 col-lg-4">
                      <div
                        className="search-result-card"
                        onClick={() => handlePatientClick(patient.id)}
                        style={{
                          padding: "1.5rem",
                          border: "1px solid #e9ecef",
                          borderRadius: "12px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          backgroundColor: "#ffffff",
                          height: "100%"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#6F42C1";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#e9ecef";
                          e.currentTarget.style.boxShadow = "none";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <h4 style={{ color: "#0A0A23", fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>
                          {patient.patient_name}
                        </h4>
                        <div className="text-muted" style={{ fontSize: "0.9rem" }}>
                          {patient.patient_mrn && (
                            <p className="mb-1">
                              <strong>{t.mrn}:</strong> {patient.patient_mrn}
                            </p>
                          )}
                          {patient.patient_age && (
                            <p className="mb-1">
                              <strong>{t.age}:</strong> {patient.patient_age}
                            </p>
                          )}
                          {patient.patient_email && (
                            <p className="mb-0">
                              <strong>{t.email}:</strong> {patient.patient_email}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes Results */}
            {results?.notes && results.notes.length > 0 && (
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 style={{ color: "#0A0A23", fontSize: "1.5rem", fontWeight: "600" }}>
                    <FaStickyNote className="me-2" />
                    {t.notes} ({results.notes.length})
                  </h2>
                </div>
                <div className="row g-3">
                  {results.notes.map((note) => (
                    <div key={note.audio_id} className="col-md-6 col-lg-4">
                      <div
                        className="search-result-card"
                        onClick={() => handleNoteClick(note.audio_id)}
                        style={{
                          padding: "1.5rem",
                          border: "1px solid #e9ecef",
                          borderRadius: "12px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          backgroundColor: "#ffffff",
                          height: "100%"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#6F42C1";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#e9ecef";
                          e.currentTarget.style.boxShadow = "none";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h4 style={{ color: "#0A0A23", fontSize: "1.1rem", fontWeight: "600", margin: 0 }}>
                            {note.patientName || "Unknown Patient"}
                          </h4>
                          {getStatusBadge(note.status)}
                        </div>
                        <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                          {t.doctorName}: {note.doctorName || "N/A"}
                        </p>
                        <div className="mb-2">
                          <strong style={{ fontSize: "0.85rem", color: "#0A0A23" }}>{t.notePreview}:</strong>
                          <p className="text-muted mt-1 mb-0" style={{ fontSize: "0.85rem", lineHeight: "1.5" }}>
                            {truncateText(note.notes || "", 150)}
                          </p>
                        </div>
                        <div className="text-muted" style={{ fontSize: "0.8rem" }}>
                          {t.date}: {formatDate(note.date)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {(results?.total || 0) === 0 && query && !loading && (
              <div className="text-center py-5">
                <FaSearch size={48} style={{ color: "#adb5bd", marginBottom: "1rem" }} />
                <h3 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.noResults}</h3>
                <p className="text-muted">{t.tryDifferentQuery}</p>
              </div>
            )}

            {/* Empty Query */}
            {!query && !loading && (
              <div className="text-center py-5">
                <FaSearch size={48} style={{ color: "#adb5bd", marginBottom: "1rem" }} />
                <h3 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.searchResults}</h3>
                <p className="text-muted">{t.searchPlaceholder}</p>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default Search;

