// Script to safely generate supabase/seed.sql from src/data/catalogData.ts
const fs = require('fs');
const path = require('path');

// Read and transpile catalogData.ts
const catalogFilePath = path.join(__dirname, '..', 'src', 'data', 'catalogData.ts');
const catalogSource = fs.readFileSync(catalogFilePath, 'utf8');

const ts = require('typescript');
const result = ts.transpileModule(catalogSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

// Evaluate the transpiled code in a sandbox
const sandboxModule = { exports: {} };
const evalFn = new Function('module', 'exports', 'require', result.outputText);
evalFn(sandboxModule, sandboxModule.exports, require);

const { CATEGORIES, PRODUCTS, CELEBRATION_PACKAGES, SERVICE_AREAS_DATA } = sandboxModule.exports;

// ==============================================================================
// SQL FORMATTING & ESCAPING HELPERS
// ==============================================================================

function sqlText(val) {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlNumber(val, defaultVal = 0) {
  if (val === null || val === undefined || isNaN(Number(val))) return String(defaultVal);
  return String(Number(val));
}

function sqlBool(val) {
  return val ? 'TRUE' : 'FALSE';
}

function sqlTextArray(arr) {
  if (!arr || !Array.isArray(arr) || arr.length === 0) {
    return 'array[]::text[]';
  }
  const elements = arr.map((item) => sqlText(item)).join(', ');
  return `array[${elements}]::text[]`;
}

function sqlJson(val, defaultVal = {}) {
  const target = val !== undefined && val !== null ? val : defaultVal;
  const jsonString = JSON.stringify(target);
  // In SQL string literals, single quotes are escaped by doubling them ('')
  const escaped = jsonString.replace(/'/g, "''");
  return `'${escaped}'::jsonb`;
}

let sql = `-- ==============================================================================
-- CELEBRATION STUDIO: Catalog Seed Data
-- Safely inserts/updates categories, products, packages, and service areas.
-- Can be run repeatedly without creating duplicate records.
-- ==============================================================================

`;

// 1. Categories
sql += `-- ==============================================================================
-- 1. SEED CATEGORIES (${CATEGORIES.length})
-- ==============================================================================\n`;
for (const cat of CATEGORIES) {
  sql += `insert into public.categories (
  id, slug, name, short_description, description,
  banner_image, icon_name, product_count, is_featured, meta_title, meta_description
) values (
  ${sqlText(cat.id)},
  ${sqlText(cat.slug)},
  ${sqlText(cat.name)},
  ${sqlText(cat.shortDescription)},
  ${sqlText(cat.description)},
  ${sqlText(cat.bannerImage)},
  ${sqlText(cat.iconName)},
  ${sqlNumber(cat.productCount, 0)},
  ${sqlBool(cat.isFeatured)},
  ${sqlText(cat.metaTitle || '')},
  ${sqlText(cat.metaDescription || '')}
)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  banner_image = excluded.banner_image,
  icon_name = excluded.icon_name,
  product_count = excluded.product_count,
  is_featured = excluded.is_featured,
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description,
  updated_at = now();\n\n`;
}

// 2. Products
sql += `-- ==============================================================================
-- 2. SEED PRODUCTS (${PRODUCTS.length})
-- ==============================================================================\n`;
for (const p of PRODUCTS) {
  sql += `insert into public.products (
  id, slug, title, short_description, full_description,
  category_id, category_slug, category_name, current_price, original_price,
  discount_percent, is_popular, is_featured, is_bestseller, is_customizable,
  primary_image, gallery_images, inclusions, specifications, setup_time,
  balloon_colors, service_areas, tags, rating, reviews_count, is_active, is_archived, image_alt_text
) values (
  ${sqlText(p.id)},
  ${sqlText(p.slug)},
  ${sqlText(p.title)},
  ${sqlText(p.shortDescription)},
  ${sqlText(p.fullDescription)},
  ${sqlText(p.categoryId)},
  ${sqlText(p.categorySlug)},
  ${sqlText(p.categoryName)},
  ${sqlNumber(p.currentPrice)},
  ${sqlNumber(p.originalPrice)},
  ${sqlNumber(p.discountPercent, 0)},
  ${sqlBool(p.isPopular)},
  ${sqlBool(p.isFeatured)},
  ${sqlBool(p.isBestseller)},
  ${sqlBool(p.isCustomizable !== false)},
  ${sqlText(p.primaryImage)},
  ${sqlTextArray(p.galleryImages)},
  ${sqlTextArray(p.inclusions)},
  ${sqlJson(p.specifications || {}, {})},
  ${sqlText(p.setupTime || '2 Hours')},
  ${sqlTextArray(p.balloonColors)},
  ${sqlTextArray(p.serviceAreas)},
  ${sqlTextArray(p.tags)},
  ${sqlNumber(p.rating, 5.0)},
  ${sqlNumber(p.reviewsCount, 1)},
  ${sqlBool(p.isActive !== false)},
  ${sqlBool(p.isArchived)},
  ${sqlText(p.imageAltText || '')}
)
on conflict (id) do update set
  title = excluded.title,
  slug = excluded.slug,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  category_id = excluded.category_id,
  current_price = excluded.current_price,
  original_price = excluded.original_price,
  discount_percent = excluded.discount_percent,
  is_popular = excluded.is_popular,
  is_featured = excluded.is_featured,
  is_bestseller = excluded.is_bestseller,
  primary_image = excluded.primary_image,
  gallery_images = excluded.gallery_images,
  inclusions = excluded.inclusions,
  specifications = excluded.specifications,
  balloon_colors = excluded.balloon_colors,
  service_areas = excluded.service_areas,
  tags = excluded.tags,
  is_active = excluded.is_active,
  is_archived = excluded.is_archived,
  updated_at = now();\n\n`;
}

// 3. Packages
sql += `-- ==============================================================================
-- 3. SEED PACKAGES (${CELEBRATION_PACKAGES.length})
-- ==============================================================================\n`;
for (const pkg of CELEBRATION_PACKAGES) {
  sql += `insert into public.packages (
  id, slug, name, tier, tagline, description, price, original_price,
  discount_percent, image, inclusions, popular_for, recommended_venue, setup_hours, is_bestseller
) values (
  ${sqlText(pkg.id)},
  ${sqlText(pkg.slug)},
  ${sqlText(pkg.name)},
  ${sqlText(pkg.tier)},
  ${sqlText(pkg.tagline)},
  ${sqlText(pkg.description)},
  ${sqlNumber(pkg.price)},
  ${sqlNumber(pkg.originalPrice)},
  ${sqlNumber(pkg.discountPercent, 0)},
  ${sqlText(pkg.image)},
  ${sqlTextArray(pkg.inclusions)},
  ${sqlTextArray(pkg.popularFor)},
  ${sqlText(pkg.recommendedVenue || '')},
  ${sqlText(pkg.setupHours || '2-3 Hours')},
  ${sqlBool(pkg.isBestseller)}
)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  tier = excluded.tier,
  price = excluded.price,
  original_price = excluded.original_price,
  discount_percent = excluded.discount_percent,
  image = excluded.image,
  inclusions = excluded.inclusions,
  popular_for = excluded.popular_for,
  recommended_venue = excluded.recommended_venue,
  setup_hours = excluded.setup_hours,
  updated_at = now();\n\n`;
}

// 4. Service Areas
sql += `-- ==============================================================================
-- 4. SEED SERVICE AREAS (${SERVICE_AREAS_DATA.length})
-- ==============================================================================\n`;
for (const area of SERVICE_AREAS_DATA) {
  sql += `insert into public.service_areas (
  id, slug, name, state, tagline, description, serviced_pin_codes,
  estimated_lead_hours, standard_delivery_fee, popular_highlights, landmarks, faqs
) values (
  ${sqlText(area.id)},
  ${sqlText(area.slug)},
  ${sqlText(area.name)},
  ${sqlText(area.state)},
  ${sqlText(area.tagline)},
  ${sqlText(area.description)},
  ${sqlTextArray(area.servicedPinCodes)},
  ${sqlNumber(area.estimatedLeadHours, 4)},
  ${sqlNumber(area.standardDeliveryFee, 0)},
  ${sqlTextArray(area.popularHighlights)},
  ${sqlTextArray(area.landmarks)},
  ${sqlJson(area.faqs || [], [])}
)
on conflict (id) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  serviced_pin_codes = excluded.serviced_pin_codes,
  estimated_lead_hours = excluded.estimated_lead_hours,
  popular_highlights = excluded.popular_highlights,
  landmarks = excluded.landmarks,
  faqs = excluded.faqs;\n\n`;
}

const outputPath = path.join(__dirname, '..', 'supabase', 'seed.sql');
fs.writeFileSync(outputPath, sql, 'utf8');
console.log('Successfully generated supabase/seed.sql');
