import React from 'react';
import { CheckCircle2, MessageCircle, Phone, Calendar, Clock, MapPin, X, FileText } from 'lucide-react';
import { BookingInquiry } from '../../types';
import { formatINR, BUSINESS_CONFIG, createWhatsAppInquiryLink } from '../../config/businessConfig';
import { Link } from 'react-router-dom';

interface BookingModalProps {
  inquiry: BookingInquiry | null;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ inquiry, onClose }) => {
  if (!inquiry) return null;

  const whatsappUrl = createWhatsAppInquiryLink({
    inquiryId: inquiry.id,
    productTitle: inquiry.productTitle,
    eventDate: inquiry.eventDate,
    timeSlot: inquiry.timeSlot,
    pinCode: inquiry.pinCode,
    address: inquiry.address,
    customerName: inquiry.customerName,
    customizationNotes: inquiry.customizationNotes,
  });

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(45, 27, 46, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      className="animate-fade-in"
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          padding: '32px',
          position: 'relative',
          boxShadow: 'var(--shadow-xl)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close dialog"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-bg-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-secondary)',
          }}
        >
          <X size={20} />
        </button>

        {/* Success Icon & Status */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-success-bg)',
              color: 'var(--color-success)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}
          >
            <CheckCircle2 size={36} />
          </div>

          <span className="badge badge-blush" style={{ marginBottom: '8px' }}>
            Inquiry Submitted • Pending Confirmation
          </span>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '8px', color: 'var(--color-text-main)' }}>
            We've Received Your Booking Request!
          </h2>

          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem', marginTop: '6px' }}>
            Reference Number:{' '}
            <strong style={{ color: 'var(--color-blush-700)', letterSpacing: '0.04em' }}>
              {inquiry.id}
            </strong>
          </p>
        </div>

        {/* Inquiry Summary Box */}
        <div
          style={{
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '18px',
            marginBottom: '20px',
            fontSize: '0.875rem',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '10px', color: 'var(--color-text-main)' }}>
            {inquiry.productTitle}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)' }}>
              <Calendar size={15} style={{ color: 'var(--color-gold-600)' }} />
              <span>{inquiry.eventDate}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)' }}>
              <Clock size={15} style={{ color: 'var(--color-gold-600)' }} />
              <span>{inquiry.timeSlot}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
            <MapPin size={15} style={{ color: 'var(--color-gold-600)', flexShrink: 0, marginTop: '2px' }} />
            <span>
              {inquiry.address}, PIN: {inquiry.pinCode} ({inquiry.serviceAreaName})
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px dashed var(--border-subtle)', marginTop: '10px' }}>
            <span style={{ fontWeight: 600 }}>Estimated Package Total:</span>
            <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
              {formatINR(inquiry.totalEstimatedAmount)}
            </span>
          </div>
        </div>

        {/* Next Steps Card */}
        <div
          style={{
            backgroundColor: 'var(--color-blush-50)',
            border: '1px solid var(--color-blush-100)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            marginBottom: '24px',
            fontSize: '0.85rem',
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--color-blush-700)', marginBottom: '4px' }}>
            What Happens Next?
          </div>
          <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
            Our decoration coordinator is verifying the decorator schedule for your area. We will WhatsApp/call you on{' '}
            <strong>{inquiry.customerPhone}</strong> within 15 minutes to confirm theme customization, venue access, and payment schedule.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            style={{ width: '100%', padding: '14px' }}
          >
            <MessageCircle size={18} />
            <span>Sync & Chat on WhatsApp Immediately</span>
          </a>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <a
              href={`tel:${BUSINESS_CONFIG.phone}`}
              className="btn btn-secondary"
              style={{ padding: '12px', fontSize: '0.875rem' }}
            >
              <Phone size={16} />
              <span>Call Studio</span>
            </a>

            <Link
              to={`/track-booking?ref=${inquiry.id}`}
              onClick={onClose}
              className="btn btn-secondary"
              style={{ padding: '12px', fontSize: '0.875rem' }}
            >
              <FileText size={16} />
              <span>Track Status</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
