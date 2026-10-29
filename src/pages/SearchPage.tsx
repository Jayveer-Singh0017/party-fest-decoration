import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/common/ProductCard';
import { SEOHead } from '../components/common/SEOHead';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { products, categories } = useApp();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high'>('relevance');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query.trim() });
  };

  const currentSearchTerm = searchParams.get('q') || '';

  const searchResults = useMemo(() => {
    if (!currentSearchTerm.trim()) return [];

    const q = currentSearchTerm.toLowerCase();
    let matches = products.filter(p => {
      if (p.isArchived) return false;
      const titleMatch = p.title.toLowerCase().includes(q);
      const catMatch = p.categoryName.toLowerCase().includes(q);
      const descMatch = p.fullDescription.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q);
      const tagMatch = p.tags.some(t => t.toLowerCase().includes(q));
      const colorMatch = p.balloonColors.some(c => c.toLowerCase().includes(q));
      return titleMatch || catMatch || descMatch || tagMatch || colorMatch;
    });

    if (selectedCategory !== 'all') {
      matches = matches.filter(p => p.categorySlug === selectedCategory);
    }

    if (sortBy === 'price-low') {
      matches.sort((a, b) => a.currentPrice - b.currentPrice);
    } else if (sortBy === 'price-high') {
      matches.sort((a, b) => b.currentPrice - a.currentPrice);
    }

    return matches;
  }, [products, currentSearchTerm, selectedCategory, sortBy]);

  return (
    <div>
      <SEOHead
        title={currentSearchTerm ? `Search Results for "${currentSearchTerm}"` : 'Search Decoration Themes'}
        description="Search balloon decorations and party themes across all categories and price ranges."
      />

      {/* Search Header */}
      <section style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '40px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <nav style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>Search</span>
          </nav>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '16px' }}>
            {currentSearchTerm ? `Search Results for "${currentSearchTerm}"` : 'Search All Balloon Decorations'}
          </h1>

          <form onSubmit={handleSearchSubmit} style={{ maxWidth: '560px', display: 'flex', gap: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                placeholder="Search birthday, romantic canopy, marquee, baby shower..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '40px', paddingRight: query ? '40px' : '16px', height: '48px' }}
              />
              <Search
                size={18}
                style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchParams({});
                  }}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: '48px', padding: '0 24px' }}>
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Results Content */}
      <section className="section-padding">
        <div className="container">
          {currentSearchTerm && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '28px',
                padding: '14px 20px',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                Found <strong>{searchResults.length}</strong> matching setups
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Category Filter */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="form-control form-select"
                  style={{ width: '180px', height: '38px', fontSize: '0.85rem' }}
                >
                  <option value="all">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>

                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="form-control form-select"
                  style={{ width: '180px', height: '38px', fontSize: '0.85rem' }}
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          )}

          {/* Results Grid or Empty State */}
          {!currentSearchTerm ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--color-blush-50)', color: 'var(--color-blush-600)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Search size={32} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>
                Type a celebration style above
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
                Try searching for "Birthday ring", "Canopy cabana", "Baby shower", or "Neon sign".
              </p>
            </div>
          ) : searchResults.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px' }}>
                No decoration setups found for "{currentSearchTerm}"
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Try checking spelling, clearing category filters, or browsing our all-categories directory.
              </p>
              <Link to="/categories" className="btn btn-primary">
                Browse All Categories
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px',
              }}
            >
              {searchResults.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
