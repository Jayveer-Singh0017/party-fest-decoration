import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, Phone, MessageCircle, Calendar, ShoppingBag } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { useApp } from '../../context/AppContext';

export const MobileBottomBar: React.FC = () => {
  const location = useLocation();
  const { inquiries, cartItemCount, openCart } = useApp();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--border-subtle)',
        boxShadow: '0 -4px 16px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '8px 4px',
        zIndex: 90,
      }}
      className="mobile-bottom-bar"
    >
      {/* Home */}
      <Link
        to="/"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: location.pathname === '/' ? 'var(--color-blush-600)' : 'var(--color-text-secondary)',
          fontSize: '0.7rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        <Home size={18} />
        <span>Home</span>
      </Link>

      {/* Categories */}
      <Link
        to="/categories"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: location.pathname.startsWith('/categories') ? 'var(--color-blush-600)' : 'var(--color-text-secondary)',
          fontSize: '0.7rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        <Grid size={18} />
        <span>Categories</span>
      </Link>

      {/* Inquiries */}
      <Link
        to="/track-booking"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: location.pathname === '/track-booking' ? 'var(--color-blush-600)' : 'var(--color-text-secondary)',
          fontSize: '0.7rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        <Calendar size={18} />
        <span>Inquiries</span>
        {inquiries.length > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '8px',
              backgroundColor: 'var(--color-blush-600)',
              color: '#FFFFFF',
              fontSize: '0.62rem',
              fontWeight: 700,
              width: '15px',
              height: '15px',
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

      {/* Cart */}
      <button
        onClick={openCart}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: 'var(--color-text-secondary)',
          fontSize: '0.7rem',
          fontWeight: 600,
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '0 4px',
        }}
        aria-label="View Cart"
      >
        <ShoppingBag size={18} />
        <span>Cart</span>
        {cartItemCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '2px',
              backgroundColor: 'var(--color-blush-600)',
              color: '#FFFFFF',
              fontSize: '0.62rem',
              fontWeight: 700,
              width: '15px',
              height: '15px',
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

      {/* Direct Call */}
      <a
        href={`tel:${BUSINESS_CONFIG.phone}`}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: 'var(--color-text-secondary)',
          fontSize: '0.7rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        <Phone size={18} style={{ color: 'var(--color-blush-600)' }} />
        <span>Call</span>
      </a>

      {/* Direct WhatsApp */}
      <a
        href={`https://wa.me/${BUSINESS_CONFIG.whatsapp}?text=Hi%20Partyfest%20Decoration!%20I%20would%20like%20to%20inquire%20about%20a%20balloon%20decoration%20setup.`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: 'var(--color-whatsapp)',
          fontSize: '0.7rem',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        <MessageCircle size={18} fill="var(--color-whatsapp)" color="#FFFFFF" />
        <span>WhatsApp</span>
      </a>

      <style>{`
        @media (min-width: 768px) {
          .mobile-bottom-bar {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
