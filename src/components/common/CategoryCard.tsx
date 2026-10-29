import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Category } from '../../types';

interface CategoryCardProps {
  category: Category;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  return (
    <Link
      to={`/categories/${category.slug}`}
      className="card category-tile"
      style={{
        textDecoration: 'none',
        background: '#FFFFFF',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal)',
        boxShadow: 'var(--shadow-sm)',
        height: '100%',
      }}
    >
      {/* Category Representative Image (4:3 aspect ratio) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          overflow: 'hidden',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
        className="category-tile-img-wrap"
      >
        <img
          src={category.bannerImage || '/images/hero-balloon.jpg'}
          alt={category.name}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
        />

        {/* Product Count Pill */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            backgroundColor: 'rgba(20, 90, 70, 0.92)',
            backdropFilter: 'blur(4px)',
            color: '#FFFFFF',
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: 'var(--radius-pill)',
            letterSpacing: '0.02em',
          }}
        >
          {category.productCount}+ Designs
        </div>
      </div>

      {/* Tile Content */}
      <div
        style={{
          padding: '12px 14px 14px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <h3
          style={{
            fontSize: '0.95rem',
            fontWeight: 700,
            color: 'var(--color-text-main)',
            marginBottom: '4px',
            lineHeight: 1.3,
          }}
        >
          {category.name}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.78rem',
            color: 'var(--color-emerald-700)',
            fontWeight: 600,
            marginTop: '8px',
          }}
          className="browse-action"
        >
          <span>Browse Decorations</span>
          <ArrowRight size={13} style={{ transition: 'transform 0.2s ease' }} />
        </div>
      </div>

      <style>{`
        .category-tile:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-md);
          border-color: var(--color-gold-400);
        }
        .category-tile:hover .category-tile-img-wrap img {
          transform: scale(1.05);
        }
        .category-tile:hover .browse-action {
          color: var(--color-emerald-600);
        }
        .category-tile:hover .browse-action svg {
          transform: translateX(3px);
        }
      `}</style>
    </Link>
  );
};
