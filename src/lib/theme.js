"use client";

import { isAndroidApp } from "./platform";

export const THEME_STORAGE_KEY = "carpediem-theme";

/**
 * Default theme preference:
 * - Android APK: "system" (follows device dark/light mode)
 * - Web: "dark"
 */
export function getDefaultTheme() {
  return isAndroidApp() ? "system" : "dark";
}

/**
 * Reads saved theme preference ("system" | "light" | "dark").
 */
export function getSavedTheme() {
  if (typeof window === "undefined") return "dark";
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "light" || val === "dark" || val === "system") return val;
  } catch {
    // Ignore storage errors
  }
  return getDefaultTheme();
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
