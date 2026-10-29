import React from 'react';
import { Link } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../config/businessConfig';
import { SEOHead } from '../components/common/SEOHead';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="section-padding">
      <SEOHead title="Privacy Policy | Partyfest Decoration" />
      <div className="container" style={{ maxWidth: '800px', backgroundColor: '#FFFFFF', padding: '40px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
        <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
          <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Privacy Policy</span>
        </nav>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '20px' }}>Privacy Policy</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Last Updated: October 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.7, color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              1. Information We Collect
            </h2>
            <p>
              When you submit a decoration booking inquiry or contact {BUSINESS_CONFIG.businessName}, we collect necessary event coordinates including your name, WhatsApp phone number, email address, venue address, and 6-digit PIN code. We do not sell or monetize personal information.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              2. How Your Information is Used
            </h2>
            <p>
              Your contact details are solely used to coordinate decorator logistics, confirm personalized balloon colors and celebrant names, deliver on-site services, and provide status updates on WhatsApp and telephone.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              3. Data Security & Storage
            </h2>
            <p>
              We implement industry-standard encryption and operational safeguards to keep your personal data confidential. Sensitive event addresses are only shared with our assigned on-site decoration personnel on the day of the event.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              4. Contact Regarding Privacy
            </h2>
            <p>
              For any questions regarding our data practices, please email <strong>{BUSINESS_CONFIG.email}</strong> or call <strong>{BUSINESS_CONFIG.phone}</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="section-padding">
      <SEOHead title="Terms & Conditions | Partyfest Decoration" />
      <div className="container" style={{ maxWidth: '800px', backgroundColor: '#FFFFFF', padding: '40px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
        <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
          <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Terms & Conditions</span>
        </nav>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '20px' }}>Terms & Conditions</h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.7, color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              1. Booking & Availability Confirmation
            </h2>
            <p>
              Submissions made through the website represent booking requests. All bookings are finalized upon coordinator verification via WhatsApp or telephone call to ensure decorator slot availability and venue access.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              2. Venue Access & Power Requirements
            </h2>
            <p>
              The client is responsible for granting our decorators timely access to the venue during the confirmed 3-hour setup slot. For setups featuring neon signs or fairy lights, an active power socket must be available within 10 meters.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              3. Rental Equipment Retrieval
            </h2>
            <p>
              Metallic ring stands, sequin walls, neon light scripts, cake pedestals, and marquee letter fixtures remain the rental property of {BUSINESS_CONFIG.businessName} and will be collected on the scheduled post-party teardown time.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const CancellationRefundPage: React.FC = () => {
  return (
    <div className="section-padding">
      <SEOHead title="Cancellation & Refund Policy | Partyfest Decoration" />
      <div className="container" style={{ maxWidth: '800px', backgroundColor: '#FFFFFF', padding: '40px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
        <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
          <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
          <span style={{ margin: '0 8px' }}>/</span>
          <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Cancellation & Refund</span>
        </nav>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '20px' }}>Cancellation & Refund Policy</h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.7, color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              1. Free Cancellation (48+ Hours Notice)
            </h2>
            <p>
              You may cancel your booking inquiry free of charge up to <strong>48 hours</strong> prior to your scheduled setup time slot for a 100% full refund with zero questions asked.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              2. 24 to 48 Hours Notice
            </h2>
            <p>
              Cancellations requested between 24 and 48 hours prior to the slot are eligible for a 50% refund, or you may choose to <strong>reschedule for free</strong> to any future date within 6 months.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              3. Less Than 24 Hours Notice
            </h2>
            <p>
              Because customized balloons are inflated and decorator slots reserved, cancellations within 24 hours of scheduled arrival are non-refundable. However, we will work with you to accommodate emergency rescheduling whenever decorator availability allows.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '8px' }}>
              4. How to Request Cancellation
            </h2>
            <p>
              To cancel or reschedule, simply message our coordinator on WhatsApp at <strong>{BUSINESS_CONFIG.phone}</strong> with your reference number.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
