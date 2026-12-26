"use client";

import { motion } from "framer-motion";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

/**
 * Compact 7-day lantern rhythm strip.
 * Lights up today's lantern live as quests are completed. Calm, scannable,
 * and rewarding without creating guilt.
 */
export default function WeeklyRhythm({ doneToday = 0, totalToday = 0, activeHabits = 0 }) {
  const jsDay = new Date().getDay(); // 0 = Sun ... 6 = Sat
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const todayRatio = totalToday > 0 ? doneToday / totalToday : 0;

  return (
    <div className="flex items-center justify-between gap-2" aria-label="Weekly rhythm">
      <div className="flex items-center gap-1.5">
        {DAYS.map((label, idx) => {
          const isToday = idx === todayIdx;
          const isPast = idx < todayIdx;
          const lit =
            isToday
              ? todayRatio > 0
              : isPast && activeHabits > 0 && idx >= Math.max(0, todayIdx - Math.min(activeHabits, 6));
          const fullToday = isToday && totalToday > 0 && doneToday === totalToday;

          return (
            <div
              key={`${label}-${idx}`}
              className="flex flex-col items-center gap-1"
              title={isToday ? `Today: ${doneToday} of ${totalToday} done` : label}
            >
              <motion.span
                initial={false}
                animate={{
                  scale: fullToday ? [1, 1.25, 1] : 1,
                }}
                transition={{ duration: 0.35 }}
                className={`block w-2.5 h-2.5 rounded-full transition-colors duration-200 ${
                  fullToday
                    ? "bg-sage ring-2 ring-sage/30"
                    : isToday && lit
                      ? "bg-accent ring-2 ring-accent/30"
                      : isToday
                        ? "bg-surface-bright ring-1 ring-line-strong"
                        : lit
                          ? "bg-accent/65"
                          : "bg-surface-raised"
                }`}
              />
              <span
                className={`text-[11px] leading-none font-mono ${
                  isToday ? "text-text-main font-medium" : "text-text-muted"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
