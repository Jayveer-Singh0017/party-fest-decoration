import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Sparkles, SlidersHorizontal, Search, RotateCcw, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/common/ProductCard';
import { SEOHead } from '../components/common/SEOHead';
import { formatINR } from '../config/businessConfig';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'discount';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, products } = useApp();

  // Robust slug matching supporting direct slug or aliases like 'birthday' -> 'birthday-decoration'
  const category = useMemo(() => {
    if (!slug) return undefined;
    const clean = slug.toLowerCase().trim();
    return categories.find(c => 
      c.slug.toLowerCase() === clean ||
      c.id.toLowerCase() === clean ||
      c.slug.toLowerCase().replace('-decoration', '') === clean.replace('-decoration', '') ||
      c.slug.toLowerCase().replace(/[-_]/g, '') === clean.replace(/[-_]/g, '')
    );
  }, [categories, slug]);

  // Filters & Sorting state
  const [searchInCat, setSearchInCat] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [onlyCustomizable, setOnlyCustomizable] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>('all');

  // Filter products belonging STRICTLY to this category (Zero cross-category contamination)
  const filteredProducts = useMemo(() => {
    if (!category) return [];

    let list = products.filter(
      p => (p.categorySlug === category.slug || p.categoryId === category.id) && !p.isArchived && p.isActive
    );

    // Search query filter within category
    if (searchInCat.trim()) {
      const q = searchInCat.toLowerCase();
      list = list.filter(
        p =>
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Price filter
    list = list.filter(p => p.currentPrice <= maxPrice);

    // Customizable filter
    if (onlyCustomizable) {
      list = list.filter(p => p.isCustomizable);
    }

    // Color filter
    if (selectedColor !== 'all') {
      list = list.filter(p => p.balloonColors.some(c => c.toLowerCase().includes(selectedColor.toLowerCase())));
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        list.sort((a, b) => a.currentPrice - b.currentPrice);
        break;
      case 'price-high':
        list.sort((a, b) => b.currentPrice - a.currentPrice);
        break;
      case 'discount':
        list.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'featured':
      default:
        list.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
        break;
    }

    return list;
  }, [products, category, searchInCat, maxPrice, onlyCustomizable, selectedColor, sortBy]);

  const resetFilters = () => {
    setSearchInCat('');
    setMaxPrice(10000);
    setOnlyCustomizable(false);
    setSelectedColor('all');
    setSortBy('featured');
  };

  // If category is not found in database, show clear not-found state
  if (!category) {
    return (
      <div className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-emerald-50)',
              color: 'var(--color-emerald-700)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}
          >
            <Search size={30} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px' }}>
            Category Not Found
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px', lineHeight: 1.6 }}>
            We couldn't locate a decoration category matching "{slug}". Explore our available celebration categories below.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/categories" className="btn btn-primary">
              <ArrowLeft size={16} />
              <span>Browse All Categories</span>
            </Link>
            <Link to="/" className="btn btn-secondary">
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SEOHead
        title={category.metaTitle?.replace('Celebration Studio', 'Partyfest Decoration') || `${category.name} | Partyfest Decoration`}
        description={category.metaDescription || category.description}
        ogImage={category.bannerImage}
      />

      {/* Hero Category Banner */}
      <section
        style={{
          position: 'relative',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '36px 0',
          overflow: 'hidden',
        }}
      >
        <div className="container">
          {/* Breadcrumbs */}
          <nav style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
            <Link to="/" style={{ color: 'var(--color-text-secondary)' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <Link to="/categories" style={{ color: 'var(--color-text-secondary)' }}>Categories</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: 'var(--color-emerald-700)', fontWeight: 600 }}>{category.name}</span>
          </nav>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '24px',
              alignItems: 'center',
            }}
            className="cat-banner-grid"
          >
            <div>
              <span className="section-badge">
                <Sparkles size={12} />
                <span>{filteredProducts.length} Designs in Category</span>
              </span>

              <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '8px' }}>
                {category.name}
              </h1>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '640px' }}>
                {category.description || category.shortDescription}
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                maxHeight: '200px',
                aspectRatio: '16/9',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border-subtle)',
              }}
              className="cat-banner-img"
            >
              <img
                src={category.bannerImage || '/images/hero-balloon.jpg'}
                alt={category.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 768px) {
            .cat-banner-grid {
              grid-template-columns: 1.4fr 0.6fr !important;
            }
          }
        `}</style>
      </section>

      {/* Controls & Product Grid Area */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
        <div className="container">
          {/* Filter Bar & Search Row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '14px',
              backgroundColor: '#FFFFFF',
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '28px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {/* Search within category */}
            <div style={{ position: 'relative', minWidth: '220px', flex: '1 1 220px' }}>
              <input
                type="text"
                placeholder={`Search in ${category.name}...`}
                value={searchInCat}
                onChange={(e) => setSearchInCat(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '36px', height: '40px', fontSize: '0.875rem' }}
              />
              <Search
                size={15}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
              />
            </div>

            {/* Sorting Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.825rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="form-control form-select"
                style={{ height: '40px', paddingRight: '36px', fontSize: '0.85rem', width: '180px' }}
              >
                <option value="featured">Featured / Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '28px' }} className="cat-layout-grid">
            {/* Sidebar Filters */}
            <aside
              className="filter-sidebar"
              style={{
                backgroundColor: '#FFFFFF',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                height: 'fit-content',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.95rem' }}>
                  <SlidersHorizontal size={15} style={{ color: 'var(--color-emerald-600)' }} />
                  <span>Filters</span>
                </div>
                <button
                  onClick={resetFilters}
                  style={{ fontSize: '0.78rem', color: 'var(--color-emerald-700)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <RotateCcw size={11} />
                  <span>Reset</span>
                </button>
              </div>

              {/* Price Range */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: 600, marginBottom: '6px' }}>
                  <span>Max Budget:</span>
                  <span style={{ color: 'var(--color-emerald-700)', fontWeight: 700 }}>{formatINR(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="10000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-emerald-600)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  <span>₹2,000</span>
                  <span>₹10,000</span>
                </div>
              </div>

              {/* Customizable Checkbox */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.825rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={onlyCustomizable}
                    onChange={(e) => setOnlyCustomizable(e.target.checked)}
                    style={{ width: '15px', height: '15px', accentColor: 'var(--color-emerald-600)' }}
                  />
                  <span>Customizable Setups Only</span>
                </label>
              </div>

              {/* Color Theme Selector */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 600, marginBottom: '8px' }}>
                  Color Theme
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {['all', 'Gold', 'Silver', 'Black', 'Peach', 'Rose', 'Red'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      style={{
                        padding: '5px 8px',
                        borderRadius: '4px',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '0.78rem',
                        fontWeight: selectedColor === c ? 700 : 500,
                        backgroundColor: selectedColor === c ? 'var(--color-emerald-50)' : 'transparent',
                        color: selectedColor === c ? 'var(--color-emerald-800)' : 'var(--color-text-secondary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>{c === 'all' ? 'All Colors' : `${c} Themes`}</span>
                      {selectedColor === c && <Check size={13} style={{ color: 'var(--color-emerald-600)' }} />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Other Categories Links */}
              <div style={{ paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 700, marginBottom: '8px' }}>
                  Related Categories:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
                  {categories
                    .filter(c => c.slug !== category.slug)
                    .slice(0, 6)
                    .map(c => (
                      <Link
                        key={c.id}
                        to={`/categories/${c.slug}`}
                        style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <ArrowRight size={11} style={{ color: 'var(--color-gold-500)' }} />
                        <span>{c.name}</span>
                      </Link>
                    ))}
                </div>
              </div>
            </aside>

            {/* Product Grid Area */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  Showing <strong>{filteredProducts.length}</strong> decoration packages
                </span>
              </div>

              {filteredProducts.length === 0 ? (
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '44px 20px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-emerald-50)',
                      color: 'var(--color-emerald-700)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    <Search size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
                    No Designs Found in {category.name}
                  </h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '18px' }}>
                    Try expanding your budget range or clearing search filters to see all available decorations.
                  </p>
                  <button onClick={resetFilters} className="btn btn-secondary btn-sm">
                    <RotateCcw size={14} />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap: '20px',
                  }}
                >
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .cat-layout-grid {
              grid-template-columns: 260px 1fr !important;
            }
          }
        `}</style>
      </section>
    </div>
  );
};
