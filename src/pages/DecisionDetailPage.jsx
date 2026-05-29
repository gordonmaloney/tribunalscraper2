import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, AlertCircle } from 'lucide-react';
import decisions from '../data/decisions.json';
import repeatOffenders from '../data/repeatOffenders.json';
import { ruleDescriptions } from '../data/RuleDescriptions';

const DecisionDetailPage = () => {
  const { caseRef } = useParams();
  const navigate = useNavigate();
  
  const decodedRef = decodeURIComponent(caseRef);
  const dec = decisions.find(d => d.case_ref === decodedRef);

  if (!dec) {
    return (
      <div className="container" style={{ padding: '2rem 1rem' }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
          <ArrowLeft size={18} /> Back
        </button>
        <div className="card card-padding" style={{ textAlign: 'center' }}>
          <h3>Decision not found</h3>
          <p>The case reference "{decodedRef}" could not be found in the database.</p>
        </div>
      </div>
    );
  }

  const getRuleDesc = (rule) => {
    const m = rule?.match(/(\d+A?)/);
    return m?.[1] ? ruleDescriptions[m[1]] : null;
  };
  const ruleDesc = getRuleDesc(dec.rule);

  const getRepeatInfo = (nameOrNames) => {
    if (!nameOrNames) return { matching: false, case_refs: [] };
    const names = Array.isArray(nameOrNames) ? nameOrNames.map(n => n.trim()) : nameOrNames.split(",").map(n => n.trim());
    const matchedCases = new Set();
    const repeatMap = new Map(repeatOffenders.map(rO => [rO.name, rO.case_refs]));
    
    for (const name of names) {
      const refs = repeatMap.get(name);
      if (refs) refs.forEach(ref => matchedCases.add(ref));
    }
    return { matching: matchedCases.size > 0, case_refs: Array.from(matchedCases) };
  };

  const appRepeat = getRepeatInfo(dec.applicant);
  const resRepeat = getRepeatInfo(dec.respondent);

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <button onClick={() => navigate(-1)} className="btn btn-text" style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
        <ArrowLeft size={18} /> Back to results
      </button>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Header Section */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <h1 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--lr-green-dark)' }}>{dec.case_ref}</h1>
          {dec.url && (
            <a href={dec.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              View on First-tier Tribunal <ExternalLink size={18} />
            </a>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="detail-layout">
          {/* Main Content */}
          <div className="card card-padding" style={{ padding: '2rem', fontSize: '1.1rem', lineHeight: 1.8 }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Decision Text</h2>
            {dec.summary && (
              <div style={{ backgroundColor: 'var(--page-bg)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', borderLeft: '4px solid var(--lr-green)' }}>
                <h3 style={{ marginTop: 0, fontSize: '1.1rem', marginBottom: '0.5rem' }}>AI Summary</h3>
                <p style={{ margin: 0 }}>{dec.summary}</p>
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', color: 'var(--text)' }}>
              {dec.text?.trim()}
            </div>
          </div>

          {/* Sidebar */}
          <div className="detail-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card card-padding" style={{ position: 'sticky', top: '100px' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Case Details</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</strong>
                  <div>{dec.date || '—'}</div>
                </div>

                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rule</strong>
                  <div>{dec.rule || '—'} {ruleDesc && `- ${ruleDesc}`}</div>
                </div>

                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address</strong>
                  <div>{dec.address || '—'}</div>
                </div>

                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Applicant</strong>
                  <div>{Array.isArray(dec.applicant) ? dec.applicant.join(', ') : (dec.applicant || '—')}</div>
                  {appRepeat.matching && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '4px', fontSize: '0.9rem', color: '#991b1b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem', fontWeight: 500 }}>
                        <AlertCircle size={14} /> Repeat occurrences
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {appRepeat.case_refs.filter(c => c !== dec.case_ref).map(cR => (
                          <Link key={cR} to={`/decision/${encodeURIComponent(cR)}`} style={{ textDecoration: 'underline' }}>{cR}</Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Respondent</strong>
                  <div>{Array.isArray(dec.respondent) ? dec.respondent.join(', ') : (dec.respondent || '—')}</div>
                  {resRepeat.matching && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '4px', fontSize: '0.9rem', color: '#991b1b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem', fontWeight: 500 }}>
                        <AlertCircle size={14} /> Repeat occurrences
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {resRepeat.case_refs.filter(c => c !== dec.case_ref).map(cR => (
                          <Link key={cR} to={`/decision/${encodeURIComponent(cR)}`} style={{ textDecoration: 'underline' }}>{cR}</Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DecisionDetailPage;
