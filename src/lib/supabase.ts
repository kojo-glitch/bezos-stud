import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

function getConfigurationError(url: string, key: string): string | null {
  const missing: string[] = [];
  if (!url || url.includes('your-project')) {
    missing.push('VITE_SUPABASE_URL');
  }
  if (!key || key.includes('your-anon-key')) {
    missing.push('VITE_SUPABASE_ANON_KEY');
  }
  if (missing.length > 0) {
    return `Missing Supabase environment variable${missing.length > 1 ? 's' : ''}: ${missing.join(' and ')}. Add ${missing.length > 1 ? 'them' : 'it'} to your .env file and restart the app.`;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'Invalid VITE_SUPABASE_URL: must start with https:// or http://.';
    }
  } catch {
    return 'Invalid VITE_SUPABASE_URL: must be a valid URL.';
  }

  return null;
}

export const supabaseConfigError = getConfigurationError(rawUrl, rawAnonKey);
export const isSupabaseConfigured = supabaseConfigError === null;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      supabaseConfigError ??
        'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }
  return supabase;
}
