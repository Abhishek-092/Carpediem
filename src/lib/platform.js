"use client";

import { useState, useEffect } from "react";

/**
 * Returns true when running inside the native CarpeDiem Android APK WebView.
 */
export function isAndroidApp() {
  return typeof window !== "undefined" && typeof window.CarpeDiemNative !== "undefined";
}

/**
 * Hydration-safe hook that returns true inside the native Android APK WebView
 * and false on Web/SSR so Web stays 100% unchanged.
 */
export function useIsAndroidApp() {
  const [android, setAndroid] = useState(false);
  useEffect(() => {
    setAndroid(isAndroidApp());
  }, []);
  return android;
}
