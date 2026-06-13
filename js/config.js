export const APP_CONFIG = Object.freeze({
  appId: "app689",
  appName: "Bilbingo Europa",
  schema: "app689_bilbingo_europa",
  defaultGameTitle: "European road trip",
  boardSize: 5,
  boardSizes: [4, 5],
  themes: ["light", "dark", "crazy"],
  languages: ["en", "sv"],
});

export const runtimeConfig = window.__POLYMAI_SUPABASE_CONFIG__;

export function getRuntimeConfig() {
  if (!runtimeConfig || !runtimeConfig.url || !runtimeConfig.anonKey) {
    throw new Error("Runtime configuration is missing.");
  }
  return runtimeConfig;
}

export function appStorageKey(suffix) {
  const config = getRuntimeConfig();
  return `${config.appStoragePrefix}${suffix}`;
}

export function readStoredJson(suffix, fallback = null) {
  try {
    const raw = window.localStorage.getItem(appStorageKey(suffix));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredJson(suffix, value) {
  window.localStorage.setItem(appStorageKey(suffix), JSON.stringify(value));
}

export function removeStored(suffix) {
  window.localStorage.removeItem(appStorageKey(suffix));
}

export function getStoredTheme() {
  const stored = readStoredJson("theme", "light");
  return APP_CONFIG.themes.includes(stored) ? stored : "light";
}

export function setStoredTheme(theme) {
  const next = APP_CONFIG.themes.includes(theme) ? theme : "light";
  writeStoredJson("theme", next);
  return next;
}

export function getStoredLanguage() {
  const stored = readStoredJson("language", "en");
  return APP_CONFIG.languages.includes(stored) ? stored : "en";
}

export function setStoredLanguage(language) {
  const next = APP_CONFIG.languages.includes(language) ? language : "en";
  writeStoredJson("language", next);
  return next;
}

function isLocalHost(hostname) {
  return /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(hostname);
}

export function buildAppUrl(hash = "") {
  const config = getRuntimeConfig();
  const currentUrl = new URL(window.location.href);
  let base = `${currentUrl.origin}${currentUrl.pathname}`;

  if (!isLocalHost(currentUrl.hostname) && config.siteUrl) {
    try {
      const configured = new URL(config.siteUrl, window.location.href);
      base = `${configured.origin}${configured.pathname}`;
    } catch {
      base = `${currentUrl.origin}${currentUrl.pathname}`;
    }
  }

  return `${base}${hash}`;
}
