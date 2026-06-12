import { readStoredJson, writeStoredJson } from "./config.js";
import { requireSupabase, supabase, appDb } from "./supabaseClient.js";

const PLAYER_KEY = "player-profile";

function cleanPlayerName(value) {
  const name = String(value || "").trim().replace(/\s+/g, " ");
  if (!name) return "Road scout";
  return name.slice(0, 42);
}

export function getRememberedPlayerName() {
  const stored = readStoredJson(PLAYER_KEY, null);
  return stored && stored.name ? stored.name : "";
}

export async function getSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error("Could not read the current player session.");
  return data.session;
}

export async function ensureAnonymousPlayer(playerName) {
  requireSupabase();
  const displayName = cleanPlayerName(playerName);
  let session = await getSession();

  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) {
      throw new Error("Could not start a guest player session.");
    }
    session = data.session;
  }

  const user = session.user;
  const { error } = await appDb.from("profiles").upsert(
    {
      id: user.id,
      display_name: displayName,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) {
    throw new Error("Could not save the player profile.");
  }

  writeStoredJson(PLAYER_KEY, { name: displayName });
  return { user, displayName };
}

export async function refreshProfile() {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await appDb
    .from("profiles")
    .select("id, display_name, last_seen_at")
    .eq("id", session.user.id)
    .maybeSingle();
  if (error) throw new Error("Could not refresh the player profile.");
  return data;
}
