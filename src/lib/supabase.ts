import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Sanitizes Supabase URLs to prevent fatal DNS/fetch errors caused by:
 * - Accidental duplicate protocol prefixes (e.g. https://https://)
 * - Trailing REST endpoints (e.g. /rest/v1 or /rest/v1/)
 * - Trailing slashes or whitespace
 */
export const sanitizeSupabaseUrl = (url: string): string => {
  if (!url) return '';
  let cleaned = url.trim();
  if (!cleaned) return '';
  // Normalize repeated protocols (e.g. https://https:// -> https://)
  cleaned = cleaned.replace(/^(https?:\/\/)+/i, 'https://');
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  // Strip trailing REST endpoints and trailing slashes
  cleaned = cleaned.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  return cleaned;
};

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
export const supabaseUrl = sanitizeSupabaseUrl(rawSupabaseUrl);

export const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

// Evaluates true only if real credentials have been provided
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseKey.includes('your-supabase-publishable')
);

// Safe fallback placeholder to prevent Vite build/init runtime errors when env vars are unset
const fallbackUrl = 'https://placeholder-project.supabase.co';
const fallbackKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder';

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? supabaseUrl : fallbackUrl,
  isSupabaseConfigured ? supabaseKey : fallbackKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
