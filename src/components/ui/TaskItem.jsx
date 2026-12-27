"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Flame,
  Shield,
  Trash2,
  GripVertical,
  Edit2,
  RotateCcw,
  Calendar,
  AlertCircle,
  X,
} from "lucide-react";
import { getSystemDate } from "@/lib/db";
import { TAG_COLORS, TAG_BADGE_STYLES, getQuestTierForXP, isExtraTag } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import { useIsAndroidApp } from "@/lib/platform";

export default function TaskItem({
  task,
  onComplete,
  onFail,
  onUndo,
  onDelete,
  onEdit,
  dragControls,
  isEditing = false,
}) {
  const { userProfile } = useAuth();
  const isAndroid = useIsAndroidApp();
  const reducedMotion = useReducedMotion();
  const [sparkKey, setSparkKey] = useState(0);

  const parseDeadlineDate = (dateStr) => {
    if (!dateStr) return null;
    if (dateStr.includes("/")) {
      const parts = dateStr.split("/");
      if (parts.length === 3) {
        const d = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        let y = parseInt(parts[2], 10);
        if (parts[2].length === 2) y += 2000;
        return new Date(y, m, d);
      }
    }
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    return new Date(dateStr);
  };

  const getDeadlineLabel = (dateStr) => {
    if (!dateStr) return null;
    const today = getSystemDate();
    today.setHours(0, 0, 0, 0);
    const target = parseDeadlineDate(dateStr);
    if (!target || isNaN(target.getTime())) return { text: "Scheduled", tone: "neutral" };
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return { text: "Today", tone: "accent" };
    if (diffDays === 1) return { text: "Tomorrow", tone: "accent" };
    if (diffDays === -1) return { text: "Yesterday", tone: "danger" };
    if (diffDays > 1) return { text: `In ${diffDays} days`, tone: "neutral" };
    return { text: `${Math.abs(diffDays)}d ago`, tone: "danger" };
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "No date";
    const parsed = parseDeadlineDate(dateStr);
    if (!parsed || isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Milestone / important date card
  if (task.frequency === "deadlines") {
    const countdown = getDeadlineLabel(task.deadlineDate);
    const toneClass =
      countdown?.tone === "danger"
        ? "text-danger"
        : countdown?.tone === "accent"
          ? "text-accent"
          : "text-text-secondary";

    return (
      <div
        id={`task-${task.id}`}
        className="group surface-card px-4 py-3.5 flex items-center gap-3 hover:border-line-strong transition-colors select-none"
      >
        <div
          className="text-text-muted/50 hover:text-text-secondary cursor-grab active:cursor-grabbing shrink-0"
          onPointerDown={dragControls ? (e) => dragControls.start(e) : undefined}
        >
          <GripVertical size={15} />
        </div>

        <div className="w-8 h-8 rounded-lg bg-surface-raised border border-line flex items-center justify-center shrink-0">
          <Calendar size={15} strokeWidth={1.6} className={toneClass} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-text-main truncate">{task.title}</div>
          <div className="text-xs text-text-muted mt-0.5 tabular-nums">
            {formatDate(task.deadlineDate)}
          </div>
        </div>

        {countdown && (
          <span className={`text-xs font-medium tabular-nums shrink-0 ${toneClass}`}>
            {countdown.text}
          </span>
        )}

        <div className={`flex items-center gap-1 shrink-0 ${isEditing ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"}`}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit && onEdit(task);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-9 h-9 sm:w-7 sm:h-7 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
              isEditing
                ? "text-text-main bg-surface-raised border border-line-strong hover:border-accent/50"
                : "text-text-muted hover:text-text-main hover:bg-surface-raised"
            }`}
            title="Edit deadline"
            aria-label="Edit deadline"
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete && onDelete(task);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-9 h-9 sm:w-7 sm:h-7 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
              isEditing
                ? "text-danger bg-danger/10 border border-danger/30 hover:bg-danger/20"
                : "text-text-muted hover:text-danger hover:bg-surface-raised"
            }`}
            title="Remove deadline"
            aria-label="Remove deadline"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  }

  const isEmergency = task.type === "emergency";
  const isStreak = task.type === "streak";
  const isStreakDone = isStreak && !!task.completedInCurrentPeriod;
  const isNormalDone = !isStreak && task.status === "completed";
  const isDone = isStreakDone || isNormalDone;
  const isSkipped = task.status === "failed";
  const isCooling = isStreak && !isStreakDone && !!task.graceUsed && (task.streakCount || 0) > 0;

  const streakCount = task.streakCount || 0;
  const displayedStreak = isStreakDone ? streakCount + 1 : streakCount;
  const isBurningStreak = isStreak && !isCooling && (isStreakDone || displayedStreak > 0);

  const handleTogglePrimary = (e) => {
    e.stopPropagation();
    if (isDone || isSkipped) {
      if (onUndo) onUndo(task.id);
    } else {
      setSparkKey((k) => k + 1);
      onComplete && onComplete(task.id);
    }
  };

  return (
    <div
      id={`task-${task.id}`}
      className={`group relative rounded-xl border px-3.5 py-3 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3 transition-[background-color,border-color,opacity] duration-150 select-none ${
        isBurningStreak
          ? `streak-burning-card ${isDone ? "opacity-90" : ""}`
          : isDone
            ? "bg-surface/50 border-line opacity-65"
            : isSkipped
              ? "bg-surface/40 border-line opacity-55"
              : isEmergency
                ? "bg-surface border-danger/30 hover:border-danger/50"
                : isCooling
                  ? "bg-surface border-accent/30 hover:border-accent/50"
                  : "bg-surface border-line hover:border-line-strong"
      }`}
    >
      {/* Subtle rising embers on active burning streak cards */}
      {isBurningStreak && (
        <>
          <span aria-hidden="true" className="streak-ember" style={{ left: "14%", animationDelay: "0s" }} />
          <span aria-hidden="true" className="streak-ember" style={{ left: "48%", animationDelay: "0.75s", background: "#F97316" }} />
          <span aria-hidden="true" className="streak-ember" style={{ left: "82%", animationDelay: "1.4s" }} />
        </>
      )}
      <div className="flex items-start gap-3 flex-1 min-w-0">
      {/* Drag Handle */}
      <div
        className="pt-1 text-text-muted/35 hover:text-text-secondary cursor-grab active:cursor-grabbing shrink-0 hidden sm:block"
        onPointerDown={dragControls ? (e) => dragControls.start(e) : undefined}
      >
        <GripVertical size={15} />
      </div>

      {/* Tactile Checkbox Button with Micro-Spark */}
      <div className="relative mt-0.5 shrink-0">
        {sparkKey > 0 && isDone && (
          <motion.span
            key={sparkKey}
            initial={{ scale: 0.6, opacity: 0.85 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 rounded-md border border-sage"
          />
        )}
        <button
          type="button"
          onClick={handleTogglePrimary}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={isDone ? "Undo completion" : isSkipped ? "Restore quest" : "Complete quest"}
          className={`relative z-10 w-8 h-8 sm:w-6 sm:h-6 rounded-md border flex items-center justify-center transition-[background-color,border-color,transform] duration-150 active:scale-90 cursor-pointer ${
            isDone
              ? "bg-sage border-sage text-[#111512]"
              : isSkipped
                ? "bg-surface-raised border-line-strong text-text-muted"
                : isEmergency
                  ? "border-danger/60 hover:border-danger hover:bg-danger/10"
                  : "border-line-strong hover:border-accent hover:bg-accent-soft"
          }`}
        >
          {isDone ? (
            <Check size={14} strokeWidth={2.6} />
          ) : isSkipped ? (
            <RotateCcw size={12} strokeWidth={2} />
          ) : null}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {isEmergency && !isDone && !isSkipped && (
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
          )}
          <span
            className={`text-sm font-medium leading-snug ${
              isDone || isSkipped ? "line-through text-text-muted" : "text-text-main"
            }`}
          >
            {task.title}
          </span>
        </div>

        {/* Quiet Metadata Row */}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {isStreak && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums border ${
                isCooling
                  ? "text-accent border-accent/30 bg-accent-soft"
                  : isStreakDone || displayedStreak > 0
                    ? "text-amber-300 border-accent/40 bg-accent-soft"
                    : "text-text-muted border-line bg-surface-dim"
              }`}
            >
              {isCooling ? (
                <Shield size={11} />
              ) : isStreakDone || displayedStreak > 0 ? (
                <motion.span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center text-accent"
                  animate={
                    reducedMotion
                      ? undefined
                      : {
                          scale: [1, 1.18, 0.98, 1.12, 1],
                          rotate: [0, -6, 4, -3, 0],
                          opacity: [0.85, 1, 0.9, 1, 0.85],
                        }
                  }
                  transition={
                    reducedMotion
                      ? undefined
                      : {
                          duration: 1.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                >
                  <Flame size={11} className="fill-accent/35" />
                </motion.span>
              ) : (
                <Flame size={11} />
              )}
              <span>
                {isCooling
                  ? `${displayedStreak} saved`
                  : `${displayedStreak} streak`}
              </span>
            </span>
          )}

          {isEmergency && !isDone && !isSkipped && (
            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-danger border border-danger/25 bg-danger/10">
              <AlertCircle size={11} />
              <span>Priority</span>
            </span>
          )}

          {task.xpReward > 0 && (() => {
            const tier = getQuestTierForXP(task.xpReward);
            const tierCls =
              tier.id === "boss"
                ? "text-accent border-accent/35 bg-accent-soft"
                : tier.id === "challenge"
                  ? "text-secondary border-secondary/30 bg-secondary/10"
                  : tier.id === "quest"
                    ? "text-text-secondary border-line-strong bg-surface-raised"
                    : "text-text-muted border-line bg-surface-dim";
            return (
              <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium border ${tierCls}`}>
                {tier.label}
              </span>
            );
          })()}

          {task.moduleTitle && (
            <span className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-secondary border border-secondary/25 bg-secondary/10">
              {task.moduleTitle}
            </span>
          )}

          {task.tags &&
            task.tags.slice(0, 4).map((tag, idx) => {
              const key = tag.toLowerCase().trim();
              if (isExtraTag(key)) {
                return (
                  <span
                    key={idx}
                    title="Schedule quest for next cycle"
                    style={TAG_BADGE_STYLES.extra}
                    className="inline-flex items-center -skew-x-12 rounded-[3px] px-2 py-0.5 text-[11px] font-semibold border"
                  >
                    <span className="skew-x-12">Extra</span>
                  </span>
                );
              }
              const badgeStyle = TAG_BADGE_STYLES[key];
              const colorClass = badgeStyle
                ? ""
                : TAG_COLORS[key] || "text-text-secondary border-line bg-surface-dim";
              return (
                <span
                  key={idx}
                  style={badgeStyle}
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold border capitalize ${colorClass}`}
                >
                  {tag}
                </span>
              );
            })}

          {isSkipped && (
            <span className="text-[11px] text-text-muted">Skipped</span>
          )}
        </div>
      </div>
      </div>

      {/* Right Side XP + Quiet Hover Actions (clean full-width footer row on mobile) */}
      <div
        className={`flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-11 sm:pl-0 pt-1 sm:pt-0 ${
          isAndroid ? "" : "border-t border-line/50 sm:border-t-0"
        }`}
      >
        <span
          className={`font-mono text-xs tabular-nums whitespace-nowrap ${
            isDone ? "text-sage" : isSkipped ? "text-text-muted" : "text-text-secondary"
          }`}
        >
          +{task.xpReward} xp
        </span>

        <div className={`flex items-center gap-0.5 sm:gap-1 ${isEditing ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"}`}>
          {!isDone && !isSkipped && !isEditing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFail && onFail(task.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-text-muted hover:text-text-main hover:bg-surface-raised transition-colors cursor-pointer"
              title="Skip for now"
              aria-label="Skip quest"
            >
              <X size={14} />
            </button>
          )}

          {(userProfile?.clumsyHands || isDone || isSkipped) && (isDone || isSkipped) && !isEditing && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUndo && onUndo(task.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-7 h-7 rounded-md inline-flex items-center justify-center text-text-muted hover:text-accent hover:bg-surface-raised transition-colors cursor-pointer"
              title="Undo"
              aria-label="Undo quest"
            >
              <RotateCcw size={13} />
            </button>
          )}

          {(isEditing || (task.status === "pending" && !isDone)) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit && onEdit(task);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`w-9 h-9 sm:w-7 sm:h-7 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
                isEditing
                  ? "text-text-main bg-surface-raised border border-line-strong hover:border-accent/50"
                  : "text-text-muted hover:text-text-main hover:bg-surface-raised"
              }`}
              title="Edit"
              aria-label="Edit quest"
            >
              <Edit2 size={13} />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete && onDelete(task);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-9 h-9 sm:w-7 sm:h-7 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
              isEditing
                ? "text-danger bg-danger/10 border border-danger/30 hover:bg-danger/20"
                : "text-text-muted hover:text-danger hover:bg-surface-raised"
            }`}
            title="Delete"
            aria-label="Delete quest"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
