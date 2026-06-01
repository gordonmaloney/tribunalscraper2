import { Link } from "react-router-dom";
import { Search, BookOpen, Clock, ArrowRight } from "lucide-react";
import { AccentWord } from "../components/BrushStroke";

const LandingPage = () => {
  return (
    <div className="container">
      {/* Hero */}
      <div className="hero-layout">
        <div className="hero-copy">
          <span
            className="kicker"
            style={{ marginBottom: "1.25rem", fontSize: "12px" }}
          >
            Built for Living Rent member defence teams
          </span>

          <h1
            style={{
              fontSize: "clamp(34px, 9vw, 88px)",
              marginBottom: "1.5rem",
              lineHeight: 0.92,
            }}
          >
            Expose <AccentWord variant={3}>judgements</AccentWord>
            <br />
            against landlords
          </h1>

          <p
            style={{
              fontSize: "17px",
              color: "var(--muted-text)",
              marginBottom: "2rem",
              maxWidth: "620px",
              lineHeight: 1.65,
            }}
          >
            The Housing Tribunal is required to publish their rulings, but they
            do it in ways that make it almost impossible to search through,
            filter or analyse. This tool turns them into a searchable database
            to help you find precedents and examples, identify patterns, and get
            local breakdowns.
          </p>

          <Link
            to="/search"
            className="btn btn-primary"
            style={{ padding: "12px 28px", fontSize: "16px" }}
          >
            Search decisions
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="feature-grid">
        <div className="card card-padding">
          <div className="feature-icon">
            <BookOpen size={22} />
          </div>
          <h3 style={{ fontSize: "24px", marginBottom: "10px" }}>
            Find precedents
          </h3>
          <p
            style={{
              color: "var(--muted-text)",
              fontSize: "14px",
              lineHeight: 1.6,
              fontWeight: 300,
            }}
          >
            Quickly locate similar cases and previous rulings to strengthen your
            hand in negotiations
          </p>
        </div>

        <div className="card card-padding">
          <div className="feature-icon">
            <Clock size={22} />
          </div>
          <h3 style={{ fontSize: "24px", marginBottom: "10px" }}>
            Track landlord histories
          </h3>
          <p
            style={{
              color: "var(--muted-text)",
              fontSize: "14px",
              lineHeight: 1.6,
              fontWeight: 300,
            }}
          >
            Search by landlord name or address to uncover past behaviour, repeat
            offences, and established patterns.
          </p>
        </div>

        <div className="card card-padding">
          <div className="feature-icon">
            <Search size={22} />
          </div>
          <h3 style={{ fontSize: "24px", marginBottom: "10px" }}>
            Search and browse
          </h3>
          <p
            style={{
              color: "var(--muted-text)",
              fontSize: "14px",
              lineHeight: 1.6,
              fontWeight: 300,
            }}
          >
            Search rulings, issues, legislation, parties, case notes, or by
            location or issue.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
