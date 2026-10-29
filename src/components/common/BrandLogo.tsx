import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'color';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  clickable?: boolean;
}

export const BrandIcon: React.FC<{ size?: number; className?: string }> = ({ size = 38, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ flexShrink: 0 }}
  >
    <defs>
      {/* Deep Purple Gradient */}
      <linearGradient id="pf-purple-grad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4A1D6D" />
        <stop offset="0.6" stopColor="#2D1145" />
        <stop offset="1" stopColor="#1B072B" />
      </linearGradient>

      {/* Elegant Pink Gradient for Balloon */}
      <linearGradient id="pf-pink-grad" x1="12" y1="10" x2="32" y2="36" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FF4D8D" />
        <stop offset="0.7" stopColor="#E02868" />
        <stop offset="1" stopColor="#A81045" />
      </linearGradient>

      {/* Warm Royal Gold Gradient for Decorative Arch & Sparkle */}
      <linearGradient id="pf-gold-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE68A" />
        <stop offset="0.3" stopColor="#F59E0B" />
        <stop offset="0.7" stopColor="#D97706" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>

      {/* Ambient Glow Filter */}
      <filter id="pf-glow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#E02868" floodOpacity="0.3" />
      </filter>
    </defs>

    {/* Background Rounded Shield / Tile */}
    <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#pf-purple-grad)" stroke="url(#pf-gold-grad)" strokeWidth="1.5" />

    {/* Decorative Celebration Arch */}
    <path
      d="M10 38V22C10 14.268 16.268 8 24 8C31.732 8 38 14.268 38 22V38"
      stroke="url(#pf-gold-grad)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="1 3"
      opacity="0.85"
    />

    {/* Secondary Balloon (Background Left - Warm Gold) */}
    <ellipse cx="18" cy="23" rx="7" ry="8.5" fill="url(#pf-gold-grad)" opacity="0.9" />
    <path d="M17.2 31.5L18.8 31.5L18 33.5Z" fill="#B45309" />

    {/* Primary Balloon (Hero Front - Celebration Pink) with Drop Shadow */}
    <g filter="url(#pf-glow)">
      <ellipse cx="27" cy="20" rx="8.5" ry="10" fill="url(#pf-pink-grad)" />
      {/* Balloon Gloss Highlight */}
      <path
        d="M23.5 13.5C21.5 15 20.8 17.5 21 20"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
      />
      {/* Balloon Tie Knot */}
      <path d="M26 30L28 30L27 32Z" fill="#A81045" />
      {/* Curled Ribbon String */}
      <path
        d="M27 32C27 34 25.5 35 27 37C28.5 39 27 40 27 41"
        stroke="url(#pf-gold-grad)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>

    {/* Party Sparkle Star (Top Right) */}
    <path
      d="M36 12C36 14.2 37.8 16 40 16C37.8 16 36 17.8 36 20C36 17.8 34.2 16 32 16C34.2 16 36 14.2 36 12Z"
      fill="url(#pf-gold-grad)"
    />
    <circle cx="36" cy="16" r="1" fill="#FFFFFF" />

    {/* Micro Sparkle (Bottom Left) */}
    <path
      d="M13 14C13 15 14 16 15 16C14 16 13 17 13 18C13 17 12 16 11 16C12 16 13 15 13 14Z"
      fill="#FDE68A"
      opacity="0.9"
    />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'color',
  size = 'md',
  showSubtitle = true,
  clickable = true,
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 48 : 40;
  const titleSize = size === 'sm' ? '1.1rem' : size === 'lg' ? '1.5rem' : '1.28rem';
  const subSize = size === 'sm' ? '0.62rem' : size === 'lg' ? '0.75rem' : '0.68rem';

  const isLight = variant === 'light';
  const textColor = isLight ? '#FFFFFF' : '#2D1145';
  const subtitleColor = isLight ? 'rgba(255, 255, 255, 0.75)' : '#E02868';

  const content = (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
      <BrandIcon size={iconSize} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
              fontWeight: 900,
              fontSize: titleSize,
              letterSpacing: '-0.02em',
              color: textColor,
            }}
          >
            PARTYFEST
          </span>
          <span
            style={{
              fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: titleSize,
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #FF4D8D 0%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginLeft: '4px',
            }}
          >
            DECORATION
          </span>
        </div>
        {showSubtitle && (
          <span
            style={{
              fontSize: subSize,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: subtitleColor,
              marginTop: '2px',
            }}
          >
            Balloon & Event Styling
          </span>
        )}
      </div>
    </div>
  );

  if (clickable) {
    return (
      <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }} aria-label="Partyfest Decoration Home">
        {content}
      </Link>
    );
  }

  return content;
};
