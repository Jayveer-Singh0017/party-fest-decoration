import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Search, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEOHead } from '../components/common/SEOHead';

export const AllCategoriesPage: React.FC = () => {
  const { categories } = useApp();
  const [search, setSearch] = useState('');

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SEOHead
        title="All Balloon Decoration Categories & Themes"
        description="Explore all balloon decoration themes including Birthday, Baby Shower, Anniversary, Romantic Canopy, Kids Themes, Car Boot Surprises, and Marquee Setups."
      />

      {/* Header Banner */}
      <section style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '48px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          {/* Breadcrumb */}
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Categories</span>
          </nav>

          <div style={{ maxWidth: '680px' }}>
            <span className="section-badge">
              <Sparkles size={13} />
              <span>Catalog Index</span>
            </span>
            <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px' }}>
              All Decoration Categories
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Select a celebration occasion below to browse handcrafted balloon setups, inclusions, pricing, and availability.
            </p>
          </div>

          {/* Quick Search */}
          <div style={{ marginTop: '24px', maxWidth: '400px', position: 'relative' }}>
            <input
              type="text"
              placeholder="Filter categories (e.g. Birthday, Canopy)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '40px' }}
            />
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
            />
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="section-padding">
        <div className="container">
          <div style={{ marginBottom: '20px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            Showing {filtered.length} celebration categories
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '24px',
            }}
          >
            {filtered.map((cat) => (
              <div
                key={cat.id}
                className="card"
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div style={{ height: '160px', overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={cat.bannerImage}
                    alt={cat.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--color-text-main)',
                    }}
                  >
                    {cat.productCount} Designs
                  </div>
                </div>

                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>
                    {cat.name}
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                    {cat.shortDescription}
                  </p>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="btn btn-sm btn-secondary"
                    style={{ marginTop: 'auto', borderRadius: 'var(--radius-pill)', justifyContent: 'space-between' }}
                  >
                    <span>View All {cat.name}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
