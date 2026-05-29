import React from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, ArrowRight } from 'lucide-react';
import { AccentWord } from '../components/BrushStroke';

const LandingPage = () => {
  return (
    <div className="container" style={{ padding: '4rem 1rem 5rem' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 4rem' }}>
        <span className="kicker" style={{ marginBottom: '1.5rem', fontSize: '12px' }}>
          Built for Living Rent member defence teams
        </span>

        <h1 style={{ fontSize: 'clamp(48px, 8vw, 72px)', marginBottom: '1.5rem', lineHeight: 0.95 }}>
          Expose <AccentWord variant={3}>judgements</AccentWord>
          <br />against landlords
        </h1>

        <p style={{ fontSize: '16px', color: 'var(--muted-text)', marginBottom: '2.5rem', maxWidth: '560px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
          Tribunal decisions are published as PDFs, making them hard to search and analyse.
          This tool turns them into a searchable database to help you find precedents,
          identify patterns, and look up landlord case histories.
        </p>

        <Link to="/search" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '16px' }}>
          Search decisions
          <ArrowRight size={18} />
        </Link>
      </div>

      {/* Feature Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
      }}>
        <div className="card card-padding">
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            backgroundColor: 'rgba(79, 159, 104, 0.08)',
            border: '1.5px solid rgba(79, 159, 104, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '18px', color: 'var(--ta-green)'
          }}>
            <BookOpen size={22} />
          </div>
          <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>Find precedents</h3>
          <p style={{ color: 'var(--muted-text)', fontSize: '14px', lineHeight: 1.6, fontWeight: 300 }}>
            Quickly locate similar cases and previous rulings to strengthen your defence and build stronger arguments.
          </p>
        </div>

        <div className="card card-padding">
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            backgroundColor: 'rgba(79, 159, 104, 0.08)',
            border: '1.5px solid rgba(79, 159, 104, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '18px', color: 'var(--ta-green)'
          }}>
            <Clock size={22} />
          </div>
          <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>Track landlord histories</h3>
          <p style={{ color: 'var(--muted-text)', fontSize: '14px', lineHeight: 1.6, fontWeight: 300 }}>
            Search by landlord name or address to uncover past behaviour, repeat offences, and established patterns.
          </p>
        </div>

        <div className="card card-padding">
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            backgroundColor: 'rgba(79, 159, 104, 0.08)',
            border: '1.5px solid rgba(79, 159, 104, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '18px', color: 'var(--ta-green)'
          }}>
            <Search size={22} />
          </div>
          <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>Powerful filters</h3>
          <p style={{ color: 'var(--muted-text)', fontSize: '14px', lineHeight: 1.6, fontWeight: 300 }}>
            Search rulings, issues, legislation, parties, case notes, or by city, council area, and postcode.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
