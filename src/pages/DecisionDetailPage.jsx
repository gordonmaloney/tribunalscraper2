import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, AlertCircle, CircleHelp, Bookmark, Star } from 'lucide-react';
import decisions from '../data/decisions.json';
import repeatOffenders from '../data/repeatOffenders.json';
import { ruleDescriptions } from '../data/RuleDescriptions';
import { useAuth } from '../context/useAuth';
import LoginRequiredModal from '../components/LoginRequiredModal';

const SECTION_TITLES = new Set([
  "decision",
  "background",
  "parties",
  "tribunal members",
  "case management discussion",
  "the case management discussion",
  "discussion",
  "evidence",
  "submissions",
  "findings in fact",
  "findings in fact and law",
  "reasons for decision",
  "reasons for the decision",
  "decision and reasons",
  "right of appeal",
  "hearing",
  "documents",
  "issue arising",
  "the hearing",
  "the applicant’s evidence",
  "the inspection",
  "resident landlord",
  "failure to protect the deposit",
  "sanctions",
  "decision text",
  "the applicant’s case",
  "the respondent’s case",
  "further points",
  "position of the applicant",
  "position of the respondent",
  "the applicant’s position",
  "the respondent’s position",
  "the applicant’s submissions",
  "the respondent’s submissions",
  "submissions",
  "direction",
  "the evidence",
  "summary of discussion at cmd",
  "inspection and hearing",
  "case management discussion (cmd)",
  "findings in fact",
  "reasons for decision",
  "the case management discussion",
  "decision and reasons",
  "decision and reasons for decision",
  "summary of decision",
  "rights of appeal",
]);

const normalizeTitle = (line) =>
  line
    .toLowerCase()
    .replace(/[:.]$/, "")
    .replace(/\s+/g, " ")
    .trim();

const stripLeadingMarker = (line) =>
  line
    .replace(/^[\s\u2022\u2023\u25E6\u2043\u2219\uF0B7\u00B7]+/, "")
    .replace(/^[.\-–—]+\s*/, "")
    .trim();

const isStandaloneSectionTitle = (line) => {
  const normalized = normalizeTitle(stripLeadingMarker(line));
  return SECTION_TITLES.has(normalized);
};

const isAllCapsSectionTitle = (line) => {
  const stripped = stripLeadingMarker(line).replace(/[:.]$/, "").trim();
  if (!stripped) return false;
  const words = stripped.split(/\s+/);
  if (words.length > 8 || stripped.length > 80) return false;
  const hasLetter = /[A-Z]/.test(stripped);
  const allowed = /^[A-Z0-9 &'’(),./:-]+$/.test(stripped);
  return hasLetter && allowed;
};

const isNumberedSection = (line) =>
  /^\s*(\[\d+\]|\d+[.)])\s+/.test(line.trim());

const isBulletLine = (line) =>
  /^\s*(?:[-•·*]|\([a-zA-Z0-9]+\)|[a-zA-Z]\)|\d+\)|\d+\.)\s+/.test(line.trim());

const stripBulletPrefix = (line) =>
  line.replace(/^\s*(?:[-•·*]|\([a-zA-Z0-9]+\)|[a-zA-Z]\)|\d+\)|\d+\.)\s+/, "").trim();

const cleanInlineText = (text) =>
  text
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([A-Z]{2,})\s*\/\s*([A-Z0-9]{2,})/g, "$1/$2")
    .trim();

const formatDecisionText = (rawText = "") => {
  if (!rawText) return [];

  const normalized = rawText
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ");
    // Normalize common PDF extraction bullets/dead characters.
  const withNormalizedMarkers = normalized
    .replace(/\uF0B7/g, "•")
    .replace(/\uFFFD/g, "")
    .replace(/\t/g, " ");

  const lines = withNormalizedMarkers
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => !/^\s*\d+\s*$/.test(line));

  const blocks = [];
  let paragraphParts = [];
  let numberedParts = null;
  let numberedKey = null;
  let bulletParts = null;
  let bulletKey = null;

  const flushParagraph = () => {
    if (!paragraphParts.length) return;
    blocks.push({
      type: "paragraph",
      text: cleanInlineText(paragraphParts.join(" ")),
    });
    paragraphParts = [];
  };

  const flushBullet = () => {
    if (!bulletParts || !bulletParts.length) return;
    blocks.push({
      type: "bullet",
      key: bulletKey || `bullet-${blocks.length}`,
      text: cleanInlineText(bulletParts.join(" ")),
    });
    bulletParts = null;
    bulletKey = null;
  };

  const flushNumbered = () => {
    if (!numberedParts || !numberedParts.length) return;
    blocks.push({
      type: "numbered",
      key: numberedKey || `num-${blocks.length}`,
      text: cleanInlineText(numberedParts.join(" ")),
    });
    numberedParts = null;
    numberedKey = null;
  };

  for (const line of lines) {
    if (!line) {
      flushParagraph();
      flushBullet();
      flushNumbered();
      continue;
    }

    if (isStandaloneSectionTitle(line) || isAllCapsSectionTitle(line)) {
      flushParagraph();
      flushBullet();
      flushNumbered();
      blocks.push({ type: "heading", text: stripLeadingMarker(line).replace(/[:.]$/, "") });
      continue;
    }

    if (isNumberedSection(line)) {
      flushParagraph();
      flushBullet();
      flushNumbered();
      numberedParts = [line];
      const match = line.match(/^(\[\d+\]|\d+[.)])/);
      numberedKey = match ? match[1] : `num-${blocks.length}`;
      continue;
    }

    if (isBulletLine(line)) {
      flushParagraph();
      flushBullet();
      flushNumbered();
      bulletParts = [stripBulletPrefix(line)];
      bulletKey = `bullet-${blocks.length}`;
      continue;
    }

    if (numberedParts) {
      const previous = numberedParts[numberedParts.length - 1];
      if (/-$/.test(previous) && /^[a-z]/.test(line)) {
        numberedParts[numberedParts.length - 1] = previous.slice(0, -1) + line;
      } else {
        numberedParts.push(line);
      }
      continue;
    }

    if (bulletParts) {
      const previous = bulletParts[bulletParts.length - 1];
      if (/-$/.test(previous) && /^[a-z]/.test(line)) {
        bulletParts[bulletParts.length - 1] = previous.slice(0, -1) + line;
      } else {
        bulletParts.push(line);
      }
      continue;
    }

    if (paragraphParts.length) {
      const previous = paragraphParts[paragraphParts.length - 1];
      if (/-$/.test(previous) && /^[a-z]/.test(line)) {
        paragraphParts[paragraphParts.length - 1] = previous.slice(0, -1) + line;
      } else {
        paragraphParts.push(line);
      }
    } else {
      paragraphParts = [line];
    }
  }

  flushParagraph();
  flushBullet();
  flushNumbered();
  return blocks.filter((block) => Boolean(block.text));
};

const DecisionDetailPage = () => {
  const { caseRef } = useParams();
  const navigate = useNavigate();
  const [showRawText, setShowRawText] = useState(false);
  const [showCleanedInfo, setShowCleanedInfo] = useState(false);
  const [showLoginRequired, setShowLoginRequired] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState("");
  const [editingText, setEditingText] = useState("");
  const [commentsError, setCommentsError] = useState("");
  const [bookmarkError, setBookmarkError] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [pendingDeleteCommentId, setPendingDeleteCommentId] = useState("");
  const { isAuthenticated, user, savedCaseRefs, toggleSaveCase, listComments, createComment, updateComment, deleteComment } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [caseRef]);
  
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
  const cleanedDecisionBlocks = formatDecisionText(dec.text?.trim() || "");
  const isSaved = savedCaseRefs.includes(dec.case_ref);

  useEffect(() => {
    if (!isAuthenticated) {
      setComments([]);
      setCommentsError("");
      return;
    }
    listComments(dec.case_ref)
      .then((items) => setComments(items))
      .catch((err) => setCommentsError(err.message === "unauthorized" ? "Please log in to view notes." : "Could not load private notes"));
  }, [dec.case_ref, isAuthenticated, listComments]);

  const getCommentId = (comment) => comment?.id || comment?._id || comment?.commentId;
  const getCommentAuthor = (comment) => comment?.author?.name || comment?.user?.name || comment?.userName || comment?.name || "User";
  const getCommentAuthorId = (comment) => comment?.author?.id || comment?.user?.id || comment?.userId;
  const getCommentContent = (comment) => comment?.content || comment?.text || "";
  const getCommentUpdated = (comment) => comment?.updatedAt || comment?.updated_at || comment?.createdAt || comment?.created_at;

  const refreshComments = async () => {
    const items = await listComments(dec.case_ref);
    setComments(items);
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <LoginRequiredModal isOpen={showLoginRequired} onClose={() => setShowLoginRequired(false)} />
      {pendingDeleteCommentId && (
        <div style={confirmOverlayStyles} role="dialog" aria-modal="true" aria-label="Confirm note delete">
          <div className="card card-padding" style={confirmCardStyles}>
            <h3 style={{ marginBottom: "0.5rem" }}>Delete note?</h3>
            <p style={{ color: "var(--muted-text)", marginBottom: "1rem" }}>
              This cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-text" onClick={() => setPendingDeleteCommentId("")}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  setCommentsError("");
                  try {
                    await deleteComment(dec.case_ref, pendingDeleteCommentId);
                    await refreshComments();
                  } catch (err) {
                    if (err.message === "comment_not_found") {
                      setCommentsError("That note is no longer available.");
                      await refreshComments();
                    } else {
                      setCommentsError("Could not delete note");
                    }
                  } finally {
                    setPendingDeleteCommentId("");
                  }
                }}
              >
                Delete note
              </button>
            </div>
          </div>
        </div>
      )}
      <button onClick={() => navigate(-1)} className="btn btn-text" style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
        <ArrowLeft size={18} /> Back to results
      </button>
      <div className="card" style={{ marginBottom: '1.25rem', padding: '0.85rem 1rem', borderStyle: 'dashed' }}>
        <p style={{ margin: 0, color: 'var(--muted-text)', fontSize: '0.95rem' }}>
          This record is scraped and may contain errors. Always verify with the original Tribunal source.{" "}
          <Link to="/disclaimer" style={{ color: 'var(--ta-green)', textDecoration: 'underline' }}>
            Read disclaimer
          </Link>
          .
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Header Section */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 7vw, 3rem)', margin: 0, color: 'var(--ta-green-dark)', wordBreak: 'break-word' }}>{dec.case_ref}</h1>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={`btn ${isSaved ? 'btn-bookmarked' : 'btn-secondary'}`}
              onClick={async () => {
                setBookmarkError("");
                if (!isAuthenticated) {
                  setShowLoginRequired(true);
                  return;
                }
                try {
                  await toggleSaveCase(dec.case_ref);
                } catch (err) {
                  setBookmarkError(err.message || "Could not bookmark case");
                }
              }}
            >
              {isSaved ? <Star size={16} fill="currentColor" /> : <Bookmark size={16} />}
              {isSaved ? "Bookmarked" : "Bookmark case"}
            </button>
            {dec.url && (
              <a href={dec.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                View on First-tier Tribunal <ExternalLink size={18} />
              </a>
            )}
          </div>
        </div>
        {bookmarkError && <div className="repeat-alert" style={{ marginTop: "-1rem" }}>{bookmarkError}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="detail-layout">
          {/* Main Content */}
          <div className="card card-padding" style={{ padding: '2rem', fontSize: '1.1rem', lineHeight: 1.8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
              <h2 style={{ marginBottom: 0, fontSize: '1.5rem' }}>Decision Text</h2>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', position: 'relative' }}>
                <div style={{ display: 'inline-flex', border: '1px solid var(--border-medium)', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--surface-bg)' }}>
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => setShowRawText(false)}
                    aria-pressed={!showRawText}
                    style={{
                      padding: '6px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      backgroundColor: showRawText ? 'transparent' : 'var(--ta-green-subtle)',
                      color: showRawText ? 'var(--muted-text)' : 'var(--ta-green-dark)',
                      borderRight: '1px solid var(--border-medium)',
                      borderRadius: 0,
                    }}
                  >
                    Cleaned
                  </button>
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => setShowRawText(true)}
                    aria-pressed={showRawText}
                    style={{
                      padding: '6px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      backgroundColor: showRawText ? 'var(--ta-green-subtle)' : 'transparent',
                      color: showRawText ? 'var(--ta-green-dark)' : 'var(--muted-text)',
                      borderRadius: 0,
                    }}
                  >
                    Raw
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCleanedInfo((open) => !open)}
                  aria-label="About cleaned text"
                  aria-expanded={showCleanedInfo}
                  className="btn-text"
                  style={{ display: 'inline-flex', color: 'var(--muted-text)', padding: 0 }}
                >
                  <CircleHelp size={15} />
                </button>
                {showCleanedInfo && (
                  <div
                    role="status"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: 'min(340px, calc(100vw - 2rem))',
                      backgroundColor: 'var(--surface-bg)',
                      color: 'var(--text)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: '8px',
                      boxShadow: 'var(--shadow-soft)',
                      padding: '10px 12px',
                      fontSize: '12px',
                      lineHeight: 1.45,
                      zIndex: 20,
                    }}
                  >
                    Cleaned view tidies PDF-extracted formatting artifacts. If anything is unclear or disputed, always refer to the original PDF on the tribunal website.
                  </div>
                )}
              </div>
            </div>
            {dec.summary && (
              <div style={{ backgroundColor: 'var(--page-bg)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', borderLeft: '4px solid var(--ta-green)' }}>
                <h3 style={{ marginTop: 0, fontSize: '1.1rem', marginBottom: '0.5rem' }}>AI Summary</h3>
                <p style={{ margin: 0 }}>{dec.summary}</p>
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-body)', color: 'var(--text)' }}>
              {showRawText
                ? dec.text?.trim()
                : cleanedDecisionBlocks.map((block, index) => {
                    if (block.type === "heading") {
                      return (
                        <p key={`heading-${index}`} style={{ margin: "0 0 0.85rem", fontWeight: 700 }}>
                          {block.text}
                        </p>
                      );
                    }
                    if (block.type === "numbered") {
                      return (
                        <p key={`num-${block.key}-${index}`} style={{ margin: "0 0 0.85rem" }}>
                          {block.text}
                        </p>
                      );
                    }
                    if (block.type === "bullet") {
                      return (
                        <p key={`bullet-${block.key}-${index}`} style={{ margin: "0 0 0.85rem" }}>
                          • {block.text}
                        </p>
                      );
                    }
                    return (
                      <p key={`p-${index}`} style={{ margin: "0 0 0.85rem" }}>
                        {block.text}
                      </p>
                    );
                  })}
            </div>

            <div style={{ marginTop: "2rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.75rem" }}>Private notes</h3>
              {!isAuthenticated ? (
                <div className="card" style={{ padding: "1rem", borderStyle: "dashed" }}>
                  <p style={{ color: "var(--muted-text)", marginBottom: "0.75rem" }}>
                    Log in to add private notes on this case.
                  </p>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowLoginRequired(true)}>
                    Log in required
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (!commentText.trim()) return;
                    setIsSubmittingComment(true);
                    setCommentsError("");
                    try {
                      await createComment(dec.case_ref, commentText.trim());
                      setCommentText("");
                      await refreshComments();
                    } catch (err) {
                      setCommentsError(err.message === "invalid_content" ? "Note content is invalid." : "Could not save note");
                    } finally {
                      setIsSubmittingComment(false);
                    }
                  }}
                  style={{ display: "grid", gap: "0.5rem", marginBottom: "1rem" }}
                >
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Add a note on this case…"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <div>
                    <button className="btn btn-primary" type="submit" disabled={isSubmittingComment}>
                      {isSubmittingComment ? "Saving…" : "Add note"}
                    </button>
                  </div>
                </form>
              )}
              {commentsError && <div className="repeat-alert" style={{ marginBottom: "0.75rem" }}>{commentsError}</div>}

              <div style={{ display: "grid", gap: "0.75rem" }}>
                {comments.map((comment, index) => {
                  const commentId = getCommentId(comment) || `comment-${index}`;
                  const authorId = getCommentAuthorId(comment);
                  const isOwn = Boolean(user?.id && authorId && String(user.id) === String(authorId));
                  const isEditing = editingCommentId === String(commentId);
                  return (
                    <div key={String(commentId)} className="card" style={{ padding: "0.9rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                        <strong>{getCommentAuthor(comment)}</strong>
                        <span style={{ color: "var(--muted-text)", fontSize: "12px" }}>
                          {new Date(getCommentUpdated(comment)).toLocaleString()}
                        </span>
                      </div>
                      {isEditing ? (
                        <form
                          onSubmit={async (event) => {
                            event.preventDefault();
                            if (!editingText.trim()) return;
                            setCommentsError("");
                            try {
                              await updateComment(dec.case_ref, commentId, editingText.trim());
                              setEditingCommentId("");
                              setEditingText("");
                              await refreshComments();
                            } catch (err) {
                              if (err.message === "comment_not_found") {
                                setCommentsError("That note is no longer available.");
                                await refreshComments();
                              } else {
                                setCommentsError("Could not update note");
                              }
                            }
                          }}
                        >
                          <textarea className="form-input" rows={3} value={editingText} onChange={(e) => setEditingText(e.target.value)} />
                          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                            <button className="btn btn-primary" type="submit">Save</button>
                            <button type="button" className="btn btn-text" onClick={() => { setEditingCommentId(""); setEditingText(""); }}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p style={{ whiteSpace: "pre-wrap" }}>{getCommentContent(comment)}</p>
                      )}
                      {isOwn && !isEditing && (
                        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                          <button
                            type="button"
                            className="btn btn-text"
                            onClick={() => {
                              setEditingCommentId(String(commentId));
                              setEditingText(getCommentContent(comment));
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-text"
                            style={{ color: "var(--ta-red)" }}
                            onClick={() => setPendingDeleteCommentId(String(commentId))}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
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
                    <div className="repeat-alert">
                      <div className="repeat-alert-title">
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
                    <div className="repeat-alert">
                      <div className="repeat-alert-title">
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

const confirmOverlayStyles = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  display: "grid",
  placeItems: "center",
  zIndex: 210,
  padding: "1rem",
};

const confirmCardStyles = {
  width: "min(420px, 100%)",
};

export default DecisionDetailPage;
