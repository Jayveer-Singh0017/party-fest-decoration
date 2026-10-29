const { describe, it } = require('node:test');
const assert = require('node:assert');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read credentials from .env
const envPath = path.join(__dirname, '..', '.env');
let supabaseUrl = '';
let supabaseKey = '';

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('VITE_SUPABASE_URL=')) {
      supabaseUrl = trimmed.split('=')[1].trim();
    }
    if (trimmed.startsWith('VITE_SUPABASE_PUBLISHABLE_KEY=')) {
      supabaseKey = trimmed.split('=')[1].trim();
    }
  });
}

// Clean URL in case
supabaseUrl = supabaseUrl.replace(/^(https?:\/\/)+/i, 'https://').replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

describe('Live Supabase Integration Verification', () => {
  it('connects to Supabase with valid publishable key and fetches public catalog without error', async () => {
    assert.ok(supabaseUrl, 'Supabase URL must be configured');
    assert.ok(supabaseKey, 'Supabase Key must be configured');

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: products, error: prodErr } = await supabase.from('products').select('id, title, current_price').limit(5);
    assert.strictEqual(prodErr, null, 'Public products fetch should have no error');
    assert.ok(Array.isArray(products) && products.length > 0, 'Catalog should return products');

    const { data: categories, error: catErr } = await supabase.from('categories').select('id, name').limit(5);
    assert.strictEqual(catErr, null, 'Public categories fetch should have no error');
    assert.ok(Array.isArray(categories) && categories.length > 0, 'Catalog should return categories');
  });

  it('allows anonymous insertion into contact_messages table without TypeError: Failed to fetch', async () => {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const testId = 'MSG-TEST-' + Date.now();
    const { error } = await supabase.from('contact_messages').insert([{
      id: testId,
      name: 'Automated Test Visitor',
      phone: '9988776655',
      email: 'test@partyfest.com',
      occasion: 'Birthday Celebration',
      message: 'Automated verification test inquiry',
      status: 'NEW',
      created_at: new Date().toISOString(),
    }]);
    assert.strictEqual(error, null, 'Public contact submission should succeed without error');
  });

  it('allows anonymous insertion into inquiries table without TypeError: Failed to fetch', async () => {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const testId = 'INQ-TEST-' + Date.now();
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const { error } = await supabase.from('inquiries').insert([{
      id: testId,
      created_at: new Date().toISOString(),
      customer_name: 'Automated Test Client',
      customer_phone: '9988776655',
      customer_email: 'test@partyfest.com',
      pin_code: '110059',
      service_area_name: 'Delhi NCR',
      address: 'Test Venue Address',
      event_date: tomorrow,
      time_slot: '03:00 PM – 06:00 PM',
      product_id: null,
      product_title: 'Test Verification Setup',
      product_price: 2999,
      total_estimated_amount: 2999,
      status: 'PENDING_CONFIRMATION',
    }]);
    assert.strictEqual(error, null, 'Public booking inquiry should succeed without error');
  });

  it('enforces RLS: anonymous clients cannot read all customer inquiries', async () => {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase.from('inquiries').select('*');
    // RLS policy permits select only for is_admin() or auth.uid() = user_id
    assert.strictEqual(error, null);
    assert.strictEqual(data.length, 0, 'Anonymous users should not be able to read customer inquiries');
  });

  it('enforces RLS: anonymous clients cannot mutate catalog products', async () => {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { error } = await supabase.from('products').upsert([{
      id: 'prod-hacked-item',
      slug: 'hacked-item',
      title: 'Unauthorized Item',
      current_price: 100,
      original_price: 100,
      primary_image: '/images/hero.png',
    }]);
    assert.ok(error, 'Anonymous product mutation must be rejected by RLS');
    assert.strictEqual(error.code, '42501', 'Error code should be 42501 (RLS violation)');
  });
});

