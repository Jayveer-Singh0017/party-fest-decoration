// Node.js script to safely seed or sync catalog data into Supabase
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

// Load .env file if present
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx > -1) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (key && val) process.env[key] = val;
      }
    }
  });
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your-project-id')) {
  console.error('❌ Error: Supabase credentials not found in .env');
  console.error('Please configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env before running this script.');
  console.error('Alternatively, copy and run supabase/seed.sql directly inside your Supabase SQL Editor.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Ingest catalogData.ts
const catalogFilePath = path.join(__dirname, '..', 'src', 'data', 'catalogData.ts');
const catalogSource = fs.readFileSync(catalogFilePath, 'utf8');
const result = ts.transpileModule(catalogSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const sandboxModule = { exports: {} };
const evalFn = new Function('module', 'exports', 'require', result.outputText);
evalFn(sandboxModule, sandboxModule.exports, require);
const { CATEGORIES, PRODUCTS, CELEBRATION_PACKAGES, SERVICE_AREAS_DATA } = sandboxModule.exports;

async function runSeed() {
  console.log(`Connecting to: ${supabaseUrl}`);

  // 1. Seed Categories
  console.log(`\n📦 Seeding ${CATEGORIES.length} Categories...`);
  const catRows = CATEGORIES.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    short_description: c.shortDescription,
    description: c.description,
    banner_image: c.bannerImage,
    icon_name: c.iconName,
    product_count: c.productCount,
    is_featured: c.isFeatured ?? false,
    meta_title: c.metaTitle,
    meta_description: c.metaDescription,
  }));
  const { error: catErr } = await supabase.from('categories').upsert(catRows, { onConflict: 'id' });
  if (catErr) console.error('Categories error:', catErr.message);
  else console.log(`✓ ${CATEGORIES.length} Categories synced successfully.`);

  // 2. Seed Products
  console.log(`\n🎈 Seeding ${PRODUCTS.length} Products...`);
  const prodRows = PRODUCTS.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    short_description: p.shortDescription,
    full_description: p.fullDescription,
    category_id: p.categoryId,
    category_slug: p.categorySlug,
    category_name: p.categoryName,
    current_price: p.currentPrice,
    original_price: p.originalPrice,
    discount_percent: p.discountPercent || 0,
    is_popular: p.isPopular ?? false,
    is_featured: p.isFeatured ?? false,
    is_bestseller: p.isBestseller ?? false,
    is_customizable: p.isCustomizable !== false,
    primary_image: p.primaryImage,
    gallery_images: p.galleryImages || [],
    inclusions: p.inclusions || [],
    specifications: p.specifications || {},
    setup_time: p.setupTime || '2 Hours',
    balloon_colors: p.balloonColors || [],
    service_areas: p.serviceAreas || [],
    tags: p.tags || [],
    rating: p.rating || 5.0,
    reviews_count: p.reviewsCount || 1,
    is_active: p.isActive !== false,
    is_archived: p.isArchived ?? false,
    image_alt_text: p.imageAltText || '',
  }));
  const { error: prodErr } = await supabase.from('products').upsert(prodRows, { onConflict: 'id' });
  if (prodErr) console.error('Products error:', prodErr.message);
  else console.log(`✓ ${PRODUCTS.length} Products synced successfully.`);

  // 3. Seed Packages
  console.log(`\n🎁 Seeding ${CELEBRATION_PACKAGES.length} Celebration Packages...`);
  const pkgRows = CELEBRATION_PACKAGES.map((pkg) => ({
    id: pkg.id,
    slug: pkg.slug,
    name: pkg.name,
    tier: pkg.tier,
    tagline: pkg.tagline,
    description: pkg.description,
    price: pkg.price,
    original_price: pkg.originalPrice,
    discount_percent: pkg.discountPercent || 0,
    image: pkg.image,
    inclusions: pkg.inclusions || [],
    popular_for: pkg.popularFor || [],
    recommended_venue: pkg.recommendedVenue || '',
    setup_hours: pkg.setupHours || '2-3 Hours',
    is_bestseller: pkg.isBestseller ?? false,
  }));
  const { error: pkgErr } = await supabase.from('packages').upsert(pkgRows, { onConflict: 'id' });
  if (pkgErr) console.error('Packages error:', pkgErr.message);
  else console.log(`✓ ${CELEBRATION_PACKAGES.length} Packages synced successfully.`);

  // 4. Seed Service Areas
  console.log(`\n📍 Seeding ${SERVICE_AREAS_DATA.length} Service Areas...`);
  const areaRows = SERVICE_AREAS_DATA.map((area) => ({
    id: area.id,
    slug: area.slug,
    name: area.name,
    state: area.state,
    tagline: area.tagline,
    description: area.description,
    serviced_pin_codes: area.servicedPinCodes || [],
    estimated_lead_hours: area.estimatedLeadHours || 4,
    standard_delivery_fee: area.standardDeliveryFee || 0,
    popular_highlights: area.popularHighlights || [],
    landmarks: area.landmarks || [],
    faqs: area.faqs || [],
  }));
  const { error: areaErr } = await supabase.from('service_areas').upsert(areaRows, { onConflict: 'id' });
  if (areaErr) console.error('Service Areas error:', areaErr.message);
  else console.log(`✓ ${SERVICE_AREAS_DATA.length} Service Areas synced successfully.`);

  console.log('\n✨ Database seed completed successfully!');
}

runSeed().catch((err) => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
