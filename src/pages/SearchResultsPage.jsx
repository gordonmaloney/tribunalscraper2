import { useContext, useState, useEffect } from 'react';
import { SearchContext } from '../context/searchContextObject';
import decisions from '../data/decisions.json';
import repeatOffenders from '../data/repeatOffenders.json';
import { ruleDescriptions } from '../data/RuleDescriptions';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronDown, ChevronUp, AlertCircle, FileText, Bookmark, Star } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import LoginRequiredModal from '../components/LoginRequiredModal';

const SearchResultsPage = () => {
  const {
    allRules,
    allTypes,
    filterTerm,
    setFilterTerm,
    locationFilter,
    setLocationFilter,
    hideRejected,
    setHideRejected,
    prsOnly,
    setPrsOnly,
    selectedRules,
    setSelectedRules,
    selectedTypes,
    setSelectedTypes,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sortOrder,
    setSortOrder,
    showAdvanced,
    setShowAdvanced,
  } = useContext(SearchContext);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const locationParam = searchParams.get('location');
  
  useEffect(() => {
    if (locationParam) {
      setLocationFilter(locationParam);
      setHideRejected(false);
    }
  }, [locationParam, setHideRejected, setLocationFilter]);

  const [page, setPage] = useState(1);
  const [showLoginRequired, setShowLoginRequired] = useState(false);
  const [bookmarkError, setBookmarkError] = useState("");
  const ITEMS_PER_PAGE = 20;
  const { isAuthenticated, savedCaseRefs, toggleSaveCase } = useAuth();

  const handleRulesChange = (ruleValue) => {
    if (ruleValue === 'all') {
      setSelectedRules(selectedRules.length === allRules.length ? [] : allRules);
    } else {
      if (selectedRules.includes(ruleValue)) {
        setSelectedRules(selectedRules.filter(r => r !== ruleValue));
      } else {
        setSelectedRules([...selectedRules, ruleValue]);
      }
    }
  };

  const resetFilters = () => {
    setFilterTerm('');
    setHideRejected(true);
    setPrsOnly(true);
    let evictionRules = ["Rule66", "Rule 66", "Rule 109", "Rule109"];
    setSelectedRules(allRules.filter((rule) => !evictionRules.includes(rule)));
    setSelectedTypes(allTypes);
    setDateFrom('');
    setDateTo('');
    setSortOrder('desc');
    setLocationFilter('');
    setPage(1);
  };

  const filtersActive = 
    filterTerm !== '' ||
    !hideRejected ||
    !prsOnly ||
    selectedRules.length !== allRules.length ||
    selectedTypes.length !== allTypes.length ||
    dateFrom !== '' ||
    dateTo !== '' ||
    locationFilter !== '';

  const filtered = decisions.filter(d => {
    if (hideRejected && d.rejected) return false;
    if (prsOnly && (!d.case_ref || (!d.case_ref.includes("PR") && !d.case_ref.includes("EV") && d.decisionType !== "Repairs"))) return false;
    if (selectedRules.length && !selectedRules.includes(d.rule)) return false;
    if (selectedTypes.length && !selectedTypes.includes(d.decisionType)) return false;
    if (dateFrom && d.date && d.date < dateFrom) return false;
    if (dateTo && d.date && d.date > dateTo) return false;
    if (locationFilter && !(d.address || "").toLowerCase().includes(locationFilter.toLowerCase())) return false;
    
    if (!filterTerm) return true;
    const term = filterTerm.toLowerCase();
    return (
      (d.text && d.text.toLowerCase().includes(term)) ||
      (d.case_ref && d.case_ref.toLowerCase().includes(term)) ||
      (d.rule && d.rule.toLowerCase().includes(term)) ||
      (d.date && d.date.toLowerCase().includes(term))
    );
  }).sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return sortOrder === "desc"
      ? new Date(b.date) - new Date(a.date)
      : new Date(a.date) - new Date(b.date);
  });

  const pageCount = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const getRepeatInfo = (nameOrNames) => {
    if (!nameOrNames) return { matching: false, case_refs: [] };
    const names = Array.isArray(nameOrNames) ? nameOrNames.map(n => n.trim()) : nameOrNames.split(",").map(n => n.trim());
    const matchedCases = new Set();
    const repeatMap = new Map(repeatOffenders.map((rO) => [rO.name, rO.case_refs]));
    
    for (const name of names) {
      const refs = repeatMap.get(name);
      if (refs) refs.forEach((ref) => matchedCases.add(ref));
    }
    return { matching: matchedCases.size > 0, case_refs: Array.from(matchedCases) };
  };

  const truncate = (text = "", maxLength = 150) => text.length > maxLength ? `${text.substring(0, maxLength).trim()}…` : text;

  const stripMarker = (line = "") =>
    line
      .replace(/^[\s\u2022\u2023\u25E6\u2043\u2219\uF0B7\u00B7]+/, "")
      .trim()
      .toLowerCase()
      .replace(/[:.]$/, "");

  const isLikelyHeadingLine = (line = "") => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 70) return false;
    if (/^(?:\[\d+\]|\d+[.)])\s+/.test(trimmed)) return false;
    if (/[.!?]$/.test(trimmed) && !/:$/.test(trimmed)) return false;
    return /^[A-Z][A-Za-z0-9’'()\-/, ]+:?$/.test(trimmed);
  };

  const getDecisionPreview = (rawText = "") => {
    if (!rawText) return null;

    const lines = rawText.replace(/\r\n?/g, "\n").split("\n");
    const decisionLineIndex = lines.findIndex((line) => {
      const marker = stripMarker(line);
      return marker === "decision" || marker === "summary of decision";
    });
    if (decisionLineIndex < 0) return null;

    const decisionLines = [];
    let started = false;

    for (let i = decisionLineIndex + 1; i < lines.length; i += 1) {
      const current = lines[i].trim();
      if (!current) {
        if (started) break;
        continue;
      }

      started = true;
      const normalizedCurrent = stripMarker(current);
      if (normalizedCurrent !== "decision" && isLikelyHeadingLine(current)) break;
      decisionLines.push(current);
    }

    if (!decisionLines.length) return null;

    const paragraph = decisionLines.join(" ").replace(/\s+/g, " ").trim();
    if (!paragraph) return null;
    return paragraph.length <= 400 ? paragraph : truncate(paragraph, 350);
  };
  
  const getRuleDesc = (rule) => {
    const m = rule?.match(/(\d+A?)/);
    return m?.[1] ? ruleDescriptions[m[1]] : '';
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <LoginRequiredModal isOpen={showLoginRequired} onClose={() => setShowLoginRequired(false)} />
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem', color: 'var(--ta-green-dark)' }}>Search Decisions</h1>
        <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem' }}>
          Search First-tier Tribunal decisions to find precedents, patterns and landlord histories.
        </p>
        <p style={{ color: 'var(--muted-text)', fontSize: '0.95rem', marginTop: '0.75rem' }}>
          Data may contain scraping errors. Always verify against the Tribunal website.{" "}
          <Link to="/disclaimer" style={{ color: 'var(--ta-green)', textDecoration: 'underline' }}>
            Read disclaimer
          </Link>
          .
        </p>
      </div>

      <div className="card card-padding filter-panel" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Keyword</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Enter keyword to filter..." 
                value={filterTerm}
                onChange={e => { setFilterTerm(e.target.value); setPage(1); }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Edinburgh" 
                value={locationFilter}
                onChange={e => { setLocationFilter(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          {showAdvanced && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Date From</label>
                  <input type="date" className="form-input" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Date To</label>
                  <input type="date" className="form-input" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} />
                </div>
              </div>
              
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Issue Category</label>
                  <button 
                    className="btn-text" 
                    style={{ fontSize: '11px', padding: '2px 6px', fontFamily: 'var(--font-mono)' }}
                    onClick={() => {
                      setSelectedTypes(selectedTypes.length === allTypes.length ? [] : allTypes);
                      setPage(1);
                    }}
                  >
                    Toggle All
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '12px', border: '1px solid var(--border-medium)', borderRadius: '8px', backgroundColor: 'var(--panel-soft)' }}>
                  {allTypes.map(t => (
                    <div 
                      key={t} 
                      className={`chip chip-selectable ${selectedTypes.includes(t) ? 'active' : ''}`}
                      onClick={() => {
                        if (selectedTypes.includes(t)) {
                          setSelectedTypes(selectedTypes.filter(type => type !== t));
                        } else {
                          setSelectedTypes([...selectedTypes, t]);
                        }
                        setPage(1);
                      }}
                    >
                      {t}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Rules</label>
                  <button 
                    className="btn-text" 
                    style={{ fontSize: '11px', padding: '2px 6px', fontFamily: 'var(--font-mono)' }}
                    onClick={() => {
                      handleRulesChange('all');
                      setPage(1);
                    }}
                  >
                    Toggle All
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '200px', overflowY: 'auto', padding: '12px', border: '1px solid var(--border-medium)', borderRadius: '8px', backgroundColor: 'var(--panel-soft)' }}>
                  {allRules.map(r => {
                    const desc = getRuleDesc(r);
                    return (
                      <div 
                        key={r} 
                        className={`chip chip-selectable ${selectedRules.includes(r) ? 'active' : ''}`}
                        onClick={() => {
                          handleRulesChange(r);
                          setPage(1);
                        }}
                        title={desc}
                      >
                        {r} {desc && <span style={{ opacity: 0.8, fontWeight: 'normal', marginLeft: '4px', textTransform: 'none' }}>({desc})</span>}
                      </div>
                    );
                  })}
                </div>
                <small style={{ color: 'var(--muted-text)', marginTop: '0.25rem', fontSize: '12px' }}>Note: Rules 66 and 109 are eviction orders and not selected by default.</small>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '0.5rem', padding: '16px', backgroundColor: 'rgba(79, 159, 104, 0.05)', borderRadius: '8px', border: '1px solid rgba(79, 159, 104, 0.15)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '14px', color: 'var(--ta-green-dark)' }}>
                  <input type="checkbox" checked={hideRejected} onChange={e => { setHideRejected(e.target.checked); setPage(1); }} />
                  Hide rejected cases
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '14px', color: 'var(--ta-green-dark)' }}>
                  <input type="checkbox" checked={prsOnly} onChange={e => { setPrsOnly(e.target.checked); setPage(1); }} />
                  Private Rented Sector only
                </label>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <button 
              className="btn btn-text" 
              onClick={() => setShowAdvanced(!showAdvanced)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Filter size={18} />
              {showAdvanced ? 'Hide advanced filters' : 'Show advanced filters'}
              {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {filtersActive && (
              <button className="btn btn-text" onClick={resetFilters} style={{ color: 'var(--ta-red)' }}>
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ color: 'var(--muted-text)', fontWeight: 500 }}>
          {filtered.length} results found
        </div>
        <select 
          className="form-select" 
          style={{ width: 'auto', padding: '0.5rem' }}
          value={sortOrder}
          onChange={e => setSortOrder(e.target.value)}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
        {bookmarkError && (
          <div className="repeat-alert" style={{ marginTop: 0 }}>{bookmarkError}</div>
        )}
        {paginated.length === 0 ? (
          <div className="card card-padding" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Search size={48} style={{ color: 'var(--border-medium)', margin: '0 auto 1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>No cases found</h3>
            <p style={{ color: 'var(--muted-text)' }}>Try adjusting your filters or search terms.</p>
            {filtersActive && (
              <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={resetFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          paginated.map((d, idx) => {
            const ruleDesc = getRuleDesc(d.rule);
            const appRepeat = getRepeatInfo(d.applicant);
            const resRepeat = getRepeatInfo(d.respondent);
            const decisionPath = `/decision/${encodeURIComponent(d.case_ref)}`;
            const isSaved = savedCaseRefs.includes(d.case_ref);

            return (
              <div
                key={idx}
                className="card result-card"
                role="link"
                tabIndex={0}
                onClick={() => navigate(decisionPath)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(decisionPath);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className="result-header">
                  <div className="result-icon">
                    <FileText size={28} strokeWidth={2} />
                  </div>

                  <div className="result-meta">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)', letterSpacing: '0.03em', textTransform: 'uppercase', wordBreak: 'break-word' }}>
                      {d.case_ref}
                      {d.rejected && <span className="chip chip-danger" style={{ marginLeft: '8px', verticalAlign: 'middle' }}>Rejected</span>}
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.9rem', color: 'var(--text)' }}>
                      {d.rule && <div><strong>Rule:</strong> {d.rule} {ruleDesc && `(${ruleDesc})`}</div>}
                      {d.address && <div><strong>Address:</strong> {d.address}</div>}
                      {d.date && <div><strong>Date:</strong> {d.date}</div>}
                      
                      {/* Additional fields to retain functionality */}
                      {d.applicant && (
                        <div style={{ marginTop: '0.25rem' }}>
                          <strong>Applicant:</strong> {Array.isArray(d.applicant) ? d.applicant.join(', ') : d.applicant}
                          {appRepeat.matching && (() => {
                            const otherCases = appRepeat.case_refs.filter((c) => c !== d.case_ref);
                            if (!otherCases.length) return null;
                            return (
                              <div style={{ color: 'var(--ta-red)', fontSize: '0.8rem', marginTop: '0.2rem', display: 'flex', alignItems: 'flex-start', gap: '0.25rem', flexWrap: 'wrap' }}>
                                <AlertCircle size={12} style={{ marginTop: '2px', flexShrink: 0 }} />
                                <span>
                                  also appears in:{" "}
                                  {otherCases.map((cR, index) => (
                                    <span key={`${d.case_ref}-app-${cR}`}>
                                      <Link to={`/decision/${encodeURIComponent(cR)}`} style={{ color: 'var(--ta-red)', textDecoration: 'underline' }} onClick={(e) => e.stopPropagation()}>
                                        {cR}
                                      </Link>
                                      {index < otherCases.length - 1 ? ', ' : ''}
                                    </span>
                                  ))}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                      {d.respondent && (
                        <div style={{ marginTop: '0.25rem' }}>
                          <strong>Respondent:</strong> {Array.isArray(d.respondent) ? d.respondent.join(', ') : d.respondent}
                          {resRepeat.matching && (() => {
                            const otherCases = resRepeat.case_refs.filter((c) => c !== d.case_ref);
                            if (!otherCases.length) return null;
                            return (
                              <div style={{ color: 'var(--ta-red)', fontSize: '0.8rem', marginTop: '0.2rem', display: 'flex', alignItems: 'flex-start', gap: '0.25rem', flexWrap: 'wrap' }}>
                                <AlertCircle size={12} style={{ marginTop: '2px', flexShrink: 0 }} />
                                <span>
                                  also appears in:{" "}
                                  {otherCases.map((cR, index) => (
                                    <span key={`${d.case_ref}-res-${cR}`}>
                                      <Link to={`/decision/${encodeURIComponent(cR)}`} style={{ color: 'var(--ta-red)', textDecoration: 'underline' }} onClick={(e) => e.stopPropagation()}>
                                        {cR}
                                      </Link>
                                      {index < otherCases.length - 1 ? ', ' : ''}
                                    </span>
                                  ))}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="result-snippet">
                  {d.summary ? (
                    <>{d.summary} </>
                  ) : (
                    (() => {
                      const decisionPreview = getDecisionPreview(d.text);
                      const fallbackPreview = truncate((d.text || "").replace(/\s+/g, " ").trim(), 350);
                      return (
                        <>
                          {decisionPreview ? (
                            <>
                              <strong>Decision</strong>
                              <br />
                              {decisionPreview}{" "}
                            </>
                          ) : (
                            <>{fallbackPreview} </>
                          )}
                        </>
                      );
                    })()
                  )}
                  <Link to={decisionPath} style={{ color: 'var(--ta-green)', fontWeight: 600 }} onClick={(e) => e.stopPropagation()}>Read more</Link>
                </div>

                <div className="result-actions">
                  <Link to={decisionPath} className="btn btn-primary" style={{ width: '100%', padding: '10px 8px', fontSize: '13px', fontFamily: 'var(--font-heading)', letterSpacing: '0.05em', textTransform: 'uppercase' }} onClick={(e) => e.stopPropagation()}>
                    See More
                  </Link>
                  {d.url && (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ width: '100%', padding: '10px 8px', fontSize: '13px', fontFamily: 'var(--font-heading)', letterSpacing: '0.05em', textTransform: 'uppercase' }} onClick={(e) => e.stopPropagation()}>
                      View on FTT
                    </a>
                  )}
                  <button
                    type="button"
                    className={`btn ${isSaved ? 'btn-bookmarked' : 'btn-secondary'}`}
                    style={{ width: '100%', padding: '10px 8px', fontSize: '13px', fontFamily: 'var(--font-heading)', letterSpacing: '0.05em', textTransform: 'uppercase' }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      setBookmarkError("");
                      if (!isAuthenticated) {
                        setShowLoginRequired(true);
                        return;
                      }
                      try {
                        await toggleSaveCase(d.case_ref);
                      } catch (err) {
                        setBookmarkError(err.message || "Could not bookmark case");
                      }
                    }}
                  >
                    {isSaved ? <Star size={14} fill="currentColor" /> : <Bookmark size={14} />}
                    {isSaved ? "Bookmarked" : "Bookmark"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {pageCount > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '4rem' }}>
          <button 
            className="btn btn-secondary" 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span style={{ display: 'flex', alignItems: 'center', padding: '0 1rem' }}>
            Page {page} of {pageCount}
          </span>
          <button 
            className="btn btn-secondary" 
            disabled={page === pageCount}
            onClick={() => setPage(p => Math.min(pageCount, p + 1))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;
