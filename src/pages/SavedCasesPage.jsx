import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { Bookmark, ExternalLink } from "lucide-react";
import decisions from "../data/decisions.json";
import { useAuth } from "../context/useAuth";

const SavedCasesPage = () => {
  const { isAuthenticated, savedCaseRefs, unsaveCase } = useAuth();

  const savedCases = useMemo(() => {
    const index = new Map(decisions.map((decision) => [decision.case_ref, decision]));
    return savedCaseRefs.map((caseRef) => index.get(caseRef)).filter(Boolean);
  }, [savedCaseRefs]);

  if (!isAuthenticated) return <Navigate to="/auth" replace state={{ from: { pathname: "/saved" } }} />;

  return (
    <div className="container saved-page">
      <h1 className="saved-title">Bookmarked Cases</h1>
      <p className="saved-subtitle">
        Your bookmarked tribunal decisions.
      </p>

      {savedCases.length === 0 ? (
        <div className="card card-padding" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
          <Bookmark size={28} style={{ marginBottom: "0.75rem", color: "var(--muted-text)" }} />
          <p style={{ color: "var(--muted-text)" }}>No bookmarked cases yet.</p>
          <Link to="/search" className="btn btn-primary" style={{ marginTop: "0.75rem" }}>Browse cases</Link>
        </div>
      ) : (
        <div className="saved-list">
          {savedCases.map((decision) => (
            <article key={decision.case_ref} className="card card-padding">
              <div className="saved-card-row">
                <div>
                  <h2 style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>{decision.case_ref}</h2>
                  <p style={{ color: "var(--muted-text)", marginBottom: "0.4rem" }}>
                    {decision.date || "—"} · {decision.rule || "No rule"}
                  </p>
                  <p style={{ color: "var(--muted-text)" }}>{decision.address || "No address"}</p>
                </div>
                <div className="saved-actions">
                  <Link to={`/decision/${encodeURIComponent(decision.case_ref)}`} className="btn btn-primary saved-action-btn">Open case</Link>
                  {decision.url && (
                    <a href={decision.url} target="_blank" rel="noreferrer" className="btn btn-secondary saved-action-btn">
                      Tribunal <ExternalLink size={14} />
                    </a>
                  )}
                  <button type="button" className="btn btn-text saved-action-btn" onClick={() => unsaveCase(decision.case_ref)}>
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedCasesPage;
