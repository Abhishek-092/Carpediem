"use client";

import { Lock } from "lucide-react";

/**
 * Distinct RPG achievement medals tailored by category and tier.
 * Replaces repetitive single trophy icons with Bronze/Silver/Gold/Mythic emblems.
 */
export default function AchievementMedal({ category = "Milestones", tier = 1, unlocked = false, size = 38 }) {
  if (!unlocked) {
    return (
      <div
        className="rounded-xl bg-surface-raised border border-line flex items-center justify-center text-text-muted shrink-0"
        style={{ width: size, height: size }}
      >
        <Lock size={Math.max(13, Math.round(size * 0.36))} />
      </div>
    );
  }

  // Distinct metal palette by tier
  const metal =
    tier >= 6
      ? { rim: "#F4C25B", fill: "#3B2D12", icon: "#FFF2C6" } // Radiant Gold
      : tier >= 4
        ? { rim: "#D99B32", fill: "#2E2412", icon: "#F8D47C" } // Antique Gold
        : tier >= 2
          ? { rim: "#9FB0C4", fill: "#1F2630", icon: "#E3EBF4" } // Silver
          : { rim: "#C48454", fill: "#2B1E17", icon: "#F0C9A8" }; // Bronze

  const ribbon =
    category === "Rhythm"
      ? "#D9773A"
      : category === "Resilience"
        ? "#5BA87E"
        : category === "Reflection"
          ? "#5A8AC2"
          : category === "Journey"
            ? "#E5A93B"
            : "#8E75C4";

  return (
    <div
      className="inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${category} medal tier ${tier}`}
    >
      <svg viewBox="0 0 44 44" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dual Medal Ribbon */}
        <path d="M15 2 L20 2 L22 14 L15 14 Z" fill={ribbon} fillOpacity="0.88" />
        <path d="M29 2 L24 2 L22 14 L29 14 Z" fill={ribbon} fillOpacity="0.68" />

        {/* Distinct outer shape per category */}
        {category === "Resilience" ? (
          /* Shield Medal */
          <path
            d="M22 10 L35 14 L34 26 Q32 36 22 41 Q12 36 10 26 L9 14 Z"
            fill={metal.fill}
            stroke={metal.rim}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : category === "Milestones" ? (
          /* Hexagonal Crest Medal */
          <path
            d="M22 9 L35 16 L35 31 L22 39 L9 31 L9 16 Z"
            fill={metal.fill}
            stroke={metal.rim}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : category === "Rhythm" ? (
          /* Sunburst Octagon Medal */
          <circle cx="22" cy="25" r="14.5" fill={metal.fill} stroke={metal.rim} strokeWidth="2.2" strokeDasharray="3 2" />
        ) : (
          /* Classic Circular Medallion */
          <circle cx="22" cy="25" r="14.5" fill={metal.fill} stroke={metal.rim} strokeWidth="2.2" />
        )}

        {/* Inner emblem glyph */}
        {category === "Journey" && (
          <path d="M22 16 L24.6 22.4 L31 25 L24.6 27.6 L22 34 L19.4 27.6 L13 25 L19.4 22.4 Z" fill={metal.icon} />
        )}
        {category === "Rhythm" && (
          <path d="M22 16 C25 20 28 23 28 27 C28 30.8 25.3 33.5 22 33.5 C18.7 33.5 16 30.8 16 27 C16 24.4 17.6 22.3 19.2 21 C19.5 23 20.6 24 21 24 C20 21 21 18.2 22 16 Z" fill={metal.icon} />
        )}
        {category === "Resilience" && (
          <path d="M22 18 L28 21 L27 27 Q25 32 22 34 Q19 32 17 27 L16 21 Z" fill={metal.icon} fillOpacity="0.9" />
        )}
        {category === "Reflection" && (
          <path d="M25 18 C20.5 18 17 21.5 17 25.8 C17 30 20.5 33.3 25 33.3 C26.6 33.3 28 32.8 29.2 31.9 C27 31.4 25.3 29.2 25.3 26.2 C25.3 23.2 26.8 20.8 29 19.8 C27.9 18.7 26.5 18 25 18 Z" fill={metal.icon} />
        )}
        {category === "Milestones" && (
          <path d="M15 30 L16 21 L19.5 24 L22 18 L24.5 24 L28 21 L29 30 Z" fill={metal.icon} strokeLinejoin="round" />
        )}
      </svg>
    </div>
  );
}
