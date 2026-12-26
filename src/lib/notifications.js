/**
 * Browser & Android PWA Notification Engine.
 * Handles permission state, service-worker registration, and gentle local reminders.
 */

export const NOTIFICATION_STORAGE_KEY = "carpediem_notifications";

const DEFAULT_PREFS = {
  enabled: false,
  morningTime: "09:00",
  eveningTime: "20:00",
  lastMorningSent: "",
  lastEveningSent: "",
};

export function getNotificationSupport() {
  if (typeof window === "undefined") return "unsupported";
  if (typeof window.CarpeDiemNative?.hasNotificationPermission === "function") {
    return window.CarpeDiemNative.hasNotificationPermission() ? "granted" : "default";
  }
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission; // "granted" | "denied" | "default"
}

export function getNotificationPrefs() {
  if (typeof window === "undefined") return { ...DEFAULT_PREFS };
  try {
    const raw = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveNotificationPrefs(prefs) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify({ ...getNotificationPrefs(), ...prefs }));
  } catch {}
}

export async function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  // Never register the service worker during local development OR inside the native
  // Android APK (where all assets are already served locally from assets/www).
  if (process.env.NODE_ENV !== "production" || typeof window.CarpeDiemNative !== "undefined") {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith("carpediem-")).map((k) => caches.delete(k)));
      }
    } catch {}
    return null;
  }
  try {
    return await navigator.serviceWorker.register("/sw.js");
  } catch {
    return null;
  }
}

export async function requestNotificationPermission() {
  if (typeof window === "undefined") return "unsupported";
  if (typeof window.CarpeDiemNative?.requestNotificationPermission === "function") {
    try {
      const granted = window.CarpeDiemNative.requestNotificationPermission();
      saveNotificationPrefs({ enabled: true });
      return granted ? "granted" : "default";
    } catch {
      return "default";
    }
  }
  if (!("Notification" in window)) return "unsupported";
  try {
    const result = await Notification.requestPermission();
    if (result === "granted") {
      saveNotificationPrefs({ enabled: true });
      await registerServiceWorker();
    }
    return result;
  } catch {
    return "denied";
  }
}

export async function sendLocalNotification(title, body, tag = "carpediem-reminder") {
  if (typeof window === "undefined") return false;
  if (typeof window.CarpeDiemNative?.showNotification === "function") {
    try {
      window.CarpeDiemNative.showNotification(String(title || "CarpeDiem"), String(body || ""));
      return true;
    } catch {
      return false;
    }
  }
  if (!("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  const options = {
    body,
    icon: "/icon-192.png",
    badge: "/favicon.png",
    tag,
    renotify: false,
    data: { url: "/" },
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

export function checkScheduledReminders(tasks = []) {
  if (typeof window === "undefined" || getNotificationSupport() !== "granted") return;
  const prefs = getNotificationPrefs();
  if (!prefs.enabled) return;

  const now = new Date();
  const todayStr = now.toLocaleDateString("en-CA");
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const coolingCount = tasks.filter(
    (t) => t.type === "streak" && !t.completedInCurrentPeriod && t.graceUsed && (t.streakCount || 0) > 0
  ).length;

  const dailyPending = tasks.filter(
    (t) => (t.frequency || "daily") === "daily" && (t.type === "streak" ? !t.completedInCurrentPeriod : t.status === "pending")
  ).length;

  if (currentHHMM >= prefs.morningTime && prefs.lastMorningSent !== todayStr) {
    saveNotificationPrefs({ lastMorningSent: todayStr });
    const body =
      coolingCount > 0
        ? `${coolingCount} streak${coolingCount === 1 ? "" : "s"} saved by your Grace Buffer. One quick win keeps it going.`
        : dailyPending > 0
          ? `${dailyPending} quiet quest${dailyPending === 1 ? "" : "s"} waiting for today.`
          : "CheezWhiz has the lantern lit. Ready to plan one small win today?";
    sendLocalNotification("Good morning from CheezWhiz", body, "carpediem-morning");
  } else if (currentHHMM >= prefs.eveningTime && prefs.lastEveningSent !== todayStr && dailyPending > 0) {
    saveNotificationPrefs({ lastEveningSent: todayStr });
    sendLocalNotification(
      "Evening check-in",
      `${dailyPending} quest${dailyPending === 1 ? "" : "s"} left. Finish one small one or rest easy until tomorrow.`,
      "carpediem-evening"
    );
  }
}
