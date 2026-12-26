"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { ACHIEVEMENTS_LIST } from "@/lib/constants";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import TopNav from "@/components/ui/TopNav";
import AchievementMedal from "@/components/ui/AchievementMedal";

export default function AchievementsPage() {
  const { userProfile } = useAuth();
  const [category, setCategory] = useState("All");

  const unlocked = userProfile?.achievements || [];
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(ACHIEVEMENTS_LIST.map((a) => a.category)))],
    []
  );

  const filtered = useMemo(
    () =>
      category === "All"
        ? ACHIEVEMENTS_LIST
        : ACHIEVEMENTS_LIST.filter((a) => a.category === category),
    [category]
  );

  const unlockedCount = ACHIEVEMENTS_LIST.filter((a) => unlocked.includes(a.id)).length;
  const pct = Math.round((unlockedCount / Math.max(1, ACHIEVEMENTS_LIST.length)) * 100);

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-10">
      <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        <div className="surface-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-main mb-2"
            >
              <ArrowLeft size={13} />
              <span>Back to profile</span>
            </Link>
            <h1 className="font-heading text-2xl font-semibold text-text-main">Milestones</h1>
            <p className="text-sm text-text-secondary mt-1">
              Quiet markers of consistency, resilience, and showing up again.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
            <span className="font-heading text-2xl font-semibold text-text-main tabular-nums">
              {unlockedCount} / {ACHIEVEMENTS_LIST.length}
            </span>
            <div className="w-40 h-1.5 rounded-full bg-surface-raised overflow-hidden">
              <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                category === cat
                  ? "bg-surface-raised border-line-strong text-text-main"
                  : "bg-transparent border-transparent text-text-muted hover:text-text-main hover:bg-surface-raised/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((ach) => {
            const isUnlocked = unlocked.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`surface-card p-4 flex items-start gap-3.5 ${
                  isUnlocked ? "!border-accent/35 !bg-accent-soft" : "opacity-65"
                }`}
              >
                <AchievementMedal category={ach.category} tier={ach.tier} unlocked={isUnlocked} size={42} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-medium text-text-main truncate">{ach.title}</h2>
                    <span className="font-mono text-xs text-text-muted tabular-nums shrink-0">
                      +{ach.rewardXP} xp
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                    {ach.description}
                  </p>
                  <span className="inline-block text-[11px] text-text-muted mt-2">
                    {ach.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
