import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, Sparkles, Check, ArrowRight, ShoppingBag } from 'lucide-react';
import { Product } from '../../types';
import { formatINR } from '../../config/businessConfig';
import { useApp } from '../../context/AppContext';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isFavorite, toggleFavorite, addToCart } = useApp();
  const navigate = useNavigate();
  const favorited = isFavorite(product.id);

  const hasRealDiscount = product.originalPrice > product.currentPrice && product.discountPercent > 0;
  const isAvailable = product.isActive && !product.isArchived;

  return (
    <div className="product-card">
      {/* Image Container with Consistent 4:3 Aspect Ratio */}
      <div className="product-card-img-wrap">
        <Link
          to={`/products/${product.slug}`}
          style={{ display: 'block', width: '100%', height: '100%' }}
          aria-label={`View ${product.title}`}
        >
          <img
            src={product.primaryImage || '/images/hero-balloon.jpg'}
            alt={product.imageAltText || product.title}
            loading="lazy"
          />
        </Link>

        {/* Badges Overlay */}
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', flexDirection: 'column', gap: '6px', zIndex: 2 }}>
          {!isAvailable ? (
            <span className="badge" style={{ backgroundColor: '#475569', color: '#FFFFFF' }}>
              Unavailable
            </span>
          ) : (
            <>
              {hasRealDiscount && (
                <span className="badge badge-discount">
                  {product.discountPercent}% OFF
                </span>
              )}
              {product.isBestseller && (
                <span className="badge badge-gold">
                  <Sparkles size={11} /> Bestseller
                </span>
              )}
            </>
          )}
        </div>

        {/* Favorite Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={favorited ? 'Remove from wishlist' : 'Save to wishlist'}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(4px)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)',
            zIndex: 2,
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
            color: favorited ? '#E11D48' : '#8E7B90',
          }}
        >
          <Heart size={16} fill={favorited ? '#E11D48' : 'none'} />
        </button>
      </div>

      {/* Card Body */}
      <div className="product-card-body">
        {/* Category & Rating */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <Link
            to={`/categories/${product.categorySlug}`}
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--color-emerald-700)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {product.categoryName}
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--color-gold-700)', fontWeight: 600 }}>
            <Star size={12} fill="var(--color-gold-500)" color="var(--color-gold-500)" />
            <span>{product.rating.toFixed(1)}</span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.7rem' }}>({product.reviewsCount})</span>
          </div>
        </div>

        {/* Product Title */}
        <h3 className="product-card-title">
          <Link
            to={`/products/${product.slug}`}
            style={{ color: 'var(--color-text-main)', textDecoration: 'none' }}
          >
            {product.title}
          </Link>
        </h3>

        {/* Key Inclusions Preview */}
        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0', fontSize: '0.8rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {product.inclusions.slice(0, 2).map((inc, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
              <Check size={13} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '3px' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inc}</span>
            </li>
          ))}
        </ul>

        {/* Price & Action Row */}
        <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                {formatINR(product.currentPrice)}
              </span>
              {hasRealDiscount && (
                <span style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>Setup & delivery included</span>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {isAvailable ? (
              <button
                onClick={() => addToCart(product.id, 1)}
                className="btn btn-sm btn-primary"
                style={{ padding: '8px 12px', borderRadius: 'var(--radius-pill)', gap: '4px' }}
                title="Add to Celebration Cart"
                aria-label={`Add ${product.title} to cart`}
              >
                <ShoppingBag size={14} />
                <span>Add</span>
              </button>
            ) : (
              <button
                disabled
                className="btn btn-sm"
                style={{ padding: '8px 12px', borderRadius: 'var(--radius-pill)', opacity: 0.6, cursor: 'not-allowed' }}
              >
                Unavailable
              </button>
            )}
            <button
              onClick={() => navigate(`/products/${product.slug}`)}
              className="btn btn-sm btn-secondary"
              style={{ padding: '8px 10px', borderRadius: 'var(--radius-pill)' }}
              title="View Inclusions & Details"
              aria-label={`View ${product.title} details`}
            >
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
