"use client";

/**
 * Illustrated SVG artwork for every equipment/ornament item in Shop & Inventory.
 * Each item has bespoke shading, highlights, and a distinct silhouette matching
 * what renders directly on the HeroAvatar.
 */
export default function EquipmentArt({ itemId, size = 72, className = "" }) {
  const uid = `eq-${itemId}`;

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-surface-dim border border-line shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 80 80" width={size - 12} height={size - 12} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9DC8A" />
            <stop offset="50%" stopColor="#D99B32" />
            <stop offset="100%" stopColor="#8F5F14" />
          </linearGradient>
          <linearGradient id={`${uid}-rust`} x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#B84B32" />
            <stop offset="100%" stopColor="#521D15" />
          </linearGradient>
          <linearGradient id={`${uid}-phoenix`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#E06234" />
            <stop offset="60%" stopColor="#9C2E1A" />
            <stop offset="100%" stopColor="#4F150C" />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF0BA" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#E5A93B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {itemId === "emberweave_mantle" && (
          <g>
            <path d="M26 16 Q40 24 54 16 L66 64 Q40 72 14 64 Z" fill={`url(#${uid}-rust)`} stroke="#E5A93B" strokeWidth="1.6" />
            <path d="M32 22 L28 63" stroke="#2D100C" strokeOpacity="0.5" strokeWidth="2.5" />
            <path d="M48 22 L52 63" stroke="#2D100C" strokeOpacity="0.45" strokeWidth="2.5" />
            <rect x="33" y="13" width="14" height="6" rx="2" fill={`url(#${uid}-gold)`} />
          </g>
        )}

        {itemId === "phoenix_shroud" && (
          <g>
            <circle cx="40" cy="40" r="28" fill={`url(#${uid}-glow)`} opacity="0.45" />
            <path d="M24 22 L8 14 L18 34 Z" fill={`url(#${uid}-gold)`} />
            <path d="M56 22 L72 14 L62 34 Z" fill={`url(#${uid}-gold)`} />
            <path d="M24 18 Q40 28 56 18 L68 65 Q40 74 12 65 Z" fill={`url(#${uid}-phoenix)`} stroke="#F6CA64" strokeWidth="1.8" />
            <path d="M40 26 L44 40 L40 52 L36 40 Z" fill={`url(#${uid}-gold)`} />
          </g>
        )}

        {itemId === "scholars_circlet" && (
          <g>
            <path d="M12 46 Q40 24 68 46 Q40 36 12 46 Z" fill={`url(#${uid}-gold)`} stroke="#593B0E" strokeWidth="1" />
            <path d="M40 21 L49 34 L40 46 L31 34 Z" fill="#6C94B8" stroke="#E8F1FA" strokeWidth="1.2" />
            <path d="M36 33 L40 26 L41 34 Z" fill="#FFFFFF" fillOpacity="0.65" />
          </g>
        )}

        {itemId === "astral_crown" && (
          <g>
            <circle cx="40" cy="36" r="24" fill={`url(#${uid}-glow)`} opacity="0.4" />
            <path
              d="M12 56 L16 26 L29 40 L40 16 L51 40 L64 26 L68 56 Q40 62 12 56 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#FFF4D0"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="44" r="5" fill="#FFF7DC" stroke="#8F5F14" strokeWidth="1" />
            <circle cx="24" cy="48" r="2.6" fill="#6C94B8" />
            <circle cx="56" cy="48" r="2.6" fill="#6C94B8" />
          </g>
        )}

        {itemId === "brass_hourglass" && (
          <g>
            <rect x="20" y="12" width="40" height="7" rx="2.5" fill={`url(#${uid}-gold)`} stroke="#54380C" strokeWidth="1" />
            <rect x="20" y="61" width="40" height="7" rx="2.5" fill={`url(#${uid}-gold)`} stroke="#54380C" strokeWidth="1" />
            <line x1="25" y1="19" x2="25" y2="61" stroke="#B68A3E" strokeWidth="2.2" />
            <line x1="55" y1="19" x2="55" y2="61" stroke="#B68A3E" strokeWidth="2.2" />
            <path d="M29 19 L51 19 L43 40 L51 61 L29 61 L37 40 Z" fill="#E8F1FA" fillOpacity="0.18" stroke="#C9A25C" strokeWidth="1.3" />
            <path d="M33 26 L47 26 L40 37 Z" fill="#E5A93B" />
            <path d="M31 60 L49 60 L40 46 Z" fill="#F4C25B" />
          </g>
        )}

        {itemId === "chronos_astrolabe" && (
          <g>
            <circle cx="40" cy="40" r="28" fill={`url(#${uid}-glow)`} opacity="0.35" />
            <circle cx="40" cy="40" r="24" stroke={`url(#${uid}-gold)`} strokeWidth="2.6" />
            <ellipse cx="40" cy="40" rx="24" ry="10" stroke="#F4C25B" strokeWidth="1.8" />
            <ellipse cx="40" cy="40" rx="10" ry="24" stroke="#C9A25C" strokeWidth="1.8" />
            <circle cx="40" cy="40" r="6" fill="#FFF4CF" stroke="#8F5F14" strokeWidth="1.2" />
          </g>
        )}

        {itemId === "wayfarer_compass" && (
          <g>
            <circle cx="40" cy="40" r="24" fill="#20262B" stroke={`url(#${uid}-gold)`} strokeWidth="3.5" />
            <circle cx="40" cy="40" r="18" fill="#17211F" stroke="#5BA87E" strokeOpacity="0.4" strokeWidth="1.2" />
            <path d="M40 20 L46 40 L40 60 L34 40 Z" fill="#5BA87E" />
            <path d="M40 20 L46 40 L40 40 Z" fill="#E5A93B" />
            <circle cx="40" cy="40" r="3.4" fill="#F4C25B" />
          </g>
        )}

        {itemId === "hearthstone_lantern" && (
          <g>
            <circle cx="40" cy="42" r="26" fill={`url(#${uid}-glow)`} opacity="0.55" />
            <path d="M32 16 Q40 8 48 16" stroke="#C9A25C" strokeWidth="2.2" fill="none" />
            <path d="M26 22 L54 22 L50 28 L30 28 Z" fill="#7D5F34" />
            <rect x="27" y="28" width="26" height="30" rx="4" fill="#F4C25B" stroke="#7D5F34" strokeWidth="1.8" />
            <rect x="33" y="33" width="14" height="20" rx="2.5" fill="#FFF8DE" />
            <path d="M23 58 L57 58 L53 65 L27 65 Z" fill="#7D5F34" />
          </g>
        )}

        {itemId === "sage_wreath" && (
          <g>
            <circle cx="40" cy="40" r="22" stroke="#5BA87E" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 5" />
            <path d="M20 48 C14 38 18 24 28 24 C29 34 26 42 20 48 Z" fill="#5BA87E" />
            <path d="M60 48 C66 38 62 24 52 24 C51 34 54 42 60 48 Z" fill="#4D946D" />
            <path d="M28 60 C22 52 24 44 33 44 C34 52 32 58 28 60 Z" fill="#6BBF91" />
            <path d="M52 60 C58 52 56 44 47 44 C46 52 48 58 52 60 Z" fill="#5BA87E" />
          </g>
        )}

        {itemId === "dawnlight_halo" && (
          <g>
            <circle cx="40" cy="40" r="28" fill={`url(#${uid}-glow)`} opacity="0.45" />
            <circle cx="40" cy="40" r="22" stroke={`url(#${uid}-gold)`} strokeWidth="2.8" />
            <circle cx="40" cy="40" r="14" stroke="#FFF1C2" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="3 4" />
            <path d="M40 8 L42 15 L40 18 L38 15 Z" fill="#FFF3D1" />
            <path d="M40 72 L42 65 L40 62 L38 65 Z" fill="#FFF3D1" />
            <path d="M8 40 L15 42 L18 40 L15 38 Z" fill="#FFF3D1" />
            <path d="M72 40 L65 42 L62 40 L65 38 Z" fill="#FFF3D1" />
          </g>
        )}
      </svg>
    </div>
  );
}
