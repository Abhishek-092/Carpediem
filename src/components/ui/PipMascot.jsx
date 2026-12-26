"use client";

import { memo, useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

export const CHEEZWHIZ_GREETING = "Are you ready to seize the day, my son?";

/**
 * Uses the browser Web Speech API so tapping CheezWhiz speaks his greeting
 * in a slow, deep, wise old-wizard voice.
 * Safely no-ops if Speech Synthesis is unavailable.
 */
export function speakCheezWhiz(text = CHEEZWHIZ_GREETING) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    // Add gentle old-wizard cadence pauses when speaking the default greeting
    const spokenText =
      text === CHEEZWHIZ_GREETING
        ? "Are you ready... to seize the day... my son?"
        : text;

    const speakNow = () => {
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.rate = 0.78;
      utterance.pitch = 0.58;
      utterance.volume = 1;

      const voices = synth.getVoices();
      const english =
        voices.find(
          (v) =>
            v.lang &&
            v.lang.startsWith("en") &&
            /microsoft george|google uk english male|daniel|arthur|oliver|fred|microsoft david|david|guy|male/i.test(
              v.name
            )
        ) || voices.find((v) => v.lang && v.lang.startsWith("en"));

      if (english) utterance.voice = english;
      synth.speak(utterance);
    };

    if (synth.getVoices().length === 0) {
      let spoken = false;
      const handleVoices = () => {
        if (spoken) return;
        spoken = true;
        synth.removeEventListener("voiceschanged", handleVoices);
        speakNow();
      };
      synth.addEventListener("voiceschanged", handleVoices);
      // Fallback if the browser never fires voiceschanged
      setTimeout(handleVoices, 180);
    } else {
      speakNow();
    }
  } catch {}
}

/**
 * CheezWhiz: CarpeDiem's lifelike miniature wizard spirit guide.
 * Uses stable IDs (useId) and permanent opacity: 1 so he NEVER flickers
 * or disappears on the home screen or loading screen.
 */
function PipMascot({ mood = "idle", size = 80, className = "" }) {
  const reduced = useReducedMotion();
  const rawId = useId();
  const uid = `cw-${rawId.replace(/:/g, "")}`;

  const isHappy = mood === "celebrating" || mood === "allDone";
  const isReturning = mood === "returning";
  const isResting = mood === "resting";
  const isLoading = mood === "loading";

  const orbCore = isHappy ? "#FFF7D6" : isResting ? "#E4D9BD" : "#FFECB3";
  const orbMid = isHappy ? "#F4C25B" : isResting ? "#A38A5C" : "#E5A93B";

  return (
    <motion.div
      animate={
        reduced
          ? undefined
          : isLoading
            ? { y: [0, -8, 0, -4, 0], rotate: [-3.5, 3.5, -2.5, 2.5, -3.5] }
            : isHappy
              ? { y: [0, -5, 0] }
              : { y: [0, -2.2, 0] }
      }
      transition={
        reduced
          ? undefined
          : isLoading
            ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
            : { duration: isHappy ? 0.65 : 3.8, repeat: isHappy ? 0 : Infinity, ease: "easeInOut" }
      }
      whileTap={reduced ? undefined : { scale: 0.92 }}
      className={`inline-flex items-center justify-center select-none opacity-100 ${className}`}
      style={{ width: size, height: size, opacity: 1 }}
      aria-label={`CheezWhiz wizard guide feeling ${mood}`}
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <radialGradient id={`${uid}-aura`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={orbCore} stopOpacity="0.9" />
            <stop offset="42%" stopColor={orbMid} stopOpacity="0.38" />
            <stop offset="100%" stopColor={orbMid} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-robe`} x1="20%" y1="5%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#466094" />
            <stop offset="45%" stopColor="#2A3958" />
            <stop offset="100%" stopColor="#141C2B" />
          </linearGradient>
          <linearGradient id={`${uid}-hat`} x1="25%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#4F6DA6" />
            <stop offset="50%" stopColor="#2B3B5C" />
            <stop offset="100%" stopColor="#151D2D" />
          </linearGradient>
          <linearGradient id={`${uid}-brim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5C7DB8" />
            <stop offset="48%" stopColor="#2C3E61" />
            <stop offset="100%" stopColor="#151D2E" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBE096" />
            <stop offset="50%" stopColor="#D99B32" />
            <stop offset="100%" stopColor="#8F5F14" />
          </linearGradient>
          <linearGradient id={`${uid}-beard`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FCF9F2" />
            <stop offset="55%" stopColor="#E6DFD0" />
            <stop offset="100%" stopColor="#BDB3A2" />
          </linearGradient>
          <linearGradient id={`${uid}-mantle`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#589C7A" />
            <stop offset="60%" stopColor="#3B6B54" />
            <stop offset="100%" stopColor="#234133" />
          </linearGradient>
          <radialGradient id={`${uid}-face`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#242C40" />
            <stop offset="70%" stopColor="#111520" />
            <stop offset="100%" stopColor="#090B12" />
          </radialGradient>
        </defs>

        {/* Soft floating shadow */}
        <ellipse cx="58" cy="109" rx="22" ry="4.5" fill="#07080B" fillOpacity="0.55" />

        {/* Warm ambient orb wash */}
        <circle cx="84" cy="69" r="30" fill={`url(#${uid}-aura)`} opacity="0.65" />

        {/* Back layered cloak edge */}
        <path
          d="M36 66 C28 79 25 95 29 101 C36 98 42 105 49 101 C56 105 64 99 71 103 C78 99 84 102 88 96 C90 83 83 71 76 62 Z"
          fill="#182133"
        />

        {/* Main shaded wizard robe */}
        <path
          d="M40 62 C33 75 30 91 33 98 C39 95 44 102 50 99 C56 103 62 97 68 101 C74 98 79 100 84 95 C86 84 80 73 74 62 Z"
          fill={`url(#${uid}-robe)`}
          stroke="#131926"
          strokeWidth="0.9"
        />

        {/* Painted cloth folds */}
        <path d="M46 68 C42 80 41 91 43 98" stroke="#121826" strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M53 69 C51 81 51 92 52 99" stroke="#5A7AB5" strokeOpacity="0.24" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M68 68 C70 80 73 90 74 99" stroke="#121826" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M74 64 C79 73 83 83 82 94" stroke={orbMid} strokeOpacity="0.48" strokeWidth="1.6" strokeLinecap="round" />

        {/* Gold embroidered hem */}
        <path
          d="M34 94 C40 91 45 97 51 94 C57 98 63 92 69 96 C75 93 80 95 83 92"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Sage mystical shoulder mantle */}
        <path
          d="M34 61 C42 53 77 53 84 61 C80 70 68 75 59 73 C50 75 38 70 34 61 Z"
          fill={`url(#${uid}-mantle)`}
          stroke="#1C2E26"
          strokeWidth="0.8"
        />
        <path d="M38 60 C46 55 72 55 80 60" stroke="#90D4B1" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="59" cy="64.5" r="4" fill={`url(#${uid}-gold)`} stroke="#1B2230" strokeWidth="0.9" />
        <circle cx="59" cy="64.5" r="1.4" fill="#FFF4CF" />

        {/* Hood face */}
        <ellipse cx="59" cy="50.5" rx="15.5" ry="13" fill={`url(#${uid}-face)`} />
        <path d="M45 53 C45 41 73 41 73 53" stroke="#85A9DB" strokeOpacity="0.3" strokeWidth="1.2" fill="none" />
        <ellipse cx="67.5" cy="53" rx="4.5" ry="3" fill={orbMid} fillOpacity="0.18" />

        {/* Expressive eyes with dual catchlights */}
        {isHappy ? (
          <>
            <path d="M49.5 51 Q53.5 46 57.5 51" stroke={orbCore} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M60.5 51 Q64.5 46 68.5 51" stroke={orbCore} strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : isResting ? (
          <>
            <path d="M50 51.5 Q53.5 54 57 51.5" stroke="#D5C8AA" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M61 51.5 Q64.5 54 68 51.5" stroke="#D5C8AA" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <g>
            <ellipse cx="53.2" cy="49.5" rx="3.1" ry="3.7" fill={orbCore} />
            <ellipse cx="64.8" cy="49.5" rx="3.1" ry="3.7" fill={orbCore} />
            <circle cx="52.4" cy="48.1" r="1.35" fill="#FFFFFF" />
            <circle cx="54.2" cy="50.7" r="0.65" fill="#FFFFFF" fillOpacity="0.7" />
            <circle cx="64" cy="48.1" r="1.35" fill="#FFFFFF" />
            <circle cx="65.8" cy="50.7" r="0.65" fill="#FFFFFF" fillOpacity="0.7" />
          </g>
        )}

        {/* Flowing beard & mustache */}
        <path
          d="M45 57 C45 67 50 76 59 81 C68 76 73 67 73 57 C67 61 51 61 45 57 Z"
          fill={`url(#${uid}-beard)`}
        />
        <path d="M47 58 C48 66 52 72 56 76" stroke="#C5BBAA" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M71 58 C70 66 66 72 62 76" stroke="#C5BBAA" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M51 58 Q55 56 59 58.5 Q63 56 67 58" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />

        {/* Wide-brimmed wizard hat */}
        <path
          d="M25 46 C39 36 80 36 94 46 C81 52 38 52 25 46 Z"
          fill={`url(#${uid}-brim)`}
          stroke="#131926"
          strokeWidth="0.9"
        />
        <path d="M29 45 C43 38.5 76 38.5 90 45" stroke="#96B8EB" strokeOpacity="0.48" strokeWidth="1.2" fill="none" />

        {/* Bent wizard hat cone */}
        <path
          d="M40 43 C43 24 52 11 70 8 C77 7 84 12 86 19 C78 16 71 18 68 24 C73 29 77 35 80 43 C66 47.5 52 47.5 40 43 Z"
          fill={`url(#${uid}-hat)`}
          stroke="#131926"
          strokeWidth="0.85"
        />
        <path d="M46 39 C49 27 55 18 66 13" stroke="#7EA2DB" strokeOpacity="0.3" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M52 29 C58 31 64 30 69 27" stroke="#141C2B" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />

        {/* Ornate gold hatband */}
        <path
          d="M41 41 C54 45 67 45 79 41 L77.5 36.2 C66 39.6 54 39.6 42.5 36.2 Z"
          fill={`url(#${uid}-gold)`}
        />
        <circle cx="60" cy="40" r="3.4" fill="#1F2C45" stroke="#FFF2C6" strokeWidth="1" />
        <circle cx="60" cy="40" r="1.2" fill={orbCore} />

        {/* Left sleeve & hand */}
        <path d="M37 66 C29 71 27 78 31 83 C36 84 41 80 42 74 Z" fill="#23304A" stroke="#131926" strokeWidth="0.7" />
        <circle cx="31.5" cy="82" r="3.9" fill="#EFE4D2" stroke="#6E5A45" strokeWidth="0.8" />

        {/* Right sleeve & hand cradling orb */}
        <path d="M77 65 C84 68 89 73 85 79 C80 80 75 76 74 71 Z" fill="#2E4163" stroke="#131926" strokeWidth="0.7" />
        <circle cx="83" cy="78" r="4" fill="#EFE4D2" stroke="#6E5A45" strokeWidth="0.8" />

        {/* Arcane floating orb with gently rotating brass ring */}
        <g>
          <motion.circle
            cx="84"
            cy="67"
            r="9"
            fill={`url(#${uid}-aura)`}
            animate={reduced || !isLoading ? undefined : { scale: [1, 1.45, 1], opacity: [0.65, 1, 0.65] }}
            transition={reduced || !isLoading ? undefined : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "84px 67px" }}
          />
          {!reduced && isLoading && (
            <motion.ellipse
              cx="84"
              cy="67"
              rx="8.5"
              ry="3"
              stroke="#FBE096"
              strokeOpacity="0.95"
              strokeWidth="1.2"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "84px 67px" }}
            />
          )}
          {!reduced && !isLoading && (
            <ellipse
              cx="84"
              cy="67"
              rx="8.5"
              ry="3"
              stroke="#FBE096"
              strokeOpacity="0.65"
              strokeWidth="0.9"
              fill="none"
            />
          )}
          <circle cx="84" cy="67" r="4.5" fill={orbMid} stroke={orbCore} strokeWidth="1" />
          <circle cx="82.5" cy="65.5" r="1.6" fill="#FFFFFF" />
        </g>

        {/* Golden sparks */}
        <motion.circle
          cx="25"
          cy="34"
          r="1.6"
          fill="#FBE096"
          animate={reduced || !isLoading ? undefined : { y: [0, -7, 0], opacity: [0.35, 1, 0.35], scale: [0.8, 1.35, 0.8] }}
          transition={reduced || !isLoading ? undefined : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "25px 34px" }}
        />
        <motion.circle
          cx="96"
          cy="40"
          r="1.7"
          fill="#6BBF91"
          animate={reduced || !isLoading ? undefined : { y: [0, -9, 0], opacity: [0.3, 1, 0.3], scale: [0.75, 1.3, 0.75] }}
          transition={reduced || !isLoading ? undefined : { duration: 1.9, repeat: Infinity, delay: 0.4, ease: "easeInOut" }}
          style={{ transformOrigin: "96px 40px" }}
        />
        {isLoading && !reduced && (
          <motion.circle
            cx="22"
            cy="66"
            r="1.4"
            fill="#F4C25B"
            animate={{ y: [0, -10, 0], opacity: [0.25, 0.95, 0.25] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.7, ease: "easeInOut" }}
          />
        )}
        {isHappy && (
          <path d="M22 24 L23.5 27.6 L27.2 29 L23.5 30.4 L22 34 L20.5 30.4 L16.8 29 L20.5 27.6 Z" fill="#F4C25B" />
        )}
        {isReturning && (
          <circle cx="99" cy="49" r="2" fill="#F4C25B" />
        )}
      </svg>
    </motion.div>
  );
}

export default memo(PipMascot);
