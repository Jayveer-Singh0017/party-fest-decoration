import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Check, Crown, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEOHead } from '../components/common/SEOHead';
import { formatINR, createWhatsAppInquiryLink, BUSINESS_CONFIG } from '../config/businessConfig';
import { CelebrationPackage } from '../types';
import { BookingModal } from '../components/common/BookingModal';

const getTodayDateString = (): string => new Date().toISOString().split('T')[0];

export const PackagesPage: React.FC = () => {
  const { packages, submitBookingInquiry, currentUser } = useApp();
  const [createdInquiry, setCreatedInquiry] = useState<any | null>(null);

  // Quick book helper for packages
  const handlePackageInquire = async (pkg: CelebrationPackage) => {
    try {
      const today = getTodayDateString();
      const inq = await submitBookingInquiry({
        customerName: currentUser?.name || 'Valued Client',
        customerPhone: currentUser?.phone || BUSINESS_CONFIG.phoneDisplay,
        pinCode: '110059',
        serviceAreaName: 'Delhi NCR',
        address: 'To be confirmed on WhatsApp call',
        eventDate: today,
        timeSlot: '03:00 PM – 06:00 PM',
        productId: pkg.id,
        productTitle: pkg.name,
        productPrice: pkg.price,
        totalEstimatedAmount: pkg.price,
        customizationNotes: `Inquiry for ${pkg.tier} Tier package (${pkg.tagline})`,
      });
      setCreatedInquiry(inq);
    } catch {
      // Fallback
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh' }}>
      <SEOHead
        title="Curated All-in-One Celebration Packages"
        description="Compare our Silver, Gold, Platinum, and Romantic Cabana celebration packages with all inclusions, setups, and transparent pricing across Delhi NCR."
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: '#FFFFFF', padding: '36px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-emerald-700)', fontWeight: 600 }}>Packages</span>
          </nav>

          <div style={{ maxWidth: '680px' }}>
            <span className="section-badge">
              <Crown size={12} />
              <span>All-Inclusive Value Tiers</span>
            </span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              Celebration Packages & Pricing
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.98rem', lineHeight: 1.6 }}>
              Compare our handcrafted celebration tiers. Every package includes balloons, stands, lighting rentals, delivery, setup labor, and post-party retrieval.
            </p>
          </div>
        </div>
      </section>

      {/* Packages Grid (Compact Near-Square Cards) */}
      <section className="section-padding">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
              marginBottom: '56px',
            }}
          >
            {packages.map((pkg) => {
              const isPopular = pkg.isBestseller;
              return (
                <div
                  key={pkg.id}
                  className={`package-card ${isPopular ? 'popular' : ''}`}
                >
                  {/* Image with 4:3 Aspect Ratio */}
                  <div className="package-card-img-wrap">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      loading="lazy"
                    />

                    {/* Tier Badge */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        backgroundColor: 'rgba(255, 255, 255, 0.94)',
                        backdropFilter: 'blur(4px)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: 'var(--color-text-main)',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      {pkg.tier} Tier
                    </div>

                    {isPopular && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          backgroundColor: 'var(--color-emerald-600)',
                          color: '#FFFFFF',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-pill)',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Popular
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '4px' }}>
                      {pkg.name}
                    </h3>
                    
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '14px', minHeight: '36px', lineHeight: 1.45 }}>
                      {pkg.tagline}
                    </p>

                    {/* Price Row */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '14px' }}>
                      <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                        {formatINR(pkg.price)}
                      </span>
                      {pkg.originalPrice > pkg.price && (
                        <span style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                          {formatINR(pkg.originalPrice)}
                        </span>
                      )}
                      {pkg.discountPercent > 0 && (
                        <span className="badge badge-discount" style={{ marginLeft: 'auto' }}>
                          Save {pkg.discountPercent}%
                        </span>
                      )}
                    </div>

                    {/* Essential 2-3 Key Inclusions */}
                    <div style={{ marginBottom: '16px', flex: 1 }}>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                        {pkg.inclusions.slice(0, 3).map((inc, idx) => (
                          <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'var(--color-text-secondary)' }}>
                            <Check size={14} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                      <button
                        onClick={() => handlePackageInquire(pkg)}
                        className={`btn btn-sm ${isPopular ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ width: '100%' }}
                      >
                        <Sparkles size={14} />
                        <span>Book This Package</span>
                      </button>

                      <a
                        href={createWhatsAppInquiryLink({ packageTier: pkg.name })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp btn-sm"
                        style={{ width: '100%', padding: '6px 10px', fontSize: '0.78rem' }}
                      >
                        <MessageCircle size={13} />
                        <span>WhatsApp Custom Quote</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Side-by-Side Package Inclusions Comparison Table */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              padding: '28px',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '18px', textAlign: 'center', color: 'var(--color-text-main)' }}>
              Side-by-Side Package Inclusions Comparison
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-subtle)' }}>
                    <th style={{ padding: '12px' }}>Feature / Amenity</th>
                    <th style={{ padding: '12px' }}>Silver Elegance</th>
                    <th style={{ padding: '12px', color: 'var(--color-emerald-700)' }}>Gold Grandeur</th>
                    <th style={{ padding: '12px' }}>Platinum Royal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>Total Balloon Count</td>
                    <td style={{ padding: '10px 12px' }}>100 Balloons</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>160+ Balloons</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>220+ Double-Stuffed</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>Backdrop Structure</td>
                    <td style={{ padding: '10px 12px' }}>Wall Garland</td>
                    <td style={{ padding: '10px 12px' }}>7ft Circular Ring Frame</td>
                    <td style={{ padding: '10px 12px' }}>8ft Shimmer Sequin Wall</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>Neon Script Sign</td>
                    <td style={{ padding: '10px 12px' }}>—</td>
                    <td style={{ padding: '10px 12px' }}>Included (Choice)</td>
                    <td style={{ padding: '10px 12px' }}>Custom + Remote Dimmer</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>Cake Display Pedestals</td>
                    <td style={{ padding: '10px 12px' }}>—</td>
                    <td style={{ padding: '10px 12px' }}>1 Pedestal</td>
                    <td style={{ padding: '10px 12px' }}>2 Designer Fluted Stands</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>On-Site Setup & Teardown</td>
                    <td style={{ padding: '10px 12px' }}>Included</td>
                    <td style={{ padding: '10px 12px' }}>Included</td>
                    <td style={{ padding: '10px 12px' }}>Included (Lead Decorator)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Confirmation Modal */}
      {createdInquiry && (
        <BookingModal
          inquiry={createdInquiry}
          onClose={() => setCreatedInquiry(null)}
        />
      )}
    </div>
  );
};
