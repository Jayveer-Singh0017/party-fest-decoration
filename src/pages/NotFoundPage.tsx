import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Home, Grid } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div style={{ padding: '90px 20px', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
      <SEOHead title="Page Not Found | Partyfest Decoration" />
      <div className="container" style={{ maxWidth: '580px' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-blush-50)',
            color: 'var(--color-blush-600)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
          }}
        >
          <Sparkles size={40} />
        </div>

        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '14px' }}>
          This Celebration Setup Seems to Have Floated Away!
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '32px' }}>
          The page or theme design you are looking for doesn't exist or may have been relocated. Let’s guide you back to our active celebration collections.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            <span>Return to Homepage</span>
          </Link>

          <Link to="/categories" className="btn btn-secondary">
            <Grid size={16} />
            <span>Browse All Categories</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
