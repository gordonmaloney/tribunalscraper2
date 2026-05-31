import { Link } from "react-router-dom";

const LoginRequiredModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div style={overlayStyles} role="dialog" aria-modal="true" aria-label="Login required">
      <div className="card card-padding" style={cardStyles}>
        <h3 style={{ marginBottom: "0.5rem" }}>Log in required</h3>
        <p style={{ color: "var(--muted-text)", marginBottom: "1rem" }}>
          You need to be logged in to bookmark cases or leave notes.
        </p>
        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-text" onClick={onClose}>Close</button>
          <Link to="/auth" className="btn btn-primary" onClick={onClose}>Log in / Sign up</Link>
        </div>
      </div>
    </div>
  );
};

const overlayStyles = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  display: "grid",
  placeItems: "center",
  zIndex: 200,
  padding: "1rem",
};

const cardStyles = {
  width: "min(420px, 100%)",
};

export default LoginRequiredModal;
