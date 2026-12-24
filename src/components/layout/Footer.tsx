import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, MapPin, Clock } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { BrandLogo } from '../common/BrandLogo';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '40px',
        paddingBottom: '24px',
        color: 'var(--color-text-main)',
        marginTop: 'auto',
      }}
    >
      <div className="container">
    {/* Compact 4-Column Layout */}
    <div
      className="partyfest-footer-grid"
      style={{
        display: 'grid',
        paddingBottom: '32px',
      }}
    >
          {/* Column 1 — Brand */}
          <div>
            <div style={{ marginBottom: '12px' }}>
              <BrandLogo size="sm" />
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: '16px', maxWidth: '280px' }}>
              Handcrafted balloon decorations, shimmer backdrops, and celebration styling for life’s special milestones across Delhi NCR.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <a
                href={BUSINESS_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#25D366',
                  transition: 'background-color 0.2s',
                }}
              >
                <MessageCircle size={15} />
              </a>
              <a
                href={`tel:${BUSINESS_CONFIG.phone}`}
                aria-label="Phone"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-emerald-700)',
                  transition: 'background-color 0.2s',
                }}
              >
                <Phone size={14} />
              </a>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <li>
                <Link to="/" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>Home</Link>
              </li>
              <li>
                <Link to="/categories" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>All Decorations</Link>
              </li>
              <li>
                <Link to="/packages" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>Celebration Packages</Link>
              </li>
              <li>
                <Link to="/about" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>About Us</Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>Contact</Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — Popular Categories (All functional links) */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Popular Categories
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <li>
                <Link to="/categories/birthday-decoration" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  Birthday Decoration
                </Link>
              </li>
              <li>
                <Link to="/categories/baby-shower-decoration" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  Baby Shower
                </Link>
              </li>
              <li>
                <Link to="/categories/anniversary-decoration" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  Anniversary Decoration
                </Link>
              </li>
              <li>
                <Link to="/categories/kids-birthday-decoration" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  Kids Birthday
                </Link>
              </li>
              <li>
                <Link to="/categories/canopy-decoration" style={{ color: 'var(--color-text-secondary)', transition: 'color 0.2s' }}>
                  Romantic & Canopy
                </Link>
              </li>
              <li>
                <Link to="/categories" style={{ color: 'var(--color-emerald-700)', fontWeight: 600, transition: 'color 0.2s' }}>
                  View All Categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Contact & Address
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={14} style={{ color: 'var(--color-emerald-600)', flexShrink: 0 }} />
                <a href={`tel:${BUSINESS_CONFIG.phone}`} style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>
                  Call: {BUSINESS_CONFIG.phoneDisplay}
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageCircle size={14} style={{ color: '#25D366', flexShrink: 0 }} />
                <a
                  href={BUSINESS_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-text-main)', fontWeight: 600 }}
                >
                  WhatsApp: {BUSINESS_CONFIG.whatsappDisplay}
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <MapPin size={14} style={{ color: 'var(--color-emerald-600)', flexShrink: 0, marginTop: '3px' }} />
                <span>{BUSINESS_CONFIG.address.street}, {BUSINESS_CONFIG.address.city}, {BUSINESS_CONFIG.address.state} – {BUSINESS_CONFIG.address.pincode}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={14} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                <span>9:00 AM – 9:00 PM (All 7 Days)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider & Clean Copyright Row */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.78rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <div>
            © {CURRENT_YEAR} {BUSINESS_CONFIG.businessName}. All rights reserved. Indian Rupees (INR) pricing.
          </div>

          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
            <Link to="/privacy-policy" style={{ color: 'var(--color-text-muted)', transition: 'color 0.2s' }}>Privacy Policy</Link>
            <Link to="/terms" style={{ color: 'var(--color-text-muted)', transition: 'color 0.2s' }}>Terms & Conditions</Link>
            <Link to="/cancellation-refund" style={{ color: 'var(--color-text-muted)', transition: 'color 0.2s' }}>Cancellation & Refund</Link>
            <Link to="/admin" style={{ color: 'var(--color-text-muted)', opacity: 0.7 }}>Owner Portal</Link>
          </div>
        </div>
        
      </div>
         <style>{`
        .partyfest-footer-grid {
          grid-template-columns: minmax(0, 1fr);
          gap: 24px;
        }

        .partyfest-footer-grid > div {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        @media (min-width: 768px) {
          .partyfest-footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px;
          }
        }

        @media (min-width: 1200px) {
          .partyfest-footer-grid {
            grid-template-columns: minmax(0, 1.45fr)
              repeat(3, minmax(0, 1fr));
            gap: 24px;
          }
        }
      `}</style>
    </footer>
  );
};