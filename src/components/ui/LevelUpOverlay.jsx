"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DEFAULT_HERO_PATH, getHeroTier, getHeroPathLabel } from "@/lib/equipment";
import PipMascot from "./PipMascot";

export default function LevelUpOverlay({ isVisible, level, userProfile, onClose }) {
  const currentLevel = level || 1;
  const heroPath = userProfile?.heroPath || DEFAULT_HERO_PATH;
  const heroTier = getHeroTier(currentLevel, heroPath);
  const pathLabel = getHeroPathLabel(heroPath);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-sm p-7 text-center flex flex-col items-center gap-4 shadow-2xl border-accent/30"
          >
            <PipMascot mood="celebrating" size={112} />
            <div>
              <span className="inline-block rounded-md bg-accent-soft border border-accent/30 px-2.5 py-0.5 text-xs font-medium text-accent tabular-nums">
                Level {currentLevel}
              </span>
              <h2 className="font-heading text-2xl font-semibold text-text-main mt-3">
                You reached Level {currentLevel}
              </h2>
              <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">
                Steady progress adds up. Your rank is{" "}
                <strong className="text-text-main font-medium">
                  {heroTier.title} · {pathLabel}
                </strong>.
              </p>
            </div>
            <button type="button" onClick={onClose} className="btn-primary w-full mt-2">
              <span>Keep going</span>
              <ArrowRight size={15} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
