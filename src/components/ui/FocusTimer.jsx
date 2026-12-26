"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { haptics, playGentleChime } from "@/lib/haptics";
import { sendLocalNotification } from "@/lib/notifications";

const PRESETS = [15, 25, 45];
const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FocusTimer({ onCompleteSession }) {
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const finishedRef = useRef(false);

  const totalSeconds = minutes * 60;
  const progress = (totalSeconds - secondsLeft) / Math.max(1, totalSeconds);
  const dashOffset = CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, progress)));

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0 && !finishedRef.current) {
      finishedRef.current = true;
      setIsRunning(false);
      setCompletedCount((c) => c + 1);
      haptics.focusDone();
      playGentleChime();
      sendLocalNotification(
        "Focus session complete",
        "Nice work. Take a short breath (+10 xp logged).",
        "carpediem-focus"
      );
      if (onCompleteSession) onCompleteSession(minutes);
      setSecondsLeft(minutes * 60);
    }
  }, [isRunning, secondsLeft, minutes, onCompleteSession]);

  const handleSelectPreset = (m) => {
    haptics.tap();
    finishedRef.current = false;
    setIsRunning(false);
    setMinutes(m);
    setSecondsLeft(m * 60);
  };

  const handleToggle = () => {
    haptics.tap();
    if (!isRunning) finishedRef.current = false;
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    haptics.tap();
    finishedRef.current = false;
    setIsRunning(false);
    setSecondsLeft(minutes * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="surface-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
          <Timer size={14} strokeWidth={1.6} className="text-accent" />
          <span>Focus timer</span>
        </span>
        {completedCount > 0 && (
          <span className="font-mono text-[11px] text-sage tabular-nums">
            {completedCount} done
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r={RADIUS}
                stroke="rgba(240, 237, 230, 0.1)"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="28"
                cy="28"
                r={RADIUS}
                stroke="#E5A93B"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>
            <span
              className={`absolute w-2 h-2 rounded-full transition-colors ${
                isRunning ? "bg-accent" : "bg-surface-bright"
              }`}
            />
          </div>
          <span className="font-mono text-2xl font-medium text-text-main tabular-nums tracking-tight">
            {mm}:{ss}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isRunning ? "Pause focus timer" : "Start focus timer"}
            className="min-w-[44px] min-h-[44px] rounded-lg bg-accent text-accent-ink inline-flex items-center justify-center hover:bg-[#EEB854] active:scale-95 transition-[background-color,transform] cursor-pointer"
          >
            {isRunning ? <Pause size={17} /> : <Play size={17} className="translate-x-[1px]" />}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset focus timer"
            className="min-w-[44px] min-h-[44px] rounded-lg bg-surface-raised border border-line text-text-secondary hover:text-text-main inline-flex items-center justify-center active:scale-95 transition-[color,transform] cursor-pointer"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {PRESETS.map((m) => {
          const active = minutes === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectPreset(m)}
              className={`min-h-[38px] rounded-md text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                active
                  ? "bg-surface-raised border-line-strong text-text-main"
                  : "bg-transparent border-transparent text-text-muted hover:text-text-main hover:bg-surface-raised/50"
              }`}
            >
              {m}m
            </button>
          );
        })}
      </div>
    </div>
  );
}
