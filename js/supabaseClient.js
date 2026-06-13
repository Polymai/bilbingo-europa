import { APP_CONFIG, getRuntimeConfig } from "./config.js";

const runtime = getRuntimeConfig();
const createClient = window.supabase && window.supabase.createClient;

export const supabase = createClient
  ? createClient(runtime.url, runtime.anonKey, {
      auth: {
        storageKey: runtime.authStorageKey,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const appDb = supabase ? supabase.schema(APP_CONFIG.schema) : null;

export function requireSupabase() {
  if (!supabase || !appDb) {
    throw new Error("Game services are not available yet. Reload the page and try again.");
  }
  return { supabase, appDb };
}
