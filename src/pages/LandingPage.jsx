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
            Built for Living Rent member defence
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
            Tribunal decisions are published as PDFs, making them hard to search
            and analyse. This tool turns them into a searchable database to help
            you find precedents, identify patterns, and look up landlord case
            histories.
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
            defence and build stronger arguments.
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
            Powerful filters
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
            city, council area, and postcode.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
