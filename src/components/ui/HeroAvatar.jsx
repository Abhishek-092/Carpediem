"use client";

import { memo, useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getHeroTier, DEFAULT_HERO_PATH } from "@/lib/equipment";

/**
 * CarpeDiem Main Character / Protagonist.
 * Supports 3 Hero Paths (Knight default, Wizard, Ranger) with distinct
 * level-evolving weapons, Knight off-hand shield, Ranger quiver & recurve bow,
 * sculpted anatomy, and equipped ornament tinting.
 */
function HeroAvatar({
  level = 0,
  equippedGear = {},
  heroPath = DEFAULT_HERO_PATH,
  mood = "steady",
  size = 160,
  className = "",
}) {
  const reduced = useReducedMotion();
  const rawId = useId();
  const path = heroPath || DEFAULT_HERO_PATH;
  const { tier } = getHeroTier(level, path);
  const uid = `hr-${rawId.replace(/:/g, "")}`;

  const cloakId = equippedGear?.cloak || null;
  const headgearId = equippedGear?.headgear || null;
  const relicId = equippedGear?.relic || null;
  const charmId = equippedGear?.charm || null;
  const auraId = equippedGear?.aura || null;

  // Dynamic cape palette by equipped cloak or Hero tier
  const capeTop =
    cloakId === "phoenix_shroud"
      ? "#C94D2B"
      : cloakId === "emberweave_mantle"
        ? "#8F4130"
        : tier >= 5
          ? "#3B4B6B"
          : tier >= 4
            ? "#344D46"
            : tier >= 3
              ? "#435241"
              : tier >= 2
                ? "#5B4A3B"
                : "#4D473F";

  const capeBottom =
    cloakId === "phoenix_shroud"
      ? "#631E14"
      : cloakId === "emberweave_mantle"
        ? "#4D201A"
        : tier >= 5
          ? "#1B2438"
          : tier >= 4
            ? "#1A2824"
            : tier >= 3
              ? "#222C21"
              : "#2B2621";

  const capeTrim =
    cloakId === "phoenix_shroud"
      ? "#F6CA64"
      : cloakId === "emberweave_mantle"
        ? "#E5A93B"
        : tier >= 4
          ? "#C9A25C"
          : tier >= 3
            ? "#6D836B"
            : "#6E655A";

  // Equipped ornament tint shifts across Hero tunic, scarf, and rim glow
  const tunicTop =
    auraId === "dawnlight_halo"
      ? "#4A4336"
      : headgearId === "astral_crown"
        ? "#2D3652"
        : cloakId === "phoenix_shroud"
          ? "#472C2A"
          : auraId === "sage_wreath"
            ? "#304038"
            : headgearId === "scholars_circlet"
              ? "#2E3A4D"
              : tier >= 4
                ? "#3B4252"
                : "#4A433B";

  const tunicMid =
    auraId === "dawnlight_halo"
      ? "#322D24"
      : headgearId === "astral_crown"
        ? "#1E2538"
        : cloakId === "phoenix_shroud"
          ? "#2F1C1B"
          : auraId === "sage_wreath"
            ? "#202B26"
            : headgearId === "scholars_circlet"
              ? "#202938"
              : tier >= 4
                ? "#272C37"
                : "#342F2A";

  const scarfColor =
    cloakId === "phoenix_shroud"
      ? "#C94D2B"
      : cloakId === "emberweave_mantle"
        ? "#B85D43"
        : headgearId === "scholars_circlet"
          ? "#5A8AC2"
          : charmId === "wayfarer_compass"
            ? "#4A8B68"
            : tier >= 4 || auraId === "dawnlight_halo"
              ? "#C9A25C"
              : "#5BA87E";

  const haloTint =
    charmId === "hearthstone_lantern" || auraId === "dawnlight_halo"
      ? "#F4C25B"
      : auraId === "sage_wreath"
        ? "#5BA87E"
        : headgearId === "scholars_circlet"
          ? "#5A8AC2"
          : "#F4C25B";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Hero protagonist Tier ${tier}`}
    >
      <svg
        viewBox="0 0 180 200"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${uid}-cape`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor={capeTop} />
            <stop offset="100%" stopColor={capeBottom} />
          </linearGradient>
          <linearGradient id={`${uid}-tunic`} x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={tunicTop} />
            <stop offset="55%" stopColor={tunicMid} />
            <stop offset="100%" stopColor="#1B1E25" />
          </linearGradient>
          <linearGradient id={`${uid}-leather`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5C4230" />
            <stop offset="55%" stopColor="#3B2A1E" />
            <stop offset="100%" stopColor="#241912" />
          </linearGradient>
          <linearGradient id={`${uid}-skin`} x1="35%" y1="15%" x2="75%" y2="95%">
            <stop offset="0%" stopColor="#F3DFC8" />
            <stop offset="65%" stopColor="#DFC2A4" />
            <stop offset="100%" stopColor="#C19E7E" />
          </linearGradient>
          <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9EEF5" />
            <stop offset="45%" stopColor="#9FAABA" />
            <stop offset="100%" stopColor="#5C6675" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9DC8A" />
            <stop offset="50%" stopColor="#D99B32" />
            <stop offset="100%" stopColor="#916216" />
          </linearGradient>
          <linearGradient id={`${uid}-wood`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8A613B" />
            <stop offset="100%" stopColor="#4A321E" />
          </linearGradient>
          <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={haloTint} stopOpacity={charmId === "hearthstone_lantern" || auraId ? "0.34" : "0.24"} />
            <stop offset="100%" stopColor={haloTint} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="88" cy="182" rx="44" ry="8" fill="#08090C" fillOpacity="0.72" />

        {/* Subtle Hero Rim Backlight */}
        <ellipse cx="88" cy="96" rx="56" ry="72" fill={`url(#${uid}-halo)`} />

        {/* Equipped Aura Ring */}
        {auraId === "dawnlight_halo" && (
          <motion.g
            animate={reduced ? { rotate: 0 } : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "88px 86px" }}
          >
            <circle cx="88" cy="86" r="66" stroke="#E5A93B" strokeOpacity="0.38" strokeWidth="1.5" strokeDasharray="7 6" />
            <circle cx="88" cy="20" r="3" fill="#F9DC8A" />
            <circle cx="88" cy="152" r="2.6" fill="#E5A93B" />
            <circle cx="22" cy="86" r="2.2" fill="#F9DC8A" />
            <circle cx="154" cy="86" r="2.2" fill="#E5A93B" />
          </motion.g>
        )}

        {auraId === "sage_wreath" && (
          <motion.g
            animate={reduced ? { rotate: 0 } : { rotate: -360 }}
            transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "88px 92px" }}
          >
            <circle cx="88" cy="92" r="62" stroke="#5BA87E" strokeOpacity="0.32" strokeWidth="1.4" strokeDasharray="4 10" />
            <path d="M36 62 C30 57 33 49 40 52 C42 56 40 60 36 62 Z" fill="#5BA87E" fillOpacity="0.82" />
            <path d="M140 124 C146 129 143 137 136 134 C134 130 136 126 140 124 Z" fill="#5BA87E" fillOpacity="0.82" />
          </motion.g>
        )}

        {/* Flowing Back Cape (sways gently) */}
        <motion.g
          animate={reduced ? { rotate: 0 } : { rotate: [-0.8, 1, -0.8] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "88px 66px" }}
        >
          <path
            d={
              tier >= 3 || cloakId
                ? "M62 66 C48 92 38 128 32 166 Q66 176 88 168 Q112 176 142 164 C136 126 126 92 114 66 Z"
                : "M66 68 C58 94 50 124 46 154 Q88 164 130 154 C124 124 116 94 110 68 Z"
            }
            fill={`url(#${uid}-cape)`}
            stroke={capeTrim}
            strokeWidth={cloakId ? 2 : 1}
          />
          {/* Inner cape fold shadows */}
          <path d="M74 72 L64 162 L76 164 L82 74 Z" fill="#0B0E14" fillOpacity="0.28" />
          <path d="M104 72 L114 160 L102 164 L96 74 Z" fill="#0B0E14" fillOpacity="0.22" />

          {/* Phoenix Wing Shoulder Crest */}
          {cloakId === "phoenix_shroud" && (
            <>
              <path d="M62 66 C44 58 34 48 28 46 C34 58 42 68 54 74 Z" fill={`url(#${uid}-gold)`} />
              <path d="M114 66 C132 58 142 48 148 46 C142 58 134 68 122 74 Z" fill={`url(#${uid}-gold)`} />
            </>
          )}
        </motion.g>

        {/* === LEGS & TRAVELER BOOTS === */}
        {/* Left Leg */}
        <path
          d="M72 118 L85 118 L83 156 L68 156 Z"
          fill={tier >= 4 ? "#232833" : "#34302B"}
        />
        <path d="M68 156 L83 156 L83 162 L67 162 Z" fill={tier >= 3 ? "#4B5563" : "#5A4434"} />
        {/* Left Boot */}
        <path
          d="M67 156 L83 156 L84 176 Q84 181 76 181 L60 181 Q57 181 58 176 L67 171 Z"
          fill={`url(#${uid}-leather)`}
          stroke="#19120D"
          strokeWidth="0.9"
        />
        {/* Boot Highlight & Cuff */}
        <path d="M65 154 L84 154 L84 159 L65 159 Z" fill="#6E513B" />

        {/* Right Leg */}
        <path
          d="M91 118 L104 118 L108 156 L93 156 Z"
          fill={tier >= 4 ? "#2A303D" : "#3D3832"}
        />
        <path d="M93 156 L108 156 L109 162 L93 162 Z" fill={tier >= 3 ? "#5A6577" : "#6B513D"} />
        {/* Right Boot */}
        <path
          d="M93 156 L109 156 L118 171 L119 176 Q119 181 112 181 L94 181 Q91 181 91 176 Z"
          fill={`url(#${uid}-leather)`}
          stroke="#19120D"
          strokeWidth="0.9"
        />
        <path d="M92 154 L111 154 L111 159 L92 159 Z" fill="#7D5D44" />

        {/* === TORSO & BREATHING UPPER BODY === */}
        <motion.g
          animate={reduced ? { y: 0 } : { y: [0, -1.6, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Tunic Lower Skirt */}
          <path
            d="M66 108 L110 108 L116 134 Q88 140 60 134 Z"
            fill={`url(#${uid}-tunic)`}
            stroke="#16181E"
            strokeWidth="0.9"
          />
          {/* Gold tabard stripe on higher tiers */}
          {tier >= 3 && (
            <path
              d="M83 108 L93 108 L95 135 L81 135 Z"
              fill={`url(#${uid}-gold)`}
              fillOpacity="0.88"
            />
          )}

          {/* Sculpted Chest / Torso */}
          <path
            d="M64 66 L112 66 L109 109 L67 109 Z"
            fill={`url(#${uid}-tunic)`}
            stroke="#16181E"
            strokeWidth="0.9"
          />

          {/* Leather Cross-Strap */}
          <path d="M70 67 L107 107" stroke={`url(#${uid}-leather)`} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M70 67 L107 107" stroke="#7A5A42" strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />

          {/* Tier 3+ Chest Plate */}
          {tier >= 3 && (
            <path
              d="M68 68 Q88 73 108 68 L104 94 Q88 100 72 94 Z"
              fill={`url(#${uid}-steel)`}
              fillOpacity={tier >= 4 ? "0.9" : "0.45"}
              stroke="#272D38"
              strokeWidth="0.9"
            />
          )}

          {/* Tier 4+ Chest Sigil */}
          {tier >= 4 && (
            <path d="M88 75 L93 83 L88 91 L83 83 Z" fill={`url(#${uid}-gold)`} />
          )}

          {/* Belt & Buckle */}
          <rect x="65" y="105" width="46" height="7" rx="2" fill={`url(#${uid}-leather)`} stroke="#19120D" strokeWidth="0.8" />
          <rect x="82" y="103.5" width="12" height="10" rx="2" fill={`url(#${uid}-gold)`} stroke="#231910" strokeWidth="0.8" />
          <rect x="85.5" y="106.5" width="5" height="4" rx="0.8" fill="#2A2018" />

          {/* Belt Pouch */}
          <rect x="65" y="112" width="11" height="11" rx="2.5" fill="#4A3425" stroke="#1E140E" strokeWidth="0.8" />
          <path d="M65 114 Q70.5 118 76 114" stroke="#7D5C43" strokeWidth="1.2" fill="none" />

          {/* Equipped Belt Charm: Compass or Hearthstone Lantern */}
          {charmId === "wayfarer_compass" && (
            <g transform="translate(108, 118)">
              <circle cx="0" cy="0" r="7.5" fill="#23262D" stroke={`url(#${uid}-gold)`} strokeWidth="2" />
              <circle cx="0" cy="0" r="5" fill="#182320" />
              <path d="M0 -4 L2 0 L0 4 L-2 0 Z" fill="#5BA87E" />
              <circle cx="0" cy="0" r="1.2" fill="#F4C25B" />
            </g>
          )}
          {charmId === "hearthstone_lantern" && (
            <g transform="translate(108, 116)">
              <circle cx="0" cy="5" r="13" fill="#F4C25B" fillOpacity="0.25" />
              <path d="M-4.5 -2 L4.5 -2 L3.5 0 L-3.5 0 Z" fill="#8E7041" />
              <rect x="-4.5" y="0" width="9" height="11" rx="2" fill="#F4C25B" stroke="#6E5128" strokeWidth="1" />
              <rect x="-2" y="2" width="4" height="7" rx="1" fill="#FFF7DC" />
            </g>
          )}

          {/* === LEFT ARM & GAUNTLETED HAND === */}
          <path
            d="M65 69 C55 75 49 88 47 104 L57 105 C59 93 63 83 68 78 Z"
            fill={`url(#${uid}-tunic)`}
            stroke="#16181E"
            strokeWidth="0.9"
          />
          {/* Left Shoulder Pauldron */}
          <path
            d="M67 63 C56 63 50 70 50 78 C57 76 63 75 68 74 Z"
            fill={tier >= 3 ? `url(#${uid}-steel)` : `url(#${uid}-leather)`}
            stroke="#1B1F27"
            strokeWidth="0.9"
          />
          {/* Left Forearm Bracer */}
          <path d="M47 97 L57 98 L56 110 L46 109 Z" fill={`url(#${uid}-leather)`} stroke="#19120D" strokeWidth="0.8" />
          {/* Left Hand */}
          <circle cx="51" cy="113" r="5" fill={`url(#${uid}-skin)`} stroke="#8B6C52" strokeWidth="0.8" />

          {/* === RIGHT ARM, HAND & LEVEL-EVOLVING WEAPON === */}
          <path
            d="M111 69 C121 74 128 86 132 100 L122 102 C119 91 114 82 108 77 Z"
            fill={`url(#${uid}-tunic)`}
            stroke="#16181E"
            strokeWidth="0.9"
          />
          {/* Right Shoulder Pauldron */}
          <path
            d="M109 63 C120 63 126 70 126 78 C119 76 113 75 108 74 Z"
            fill={tier >= 3 ? `url(#${uid}-steel)` : `url(#${uid}-leather)`}
            stroke="#1B1F27"
            strokeWidth="0.9"
          />
          {/* Right Forearm Bracer */}
          <path d="M122 95 L132 93 L134 105 L124 107 Z" fill={`url(#${uid}-leather)`} stroke="#19120D" strokeWidth="0.8" />

          {/* Ranger Back Quiver & Fletched Arrows */}
          {path === "ranger" && (
            <g transform="translate(64, 58) rotate(-26)">
              <rect x="-5" y="0" width="10" height="30" rx="3" fill={`url(#${uid}-leather)`} stroke="#1B130E" strokeWidth="0.9" />
              <line x1="-2.5" y1="0" x2="-3.5" y2="-12" stroke="#D9C3A3" strokeWidth="1.6" />
              <line x1="1" y1="0" x2="1" y2="-14" stroke="#D9C3A3" strokeWidth="1.6" />
              <line x1="3.5" y1="0" x2="4.5" y2="-11" stroke="#D9C3A3" strokeWidth="1.6" />
              <path d="M-5.5 -10 L-1.5 -12 L-3.5 -15 Z" fill="#5BA87E" />
              <path d="M-1 -12 L3 -12 L1 -17 Z" fill="#E5A93B" />
              <path d="M2.5 -9 L6.5 -11 L4.5 -14 Z" fill="#5BA87E" />
            </g>
          )}

          {/* === WEAPON IN RIGHT HAND (EVOLVES BY LEVEL & HERO PATH) === */}
          {path === "wizard" ? (
            <g transform="translate(131, 108) rotate(13)">
              <rect x="-2.4" y="-72" width="4.8" height="126" rx="2.4" fill={`url(#${uid}-wood)`} stroke="#23170F" strokeWidth="0.7" />
              <circle cx="0" cy="-76" r={tier >= 4 ? 12 : 8} fill="#6C94B8" fillOpacity="0.28" />
              {tier >= 3 && (
                <ellipse cx="0" cy="-76" rx="10" ry="4" stroke={`url(#${uid}-gold)`} strokeWidth="1.3" fill="none" />
              )}
              <path d="M0 -85 L6 -76 L0 -67 L-6 -76 Z" fill={tier >= 5 ? "#FFF4CF" : "#6BA0DC"} stroke="#E8F1FA" strokeWidth="1" />
            </g>
          ) : path === "ranger" ? (
            /* Sculpted Recurve Longbow with Riser Grip & Nocked Arrow */
            <g transform="translate(131, 102) rotate(12)">
              {/* Upper & Lower Recurve Limbs */}
              <path
                d="M-6 -58 C12 -52 18 -26 6 -8 L6 8 C18 26 12 52 -6 58"
                stroke={`url(#${uid}-wood)`}
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Outer Gold/Sage Recurve Overlay on Higher Tiers */}
              {tier >= 3 && (
                <path
                  d="M-6 -58 C12 -52 18 -26 6 -8 L6 8 C18 26 12 52 -6 58"
                  stroke={tier >= 4 ? `url(#${uid}-gold)` : "#5BA87E"}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
              {/* Bowstring */}
              <line x1="-6" y1="-57" x2="-6" y2="57" stroke="#EDE7DA" strokeOpacity="0.82" strokeWidth="1.2" />
              {/* Leather Grip Riser */}
              <rect x="2.5" y="-10" width="6.5" height="20" rx="2.5" fill={`url(#${uid}-leather)`} stroke="#1B130E" strokeWidth="0.8" />
              {/* Nocked Arrow */}
              <line x1="-10" y1="0" x2="26" y2="0" stroke="#D9C3A3" strokeWidth="2" />
              <path d="M-12 0 L-7 -3.5 L-7 3.5 Z" fill={tier >= 4 ? "#E5A93B" : "#5BA87E"} />
              <path d="M25 -4.2 L33 0 L25 4.2 Z" fill={`url(#${uid}-steel)`} stroke="#2E3642" strokeWidth="0.6" />
            </g>
          ) : tier === 1 ? (
            <g transform="translate(131, 108) rotate(18)">
              <rect x="-2.4" y="2" width="4.8" height="16" rx="1.4" fill="#4B3322" />
              <circle cx="0" cy="20" r="3.4" fill="#9FAABA" />
              <rect x="-9" y="-1" width="18" height="4" rx="1.4" fill="#9FAABA" stroke="#2D333E" strokeWidth="0.7" />
              <path d="M-3.6 -1 L3.6 -1 L2.6 -42 L0 -50 L-2.6 -42 Z" fill={`url(#${uid}-steel)`} stroke="#2D3542" strokeWidth="0.8" />
              <line x1="0" y1="-4" x2="0" y2="-40" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
            </g>
          ) : tier === 2 ? (
            <g transform="translate(131, 108) rotate(18)">
              <rect x="-2.4" y="2" width="4.8" height="16" rx="1.5" fill="#4B3322" />
              <circle cx="0" cy="20" r="3.6" fill={`url(#${uid}-gold)`} />
              <rect x="-11" y="-1" width="22" height="4.2" rx="1.5" fill={`url(#${uid}-gold)`} stroke="#3B2B11" strokeWidth="0.7" />
              <path d="M-4 -1 L4 -1 L3 -48 L0 -56 L-3 -48 Z" fill={`url(#${uid}-steel)`} stroke="#2D3542" strokeWidth="0.8" />
              <line x1="0" y1="-4" x2="0" y2="-47" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.1" />
            </g>
          ) : tier === 3 ? (
            <g transform="translate(131, 108) rotate(16)">
              <rect x="-2.6" y="2" width="5.2" height="18" rx="1.6" fill="#3B281B" />
              <circle cx="0" cy="22" r="4" fill={`url(#${uid}-gold)`} />
              <path d="M-14 0 Q0 -5.5 14 0 L12 3.8 Q0 0 -12 3.8 Z" fill={`url(#${uid}-gold)`} stroke="#3B2B11" strokeWidth="0.8" />
              <path d="M-4.6 -2 L4.6 -2 L3.5 -60 L0 -70 L-3.5 -60 Z" fill={`url(#${uid}-steel)`} stroke="#2D3542" strokeWidth="0.9" />
              <line x1="0" y1="-6" x2="0" y2="-58" stroke="#F4C25B" strokeOpacity="0.78" strokeWidth="1.4" />
            </g>
          ) : tier === 4 ? (
            <g transform="translate(132, 108) rotate(16)">
              <rect x="-2.9" y="2" width="5.8" height="22" rx="1.8" fill="#2A2018" />
              <path d="M-5 24 L5 24 L0 32 Z" fill={`url(#${uid}-gold)`} />
              <path d="M-17 2 Q0 -7.5 17 2 L13 6 Q0 -1 -13 6 Z" fill={`url(#${uid}-gold)`} stroke="#4A340C" strokeWidth="0.8" />
              <path d="M-5.8 -2 L5.8 -2 L4.4 -68 L0 -81 L-4.4 -68 Z" fill={`url(#${uid}-steel)`} stroke="#2E3745" strokeWidth="0.9" />
              <path d="M-1.6 -8 L1.6 -8 L1.2 -62 L0 -67 L-1.2 -62 Z" fill={`url(#${uid}-gold)`} />
            </g>
          ) : (
            <g transform="translate(132, 108) rotate(16)">
              <path d="M0 -88 L7.5 -68 L6 -2 L-6 -2 L-7.5 -68 Z" fill="#F4C25B" fillOpacity="0.22" />
              <rect x="-2.9" y="2" width="5.8" height="22" rx="1.8" fill="#1F2530" />
              <circle cx="0" cy="26" r="4.6" fill={`url(#${uid}-gold)`} stroke="#FFF5D6" strokeWidth="0.8" />
              <path d="M-18 3 Q0 -9 18 3 L13 6 Q0 -2 -13 6 Z" fill={`url(#${uid}-gold)`} stroke="#FFF3D1" strokeWidth="0.7" />
              <path d="M-5.4 -2 L5.4 -2 L4 -72 L0 -85 L-4 -72 Z" fill="#F5F7FA" stroke="#D99B32" strokeWidth="1.1" />
              <line x1="0" y1="-8" x2="0" y2="-70" stroke="#F4C25B" strokeWidth="2.1" />
            </g>
          )}

          {/* Knight Off-Hand Heraldic Kite Shield */}
          {path === "knight" && (
            <g transform="translate(46, 102)">
              <path
                d="M-13 -12 L13 -12 L12 6 Q10 19 0 26 Q-10 19 -12 6 Z"
                fill={tier >= 4 ? "#2C3545" : tier >= 2 ? "#3E4A5C" : "#5A4230"}
                stroke={tier >= 3 ? `url(#${uid}-gold)` : "#9FAABA"}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="0" y1="-10" x2="0" y2="23" stroke={tier >= 3 ? "#E5A93B" : "#C9D4E3"} strokeOpacity="0.7" strokeWidth="1.8" />
              <line x1="-10" y1="2" x2="10" y2="2" stroke={tier >= 3 ? "#E5A93B" : "#C9D4E3"} strokeOpacity="0.7" strokeWidth="1.8" />
              <circle cx="0" cy="2" r="2.8" fill={`url(#${uid}-gold)`} />
            </g>
          )}

          {/* Right Hand gripping weapon */}
          <circle cx="131" cy="108" r="5.3" fill={`url(#${uid}-skin)`} stroke="#8B6C52" strokeWidth="0.8" />

          {/* Neck & Scarf */}
          <rect x="82" y="57" width="12" height="12" rx="3" fill="#C9A88A" />
          <path
            d="M66 64 Q88 76 110 64 L108 72 Q88 83 68 72 Z"
            fill={scarfColor}
            stroke="#1A221E"
            strokeWidth="0.7"
          />

          {/* Sculpted Head & Hair */}
          <path
            d="M72 44 C72 28 104 28 104 44 C104 56 97 63 88 63 C79 63 72 56 72 44 Z"
            fill={`url(#${uid}-skin)`}
            stroke="#9C7A5E"
            strokeWidth="0.8"
          />
          {/* Layered Hair Silhouette */}
          <path
            d="M69 44 C68 25 107 24 107 44 C105 38 99 35 94 38 C89 34 81 34 77 39 C73 36 70 40 69 44 Z"
            fill={tier >= 4 ? "#36312D" : "#4A382C"}
          />
          {/* Tier 3+ Hood Mantle Edge */}
          {tier >= 3 && (
            <path
              d="M66 56 C62 24 114 24 110 56 C108 42 103 33 88 33 C73 33 68 42 66 56 Z"
              fill={capeTop}
              fillOpacity="0.92"
              stroke={capeTrim}
              strokeWidth="1"
            />
          )}

          {/* Expressive Eyes & Jawline */}
          <ellipse cx="81.5" cy="48" rx="2.1" ry="2.5" fill="#231D18" />
          <ellipse cx="94.5" cy="48" rx="2.1" ry="2.5" fill="#231D18" />
          <circle cx="82.2" cy="47.2" r="0.75" fill="#FFFFFF" />
          <circle cx="95.2" cy="47.2" r="0.75" fill="#FFFFFF" />
          <path
            d={mood === "celebrating" ? "M83.5 55 Q88 58.5 92.5 55" : "M84.5 55.5 Q88 57 91.5 55.5"}
            stroke="#835F47"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Equipped Headgear */}
          {headgearId === "scholars_circlet" && (
            <g>
              <path d="M71 39 Q88 34 105 39" stroke={`url(#${uid}-gold)`} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M88 32 L92 37.5 L88 42 L84 37.5 Z" fill="#6C94B8" stroke="#E9EEF5" strokeWidth="0.7" />
            </g>
          )}
          {headgearId === "astral_crown" && (
            <g>
              <path
                d="M72 36 L74 22 L82 30 L88 18 L94 30 L102 22 L104 36 Q88 32 72 36 Z"
                fill={`url(#${uid}-gold)`}
                stroke="#FFF5D6"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
              <circle cx="88" cy="29" r="2.2" fill="#FFF7DC" />
            </g>
          )}
        </motion.g>

        {/* Equipped Floating Relics */}
        {relicId === "brass_hourglass" && (
          <motion.g
            animate={reduced ? { y: 0 } : { y: [0, -5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            transform="translate(34, 62)"
          >
            <rect x="-8" y="-11" width="16" height="3" rx="1" fill={`url(#${uid}-gold)`} />
            <rect x="-8" y="8" width="16" height="3" rx="1" fill={`url(#${uid}-gold)`} />
            <path d="M-6 -8 L6 -8 L1.8 0 L6 8 L-6 8 L-1.8 0 Z" fill="#E8F1FA" fillOpacity="0.22" stroke="#C9A25C" strokeWidth="1.2" />
            <path d="M-4 6.5 L4 6.5 L0 2.5 Z" fill="#F4C25B" />
          </motion.g>
        )}

        {relicId === "chronos_astrolabe" && (
          <motion.g
            animate={reduced ? { rotate: 0 } : { rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "34px 62px" }}
            transform="translate(34, 62)"
          >
            <circle cx="0" cy="0" r="12" stroke={`url(#${uid}-gold)`} strokeWidth="1.6" />
            <ellipse cx="0" cy="0" rx="12" ry="4.8" stroke="#F4C25B" strokeWidth="1.2" />
            <ellipse cx="0" cy="0" rx="4.8" ry="12" stroke="#C9A25C" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2.8" fill="#FFF7DC" />
          </motion.g>
        )}
      </svg>
    </motion.div>
  );
}

export default memo(HeroAvatar);
