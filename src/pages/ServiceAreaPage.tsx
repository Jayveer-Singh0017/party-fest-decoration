import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Sparkles,
  Truck,
  Clock,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEOHead } from '../components/common/SEOHead';
import { ProductCard } from '../components/common/ProductCard';
import { PinCodeChecker } from '../components/common/PinCodeChecker';
import { BUSINESS_CONFIG } from '../config/businessConfig';

export const ServiceAreaPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { serviceAreas, products } = useApp();

  const area = serviceAreas.find(a => a.slug === slug) || serviceAreas[0];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Top products recommended for this city
  const localSetups = products.slice(0, 4);

  return (
    <div>
      <SEOHead
        title={`Balloon Decoration in ${area.name} | Express Setup`}
        description={area.description}
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: '#FFFDF9', padding: '48px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-secondary)' }}>Service Areas</span>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{area.name}</span>
          </nav>

          <div style={{ maxWidth: '780px' }}>
            <span className="section-badge">
              <MapPin size={13} />
              <span>Verified Service Zone • {area.state}</span>
            </span>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '14px' }}>
              Balloon Decoration Services in {area.name}
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.08rem', lineHeight: 1.65, marginBottom: '24px' }}>
              {area.description}
            </p>

            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <Link to="/categories" className="btn btn-primary">
                <span>Browse Decoration Themes</span>
                <ArrowRight size={16} />
              </Link>
              <a
                href={`https://wa.me/${BUSINESS_CONFIG.whatsapp}?text=Hi!%20I%20need%20balloon%20decoration%20in%20${encodeURIComponent(area.name)}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <MessageCircle size={16} />
                <span>Chat for {area.name} Slots</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Instant PIN Validator for this area */}
      <section style={{ backgroundColor: '#FFFFFF', padding: '32px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ maxWidth: '720px' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              Verify Your {area.name} PIN Code
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Check delivery and setup availability for your exact society or locality.
            </p>
          </div>
          <PinCodeChecker compact={false} />
        </div>
      </section>

      {/* Highlights & Key Coverage */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '40px',
            }}
            className="area-info-grid"
          >
            {/* Highlights */}
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '16px' }}>
                Why Clients in {area.name} Prefer Partyfest Decoration
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                {area.popularHighlights.map((hl, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.95rem' }}>
                    <CheckCircle2 size={18} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              {/* Covered Sectors / Landmarks */}
              <div style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '10px' }}>
                  Key Landmarks & Sectors Covered in {area.name}:
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {area.landmarks.map((lm, i) => (
                    <span key={i} className="badge badge-blush" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                      {lm}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Timing / Guarantee Card */}
            <div className="card" style={{ padding: '32px', backgroundColor: '#FFFFFF', height: 'fit-content' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>
                {area.name} Delivery & Setup SLA
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Clock size={20} style={{ color: 'var(--color-gold-600)', flexShrink: 0 }} />
                  <div>
                    <strong>Express Lead Time:</strong> ~{area.estimatedLeadHours} Hours from confirmed booking.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <Truck size={20} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
                  <div>
                    <strong>Standard Delivery Fee:</strong> ₹{area.standardDeliveryFee} on orders above ₹2,000.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <ShieldCheck size={20} style={{ color: 'var(--color-blush-600)', flexShrink: 0 }} />
                  <div>
                    <strong>Clean Installation:</strong> No wall damage, safe removal brackets.
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                <a href={`tel:${BUSINESS_CONFIG.phone}`} className="btn btn-secondary" style={{ width: '100%' }}>
                  <Phone size={16} />
                  <span>Call {area.name} Coordinator</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .area-info-grid {
              grid-template-columns: 1.2fr 0.8fr !important;
            }
          }
        `}</style>
      </section>

      {/* Top Decoration Designs for this area */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="section-badge">
                <Sparkles size={13} />
                <span>Trending Designs</span>
              </span>
              <h2 className="section-title" style={{ margin: 0 }}>
                Popular Celebrations in {area.name}
              </h2>
            </div>
            <Link to="/categories" className="btn btn-secondary">
              <span>View Full Catalog</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px',
            }}
          >
            {localSetups.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Location Specific FAQs */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="section-header">
            <h2 className="section-title">FAQs about Decor in {area.name}</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {area.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="card" style={{ backgroundColor: '#FFFFFF' }}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      fontWeight: 600,
                      fontSize: '0.975rem',
                      color: 'var(--color-text-main)',
                      backgroundColor: isOpen ? 'var(--color-blush-50)' : '#FFFFFF',
                    }}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0, marginLeft: '12px' }} />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }} className="animate-fade-in">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Links to Other Service Areas */}
          <div style={{ marginTop: '48px', textAlign: 'center' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px' }}>
              Explore Other Nearby Service Areas:
            </h4>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {serviceAreas.filter(a => a.slug !== area.slug).map(a => (
                <Link
                  key={a.id}
                  to={`/areas/${a.slug}`}
                  className="btn btn-sm btn-secondary"
                  style={{ borderRadius: 'var(--radius-pill)' }}
                >
                  {a.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
