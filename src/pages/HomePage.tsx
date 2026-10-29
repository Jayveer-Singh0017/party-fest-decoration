import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Heart,
  ChevronDown,
  Gift,
  HelpCircle,
  MapPin,
  PartyPopper,
  Baby,
  Smile,
  Crown,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/common/ProductCard';
import { CategoryCard } from '../components/common/CategoryCard';
import { PinCodeChecker } from '../components/common/PinCodeChecker';
import { SEOHead } from '../components/common/SEOHead';
import { formatINR } from '../config/businessConfig';

export const HomePage: React.FC = () => {
  const { categories, products, packages, openAiModal } = useApp();

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const FAQS = [
    {
      q: 'How do I book a balloon decoration with Partyfest Decoration?',
      a: 'Browse our collection, select your favorite decoration setup, enter your 6-digit PIN code to check instant availability, select your event date and preferred 3-hour time slot, and submit the inquiry. Our coordinator will verify decorator availability and contact you via WhatsApp/Phone within 15 minutes to confirm the booking.',
    },
    {
      q: 'What is included in the decoration package price?',
      a: 'Every package price listed includes quality latex and foil balloons, backdrop frames or stands, lighting/neon signage (on rental for the event duration), adhesives, and professional decorator labor for both on-site setup and dismantling. There are no hidden setup charges.',
    },
    {
      q: 'How many days in advance should I book my celebration setup?',
      a: 'We offer 4-hour express setup across Delhi NCR for standard catalog designs. However, for customized neon scripts, milestone number marquees, or large ring backdrops, we recommend booking at least 24 to 48 hours in advance to guarantee your preferred time slot.',
    },
    {
      q: 'Can I customize the balloon color scheme or add personal names?',
      a: 'Absolutely! Most of our setups are fully customizable. When submitting your inquiry, you can specify your preferred color theme (e.g. Rose Gold & White, Black & Metallic Gold, Sage Green & Peach) and provide the celebrant’s name or milestone age.',
    },
    {
      q: 'What is your cancellation and rescheduling policy?',
      a: 'We offer free cancellation and 100% full refund up to 48 hours prior to your scheduled event slot. Within 24-48 hours, a 50% refund applies, or you can reschedule the event date for free without any penalty.',
    },
  ];

  // Derive genuine, populated category product lists (4-6 per section)
  const birthdayProducts = useMemo(() => 
    products.filter(p => (p.categorySlug === 'birthday-decoration' || p.categoryId === 'cat-birthday') && p.isActive && !p.isArchived).slice(0, 6),
    [products]
  );

  const babyShowerProducts = useMemo(() => 
    products.filter(p => (p.categorySlug === 'baby-shower-decoration' || p.categoryId === 'cat-baby-shower') && p.isActive && !p.isArchived).slice(0, 6),
    [products]
  );

  const anniversaryProducts = useMemo(() => 
    products.filter(p => (p.categorySlug === 'anniversary-decoration' || p.categoryId === 'cat-anniversary') && p.isActive && !p.isArchived).slice(0, 6),
    [products]
  );

  const kidsProducts = useMemo(() => 
    products.filter(p => (p.categorySlug === 'kids-birthday-decoration' || p.categoryId === 'cat-kids') && p.isActive && !p.isArchived).slice(0, 6),
    [products]
  );

  const romanticProducts = useMemo(() => 
    products.filter(p => (p.categorySlug === 'romantic-decoration' || p.categorySlug === 'canopy-decoration' || p.categoryId === 'cat-romantic' || p.categoryId === 'cat-canopy') && p.isActive && !p.isArchived).slice(0, 6),
    [products]
  );

  return (
    <div style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      <SEOHead
        title="Make Every Celebration Beautiful"
        description="Discover thoughtfully designed balloon decorations for birthdays, anniversaries, baby showers, and every special moment across Delhi NCR."
      />

      {/* =================================================================
          Section B — Premium Hero Section
         ================================================================= */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--border-subtle)',
          paddingTop: '44px',
          paddingBottom: '52px',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '36px',
              alignItems: 'center',
            }}
            className="hero-grid"
          >
            {/* Left Content */}
            <div style={{ maxWidth: '620px' }}>
              <div className="section-badge animate-fade-in">
                <Sparkles size={13} />
                <span>Delhi NCR’s Premier Event Styling</span>
              </div>

              <h1
                className="animate-slide-up"
                style={{
                  fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)',
                  fontWeight: 800,
                  color: 'var(--color-text-main)',
                  lineHeight: 1.16,
                  marginBottom: '16px',
                  letterSpacing: '-0.02em',
                }}
              >
                Make Every Celebration{' '}
                <span style={{ color: 'var(--color-emerald-600)' }}>
                  Beautiful
                </span>
              </h1>

              <p
                style={{
                  fontSize: '1.05rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  marginBottom: '28px',
                }}
              >
                Discover thoughtfully designed decorations for birthdays, anniversaries, baby showers, and every special moment.
              </p>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
                <Link to="/categories" className="btn btn-primary btn-lg">
                  <span>Explore Decorations</span>
                  <ArrowRight size={17} />
                </Link>

                <Link to="/packages" className="btn btn-secondary btn-lg">
                  <span>View Packages</span>
                </Link>

                <button
                  onClick={openAiModal}
                  className="btn btn-outline-gold"
                  style={{ gap: '6px' }}
                >
                  <Sparkles size={15} style={{ color: 'var(--color-gold-500)' }} />
                  <span>AI Theme Stylist</span>
                </button>
              </div>

              {/* Quick PIN Code Check Bar */}
              <div
                style={{
                  backgroundColor: 'var(--color-bg-primary)',
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  maxWidth: '480px',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={15} style={{ color: 'var(--color-emerald-600)' }} />
                  <span>Check Instant Decorator Availability at Your Venue:</span>
                </div>
                <PinCodeChecker compact={true} />
              </div>
            </div>

            {/* Right Hero Image */}
            <div style={{ position: 'relative' }} className="hero-img-wrap">
              <div
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-md)',
                  border: '1px solid var(--border-subtle)',
                  aspectRatio: '4 / 3',
                }}
              >
                <img
                  src="/images/hero-balloon.jpg"
                  alt="Make Every Celebration Beautiful - Partyfest Decoration"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />

                {/* Floating Badge */}
                <div
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    bottom: '16px',
                    left: '16px',
                    right: '16px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
                      Grand Imperial Halo Arch
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      Champagne Gold & Warm White Organic Setup
                    </div>
                  </div>
                  <Link
                    to="/categories/birthday-decoration"
                    className="btn btn-sm btn-primary"
                    style={{ padding: '6px 12px' }}
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .hero-grid {
              grid-template-columns: 1.15fr 0.85fr !important;
            }
          }
        `}</style>
      </section>

      {/* =================================================================
          Section C — Browse by Decoration Category (Customer First)
         ================================================================= */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <span className="section-badge">
                <Gift size={12} />
                <span>Browse by Occasion</span>
              </span>
              <h2 className="section-title" style={{ margin: 0 }}>
                Explore Decoration Categories
              </h2>
            </div>
            <Link to="/categories" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
              <span>View All Categories</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Grid of Category Tiles */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            {categories.slice(0, 10).map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          Section D — Category-Wise Product Sections
         ================================================================= */}

      {/* 1. Birthday Decorations */}
      {birthdayProducts.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <span className="section-badge">
                  <PartyPopper size={12} />
                  <span>Milestones & Birthdays</span>
                </span>
                <h2 className="section-title" style={{ margin: 0 }}>
                  Birthday Decorations
                </h2>
                <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                  Handcrafted shimmer walls, sequin rings, and illuminated milestone neon signage.
                </p>
              </div>
              <Link to="/categories/birthday-decoration" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <span>View All Birthday Decorations</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '20px',
              }}
            >
              {birthdayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. Baby Shower Decorations */}
      {babyShowerProducts.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <span className="section-badge">
                  <Baby size={12} />
                  <span>Welcome Little One</span>
                </span>
                <h2 className="section-title" style={{ margin: 0 }}>
                  Baby Shower Decorations
                </h2>
                <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                  Pastel balloon arches, teddy bear setups, and gentle bohemian floral halos.
                </p>
              </div>
              <Link to="/categories/baby-shower-decoration" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <span>View All Baby Shower Decorations</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '20px',
              }}
            >
              {babyShowerProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Anniversary Decorations */}
      {anniversaryProducts.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <span className="section-badge">
                  <Heart size={12} />
                  <span>Milestones of Love</span>
                </span>
                <h2 className="section-title" style={{ margin: 0 }}>
                  Anniversary Decorations
                </h2>
                <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                  Romantic circular gold rings, deep burgundy palettes, fresh roses, and fairy lights.
                </p>
              </div>
              <Link to="/categories/anniversary-decoration" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <span>View All Anniversary Decorations</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '20px',
              }}
            >
              {anniversaryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Kids Birthday Decorations */}
      {kidsProducts.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <span className="section-badge">
                  <Smile size={12} />
                  <span>Fun & Playful Themes</span>
                </span>
                <h2 className="section-title" style={{ margin: 0 }}>
                  Kids Birthday Decorations
                </h2>
                <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                  Pastel rainbows, dinosaur safaris, space galaxies, and cheerful cloud clusters.
                </p>
              </div>
              <Link to="/categories/kids-birthday-decoration" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <span>View All Kids Birthday Decorations</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '20px',
              }}
            >
              {kidsProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Romantic & Canopy Decorations */}
      {romanticProducts.length > 0 && (
        <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <span className="section-badge">
                  <Heart size={12} />
                  <span>Intimate Surprises</span>
                </span>
                <h2 className="section-title" style={{ margin: 0 }}>
                  Romantic & Canopy Decorations
                </h2>
                <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                  Fairy-lit bed cabanas, floating red heart helium foils, and marriage proposal backdrops.
                </p>
              </div>
              <Link to="/categories/canopy-decoration" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <span>View All Romantic Decorations</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '20px',
              }}
            >
              {romanticProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Popular Curated Packages */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <span className="section-badge">
                <Crown size={12} />
                <span>All-Inclusive Value</span>
              </span>
              <h2 className="section-title" style={{ margin: 0 }}>
                Popular Celebration Packages
              </h2>
              <p className="section-subtitle" style={{ margin: '4px 0 0 0' }}>
                Compare transparent all-inclusive packages with rentals, stands, setup, and cleanup.
              </p>
            </div>
            <Link to="/packages" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
              <span>View All Packages & Pricing</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
            }}
          >
            {packages.slice(0, 4).map((pkg) => (
              <div key={pkg.id} className="package-card" style={{ height: '100%' }}>
                <div className="package-card-img-wrap">
                  <img src={pkg.image} alt={pkg.name} loading="lazy" />
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.94)',
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--color-text-main)',
                    }}
                  >
                    {pkg.tier} Tier
                  </div>
                </div>

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '4px' }}>
                    {pkg.name}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
                    {pkg.tagline}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '14px' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                      {formatINR(pkg.price)}
                    </span>
                    {pkg.originalPrice > pkg.price && (
                      <span style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                        {formatINR(pkg.originalPrice)}
                      </span>
                    )}
                    <span className="badge badge-discount" style={{ marginLeft: 'auto' }}>
                      Save {pkg.discountPercent}%
                    </span>
                  </div>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.78rem', color: 'var(--color-text-secondary)', flex: 1 }}>
                    {pkg.inclusions.slice(0, 2).map((inc, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <Check size={13} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inc}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to="/packages" className="btn btn-sm btn-primary" style={{ width: '100%', marginTop: 'auto' }}>
                    <span>Book Package</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          Section E — Simple Customer Benefits (Genuine Only)
         ================================================================= */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-badge">
              <ShieldCheck size={12} />
              <span>Customer First</span>
            </span>
            <h2 className="section-title">The Partyfest Decoration Difference</h2>
            <p className="section-subtitle">
              Straightforward, reliable event decoration service designed around your convenience.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '20px',
            }}
          >
            <div className="card" style={{ padding: '22px', backgroundColor: 'var(--color-bg-primary)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'var(--color-emerald-50)', color: 'var(--color-emerald-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Clock size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>
                Punctual Decorator Setup
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Decorators arrive with all frames, materials, and pumps ready to finish installations well before event start.
              </p>
            </div>

            <div className="card" style={{ padding: '22px', backgroundColor: 'var(--color-bg-primary)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>
                Surface-Safe Mounting
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Freestanding metallic frames and removable adhesive tabs that protect venue paint and wall finishes.
              </p>
            </div>

            <div className="card" style={{ padding: '22px', backgroundColor: 'var(--color-bg-primary)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'var(--color-emerald-50)', color: 'var(--color-emerald-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Sparkles size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>
                Customizable Themes
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Personalize color combinations, celebrant names, milestone numbers, and neon scripts on request.
              </p>
            </div>

            <div className="card" style={{ padding: '22px', backgroundColor: 'var(--color-bg-primary)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'var(--color-gold-100)', color: 'var(--color-gold-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Gift size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>
                Transparent Inclusions
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Clear pricing with balloons, stands, lighting rentals, setup, and cleanup clearly stated upfront.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          Section F — FAQs Accordion
         ================================================================= */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="section-header">
            <span className="section-badge">
              <HelpCircle size={12} />
              <span>Questions Answered</span>
            </span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">
              Everything you need to know about booking, setup duration, and balloon decoration services.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      color: isOpen ? 'var(--color-emerald-700)' : 'var(--color-text-main)',
                      backgroundColor: isOpen ? 'var(--color-emerald-50)' : 'transparent',
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={17}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease',
                        flexShrink: 0,
                        marginLeft: '12px',
                        color: isOpen ? 'var(--color-emerald-600)' : 'var(--color-text-muted)',
                      }}
                    />
                  </button>

                  {isOpen && (
                    <div style={{ padding: '16px 20px', color: 'var(--color-text-secondary)', fontSize: '0.875rem', lineHeight: 1.6, borderTop: '1px solid var(--border-subtle)' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
