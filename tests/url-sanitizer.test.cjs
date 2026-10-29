const { describe, it } = require('node:test');
const assert = require('node:assert');

// Mirrors sanitizeSupabaseUrl from src/lib/supabase.ts
const sanitizeSupabaseUrl = (url) => {
  if (!url) return '';
  let cleaned = url.trim();
  if (!cleaned) return '';
  cleaned = cleaned.replace(/^(https?:\/\/)+/i, 'https://');
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  cleaned = cleaned.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  return cleaned;
};

describe('Supabase URL Sanitizer & Config Resilience', () => {
  it('corrects duplicate https:// protocol prefix', () => {
    const raw = 'https://https://vpwjjjbritqybrlgogys.supabase.co/rest/v1/';
    const result = sanitizeSupabaseUrl(raw);
    assert.strictEqual(result, 'https://vpwjjjbritqybrlgogys.supabase.co');
  });

  it('removes trailing /rest/v1 and trailing slashes', () => {
    const raw = 'https://myproject.supabase.co/rest/v1';
    assert.strictEqual(sanitizeSupabaseUrl(raw), 'https://myproject.supabase.co');

    const rawSlash = 'https://myproject.supabase.co/';
    assert.strictEqual(sanitizeSupabaseUrl(rawSlash), 'https://myproject.supabase.co');
  });

  it('prepends https:// if protocol is missing', () => {
    const raw = 'vpwjjjbritqybrlgogys.supabase.co';
    assert.strictEqual(sanitizeSupabaseUrl(raw), 'https://vpwjjjbritqybrlgogys.supabase.co');
  });

  it('handles empty or whitespace strings safely', () => {
    assert.strictEqual(sanitizeSupabaseUrl(''), '');
    assert.strictEqual(sanitizeSupabaseUrl('   '), '');
  });
});
