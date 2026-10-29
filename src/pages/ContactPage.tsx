import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { SEOHead } from '../components/common/SEOHead';

import { insertContactMessageToDb } from '../services/supabaseService';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occasion, setOccasion] = useState('Birthday Celebration');
  const [message, setMessage] = useState('');
  const [agree, setAgree] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please provide a valid 10-digit mobile number.');
      return;
    }
    if (!message.trim()) {
      setErrorMessage('Please write a brief message about your event date or requirements.');
      return;
    }
    if (!agree) {
      setErrorMessage('Please acknowledge the privacy policy.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await insertContactMessageToDb({
        name,
        phone,
        email,
        occasion,
        message,
      });

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to submit message to database. Please call or WhatsApp our studio.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error sending message. Please contact us via WhatsApp.');
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <SEOHead
        title="Contact Partyfest Decoration | Phone, WhatsApp & Support"
        description={`Reach out to ${BUSINESS_CONFIG.businessName} for custom decoration inquiries, corporate setups, and party consultations across Delhi NCR.`}
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '48px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Contact Us</span>
          </nav>

          <div style={{ maxWidth: '680px' }}>
            <span className="section-badge">
              <Sparkles size={13} />
              <span>We're Here to Help</span>
            </span>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px' }}>
              Connect with Our Celebration Stylists
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Have questions about custom theme designs, large banquet hall framing, or corporate events? Chat directly on WhatsApp or leave us a message below.
            </p>
          </div>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '48px',
            }}
            className="contact-grid"
          >
            {/* Left Contact Information */}
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '24px' }}>
                Studio Contact Details
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginBottom: '36px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--color-blush-100)', color: 'var(--color-blush-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <MapPin size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Registered Studio Address</div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                      {BUSINESS_CONFIG.registeredAddress}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Phone size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Direct Phone Support</div>
                    <a href={`tel:${BUSINESS_CONFIG.phone}`} style={{ color: 'var(--color-text-main)', fontSize: '1rem', fontWeight: 600 }}>
                      {BUSINESS_CONFIG.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(37, 211, 102, 0.15)', color: 'var(--color-whatsapp)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <MessageCircle size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Official WhatsApp Line</div>
                    <a
                      href={BUSINESS_CONFIG.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--color-whatsapp)', fontSize: '0.95rem', fontWeight: 600 }}
                    >
                      Chat Instantly: {BUSINESS_CONFIG.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--color-blush-100)', color: 'var(--color-blush-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Mail size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Email Inquiries</div>
                    <a href={`mailto:${BUSINESS_CONFIG.email}`} style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {BUSINESS_CONFIG.email}
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Working Hours</div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {BUSINESS_CONFIG.operatingHours}
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Areas Pill Box */}
              <div style={{ padding: '20px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '8px' }}>
                  Covered Service Areas in Delhi NCR:
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {BUSINESS_CONFIG.supportedServiceAreas.map((area, i) => (
                    <span key={i} className="badge badge-gold" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Contact Form */}
            <div
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-xl)',
                padding: '36px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>
                Send Us a Message
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                We respond to all online inquiries within 30 minutes during studio hours.
              </p>

              {isSubmitted ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }} className="animate-fade-in">
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                    <CheckCircle2 size={36} />
                  </div>
                  <h4 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>
                    Thank You, {name}!
                  </h4>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem', marginBottom: '24px' }}>
                    Your message has been received. Our event coordinator will call you back on <strong>{phone}</strong> shortly.
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="btn btn-secondary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Rohini Gupta"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-control"
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div className="form-group">
                      <label className="form-label">WhatsApp Mobile Number *</label>
                      <input
                        type="tel"
                        placeholder="10-digit number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address (Optional)</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Celebration Occasion</label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="form-control form-select"
                    >
                      <option value="Birthday Celebration">Birthday Celebration</option>
                      <option value="Baby Shower / Welcome Baby">Baby Shower / Welcome Baby</option>
                      <option value="Anniversary">Wedding Anniversary</option>
                      <option value="Romantic Canopy Surprise">Romantic Canopy Surprise</option>
                      <option value="Corporate Event">Corporate Event / Office Gala</option>
                      <option value="Custom Bespoke Setup">Custom Bespoke Setup</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">How can we assist you? (Event date, venue location, theme ideas) *</label>
                    <textarea
                      rows={4}
                      placeholder="Tell us about your celebration date, preferred colors, and special requests..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="form-control"
                      required
                    />
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                        style={{ accentColor: 'var(--color-blush-600)' }}
                      />
                      <span>I agree to be contacted by Partyfest Decoration regarding my inquiry.</span>
                    </label>
                  </div>

                  {errorMessage && (
                    <div style={{ padding: '10px 14px', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '16px' }}>
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                  >
                    <Send size={18} />
                    <span>{isSubmitting ? 'Sending Request...' : 'Submit Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .contact-grid {
              grid-template-columns: 0.9fr 1.1fr !important;
            }
          }
        `}</style>
      </section>
    </div>
  );
};
