import { createClient } from '@supabase/supabase-js';

const demoMode = import.meta.env.VITE_DEMO_MODE?.trim().toLowerCase() !== 'false';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

function isValidSupabaseUrl(value: string) {
  try {
    const url = new URL(value);
    const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    return (url.protocol === 'https:' || (url.protocol === 'http:' && isLocalhost))
      && !url.username
      && !url.password;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = !demoMode && Boolean(supabaseAnonKey) && isValidSupabaseUrl(supabaseUrl);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
