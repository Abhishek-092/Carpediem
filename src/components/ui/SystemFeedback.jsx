"use client";

import { useEffect } from "react";
import { Trophy, CheckCircle2, Info, AlertCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SystemFeedback({ feedbackList, removeFeedback }) {
  if (!feedbackList || feedbackList.length === 0) return null;

  return (
    <div className="fixed top-3 sm:top-auto sm:bottom-6 left-1/2 -translate-x-1/2 z-[95] flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-md">
      <AnimatePresence>
        {feedbackList.map((feedback) => (
          <FeedbackPopup key={feedback.id} feedback={feedback} removeFeedback={removeFeedback} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function FeedbackPopup({ feedback, removeFeedback }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      removeFeedback(feedback.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [feedback.id, removeFeedback]);

  const { type, action, xpGained, streakUpdated, achievement, penalty, title, message, onUndo } = feedback;

  const isAchievement = type === "achievement";
  const isError = type === "error";
  const isPenalty = type === "penalty";
  const isSkipped = action === "failed";
  const isDeleted = action === "deleted";

  let Icon = CheckCircle2;
  let iconColor = "text-sage";
  let heading = "Quest complete";
  let sub = xpGained > 0 ? `+${xpGained} xp` : "";

  if (isAchievement && achievement) {
    Icon = Trophy;
    iconColor = "text-accent";
    heading = achievement.title || "Milestone unlocked";
    sub = achievement.rewardXP ? `+${achievement.rewardXP} xp` : "";
  } else if (isError) {
    Icon = AlertCircle;
    iconColor = "text-danger";
    heading = title || "Could not save";
    sub = message || "";
  } else if (isPenalty) {
    Icon = Info;
    iconColor = "text-accent";
    heading = message || "Logged";
    sub = penalty ? `-${penalty} xp` : "";
  } else if (isDeleted) {
    Icon = Info;
    iconColor = "text-text-secondary";
    heading = "Quest removed";
    sub = message || "";
  } else if (isSkipped) {
    Icon = Info;
    iconColor = "text-text-secondary";
    heading = "Quest skipped";
    sub = streakUpdated ? "Streak saved with grace buffer" : "";
  } else if (action === "updated" || action === "restored") {
    Icon = CheckCircle2;
    iconColor = "text-secondary";
    heading = message || "Saved";
    sub = "";
  } else if (streakUpdated) {
    sub = xpGained > 0 ? `+${xpGained} xp · Rhythm kept` : "Rhythm kept";
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto w-full sm:w-auto min-w-[260px] surface-raised px-4 py-3 flex items-center justify-between gap-3 shadow-xl"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon size={16} strokeWidth={1.8} className={`${iconColor} shrink-0`} />
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-main truncate">{heading}</div>
          {sub && <div className="text-xs font-mono text-text-secondary tabular-nums">{sub}</div>}
        </div>
      </div>

      {onUndo && (
        <button
          type="button"
          onClick={() => {
            onUndo();
            removeFeedback(feedback.id);
          }}
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent-soft transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw size={12} />
          <span>Undo</span>
        </button>
      )}
    </motion.div>
  );
}
