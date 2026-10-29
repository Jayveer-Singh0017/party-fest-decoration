import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  AlertCircle,
  Search,
  MessageCircle,
  Phone,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEOHead } from '../components/common/SEOHead';
import { formatINR, BUSINESS_CONFIG, createWhatsAppInquiryLink } from '../config/businessConfig';
import { BookingInquiry, BookingStatus } from '../types';

import { fetchInquiryTrackingStatus } from '../services/supabaseService';

export const BookingTrackingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const urlRef = searchParams.get('ref') || '';
  const { inquiries, getInquiryById } = useApp();

  const [inputRef, setInputRef] = useState(urlRef);
  const [searchedInquiry, setSearchedInquiry] = useState<BookingInquiry | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const lookupInquiry = useCallback(async (refCode: string) => {
    if (!refCode.trim()) return;
    setIsSearching(true);

    // 1. Check local device inquiries
    const localMatch = getInquiryById(refCode);
    if (localMatch) {
      setSearchedInquiry(localMatch);
      setHasSearched(true);
      setIsSearching(false);
      return;
    }

    // 2. Query Supabase secure tracking RPC
    try {
      const remoteStatus = await fetchInquiryTrackingStatus(refCode);
      if (remoteStatus && remoteStatus.id) {
        setSearchedInquiry({
          id: remoteStatus.id,
          createdAt: remoteStatus.createdAt || new Date().toISOString(),
          customerName: 'Valued Client',
          customerPhone: '***-***-****',
          pinCode: 'Verified Area',
          serviceAreaName: remoteStatus.serviceAreaName || 'Delhi NCR',
          address: 'Location Confirmed with Decorator',
          eventDate: remoteStatus.eventDate || '',
          timeSlot: remoteStatus.timeSlot || 'Scheduled Time Window',
          productId: 'verified',
          productTitle: remoteStatus.productTitle || 'Celebration Balloon Setup',
          productPrice: 0,
          totalEstimatedAmount: 0,
          status: (remoteStatus.status as BookingStatus) || 'PENDING_CONFIRMATION',
          statusNote: remoteStatus.statusNote,
        });
      } else {
        setSearchedInquiry(null);
      }
    } catch {
      setSearchedInquiry(null);
    } finally {
      setHasSearched(true);
      setIsSearching(false);
    }
  }, [getInquiryById]);

  useEffect(() => {
    if (urlRef) {
      lookupInquiry(urlRef);
    }
  }, [urlRef, lookupInquiry]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    lookupInquiry(inputRef);
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return <span className="badge badge-success">✓ Booking Confirmed</span>;
      case 'SETUP_IN_PROGRESS':
        return <span className="badge badge-gold">Decorators En Route</span>;
      case 'COMPLETED':
        return <span className="badge badge-success">Event Completed</span>;
      case 'CANCELLED':
        return <span className="badge" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>Cancelled</span>;
      case 'PENDING_CONFIRMATION':
      default:
        return <span className="badge badge-blush">Inquiry Pending Confirmation</span>;
    }
  };

  return (
    <div>
      <SEOHead
        title="Track Decoration Booking & Inquiries"
        description="Check real-time status of your balloon decoration inquiry and connect with your assigned decorator."
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '44px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Track Booking</span>
          </nav>

          <div style={{ maxWidth: '640px' }}>
            <span className="section-badge">
              <Calendar size={13} />
              <span>Real-Time Inquiry Status</span>
            </span>
            <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px' }}>
              Track Your Celebration Booking
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
              Enter your unique Reference Code (e.g. <code>CS-2026-8192</code>) to view coordinator confirmation, decorator arrival schedule, and theme specs.
            </p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} style={{ maxWidth: '480px', marginTop: '24px', display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                placeholder="Enter Reference (e.g. CS-2026-XXXX)"
                value={inputRef}
                onChange={(e) => setInputRef(e.target.value.toUpperCase())}
                className="form-control"
                style={{ paddingLeft: '40px', height: '48px', textTransform: 'uppercase' }}
              />
              <Search
                size={18}
                style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={isSearching} style={{ height: '48px', padding: '0 24px' }}>
              {isSearching ? 'Tracking...' : 'Track'}
            </button>
          </form>
        </div>
      </section>

      {/* Main Status & List Section */}
      <section className="section-padding">
        <div className="container" style={{ maxWidth: '880px' }}>
          {/* Specific Searched Result */}
          {hasSearched && (
            <div style={{ marginBottom: '48px' }}>
              {searchedInquiry ? (
                <div
                  className="card animate-fade-in"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-xl)',
                    padding: '32px',
                    border: '1.5px solid var(--border-light)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                        Inquiry Reference Code:
                      </div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-blush-700)', fontFamily: 'var(--font-heading)' }}>
                        {searchedInquiry.id}
                      </div>
                    </div>
                    <div>{getStatusBadge(searchedInquiry.status)}</div>
                  </div>

                  {/* Status Note Banner */}
                  {searchedInquiry.statusNote && (
                    <div
                      style={{
                        padding: '14px 18px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-blush-50)',
                        border: '1px solid var(--color-blush-100)',
                        fontSize: '0.875rem',
                        color: 'var(--color-text-main)',
                        marginBottom: '24px',
                      }}
                    >
                      <strong>Coordinator Update: </strong>
                      {searchedInquiry.statusNote}
                    </div>
                  )}

                  {/* Details Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Decoration Setup:</div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '2px' }}>
                        {searchedInquiry.productTitle}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Scheduled Date & Slot:</div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={15} style={{ color: 'var(--color-gold-600)' }} />
                        <span>{searchedInquiry.eventDate}</span>
                      </div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--color-text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={13} style={{ color: 'var(--color-gold-600)' }} />
                        <span>{searchedInquiry.timeSlot}</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Client Name:</div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '2px' }}>
                        {searchedInquiry.customerName}
                      </div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--color-text-secondary)' }}>
                        {searchedInquiry.customerPhone}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Location:</div>
                      <div style={{ fontSize: '0.9rem', marginTop: '2px', color: 'var(--color-text-main)' }}>
                        {searchedInquiry.address}, PIN: {searchedInquiry.pinCode}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-gold-700)', fontWeight: 600 }}>
                        {searchedInquiry.serviceAreaName}
                      </div>
                    </div>
                  </div>

                  {/* Customization Note */}
                  {searchedInquiry.customizationNotes && (
                    <div style={{ padding: '12px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '24px' }}>
                      <span style={{ fontWeight: 600 }}>Customization Requested: </span>
                      {searchedInquiry.customizationNotes}
                    </div>
                  )}

                  {/* Estimated Price */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', marginBottom: '24px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>Total Estimated Amount:</span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                      {formatINR(searchedInquiry.totalEstimatedAmount)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <a
                      href={createWhatsAppInquiryLink({
                        inquiryId: searchedInquiry.id,
                        productTitle: searchedInquiry.productTitle,
                        eventDate: searchedInquiry.eventDate,
                        timeSlot: searchedInquiry.timeSlot,
                        pinCode: searchedInquiry.pinCode,
                        customerName: searchedInquiry.customerName,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp"
                      style={{ flex: 1 }}
                    >
                      <MessageCircle size={18} />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <a href={`tel:${BUSINESS_CONFIG.phone}`} className="btn btn-secondary">
                      <Phone size={16} />
                      <span>Call Studio</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '36px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                  <AlertCircle size={32} style={{ color: 'var(--color-warning)', marginBottom: '8px' }} />
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>
                    Reference "{inputRef}" Not Found
                  </h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                    Please check the code received in your confirmation message or view your recent inquiries below.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* All Inquiries in this Session */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                Recent Inquiries ({inquiries.length})
              </h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                Saved locally on this device
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="card"
                  style={{
                    padding: '20px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 800, color: 'var(--color-blush-700)', fontSize: '0.95rem' }}>
                        {inq.id}
                      </span>
                      {getStatusBadge(inq.status)}
                    </div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>
                      {inq.productTitle}
                    </h3>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                      Date: {inq.eventDate} ({inq.timeSlot}) • PIN: {inq.pinCode}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                        {formatINR(inq.totalEstimatedAmount)}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSearchedInquiry(inq);
                        setHasSearched(true);
                        setInputRef(inq.id);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="btn btn-sm btn-secondary"
                    >
                      <span>View Status</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
