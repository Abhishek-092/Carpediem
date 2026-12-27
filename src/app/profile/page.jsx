"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getUserProfile, getLevelForXP, toggleEquipGear, updateUserSettings } from "@/lib/db";
import { ACHIEVEMENTS_LIST, ATTRIBUTE_LABELS } from "@/lib/constants";
import {
  HERO_PATHS,
  DEFAULT_HERO_PATH,
  getHeroTier,
  getHeroPathLabel,
  getHeroTiersForPath,
  EQUIPMENT_SLOTS,
  getEquipmentById,
  getEquipmentBonuses,
} from "@/lib/equipment";
import { ArrowLeft, Shirt, Check, Briefcase, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";

import dynamic from "next/dynamic";
import DashboardLayout from "@/components/layout/DashboardLayout";
import TopNav from "@/components/ui/TopNav";
import HeroAvatar from "@/components/ui/HeroAvatar";
import AchievementMedal from "@/components/ui/AchievementMedal";
import { haptics } from "@/lib/haptics";
import { useIsAndroidApp } from "@/lib/platform";

const StatRadarChart = dynamic(() => import("@/components/ui/RadarChart"), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] flex items-center justify-center text-xs text-text-muted">
      Loading chart...
    </div>
  ),
});

export default function ProfilePage() {
  const { user, userProfile, setUserProfile, loading, loginWithGoogle } = useAuth();
  const isAndroid = useIsAndroidApp();
  const [dataLoading, setDataLoading] = useState(() => !userProfile);
  const [pathExpanded, setPathExpanded] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid)
      .then((profile) => profile && setUserProfile(profile))
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, setUserProfile]);

  const handleToggleEquip = async (slot, itemId) => {
    if (!user) return;
    haptics.tap();
    try {
      const updated = await toggleEquipGear(user.uid, slot, itemId);
      setUserProfile((prev) => ({ ...prev, equippedGear: updated }));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectPath = async (pathId) => {
    if (!user) return;
    haptics.tap();
    setUserProfile((prev) => ({ ...prev, heroPath: pathId }));
    try {
      await updateUserSettings(user.uid, { heroPath: pathId });
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || (user && dataLoading)) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center text-sm text-text-secondary">
        Ready to seize the day...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center p-6">
        <div className="surface-card p-8 max-w-sm w-full text-center flex flex-col items-center gap-4">
          <HeroAvatar level={1} size={112} />
          <h1 className="brand-wordmark text-2xl">CarpeDiem</h1>
          <button type="button" onClick={loginWithGoogle} className="btn-primary w-full">
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  const xp = userProfile?.xp || 0;
  const level = getLevelForXP(xp);
  const heroPath = userProfile?.heroPath || DEFAULT_HERO_PATH;
  const currentTier = getHeroTier(level, heroPath);
  const pathTiers = getHeroTiersForPath(heroPath);
  const ownedGear = Array.isArray(userProfile?.ownedGear) ? userProfile.ownedGear : [];
  const equippedGear = userProfile?.equippedGear || {};
  const gearBonuses = getEquipmentBonuses(equippedGear, ownedGear);

  const stats = {
    career: userProfile?.stats?.career || 0,
    learning: userProfile?.stats?.learning || 0,
    creative: userProfile?.stats?.creative || 0,
    social: userProfile?.stats?.social || 0,
    health: userProfile?.stats?.health || 0,
    personality: userProfile?.stats?.personality || 0,
  };
  const unlocked = userProfile?.achievements || [];

  if (isAndroid) {
    return (
      <div className="min-h-[100dvh] bg-background text-text-main pb-24">
        <TopNav />
        <main className="mx-auto max-w-[600px] px-4 pt-3 flex flex-col gap-4">
          {/* Top: Avatar + Name/Tier + Open Wardrobe & Open Inventory */}
          <section className="surface-card p-4 flex flex-col items-center text-center gap-3">
            <div className="rounded-2xl bg-surface-dim border border-line p-2.5">
              <HeroAvatar level={level} equippedGear={equippedGear} heroPath={heroPath} size={136} />
            </div>
            <div>
              <h1 className="font-heading text-lg font-semibold text-text-main">
                {userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "Traveler")}
              </h1>
              <p className="text-xs text-text-secondary mt-0.5">
                {getHeroPathLabel(heroPath)} · Tier {currentTier.tier} {currentTier.title} · Lv {level}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <Link href="/inventory" className="btn-secondary !py-2.5 !px-3 !text-xs min-h-[42px]">
                <Shirt size={14} className="text-accent" />
                <span>Open wardrobe</span>
              </Link>
              <Link href="/inventory" className="btn-secondary !py-2.5 !px-3 !text-xs min-h-[42px]">
                <Briefcase size={14} className="text-secondary" />
                <span>Open inventory</span>
              </Link>
            </div>
          </section>

          {/* Attributes right below avatar */}
          <section className="surface-card p-4">
            <h2 className="font-heading text-sm font-semibold text-text-main mb-3">
              Attributes
            </h2>
            <div className="h-[210px] mb-3">
              <StatRadarChart stats={stats} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(stats).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-lg bg-surface-dim border border-line px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="text-text-secondary">{ATTRIBUTE_LABELS[key] || key}</span>
                  <span className="font-mono font-medium text-text-main tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Collapsible Hero Path showing only Selected Path & Current Evolution until expanded */}
          <section className="surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setPathExpanded((prev) => !prev)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="min-w-0 grid grid-cols-2 gap-3 flex-1">
                <div className="min-w-0">
                  <div className="text-[11px] text-text-muted">Selected hero path</div>
                  <div className="text-sm font-semibold text-text-main truncate">
                    {getHeroPathLabel(heroPath)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-text-muted">Current evolution</div>
                  <div className="text-sm font-semibold text-accent truncate">
                    {currentTier.title}
                  </div>
                </div>
              </div>
              {pathExpanded ? (
                <ChevronUp size={16} className="text-text-muted shrink-0" />
              ) : (
                <ChevronDown size={16} className="text-text-muted shrink-0" />
              )}
            </button>

            {pathExpanded && (
              <div className="px-4 pb-4 pt-1 border-t border-line flex flex-col gap-2">
                {HERO_PATHS.map((p) => {
                  const active = heroPath === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        handleSelectPath(p.id);
                        setPathExpanded(false);
                      }}
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? "border-accent/55 bg-accent-soft"
                          : "border-line bg-surface-dim hover:border-line-strong"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-text-main">{p.label}</div>
                        <div className="text-[11px] text-text-muted">{p.weaponHint}</div>
                      </div>
                      {active && <Check size={14} className="text-accent shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Single-line Character Evolution */}
          <section className="surface-card p-4">
            <h2 className="font-heading text-sm font-semibold text-text-main mb-2.5">
              Character evolution
            </h2>
            <div className="flex items-center justify-between gap-1 overflow-x-auto pb-0.5">
              {pathTiers.map((t, idx) => {
                const unlockedTier = level >= t.minLevel;
                const isCurrent = currentTier.tier === t.tier;
                return (
                  <div key={t.tier} className="flex items-center gap-1 shrink-0">
                    <span
                      className={`text-[11px] whitespace-nowrap px-1.5 py-1 rounded-md border ${
                        isCurrent
                          ? "text-accent font-semibold border-accent/50 bg-accent-soft"
                          : unlockedTier
                            ? "text-text-main border-line-strong bg-surface-dim"
                            : "text-text-muted border-line bg-surface-dim opacity-55"
                      }`}
                    >
                      {t.title}
                    </span>
                    {idx < pathTiers.length - 1 && (
                      <span className="text-text-muted text-[10px]">›</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {/* Left Hero Sheet */}
      <div className="surface-card p-5 flex flex-col gap-5">
        <Link
          href="/"
          className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to today</span>
        </Link>

        <div className="flex flex-col items-center text-center gap-2">
          <div className="rounded-2xl bg-surface-dim border border-line p-3">
            <HeroAvatar level={level} equippedGear={equippedGear} heroPath={heroPath} size={156} />
          </div>
          <h1 className="font-heading text-xl font-semibold text-text-main mt-2">
            {userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "Traveler")}
          </h1>
          <p className="text-xs text-text-secondary">
            Tier {currentTier.tier} {currentTier.title} · {getHeroPathLabel(heroPath)} · Lv {level}
          </p>
        </div>

        {/* Open Wardrobe Button directly below the user card */}
        <Link
          href="/inventory"
          className="btn-secondary w-full !py-2.5 !text-xs"
        >
          <Shirt size={14} className="text-accent" />
          <span>Open wardrobe</span>
        </Link>

        {/* Equipped Slots Summary */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span className="font-medium">Equipped gear</span>
            <Link href="/shop" className="text-accent hover:underline">
              Shop
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {EQUIPMENT_SLOTS.map(({ id, label }) => {
              const equippedId = equippedGear[id];
              const equippedItem = equippedId ? getEquipmentById(equippedId) : null;
              return (
                <div
                  key={id}
                  className="rounded-lg bg-surface-dim border border-line px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-text-muted">{label}</span>
                  {equippedItem ? (
                    <button
                      type="button"
                      onClick={() => handleToggleEquip(id, equippedItem.id)}
                      className="text-text-main hover:text-danger transition-colors font-medium truncate cursor-pointer"
                      title="Click to unequip"
                    >
                      {equippedItem.name}
                    </button>
                  ) : (
                    <span className="text-text-muted/60">Empty</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Perks List */}
        {gearBonuses.activeItems.length > 0 && (
          <div className="rounded-xl bg-accent-soft border border-accent/25 p-3.5 flex flex-col gap-1.5">
            <span className="text-xs font-medium text-accent">Active ornament perks</span>
            {gearBonuses.activeItems.map((item) => (
              <div key={item.id} className="text-[11px] text-text-main flex items-center gap-1.5">
                <Check size={12} className="text-accent shrink-0" />
                <span>{item.perkShort}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Path Selector, Evolution Tiers, Radar, Milestones */}
      <>
        <TopNav />
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-4 min-h-0">
          {/* Hero Path Selector (Knight default / Wizard / Ranger) */}
          <section className="surface-card p-5">
            <h2 className="font-heading text-base font-semibold text-text-main mb-3">
              Hero path
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {HERO_PATHS.map((p) => {
                const active = heroPath === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPath(p.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-accent/55 bg-accent-soft"
                        : "border-line bg-surface-dim hover:border-line-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-text-main">{p.label}</span>
                      {active && <Check size={14} className="text-accent" />}
                    </div>
                    <span className="text-xs text-text-muted mt-0.5 block">{p.weaponHint}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Evolution Tiers */}
          <section className="surface-card p-5">
            <h2 className="font-heading text-base font-semibold text-text-main mb-3">
              Character evolution
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {pathTiers.map((t) => {
                const unlockedTier = level >= t.minLevel;
                const isCurrent = currentTier.tier === t.tier;
                return (
                  <div
                    key={t.tier}
                    className={`rounded-xl border p-3 flex flex-col items-center text-center gap-1 ${
                      isCurrent
                        ? "border-accent/50 bg-accent-soft"
                        : unlockedTier
                          ? "border-line-strong bg-surface-dim"
                          : "border-line bg-surface-dim opacity-50"
                    }`}
                  >
                    <span className="font-mono text-[11px] text-text-muted tabular-nums">
                      Lv {t.minLevel}+
                    </span>
                    <span className="text-xs font-medium text-text-main">{t.title}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Attribute Radar */}
          <section className="surface-card p-5">
            <h2 className="font-heading text-base font-semibold text-text-main mb-4">
              Attribute balance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 h-[250px]">
                <StatRadarChart stats={stats} />
              </div>
              <div className="md:col-span-6 flex flex-col gap-3">
                {Object.entries(stats).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between pb-2.5 border-b border-line last:border-b-0"
                  >
                    <span className="text-sm text-text-secondary">
                      {ATTRIBUTE_LABELS[key] || key}
                    </span>
                    <span className="font-mono text-sm font-medium text-text-main tabular-nums">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Milestones */}
          <section className="surface-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-base font-semibold text-text-main">Milestones</h2>
              <span className="font-mono text-xs text-text-muted tabular-nums">
                {unlocked.length} of {ACHIEVEMENTS_LIST.length}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ACHIEVEMENTS_LIST.slice(0, 18).map((ach) => {
                const isUnlocked = unlocked.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3 flex items-center gap-2.5 ${
                      isUnlocked ? "border-accent/30 bg-accent-soft" : "border-line bg-surface-dim opacity-60"
                    }`}
                  >
                    <AchievementMedal category={ach.category} tier={ach.tier} unlocked={isUnlocked} size={34} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-text-main truncate">{ach.title}</div>
                      <div className="text-[11px] text-text-muted mt-0.5 line-clamp-2">{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <Link href="/achievements" className="btn-ghost mt-3 !text-xs w-fit">
              View all milestones
            </Link>
          </section>
        </div>
      </>
    </DashboardLayout>
  );
}
