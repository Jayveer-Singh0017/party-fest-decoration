import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  Search,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  MapPin,
  Calendar,
  ShoppingBag,
  Shield,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';

export const Header: React.FC = () => {
  const {
    categories,
    products,
    serviceAreas,
    selectedCity,
    setSelectedCity,
    inquiries,
    cartItemCount,
    openCart,
    openAiModal,
    isAdminLoggedIn,
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchResults, setSearchResults] = useState<typeof products>([]);

  const navigate = useNavigate();
  const location = useLocation();
  const categoriesRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    setIsMobileMenuOpen(false);
    setIsCategoriesDropdownOpen(false);
    setIsCityDropdownOpen(false);
    setIsSearchActive(false);
  }

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesDropdownOpen(false);
      }
      if (cityRef.current && !cityRef.current.contains(event.target as Node)) {
        setIsCityDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchActive(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCategoriesDropdownOpen(false);
        setIsCityDropdownOpen(false);
        setIsMobileMenuOpen(false);
        setIsSearchActive(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Search Input
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 1) {
      const q = query.toLowerCase();
      const filtered = products.filter(
        p =>
          p.title.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
      ).slice(0, 5);
      setSearchResults(filtered);
      setIsSearchActive(true);
    } else {
      setSearchResults([]);
      setIsSearchActive(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchActive(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, backgroundColor: '#FFFFFF', boxShadow: 'var(--shadow-sm)' }}>
      {/* Top Announcement & Quick Contact Bar */}
      <div
        style={{
          backgroundColor: 'var(--color-text-main)',
          color: '#FFFFFF',
          fontSize: '0.8rem',
          padding: '6px 0',
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--color-gold-400)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={14} />
              <strong>{BUSINESS_CONFIG.announcementNotice}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* City Selector Dropdown */}
            <div ref={cityRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }}
              >
                <MapPin size={13} style={{ color: 'var(--color-gold-400)' }} />
                <span>{selectedCity}</span>
                <ChevronDown size={12} />
              </button>

              {isCityDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '6px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-text-main)',
                    borderRadius: 'var(--radius-sm)',
                    boxShadow: 'var(--shadow-lg)',
                    minWidth: '180px',
                    padding: '8px 0',
                    zIndex: 200,
                  }}
                  className="animate-fade-in"
                >
                  <div style={{ padding: '6px 14px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    Select Service Area
                  </div>
                  {serviceAreas.map(area => (
                    <button
                      key={area.id}
                      onClick={() => {
                        setSelectedCity(area.name);
                        setIsCityDropdownOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 14px',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: selectedCity === area.name ? 'var(--color-emerald-50)' : 'transparent',
                        color: selectedCity === area.name ? 'var(--color-blush-700)' : 'var(--color-text-main)',
                      }}
                    >
                      <span>{area.name}</span>
                      {selectedCity === area.name && <span style={{ fontSize: '0.7rem' }}>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Portal Link (visible only when logged in as admin) */}
            {isAdminLoggedIn && (
            
            <Link
  to="/admin"
  title={isAdminLoggedIn ? 'Owner Portal' : 'Admin Login'}
  aria-label={isAdminLoggedIn ? 'Owner Portal' : 'Admin Login'}
  style={{
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    color: '#FFFFFF',
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 600,
    flexShrink: 0,
  }}
>
  <Shield size={15} />
  <span>
    {isAdminLoggedIn ? 'Owner Portal' : 'Admin Login'}
  </span>
</Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="container partyfest-main-header" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
        {/* Brand Wordmark & Logo */}
        <BrandLogo size="md" />

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '26px' }} className="desktop-nav">
          <Link to="/" style={{ fontWeight: 600, color: location.pathname === '/' ? 'var(--color-emerald-600)' : 'var(--color-text-main)' }}>
            Home
          </Link>

          {/* Categories Mega Dropdown */}
          <div ref={categoriesRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 600,
                color: location.pathname.startsWith('/categories') ? 'var(--color-emerald-600)' : 'var(--color-text-main)',
                padding: '6px 0',
              }}
            >
              <span>Decorations & Categories</span>
              <ChevronDown size={15} style={{ transform: isCategoriesDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {isCategoriesDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: '-120px',
                  marginTop: '14px',
                  width: '640px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-xl)',
                  border: '1px solid var(--border-light)',
                  padding: '20px',
                  zIndex: 250,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                }}
                className="animate-fade-in"
              >
                {categories.map(cat => (
                  <Link
                    key={cat.id}
                    to={`/categories/${cat.slug}`}
                    onClick={() => setIsCategoriesDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'transparent',
                      transition: 'background 0.2s',
                    }}
                    className="cat-dropdown-item"
                  >
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--color-emerald-50)',
                        color: 'var(--color-emerald-600)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text-main)' }}>
                        {cat.name}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                        {cat.productCount} setups available
                      </div>
                    </div>
                  </Link>
                ))}

                <div style={{ gridColumn: 'span 2', paddingTop: '10px', marginTop: '6px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    Need a custom theme not listed?
                  </span>
                  <Link
                    to="/categories"
                    onClick={() => setIsCategoriesDropdownOpen(false)}
                    style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-emerald-600)' }}
                  >
                    View All 15 Categories →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link to="/packages" style={{ fontWeight: 600, color: location.pathname === '/packages' ? 'var(--color-emerald-600)' : 'var(--color-text-main)' }}>
            Packages
          </Link>

          <Link to="/about" style={{ fontWeight: 600, color: location.pathname === '/about' ? 'var(--color-emerald-600)' : 'var(--color-text-main)' }}>
            About
          </Link>

          <Link to="/contact" style={{ fontWeight: 600, color: location.pathname === '/contact' ? 'var(--color-emerald-600)' : 'var(--color-text-main)' }}>
            Contact
          </Link>

          {/* Admin Icon near Navigation Links */}
          <Link
            to="/admin"
            title="Admin Login"
            aria-label="Admin Login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              color: isAdminLoggedIn ? 'var(--color-emerald-600)' : 'var(--color-text-secondary)',
              backgroundColor: isAdminLoggedIn ? 'var(--color-emerald-50)' : 'transparent',
              border: isAdminLoggedIn ? '1px solid var(--color-emerald-200)' : '1px solid transparent',
              transition: 'all 0.2s ease',
            }}
            className="admin-nav-icon"
          >
            <Shield size={16} />
          </Link>
        </nav>

        {/* Search & Actions */}
        <div className="partyfest-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Site-wide Search Bar */}
          <div ref={searchRef} style={{ position: 'relative' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Search decorations, themes..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => searchQuery.trim().length > 1 && setIsSearchActive(true)}
                  style={{
                    padding: '8px 36px 8px 14px',
                    borderRadius: 'var(--radius-pill)',
                    border: '1.5px solid var(--border-subtle)',
                    fontSize: '0.875rem',
                    width: '180px',
                    transition: 'width 0.3s ease, border-color 0.2s',
                    backgroundColor: 'var(--color-bg-primary)',
                  }}
                  className="search-input"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  <Search size={16} />
                </button>
              </div>
            </form>

            {/* Instant Search Suggestions Dropdown */}
            {isSearchActive && searchResults.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  width: '320px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-xl)',
                  border: '1px solid var(--border-light)',
                  padding: '8px 0',
                  zIndex: 260,
                }}
                className="animate-fade-in"
              >
                <div style={{ padding: '6px 14px', fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Matching Designs ({searchResults.length})
                </div>
                {searchResults.map(p => (
                  <Link
                    key={p.id}
                    to={`/products/${p.slug}`}
                    onClick={() => setIsSearchActive(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 14px',
                      textDecoration: 'none',
                    }}
                    className="search-result-item"
                  >
                    <img
                      src={p.primaryImage}
                      alt={p.title}
                      style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }}
                    />
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-main)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-emerald-600)', fontWeight: 600 }}>
                        ₹{p.currentPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* AI Stylist Button */}
          <button
            onClick={openAiModal}
            className="btn btn-sm btn-outline-gold d-lg-inline-flex"
            style={{ borderRadius: 'var(--radius-pill)', display: 'none', gap: '6px' }}
            title="AI Theme & Budget Stylist"
          >
            <Sparkles size={14} style={{ color: 'var(--color-gold-600)' }} />
            <span>AI Stylist</span>
          </button>

          {/* Call CTA - Clickable Telephone */}
          <a
            href="tel:+919818343684"
            className="btn btn-sm btn-secondary d-md-inline-flex"
            style={{ borderRadius: 'var(--radius-pill)', display: 'none', gap: '6px' }}
            title="Call Partyfest: +91 98183 43684"
          >
            <Phone size={14} style={{ color: 'var(--color-emerald-600)' }} />
            <span>+91 98183 43684</span>
          </a>

          {/* WhatsApp CTA */}
          <a
            href="https://wa.me/919711952156?text=Hi%20Partyfest%20Decoration!%20I%20would%20like%20to%20inquire%20about%20event%20and%20balloon%20decoration."
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-whatsapp"
            style={{ borderRadius: 'var(--radius-pill)', gap: '6px' }}
            title="Chat on WhatsApp (+91 97119 52156)"
          >
            <MessageCircle size={15} />
            <span className="d-none d-sm-inline">WhatsApp</span>
          </a>

          {/* Bookings Tracker / Account */}
          <Link
            to="/track-booking"
            title="Track Inquiry / Bookings"
            style={{
              position: 'relative',
              width: '60px',
              height: '40px',
              borderRadius: '8px',
              flexDirection: 'column',
              gap: '3px',
              backgroundColor: 'var(--color-bg-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-main)',
            }}
          >
           <Calendar size={24} />
            <span style={{ fontSize: '11px', fontWeight: 600 }}>
                Booking
            </span>
            {inquiries.length > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  backgroundColor: 'var(--color-emerald-600)',
                  color: '#FFFFFF',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {inquiries.length}
              </span>
            )}
          </Link>

          {/* Cart Icon & Item Count */}
          <button
            onClick={openCart}
            title="View Celebration Cart"
            aria-label={`View Celebration Cart, ${cartItemCount} items`}
            style={{
              position: 'relative',
              width: '60px',
              height: '40px',
              borderRadius: '8px',
              flexDirection: 'column',
              gap: '3px',
              backgroundColor: 'var(--color-bg-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-main)',
              border: 'none',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
          >
           <ShoppingBag size={18} />
            <span style={{ fontSize: '11px', fontWeight: 600 }}>
              Cart
            </span>
            {cartItemCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  backgroundColor: 'var(--color-emerald-600)',
                  color: '#FFFFFF',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {cartItemCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-text-main)',
            }}
            className="d-md-none"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(45, 27, 46, 0.6)',
            zIndex: 300,
          }}
          className="animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            style={{
              width: '80%',
              maxWidth: '340px',
              height: '100%',
              backgroundColor: '#FFFFFF',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px' }}>
              <BrandLogo size="sm" clickable={false} />
              <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '1rem', fontWeight: 600 }}>
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                Home
              </Link>
              <Link to="/categories" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                All Categories (15)
              </Link>
              <Link to="/packages" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                Curated Packages
              </Link>
              <Link to="/about" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                About Partyfest
              </Link>
              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                Contact & Support
              </Link>
              <Link to="/track-booking" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-text-main)' }}>
                Track My Booking ({inquiries.length})
              </Link>
              {isAdminLoggedIn && (
                <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--color-emerald-600)', fontSize: '0.85rem', fontWeight: 600 }}>
                  Owner Portal
                </Link>
              )}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openAiModal();
                }}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <Sparkles size={16} />
                <span>AI Theme Stylist</span>
              </button>

              <a
                href={`tel:${BUSINESS_CONFIG.phone}`}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <Phone size={16} />
                <span>Call {BUSINESS_CONFIG.phoneDisplay}</span>
              </a>

              <a
                href={BUSINESS_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{
                  width: '100%',
                  backgroundColor: '#25D366',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 16px',
                  textDecoration: 'none',
                }}
              >
                <MessageCircle size={16} />
                <span>WhatsApp ({BUSINESS_CONFIG.whatsappDisplay})</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 992px) {
          .desktop-nav {
            display: flex !important;
          }
          .d-lg-inline-flex {
            display: inline-flex !important;
          }
        }
        @media (min-width: 768px) {
          .d-md-inline {
            display: inline !important;
          }
          .d-md-inline-flex {
            display: inline-flex !important;
          }
          .d-md-none {
            display: none !important;
          }
          .search-input:focus {
            width: 250px !important;
          }
        }
        .cat-dropdown-item:hover {
          background-color: var(--color-emerald-50) !important;
        }
        .search-result-item:hover {
          background-color: var(--color-emerald-50);
        }

        @media (max-width: 991px) {
  .partyfest-main-header {
    flex-wrap: wrap;
    gap: 10px !important;
    padding: 10px 16px !important;
  }

  .partyfest-header-actions {
    width: 100%;
    min-width: 0;
    gap: 8px !important;
  }

  .partyfest-header-actions > div:first-child {
    flex: 1;
    min-width: 0;
  }

  .partyfest-header-actions > div:first-child form > div {
    width: 100%;
    min-width: 0;
  }

  .partyfest-header-actions .search-input,
  .partyfest-header-actions .search-input:focus {
    width: 100% !important;
    min-width: 0;
    box-sizing: border-box;
  }

  .partyfest-header-actions .btn-outline-gold,
  .partyfest-header-actions .btn-secondary,
  .partyfest-header-actions .btn-whatsapp {
    display: none !important;
  }

  .partyfest-header-actions > a,
  .partyfest-header-actions > button {
    flex-shrink: 0;
  }

  .partyfest-header-actions .d-md-none {
    display: flex !important;
  }
}

@media (min-width: 992px) {
  .partyfest-main-header {
    flex-wrap: wrap;
    gap: 12px !important;
  }

  .partyfest-main-header .desktop-nav {
    order: 3;
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
    gap: 20px !important;
    min-width: 0;
  }

  .partyfest-header-actions {
    flex-wrap: wrap;
    justify-content: flex-end;
    max-width: 100%;
    min-width: 0;
    gap: 10px !important;
  }
}
      `}
      </style>
    </header>
  );
};
