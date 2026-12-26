/**
 * Gentle tactile feedback helpers for Android devices.
 * Safely no-ops on browsers/devices without Vibration API support or when disabled.
 */
export function isHapticsEnabled() {
  if (typeof window === "undefined") return false;
  const pref = localStorage.getItem("carpediem_haptics");
  return pref !== "off";
}

export function setHapticsEnabled(enabled) {
  if (typeof window === "undefined") return;
  localStorage.setItem("carpediem_haptics", enabled ? "on" : "off");
}

function vibrate(pattern) {
  if (typeof window === "undefined") return;
  if (!isHapticsEnabled()) return;
  try {
    // Prefer native Android vibrator bridge inside the APK for crisp feedback
    if (typeof window.CarpeDiemNative?.vibrate === "function") {
      const ms = Array.isArray(pattern) ? pattern[0] || 18 : pattern || 14;
      window.CarpeDiemNative.vibrate(ms);
      return;
    }
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {}
}

export const haptics = {
  tap: () => vibrate(12),
  complete: () => vibrate([14, 40, 22]),
  undo: () => vibrate(18),
  celebrate: () => vibrate([20, 50, 20, 50, 36]),
  focusDone: () => vibrate([30, 80, 30]),
};

/**
 * Optional soft bell chime for Focus Timer completion.
 */
export function playGentleChime() {
  if (typeof window === "undefined") return;
  const soundPref = localStorage.getItem("carpediem_sound");
  if (soundPref === "off") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 1);
    });
  } catch {}
}
