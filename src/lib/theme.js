"use client";

export const THEME_STORAGE_KEY = "carpediem-theme";

/**
 * Reads saved theme preference ("system" | "light" | "dark").
 * Defaults to "system" so the app follows the device's appearance.
 */
export function getSavedTheme() {
  if (typeof window === "undefined") return "system";
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "light" || val === "dark" || val === "system") return val;
  } catch {
    // Ignore storage errors
  }
  return "system";
}

/**
 * Resolves a preference ("system" | "light" | "dark") to "light" or "dark".
 */
export function resolveTheme(pref = "system") {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window === "undefined") return "dark";

  try {
    if (typeof window.CarpeDiemNative?.isSystemDarkMode === "function") {
      return window.CarpeDiemNative.isSystemDarkMode() ? "dark" : "light";
    }
  } catch {
    // Fall back to matchMedia
  }

  if (typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "dark";
}

/**
 * Applies the selected theme to <html> and syncs Android native system bars.
 */
export function applyTheme(pref = "system") {
  if (typeof window === "undefined") return "dark";
  const resolved = resolveTheme(pref);
  document.documentElement.setAttribute("data-theme", resolved);

  try {
    if (typeof window.CarpeDiemNative?.setSystemBarTheme === "function") {
      window.CarpeDiemNative.setSystemBarTheme(resolved === "dark");
    }
  } catch {
    // Ignore bridge errors
  }
  return resolved;
}

/**
 * Persists and immediately applies a theme preference on Android.
 */
export function setThemePreference(pref) {
  const valid = pref === "light" || pref === "dark" || pref === "system" ? pref : "system";
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, valid);
  } catch {
    // Ignore storage errors
  }
  return applyTheme(valid);
}
