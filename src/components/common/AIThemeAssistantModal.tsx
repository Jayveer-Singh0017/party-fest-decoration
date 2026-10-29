import React, { useState } from 'react';
import { Sparkles, X, Check, ArrowRight, Wand2, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatINR } from '../../config/businessConfig';
import { useNavigate } from 'react-router-dom';

export const AIThemeAssistantModal: React.FC = () => {
  const { isAiModalOpen, closeAiModal, products } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'results'>('form');
  const [occasion, setOccasion] = useState<string>('birthday-decoration');
  const [budget, setBudget] = useState<number>(5000);
  const [colorScheme, setColorScheme] = useState<string>('Gold & Black');
  const [venue, setVenue] = useState<string>('Home / Living Room');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [recommendations, setRecommendations] = useState<{ product: Product; matchScore: number; reason: string }[]>([]);

  if (!isAiModalOpen) return null;

  const handleRecommend = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      // Find matching products from real catalog
      const matches = products
        .map(p => {
          let score = 70;
          let reason = 'Great match for your celebration style.';

          if (p.categorySlug === occasion) {
            score += 20;
            reason = `Tailored specifically for ${p.categoryName} celebrations.`;
          }

          if (Math.abs(p.currentPrice - budget) < 1500) {
            score += 10;
          }

          return {
            product: p,
            matchScore: Math.min(score, 98),
            reason,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 3);

      setRecommendations(matches);
      setIsAnalyzing(false);
      setStep('results');
    }, 600);
  };

  const resetAssistant = () => {
    setStep('form');
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(45, 27, 46, 0.7)',
        backdropFilter: 'blur(8px)',
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      className="animate-fade-in"
      onClick={closeAiModal}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          padding: '32px',
          position: 'relative',
          boxShadow: 'var(--shadow-xl)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeAiModal}
          aria-label="Close Assistant"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-bg-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-secondary)',
          }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-gold-400) 0%, var(--color-blush-600) 100%)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px',
              boxShadow: 'var(--shadow-gold)',
            }}
          >
            <Sparkles size={28} />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
            Celebration Theme & Budget Stylist
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Tell us about your event and our stylist will instantly curate matching balloon setups from our catalog.
          </p>
        </div>

        {step === 'form' ? (
          <div>
            {/* Occasion Selection */}
            <div className="form-group">
              <label className="form-label">1. What occasion are you celebrating?</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="form-control form-select"
              >
                <option value="birthday-decoration">Birthday Celebration</option>
                <option value="baby-shower-decoration">Baby Shower / Welcome Baby</option>
                <option value="anniversary-decoration">Wedding Anniversary</option>
                <option value="romantic-decoration">Romantic Surprise / Date Night</option>
                <option value="canopy-decoration">Canopy / Cabana Tent Experience</option>
                <option value="kids-birthday-decoration">Kids Fantasy Birthday</option>
                <option value="car-boot-decoration">Midnight Car Boot Surprise</option>
                <option value="bachelorette-decoration">Bachelor / Bachelorette Bash</option>
                <option value="premium-decoration">Grand Gala / Premium Milestone</option>
              </select>
            </div>

            {/* Budget Range */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>2. Target Budget:</label>
                <span style={{ fontWeight: 700, color: 'var(--color-blush-700)', fontFamily: 'var(--font-heading)' }}>
                  {formatINR(budget)}
                </span>
              </div>
              <input
                type="range"
                min="2500"
                max="8500"
                step="500"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-blush-600)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                <span>₹2,500 (Express Intimate)</span>
                <span>₹5,500 (Grand Ring)</span>
                <span>₹8,500+ (Ultra Luxury)</span>
              </div>
            </div>

            {/* Preferred Colors */}
            <div className="form-group">
              <label className="form-label">3. Preferred Color Palette:</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {[
                  'Gold & Black Chrome',
                  'Blush Pink & Champagne',
                  'Pastel Rainbow & Mint',
                  'Burgundy Wine & Rose Gold',
                ].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setColorScheme(color)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: colorScheme === color ? '2px solid var(--color-blush-600)' : '1px solid var(--border-subtle)',
                      backgroundColor: colorScheme === color ? 'var(--color-blush-50)' : '#FFFFFF',
                      color: colorScheme === color ? 'var(--color-blush-700)' : 'var(--color-text-main)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {colorScheme === color && <Check size={14} style={{ display: 'inline', marginRight: '6px' }} />}
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Venue Type */}
            <div className="form-group">
              <label className="form-label">4. Celebration Venue:</label>
              <select
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="form-control form-select"
              >
                <option value="Home / Living Room">Home / Living Room</option>
                <option value="High-rise Balcony / Terrace">High-rise Balcony / Terrace</option>
                <option value="Banquet / Hotel Suite">Banquet / Hotel Suite</option>
                <option value="Car Trunk / Outdoor">Car Trunk / Outdoor Parking</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleRecommend}
              disabled={isAnalyzing}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px' }}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  <span>Curating Recommendations...</span>
                </>
              ) : (
                <>
                  <Wand2 size={18} />
                  <span>Find My Perfect Setup</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Top Matches for your criteria ({colorScheme}, ~{formatINR(budget)})
              </span>
              <button
                onClick={resetAssistant}
                style={{ fontSize: '0.8125rem', color: 'var(--color-blush-600)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <RefreshCw size={12} />
                <span>Change Filters</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              {recommendations.map(({ product, matchScore, reason }) => (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    padding: '14px',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-bg-secondary)',
                    transition: 'all 0.2s',
                  }}
                >
                  <img
                    src={product.primaryImage}
                    alt={product.title}
                    style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}
                  />

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
                        {matchScore}% Match
                      </span>
                      <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                        {formatINR(product.currentPrice)}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px' }}>
                      {product.title}
                    </h4>

                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginBottom: '8px', lineHeight: 1.35 }}>
                      {reason}
                    </p>

                    <button
                      onClick={() => {
                        closeAiModal();
                        navigate(`/products/${product.slug}`);
                      }}
                      className="btn btn-sm btn-primary"
                      style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: 'var(--radius-pill)' }}
                    >
                      <span>View & Book Setup</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={closeAiModal}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '12px' }}
            >
              Close Stylist
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
