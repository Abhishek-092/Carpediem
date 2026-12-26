"use client";

import { motion, AnimatePresence } from "framer-motion";
import PipMascot from "./PipMascot";

export default function LevelDownOverlay({ isVisible, level, onClose }) {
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
            className="surface-card w-full max-w-sm p-7 text-center flex flex-col items-center gap-4 shadow-2xl"
          >
            <PipMascot mood="resting" size={104} />
            <div>
              <h2 className="font-heading text-xl font-semibold text-text-main">
                Fresh chapter at Level {level || 0}
              </h2>
              <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">
                Progress goes up and down. Switch to Gentle mode in Settings anytime if you want zero XP loss on missed days.
              </p>
            </div>
            <button type="button" onClick={onClose} className="btn-primary w-full mt-2">
              Back to today
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
