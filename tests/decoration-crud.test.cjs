const { describe, it } = require('node:test');
const assert = require('node:assert');

// Mirrors validation and mapping in DecorationForm and supabaseService.ts
const validateDecoration = (p) => {
  const errors = [];
  if (!p.title || !p.title.trim()) {
    errors.push('Title is required');
  }
  const cur = Number(p.currentPrice);
  if (isNaN(cur) || cur <= 0) {
    errors.push('Price must be greater than 0');
  }
  return { valid: errors.length === 0, errors };
};

const mapProductToDb = (p) => ({
  id: p.id,
  slug: p.slug,
  title: (p.title || '').trim(),
  current_price: Number(p.currentPrice || 0),
  original_price: Number(p.originalPrice || p.currentPrice || 0),
  primary_image: p.primaryImage || '/images/hero-balloon.jpg',
  gallery_images: Array.isArray(p.galleryImages) && p.galleryImages.length > 0 ? p.galleryImages : [p.primaryImage || '/images/hero-balloon.jpg'],
  is_active: p.isActive !== false,
  is_archived: p.isArchived ?? false,
  updated_at: new Date().toISOString(),
});

describe('Decoration CRUD Validation & Schema Mapping', () => {
  it('validates required title and positive price', () => {
    const valid = validateDecoration({
      title: 'Neon Birthday Arch',
      currentPrice: 3499,
    });
    assert.strictEqual(valid.valid, true);

    const invalidPrice = validateDecoration({
      title: 'Neon Birthday Arch',
      currentPrice: 0,
    });
    assert.strictEqual(invalidPrice.valid, false);

    const missingTitle = validateDecoration({
      title: '   ',
      currentPrice: 3499,
    });
    assert.strictEqual(missingTitle.valid, false);
  });

  it('correctly maps camelCase TypeScript object to snake_case Postgres record', () => {
    const tsProduct = {
      id: 'prod-neon-vibes-birthday-sequin',
      slug: 'neon-vibes-birthday-sequin',
      title: 'Classic Birthday decoration',
      currentPrice: 3799,
      originalPrice: 5299,
      primaryImage: '/images/hero-balloon.jpg',
      galleryImages: ['/images/hero-balloon.jpg', '/images/birthday-decor.jpg'],
      isActive: true,
      isArchived: false,
    };
    const dbRecord = mapProductToDb(tsProduct);
    assert.strictEqual(dbRecord.id, 'prod-neon-vibes-birthday-sequin');
    assert.strictEqual(dbRecord.current_price, 3799);
    assert.strictEqual(dbRecord.original_price, 5299);
    assert.strictEqual(dbRecord.gallery_images.length, 2);
    assert.strictEqual(dbRecord.is_active, true);
    assert.strictEqual(dbRecord.is_archived, false);
  });

  it('preserves existing database ID on edits', () => {
    const existingId = 'prod-neon-vibes-birthday-sequin';
    const editedProduct = {
      id: existingId,
      title: 'Updated Title',
      currentPrice: 4000,
    };
    const dbRecord = mapProductToDb(editedProduct);
    assert.strictEqual(dbRecord.id, existingId);
  });
});

