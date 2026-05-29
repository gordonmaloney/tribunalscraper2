import React, { useContext, useState, useEffect } from 'react';
import { SearchContext } from '../context/SearchContext';
import decisions from '../data/decisions.json';
import repeatOffenders from '../data/repeatOffenders.json';
import { ruleDescriptions } from '../data/RuleDescriptions';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, X, ChevronDown, ChevronUp, AlertCircle, ExternalLink } from 'lucide-react';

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
  const locationParam = searchParams.get('location');
  
  useEffect(() => {
    if (locationParam) {
      setLocationFilter(locationParam);
      setHideRejected(false);
    }
  }, [locationParam]);

  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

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

  const truncate = (text = "", maxLength = 150) => text.length > maxLength ? `${text.substring(0, maxLength)}…` : text;
  
  const getRuleDesc = (rule) => {
    const m = rule?.match(/(\d+A?)/);
    return m?.[1] ? ruleDescriptions[m[1]] : '';
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--lr-green-dark)' }}>Search Decisions</h1>
        <p style={{ color: 'var(--muted-text)', fontSize: '1.1rem' }}>
          Search First-tier Tribunal decisions to find precedents, patterns and landlord histories.
        </p>
      </div>

      <div className="card card-padding" style={{ marginBottom: '2rem' }}>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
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
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '12px', border: '1px solid var(--border-medium)', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.5)' }}>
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
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '200px', overflowY: 'auto', padding: '12px', border: '1px solid var(--border-medium)', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.5)' }}>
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
              <button className="btn btn-text" onClick={resetFilters} style={{ color: 'red' }}>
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
        {paginated.length === 0 ? (
          <div className="card card-padding" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <Search size={48} style={{ color: 'var(--border)', margin: '0 auto 1rem' }} />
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

            return (
              <div key={idx} className="card card-padding">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{d.case_ref}</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <span className="chip">{d.date}</span>
                      {d.rule && <span className="chip" style={{ backgroundColor: 'var(--page-bg)', color: 'var(--text)' }}>{d.rule} {ruleDesc && `- ${ruleDesc}`}</span>}
                      {d.rejected && <span className="chip" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>Rejected</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={`/decision/${encodeURIComponent(d.case_ref)}`} className="btn btn-primary">
                      View details
                    </Link>
                    {d.url && (
                      <a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" title="View on First-tier Tribunal">
                        <ExternalLink size={18} />
                      </a>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--page-bg)', borderRadius: '8px' }}>
                  {d.address && (
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)' }}>Address</strong>
                      <span>{d.address}</span>
                    </div>
                  )}
                  {d.applicant && (
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)' }}>Applicant</strong>
                      <span>{Array.isArray(d.applicant) ? d.applicant.join(', ') : d.applicant}</span>
                      {appRepeat.matching && (
                        <div style={{ color: '#b91c1c', fontSize: '0.85rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <AlertCircle size={14} /> Also in {appRepeat.case_refs.length - 1} other cases
                        </div>
                      )}
                    </div>
                  )}
                  {d.respondent && (
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)' }}>Respondent</strong>
                      <span>{Array.isArray(d.respondent) ? d.respondent.join(', ') : d.respondent}</span>
                      {resRepeat.matching && (
                        <div style={{ color: '#b91c1c', fontSize: '0.85rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <AlertCircle size={14} /> Also in {resRepeat.case_refs.length - 1} other cases
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', marginBottom: '0.25rem' }}>Excerpt</strong>
                  <p style={{ color: 'var(--text)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    {d.summary ? (
                      <><strong>AI Summary:</strong> {d.summary}</>
                    ) : (
                      truncate(d.text?.trim().replace(/^1/, "").trim(), 250)
                    )}
                  </p>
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
