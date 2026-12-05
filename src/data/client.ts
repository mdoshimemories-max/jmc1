import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Null when the project's database connection isn't configured; data layers
// fall back to the bundled mock data in that case.
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export const isDbConfigured = supabase !== null;

/**
 * Runs a Supabase query, falling back to bundled mock data when the database
 * isn't configured or the query fails. `run` must go through the client
 * passed in (so the null case never reaches it).
 */
export async function execute<T>(
  run: (client: SupabaseClient) => Promise<T>,
  fallback: T,
): Promise<T> {
  if (!supabase) return fallback;
  try {
    return await run(supabase);
  } catch (err) {
    console.warn('[jmc] Database query failed, using bundled data instead.', err);
    return fallback;
  }
}
