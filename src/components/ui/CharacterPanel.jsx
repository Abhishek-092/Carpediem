"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Compass, Shirt, Check } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getLevelForXP, getTotalXPNeededForLevel, updateUserSettings } from "@/lib/db";
import { PIP_MESSAGES } from "@/lib/constants";
import { getHeroTier, getHeroPathLabel, getEquipmentBonuses, DEFAULT_HERO_PATH } from "@/lib/equipment";
import HeroAvatar from "./HeroAvatar";
import PipMascot, { speakCheezWhiz, CHEEZWHIZ_GREETING } from "./PipMascot";

export default function CharacterPanel({
  userProfile,
  tasks = [],
  recentCelebration = false,
  daysAway = 0,
}) {
  const { user, setUserProfile, avatarState } = useAuth();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleText, setBubbleText] = useState(CHEEZWHIZ_GREETING);
  const bubbleTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, []);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);

  const handleStartEditName = () => {
    setDraftName(userProfile?.name || "Traveler");
    setIsEditingName(true);
  };

  const handleSaveName = async () => {
    const cleaned = draftName.trim().slice(0, 24);
    if (!cleaned || !user) {
      setIsEditingName(false);
      return;
    }
    if (cleaned === (userProfile?.name || "Traveler")) {
      setIsEditingName(false);
      return;
    }
    setIsSavingName(true);
    try {
      await updateUserSettings(user.uid, { name: cleaned });
      setUserProfile((prev) => ({ ...prev, name: cleaned }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingName(false);
      setIsEditingName(false);
    }
  };

  const xp = userProfile?.xp || 0;
  const level = getLevelForXP(xp);
  const heroPath = userProfile?.heroPath || DEFAULT_HERO_PATH;
  const heroTier = getHeroTier(level, heroPath);

  // Strictly compute perks from ONLY currently equipped AND owned items
  const equippedGear = useMemo(
    () =>
      userProfile?.equippedGear && typeof userProfile.equippedGear === "object"
        ? userProfile.equippedGear
        : {},
    [userProfile?.equippedGear]
  );
  const ownedGear = useMemo(
    () => (Array.isArray(userProfile?.ownedGear) ? userProfile.ownedGear : []),
    [userProfile?.ownedGear]
  );
  const gearBonuses = useMemo(
    () => getEquipmentBonuses(equippedGear, ownedGear),
    [equippedGear, ownedGear]
  );

  const currentLevelMinXP = getTotalXPNeededForLevel(level);
  const nextLevelMinXP = getTotalXPNeededForLevel(level + 1);
  const xpNeededForNext = Math.max(1, nextLevelMinXP - currentLevelMinXP);
  const progressToNext = Math.max(0, xp - currentLevelMinXP);
  const progressPercentage = Math.min(100, Math.round((progressToNext / xpNeededForNext) * 100));

  const dailyTasks = useMemo(
    () => tasks.filter((t) => (t.frequency || "daily") === "daily"),
    [tasks]
  );
  const allDoneToday = useMemo(() => {
    if (dailyTasks.length === 0) return false;
    return dailyTasks.every((t) =>
      t.type === "streak" ? !!t.completedInCurrentPeriod : t.status === "completed"
    );
  }, [dailyTasks]);

  const mood = useMemo(() => {
    if (recentCelebration) return "celebrating";
    if (allDoneToday) return "allDone";
    if (daysAway >= 2) return "returning";
    if (avatarState === "RESTING") return "resting";
    return "idle";
  }, [recentCelebration, allDoneToday, daysAway, avatarState]);

  const messages = PIP_MESSAGES[mood] || PIP_MESSAGES.idle;
  const currentMessage = messages[quoteIdx % messages.length];

  const handleTapCheezWhiz = () => {
    const line =
      quoteIdx % 2 === 0
        ? `"${CHEEZWHIZ_GREETING}"`
        : currentMessage;
    setBubbleText(line);
    setQuoteIdx((prev) => prev + 1);
    setShowBubble(true);
    speakCheezWhiz(CHEEZWHIZ_GREETING);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => setShowBubble(false), 5000);
  };

  const stats = userProfile?.stats || {};
  const attributes = [
    { label: "Vitality", value: stats.health || 0, color: "bg-sage" },
    { label: "Intellect", value: (stats.learning || 0) + (stats.career || 0), color: "bg-secondary" },
    { label: "Craft", value: stats.creative || 0, color: "bg-accent" },
    { label: "Presence", value: (stats.social || 0) + (stats.personality || 0), color: "bg-[#A78BFA]" },
  ];
  const maxAttr = Math.max(25, ...attributes.map((a) => a.value));
  const pathLabel = getHeroPathLabel(heroPath);

  return (
    <section className="flex flex-col gap-4">
      {/* Main Evolving Hero Card with Attributes directly below Evolution Progress */}
      <div className="surface-card p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="inline-block w-2 h-2 rounded-full bg-accent shrink-0" />
              {isEditingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveName();
                  }}
                  className="flex items-center gap-1 min-w-0"
                >
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setIsEditingName(false);
                    }}
                    onBlur={handleSaveName}
                    maxLength={24}
                    autoFocus
                    aria-label="Edit display name"
                    className="w-28 bg-surface-dim border border-accent/50 rounded-md px-1.5 py-0.5 text-xs font-medium text-text-main outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSavingName}
                    onMouseDown={(e) => e.preventDefault()}
                    aria-label="Save name"
                    className="w-5 h-5 rounded bg-accent text-accent-ink inline-flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Check size={12} strokeWidth={2.5} />
                  </button>
                </form>
              ) : (
                <span className="text-xs font-medium text-text-secondary truncate">
                  <button
                    type="button"
                    onClick={handleStartEditName}
                    title="Tap to edit name"
                    className="hover:text-text-main hover:underline underline-offset-2 decoration-accent/60 transition-colors cursor-pointer"
                  >
                    {userProfile?.name || "Traveler"}
                  </button>
                  <span> · {pathLabel}</span>
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-heading text-xl font-semibold text-text-main">
                {heroTier.title}
              </span>
              <span className="font-mono text-xs text-accent tabular-nums">
                Lv {level}
              </span>
            </div>
            <span className="text-[11px] text-text-muted block mt-0.5 tabular-nums">
              Tier {heroTier.tier} of 5 · {progressToNext}/{xpNeededForNext} xp
            </span>
          </div>

          <Link
            href="/shop"
            title="Outfit & ornaments"
            className="inline-flex items-center gap-1 rounded-lg bg-surface-dim border border-line hover:border-line-strong px-2.5 py-1.5 text-[11px] font-medium text-text-secondary hover:text-text-main transition-colors shrink-0"
          >
            <Shirt size={13} className="text-accent" />
            <span>Gear</span>
          </Link>
        </div>

        {/* Centerpiece Evolving Hero Avatar */}
        <div className="rounded-xl bg-surface-dim border border-line py-3 flex flex-col items-center justify-center relative">
          <HeroAvatar
            level={level}
            equippedGear={equippedGear}
            heroPath={heroPath}
            mood={recentCelebration ? "celebrating" : "steady"}
            size={152}
          />
          {gearBonuses.activeItems.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 px-3 pt-1 pb-0.5">
              {gearBonuses.activeItems.map((item) => (
                <span
                  key={item.id}
                  className="rounded-md bg-surface border border-line px-2 py-0.5 text-[11px] text-text-secondary"
                  title={`${item.name}: ${item.perkDetail}`}
                >
                  {item.perkShort}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Evolution progress bar */}
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-surface-raised overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-accent"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-text-muted tabular-nums">
            <span>Evolution progress</span>
            <span>{progressPercentage}%</span>
          </div>
        </div>

        {/* Attributes placed cleanly below Evolution Progress */}
        <div className="pt-3 border-t border-line flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
              <Compass size={14} strokeWidth={1.6} className="text-accent" />
              Attributes
            </span>
            <span className="text-[11px] text-text-muted">Core stats</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {attributes.map((attr) => {
              const pct = attr.value === 0 ? 0 : Math.min(100, Math.round((attr.value / maxAttr) * 100));
              return (
                <div key={attr.label} className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-secondary">{attr.label}</span>
                    <span className="font-mono text-text-main tabular-nums">{attr.value}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-surface-raised overflow-hidden">
                    <div
                      className={`h-full rounded-full ${attr.color} transition-[width] duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating CheezWhiz Companion (bottom-left offset on Web desktop so FocusTimer moves up) */}
      <div className="fixed bottom-5 left-5 z-40 hidden lg:flex items-end gap-2.5 pointer-events-none">
        <button
          type="button"
          onClick={handleTapCheezWhiz}
          title="Tap CheezWhiz to speak"
          aria-label="Tap CheezWhiz to speak"
          className="pointer-events-auto cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-full"
        >
          <PipMascot mood={mood} size={62} />
        </button>

        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto surface-card border-line-strong px-3.5 py-2.5 max-w-[230px] shadow-xl mb-3"
          >
            <span className="text-[11px] font-medium text-accent block">CheezWhiz</span>
            <span className="text-xs leading-snug text-text-secondary block mt-0.5">
              {bubbleText}
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
