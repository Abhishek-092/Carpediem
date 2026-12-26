"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/notifications";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600&family=Cinzel:wght@600;700&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    registerServiceWorker();

    // Load Google Fonts non-blocking after hydration (never blocks first paint or Android APK).
    if (
      typeof window !== "undefined" &&
      typeof window.CarpeDiemNative === "undefined" &&
      navigator.onLine !== false &&
      !document.querySelector("link[data-carpediem-fonts]")
    ) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = GOOGLE_FONTS_HREF;
      link.setAttribute("data-carpediem-fonts", "true");
      document.head.appendChild(link);
    }
  }, []);
  return null;
}
