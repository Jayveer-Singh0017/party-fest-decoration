import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Heart,
  Check,
  ShieldCheck,
  Clock,
  Truck,
  MapPin,
  Phone,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  FileCheck,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEOHead } from '../components/common/SEOHead';
import { ProductCard } from '../components/common/ProductCard';
import { BookingModal } from '../components/common/BookingModal';
import {
  formatINR,
  BUSINESS_CONFIG,
  AVAILABLE_TIME_SLOTS,
  verifyPinCode,
  createWhatsAppInquiryLink,
  PinVerificationResult,
} from '../config/businessConfig';

const getTodayDateString = (): string => new Date().toISOString().split('T')[0];

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  return <ProductDetailContent key={slug} />;
};

const ProductDetailContent: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, isFavorite, toggleFavorite, submitBookingInquiry, currentUser, addToCart } = useApp();

  // Find target product
  const product = products.find(p => p.slug === slug || p.id === slug) || products[0];
  const favorited = isFavorite(product?.id || '');

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Booking Form State
  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState<PinVerificationResult | null>(null);
  const [isCheckingPin, setIsCheckingPin] = useState(false);

  // Today + 0 or tomorrow minimum date
  const todayStr = useMemo(() => getTodayDateString(), []);
  const [eventDate, setEventDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(AVAILABLE_TIME_SLOTS[2].label); // default 3PM-6PM
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [customizationNotes, setCustomizationNotes] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdInquiry, setCreatedInquiry] = useState<any | null>(null);

  // Images list
  const gallery = product.galleryImages && product.galleryImages.length > 0
    ? product.galleryImages
    : [product.primaryImage];

  // Related products strictly from the same category
  const relatedProducts = useMemo(() => {
    return products
      .filter(p => p.id !== product.id && (p.categoryId === product.categoryId || p.categorySlug === product.categorySlug) && !p.isArchived && p.isActive)
      .slice(0, 4);
  }, [products, product.id, product.categoryId, product.categorySlug]);

  // Check PIN handler
  const handleCheckPin = () => {
    if (!pinCode || pinCode.length < 6) {
      setPinResult({
        isServiced: false,
        status: 'invalid',
        deliveryNote: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }
    setIsCheckingPin(true);
    setTimeout(() => {
      const res = verifyPinCode(pinCode);
      setPinResult(res);
      setIsCheckingPin(false);
    }, 250);
  };

  // Submit Booking Inquiry
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Form Validations
    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(customerPhone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!pinCode || pinCode.length < 6) {
      setFormError('Please enter your 6-digit PIN code.');
      return;
    }
    if (!eventDate || eventDate < todayStr) {
      setFormError('Please select a valid event date today or in the future.');
      return;
    }
    if (!address.trim()) {
      setFormError('Please provide your event venue address or society name.');
      return;
    }
    if (!agreeTerms) {
      setFormError('Please acknowledge the booking and cancellation policy.');
      return;
    }

    setIsSubmitting(true);
    try {
      const areaName = pinResult?.areaName || 'Delhi NCR';
      const inquiry = await submitBookingInquiry({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        pinCode: pinCode.trim(),
        serviceAreaName: areaName,
        address: address.trim(),
        eventDate,
        timeSlot,
        productId: product.id,
        productTitle: product.title,
        productPrice: product.currentPrice,
        totalEstimatedAmount: product.currentPrice,
        customizationNotes: customizationNotes.trim(),
      });

      setCreatedInquiry(inquiry);
      setCustomerName('');
      setCustomerPhone('');
      setPinCode('');
      setPinResult(null);
      setAddress('');
      setCustomizationNotes('');
      setAgreeTerms(false);
      setEventDate('');
      setTimeSlot(AVAILABLE_TIME_SLOTS[2].label);
    } catch (err: any) {
      setFormError(err?.message || 'Unable to submit inquiry at this moment. Please use WhatsApp direct booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Direct WhatsApp Link with pre-filled product & booking info
  const directWhatsAppLink = createWhatsAppInquiryLink({
    productTitle: product.title,
    eventDate,
    timeSlot,
    pinCode: pinCode || 'Not provided yet',
    address: address || 'To be specified',
    customerName: customerName || 'Valued Client',
    customizationNotes,
  });

  return (
    <div>
      <SEOHead
        title={product.title}
        description={product.shortDescription}
        ogImage={product.primaryImage}
        productSchema={{
          name: product.title,
          description: product.shortDescription,
          image: product.primaryImage,
          price: product.currentPrice,
          currency: 'INR',
          availability: 'https://schema.org/InStock',
        }}
      />

      {/* Breadcrumbs */}
      <div style={{ backgroundColor: 'var(--color-bg-secondary)', borderBottom: '1px solid var(--border-subtle)', padding: '14px 0' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <Link to={`/categories/${product.categorySlug}`} style={{ color: 'var(--color-text-secondary)' }}>
              {product.categoryName}
            </Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{product.title}</span>
          </nav>
        </div>
      </div>

      {/* Main Detail Content Grid */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '48px',
              alignItems: 'flex-start',
            }}
            className="product-detail-layout"
          >
            {/* =======================================================
                Left: Interactive Image Gallery
               ======================================================= */}
            <div>
              {/* Main Image Viewport with Zoom Trigger */}
              <div
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  backgroundColor: '#F8F4F5',
                  aspectRatio: '4/3',
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <img
                  src={gallery[activeImageIndex]}
                  alt={`${product.title} - View ${activeImageIndex + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />

                {/* Lightbox / Zoom Icon */}
                <button
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label="Zoom Image"
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text-main)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <Maximize2 size={18} />
                </button>

                {/* Arrow Nav */}
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1))}
                      aria-label="Previous Image"
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 255, 255, 0.85)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <button
                      onClick={() => setActiveImageIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0))}
                      aria-label="Next Image"
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 255, 255, 0.85)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {/* Secondary Thumbnails */}
              {gallery.length > 1 && (
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  {gallery.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      style={{
                        width: '80px',
                        height: '60px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border: activeImageIndex === idx ? '2.5px solid var(--color-blush-600)' : '1px solid var(--border-subtle)',
                        opacity: activeImageIndex === idx ? 1 : 0.65,
                        transition: 'all 0.2s',
                        padding: 0,
                      }}
                    >
                      <img src={img} alt={`Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  ))}
                </div>
              )}

              {/* Package Inclusions Checklist */}
              <div
                style={{
                  marginTop: '32px',
                  backgroundColor: 'var(--color-bg-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '24px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <FileCheck size={20} style={{ color: 'var(--color-gold-600)' }} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
                    What’s Included in This Package
                  </h3>
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {product.inclusions.map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.925rem', color: 'var(--color-text-main)' }}>
                      <Check size={18} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Additional Specifications */}
                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--color-text-muted)' }}>Setup Lead Time:</span>
                    <div style={{ fontWeight: 600 }}>{product.setupTime}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-muted)' }}>Balloon Quality:</span>
                    <div style={{ fontWeight: 600 }}>100% Biodegradable Latex</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-muted)' }}>Color Theme:</span>
                    <div style={{ fontWeight: 600 }}>{product.balloonColors.join(', ')}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-muted)' }}>Service Coverage:</span>
                    <div style={{ fontWeight: 600 }}>Delhi, Noida, Gurgaon, Gzb, Fbd</div>
                  </div>
                </div>
              </div>
            </div>

            {/* =======================================================
                Right: Product Details & Real Booking Form
               ======================================================= */}
            <div>
              {/* Category, Rating & Title */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '10px' }}>
                <span className="badge badge-blush">
                  {product.categoryName}
                </span>

                <button
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={favorited ? 'Remove from wishlist' : 'Save to wishlist'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: favorited ? '#E11D48' : 'var(--color-text-muted)',
                  }}
                >
                  <Heart size={16} fill={favorited ? '#E11D48' : 'none'} />
                  <span>{favorited ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '12px', lineHeight: 1.25 }}>
                {product.title}
              </h1>

              {/* Price Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                  {formatINR(product.currentPrice)}
                </span>
                {product.originalPrice > product.currentPrice && (
                  <span style={{ fontSize: '1.15rem', color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                {product.discountPercent > 0 && (
                  <span className="badge badge-discount">
                    Save {product.discountPercent}%
                  </span>
                )}
              </div>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '24px' }}>
                {product.fullDescription}
              </p>

              {/* Highlights Pill Row */}
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', padding: '14px 18px', backgroundColor: 'var(--color-gold-50)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', marginBottom: '28px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-gold-700)', fontWeight: 600 }}>
                  <ShieldCheck size={16} />
                  <span>Damage-Free Installation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-gold-700)', fontWeight: 600 }}>
                  <Clock size={16} />
                  <span>{product.setupTime} Setup</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-gold-700)', fontWeight: 600 }}>
                  <Truck size={16} />
                  <span>Free Setup Delivery</span>
                </div>
              </div>

              {/* =======================================================
                  Interactive Booking & Inquiry Form
                 ======================================================= */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-xl)',
                  padding: '28px',
                  border: '1.5px solid var(--border-light)',
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--color-text-main)' }}>
                    Book or Check Availability
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    No upfront payment required
                  </span>
                </div>

                <form onSubmit={handleBookingSubmit}>
                  {/* PIN Code Verification */}
                  <div className="form-group">
                    <label className="form-label">
                      1. Enter Event Location PIN Code (Delhi NCR):
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gold-600)' }} />
                        <input
                          type="text"
                          placeholder="e.g. 110049 or 201301"
                          value={pinCode}
                          onChange={(e) => {
                            setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                            if (pinResult) setPinResult(null);
                          }}
                          className="form-control"
                          style={{ paddingLeft: '38px' }}
                          maxLength={6}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleCheckPin}
                        disabled={pinCode.length < 6 || isCheckingPin}
                        className="btn btn-secondary"
                        style={{ padding: '0 16px', fontSize: '0.85rem' }}
                      >
                        {isCheckingPin ? 'Checking...' : 'Verify PIN'}
                      </button>
                    </div>

                    {/* PIN Verification feedback */}
                    {pinResult && (
                      <div
                        style={{
                          marginTop: '8px',
                          padding: '10px 12px',
                          borderRadius: '6px',
                          fontSize: '0.8125rem',
                          backgroundColor: pinResult.isServiced ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                          color: pinResult.isServiced ? 'var(--color-success)' : 'var(--color-warning)',
                        }}
                      > 
                        {pinResult.deliveryNote}
                      </div>
                    )}
                  </div>

                  {/* Date & Time Selection */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">2. Event Date:</label>
                      <input
                        type="date"
                        min={todayStr}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">3. Setup Time Slot:</label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="form-control form-select"
                        required
                      >
                        {AVAILABLE_TIME_SLOTS.map((slot) => (
                          <option key={slot.id} value={slot.label}>
                            {slot.label} ({slot.period})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Customer Contact Details */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Full Name:</label>
                      <input
                        type="text"
                        placeholder="Your Name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">WhatsApp Mobile Number:</label>
                      <input
                          type="tel"
                          inputMode="numeric"
                          placeholder="10-digit number"
                          value={customerPhone}
                          onChange={(e) =>
                          setCustomerPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))
                          }
                          maxLength={10}
                          pattern="[0-9]{10}"
                          title="Please enter a valid 10-digit mobile number"
                          className="form-control"
                          required
                      />
                    </div>
                  </div>

                  {/* Venue Address */}
                  <div className="form-group">
                    <label className="form-label">Venue Address / Flat / Society Name:</label>
                    <input
                      type="text"
                      placeholder="e.g. Tower 4, Flat 502, DLF Phase 5"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="form-control"
                      required
                    />
                  </div>

                  {/* Customization Notes */}
                  <div className="form-group">
                    <label className="form-label">Customization (Name, Age, Color Scheme):</label>
                    <textarea
                      placeholder="e.g. Milestone age 30 in gold, preferred rose gold accents, celebrant name 'Aarav'"
                      value={customizationNotes}
                      onChange={(e) => setCustomizationNotes(e.target.value)}
                      className="form-control"
                      rows={2}
                    />
                  </div>

                  {/* Policy Acknowledgment */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8125rem', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        style={{ marginTop: '3px', accentColor: 'var(--color-blush-600)' }}
                      />
                      <span>
                        I understand this is an inquiry submission. Partyfest Decoration will verify decorator availability and contact me within 15 minutes. Free cancellation up to 48 hours prior.
                      </span>
                    </label>
                  </div>

                  {formError && (
                    <div style={{ padding: '10px', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', fontSize: '0.85rem', borderRadius: '6px', marginBottom: '14px' }}>
                      {formError}
                    </div>
                  )}

                  {(!product.isActive || product.isArchived) && (
                    <div style={{ padding: '12px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '14px', fontWeight: 600 }}>
                      ⚠️ This decoration theme is currently marked as unavailable or archived by our studio team.
                    </div>
                  )}

                  {/* Main Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <button
                        type="submit"
                        disabled={isSubmitting || !product.isActive || product.isArchived}
                        className="btn btn-primary btn-lg"
                        style={{ width: '100%', justifyContent: 'center' }}
                      >
                        <Sparkles size={18} />
                        <span>{isSubmitting ? 'Verifying Slot...' : 'Book Now'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!product.isActive || product.isArchived}
                        onClick={() => {
                          addToCart(product.id, 1, {
                            selectedDate: eventDate,
                            selectedSlot: timeSlot,
                            customizationNotes,
                          });
                        }}
                        className="btn btn-secondary btn-lg"
                        style={{ width: '100%', justifyContent: 'center', gap: '6px' }}
                      >
                        <ShoppingBag size={18} />
                        <span>Add to Cart</span>
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <a
                        href={directWhatsAppLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp"
                        style={{ padding: '12px', fontSize: '0.85rem' }}
                      >
                        <MessageCircle size={16} />
                        <span>Book on WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${BUSINESS_CONFIG.phone}`}
                        className="btn btn-secondary"
                        style={{ padding: '12px', fontSize: '0.85rem' }}
                      >
                        <Phone size={16} />
                        <span>Call Decorator</span>
                      </a>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .product-detail-layout {
              grid-template-columns: 1.05fr 0.95fr !important;
            }
          }
        `}</style>
      </section>

      {/* =======================================================
          Bottom: Related Celebrations Carousel/Grid
         ======================================================= */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ marginBottom: '28px' }}>
            <span className="section-badge">
              <Sparkles size={13} />
              <span>You May Also Love</span>
            </span>
            <h2 className="section-title" style={{ textAlign: 'left', margin: 0 }}>
              Similar Decoration Themes
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px',
            }}
          >
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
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

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.92)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close Fullscreen"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              color: '#FFFFFF',
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={24} />
          </button>
          <img
            src={gallery[activeImageIndex]}
            alt={product.title}
            style={{ maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: '12px' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
