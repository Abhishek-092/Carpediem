"use client";

import { useSyncExternalStore } from "react";

/**
 * Returns true when running inside the native CarpeDiem Android APK WebView.
 */
export function isAndroidApp() {
  return typeof window !== "undefined" && typeof window.CarpeDiemNative !== "undefined";
}

const subscribeNoop = () => () => {};

/**
 * Hydration-safe hook that returns true inside the native Android APK WebView
 * and false on Web/SSR. Reads synchronously on client navigations via
 * useSyncExternalStore so the Android bottom bar never flashes the Web layout
 * when switching tabs.
 */
export function useIsAndroidApp() {
  return useSyncExternalStore(
    subscribeNoop,
    isAndroidApp,
    () => false
  );
}
