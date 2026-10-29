import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, Award, Clock, ArrowRight } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { SEOHead } from '../components/common/SEOHead';

export const AboutPage: React.FC = () => {
  return (
    <div>
      <SEOHead
        title={`About ${BUSINESS_CONFIG.businessName} | Our Balloon Styling Story`}
        description="Learn about Partyfest Decoration's master balloon decorators, eco-friendly natural latex standards, damage-free wall installations, and Delhi NCR coverage."
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '52px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>About Us</span>
          </nav>

          <div style={{ maxWidth: '760px' }}>
            <span className="section-badge">
              <Sparkles size={13} />
              <span>Our Story & Philosophy</span>
            </span>
            <h1 style={{ fontSize: '2.6rem', fontWeight: 800, marginBottom: '14px' }}>
              Crafting Joy Through Bespoke Balloon Artistry
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', lineHeight: 1.65 }}>
              At {BUSINESS_CONFIG.businessName}, we believe milestone moments deserve more than standard party store streamers. We combine luxury color theory, architectural balloon sculpting, and seamless punctuality to create unforgettable celebrations.
            </p>
          </div>
        </div>
      </section>

      {/* Story & Visual Section */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '48px',
              alignItems: 'center',
            }}
            className="about-grid"
          >
            <div>
              <span className="section-badge" style={{ backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)' }}>
                <Award size={13} />
                <span>Modern Celebration Craft</span>
              </span>
              <h2 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: '18px' }}>
                From Intimate Living Rooms to Grand Banquets
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
                Partyfest Decoration began with a simple observation: families and couples wanted contemporary, aesthetic event styling that looks like high-end luxury editorial shoots without the immense hassle of sourcing stands, lights, neon letters, and pumps individually.
              </p>
              <p style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '24px' }}>
                We built an all-inclusive service where every package includes certified biodegradable balloons, rental frames, warm lighting, and uniformed on-site decorators who handle all setup and post-celebration retrieval.
              </p>

              {/* Pillars */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <CheckCircle2 size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Damage-Free Guarantee</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Wall-safe adhesive brackets</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <CheckCircle2 size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>100% On-Time Setup</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Punctual verified decorators</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <CheckCircle2 size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Eco-Safe Latex</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Pure natural biodegradable latex</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <CheckCircle2 size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Transparent Pricing</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Zero hidden travel charges</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-xl)' }}>
              <img
                src="/images/hero-balloon.jpg"
                alt="Partyfest Decoration Grand Backdrop"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .about-grid {
              grid-template-columns: 1.1fr 0.9fr !important;
            }
          }
        `}</style>
      </section>

      {/* 4-Step Process Section */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-badge">
              <Clock size={13} />
              <span>Our Simple 4-Step Journey</span>
            </span>
            <h2 className="section-title">How Your Booking Works</h2>
            <p className="section-subtitle">
              From picking your dream design to seamless on-site styling, we make event preparation completely stress-free.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px',
            }}
          >
            <div className="card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-blush-100)', color: 'var(--color-blush-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, marginBottom: '14px' }}>
                1
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                Choose Your Theme
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Browse our verified catalog of birthday rings, romantic cabanas, baby showers, or marquee light setups.
              </p>
            </div>

            <div className="card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, marginBottom: '14px' }}>
                2
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                Verify Location & Slot
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Enter your 6-digit Delhi NCR PIN code, choose your preferred 3-hour setup slot, and submit the inquiry without upfront payment.
              </p>
            </div>

            <div className="card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-blush-100)', color: 'var(--color-blush-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, marginBottom: '14px' }}>
                3
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                WhatsApp Confirmation
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Our coordinator connects on WhatsApp within 15 minutes to confirm custom colors, celebrant names, and venue access instructions.
              </p>
            </div>

            <div className="card" style={{ padding: '28px', backgroundColor: '#FFFFFF' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, marginBottom: '14px' }}>
                4
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                Punctual Setup & Smile
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Our decorators arrive on time, inflate and sculpt the entire installation, test all neon lights, and leave your venue looking magnificent.
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <Link to="/categories" className="btn btn-primary btn-lg">
              <span>Start Planning Your Event</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
