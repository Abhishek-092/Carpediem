"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getUserProfile,
  getRewards,
  createReward,
  redeemReward,
  deleteReward,
  buyEquipment,
  toggleEquipGear,
  getLevelForXP,
} from "@/lib/db";
import { EQUIPMENT_CATALOG, EQUIPMENT_SLOTS } from "@/lib/equipment";
import { ArrowLeft, ShoppingBag, Plus, Trash2, X, Shirt, Check, Sparkles } from "lucide-react";
import Link from "next/link";

import TopNav from "@/components/ui/TopNav";
import SystemFeedback from "@/components/ui/SystemFeedback";
import HeroAvatar from "@/components/ui/HeroAvatar";
import EquipmentArt from "@/components/ui/EquipmentArt";
import { haptics } from "@/lib/haptics";

const CATEGORIES = ["food", "books", "breaks", "treats"];
const RARITIES = ["common", "uncommon", "rare", "epic", "legendary"];

const RARITY_STYLES = {
  common: "text-text-secondary border-line bg-surface-dim",
  uncommon: "text-[#5BA87E] border-[#5BA87E]/40 bg-[#5BA87E]/12",
  rare: "text-[#6BA0DC] border-[#5A8AC2]/45 bg-[#5A8AC2]/14",
  epic: "text-[#A78BFA] border-[#8E75C4]/45 bg-[#8E75C4]/14",
  legendary: "text-[#E8B14A] border-[#D99B32]/50 bg-[#D99B32]/14",
  mythic: "text-[#F4CA64] border-[#E5B44A]/55 bg-[#E5B44A]/16",
};

const RARITY_CARD_STYLES = {
  common: "border-line bg-surface",
  uncommon: "border-[#5BA87E]/28 bg-gradient-to-b from-[#5BA87E]/[0.07] to-surface",
  rare: "border-[#5A8AC2]/38 bg-gradient-to-b from-[#5A8AC2]/[0.11] to-surface",
  epic: "border-[#8E75C4]/36 bg-gradient-to-b from-[#8E75C4]/[0.10] to-surface",
  legendary: "border-[#D99B32]/42 bg-gradient-to-b from-[#D99B32]/[0.11] to-surface",
  mythic: "border-[#E5B44A]/50 bg-gradient-to-b from-[#E5B44A]/[0.14] to-surface",
};

export default function ShopPage() {
  const { user, userProfile, setUserProfile } = useAuth();
  const [section, setSection] = useState("gear"); // "gear" | "rewards"
  const [slotFilter, setSlotFilter] = useState("all");
  const [previewGear, setPreviewGear] = useState({});
  const [busyId, setBusyId] = useState(null);

  // Custom real-life rewards state
  const [rewards, setRewards] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("25");
  const [category, setCategory] = useState("treats");
  const [rarity, setRarity] = useState("common");
  const [saving, setSaving] = useState(false);
  const [feedbackList, setFeedbackList] = useState([]);

  const addFeedback = useCallback((item) => {
    const id = Date.now() + Math.random();
    setFeedbackList((prev) => [...prev, { ...item, id }]);
  }, []);

  const removeFeedback = useCallback((id) => {
    setFeedbackList((prev) => prev.filter((f) => f.id !== id));
  }, []);

  useEffect(() => {
    if (!user) {
      setDataLoading(false);
      return;
    }
    Promise.all([getUserProfile(user.uid), getRewards(user.uid)])
      .then(([profile, list]) => {
        if (profile) {
          setUserProfile(profile);
          setPreviewGear(profile.equippedGear || {});
        }
        if (list) setRewards(list);
      })
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, setUserProfile]);

  const ownedGear = Array.isArray(userProfile?.ownedGear) ? userProfile.ownedGear : [];
  const equippedGear = userProfile?.equippedGear || {};
  const level = getLevelForXP(userProfile?.xp || 0);
  const gold = userProfile?.gold || 0;

  const filteredGear = useMemo(() => {
    if (slotFilter === "all") return EQUIPMENT_CATALOG;
    return EQUIPMENT_CATALOG.filter((item) => item.slot === slotFilter);
  }, [slotFilter]);

  const handlePreview = (item) => {
    haptics.tap();
    setPreviewGear((prev) => {
      const next = { ...prev };
      if (next[item.slot] === item.id) {
        if (equippedGear[item.slot]) next[item.slot] = equippedGear[item.slot];
        else delete next[item.slot];
      } else {
        next[item.slot] = item.id;
      }
      return next;
    });
  };

  const handleBuyOrEquip = async (item) => {
    if (!user || busyId === item.id) return;
    setBusyId(item.id);
    try {
      const isOwned = ownedGear.includes(item.id);
      if (isOwned) {
        const nextEquipped = await toggleEquipGear(user.uid, item.slot, item.id);
        setUserProfile((prev) => ({ ...prev, equippedGear: nextEquipped }));
        setPreviewGear(nextEquipped);
        haptics.tap();
        addFeedback({
          type: "task",
          action: "updated",
          message: nextEquipped[item.slot] === item.id ? `Equipped ${item.name}` : `Removed ${item.name}`,
        });
      } else {
        const res = await buyEquipment(user.uid, item.id);
        setUserProfile((prev) => ({
          ...prev,
          gold: res.currency === "gold" ? res.newBalance : prev.gold,
          ownedGear: res.ownedGear,
          equippedGear: res.equippedGear,
        }));
        setPreviewGear(res.equippedGear);
        haptics.celebrate();
        addFeedback({
          type: "task",
          action: "completed",
          message: `Unlocked & equipped ${item.name}`,
        });
      }
    } catch (err) {
      addFeedback({ type: "error", title: "Could not equip", message: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateReward = async (e) => {
    e.preventDefault();
    const numericCost = Number(cost);
    if (!title.trim() || isNaN(numericCost) || numericCost <= 0) return;
    setSaving(true);
    try {
      const id = await createReward(user.uid, title.trim(), numericCost, category, rarity, "gold");
      setRewards((prev) => [
        { id, userId: user.uid, title: title.trim(), cost: numericCost, category, rarity, currency: "gold" },
        ...prev,
      ]);
      setTitle("");
      setCost("25");
      setShowCreate(false);
      haptics.tap();
      addFeedback({ type: "task", action: "updated", message: "Reward added" });
    } finally {
      setSaving(false);
    }
  };

  const handleRedeem = async (reward) => {
    if (!user || busyId === reward.id) return;
    setBusyId(reward.id);
    try {
      const res = await redeemReward(reward.id, user.uid);
      setUserProfile((prev) => ({ ...prev, [res.deductedCurrency]: res.newBalance }));
      haptics.complete();
      addFeedback({ type: "task", action: "completed", message: `Redeemed ${reward.title}` });
    } catch (err) {
      addFeedback({ type: "error", title: "Could not redeem", message: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReward = async (reward) => {
    try {
      await deleteReward(reward.id, user.uid);
      setRewards((prev) => prev.filter((r) => r.id !== reward.id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[1240px] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        {/* Header */}
        <section className="surface-card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-main mb-2"
            >
              <ArrowLeft size={13} />
              <span>Back to today</span>
            </Link>
            <h1 className="font-heading text-xl md:text-2xl font-semibold text-text-main flex items-center gap-2">
              <ShoppingBag size={19} className="text-accent" />
              <span>Armory & shop</span>
            </h1>
            <p className="text-xs md:text-sm text-text-secondary mt-1">
              Equip ornaments with real gameplay perks onto your evolving Hero, or redeem custom breaks.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <div className="flex items-center gap-3 rounded-lg bg-surface-dim border border-line px-3.5 py-2 font-mono text-xs tabular-nums">
              <span className="text-accent font-medium">{gold} g</span>
              <span className="text-text-muted">·</span>
              <span className="text-secondary font-medium">{userProfile?.pearls || 0} p</span>
              <span className="text-text-muted">·</span>
              <span className="text-text-main font-medium">{userProfile?.elysianStars || 0} s</span>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-surface-dim border border-line p-1">
              <button
                type="button"
                onClick={() => setSection("gear")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  section === "gear" ? "bg-surface-raised text-text-main" : "text-text-muted hover:text-text-main"
                }`}
              >
                <Shirt size={13} />
                <span>Hero gear</span>
              </button>
              <button
                type="button"
                onClick={() => setSection("rewards")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  section === "rewards" ? "bg-surface-raised text-text-main" : "text-text-muted hover:text-text-main"
                }`}
              >
                <Sparkles size={13} />
                <span>My rewards</span>
              </button>
            </div>
          </div>
        </section>

        {section === "gear" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Live Interactive Hero Dressing Preview */}
            <aside className="lg:col-span-4 surface-card p-5 flex flex-col items-center text-center gap-3 lg:sticky lg:top-5">
              <span className="text-xs font-medium text-text-secondary">
                Live preview · Tap any ornament
              </span>
              <div className="rounded-2xl bg-surface-dim border border-line p-3 w-full flex items-center justify-center">
                <HeroAvatar
                  level={level}
                  equippedGear={previewGear}
                  heroPath={userProfile?.heroPath || "knight"}
                  size={184}
                />
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {EQUIPMENT_SLOTS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSlotFilter(slotFilter === id ? "all" : id)}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                      slotFilter === id
                        ? "border-accent/50 bg-accent-soft text-text-main"
                        : "border-line bg-surface-dim text-text-muted hover:text-text-main"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </aside>

            {/* Equipment Catalog Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredGear.map((item) => {
                const isOwned = ownedGear.includes(item.id);
                const isEquipped = equippedGear[item.slot] === item.id;
                const isPreviewed = previewGear[item.slot] === item.id;
                const canAfford = gold >= item.cost;

                return (
                  <div
                    key={item.id}
                    onClick={() => handlePreview(item)}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 cursor-pointer transition-colors ${
                      isEquipped
                        ? "border-sage/55 bg-gradient-to-b from-sage/[0.12] to-surface"
                        : isPreviewed
                          ? `${RARITY_CARD_STYLES[item.rarity] || RARITY_CARD_STYLES.common} ring-1 ring-accent/45`
                          : `${RARITY_CARD_STYLES[item.rarity] || RARITY_CARD_STYLES.common} hover:border-line-strong`
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <EquipmentArt itemId={item.id} size={64} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${
                                RARITY_STYLES[item.rarity] || RARITY_STYLES.common
                              }`}
                            >
                              {item.slot}
                            </span>
                            {isEquipped && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sage">
                                <Check size={12} />
                                Equipped
                              </span>
                            )}
                          </div>
                          <h2 className="text-sm font-semibold text-text-main leading-snug">{item.name}</h2>
                          <p className="text-xs font-medium text-accent mt-0.5">{item.perkShort}</p>
                        </div>
                      </div>
                      <p className="text-xs text-text-secondary mt-2.5 leading-relaxed">
                        {item.perkDetail}
                      </p>
                    </div>

                    <div
                      className="pt-3 border-t border-line flex items-center justify-between gap-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="font-mono text-sm font-medium text-text-main tabular-nums">
                        {isOwned ? "Owned" : `${item.cost} g`}
                      </span>
                      <button
                        type="button"
                        disabled={busyId === item.id || (!isOwned && !canAfford)}
                        onClick={() => handleBuyOrEquip(item)}
                        className={
                          isEquipped
                            ? "btn-secondary !px-3.5 !py-2 !text-xs min-h-[40px]"
                            : isOwned || canAfford
                              ? "btn-primary !px-3.5 !py-2 !text-xs min-h-[40px]"
                              : "btn-secondary !px-3.5 !py-2 !text-xs min-h-[40px] opacity-50 cursor-not-allowed"
                        }
                      >
                        {busyId === item.id
                          ? "Saving..."
                          : isEquipped
                            ? "Unequip"
                            : isOwned
                              ? "Equip"
                              : canAfford
                                ? "Unlock"
                                : "Need gold"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="btn-primary !text-xs min-h-[40px]"
              >
                <Plus size={14} />
                <span>New reward</span>
              </button>
            </div>

            {dataLoading ? (
              <div className="surface-card p-10 text-center text-sm text-text-muted">Stocking the shop...</div>
            ) : rewards.length === 0 ? (
              <div className="surface-card p-10 text-center text-sm text-text-muted">
                No custom rewards yet. Add a coffee walk, episode, or break you want to earn.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {rewards.map((r) => {
                  const canAfford = gold >= r.cost;
                  const rarityKey = (r.rarity || "common").toLowerCase();
                  return (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                        RARITY_CARD_STYLES[rarityKey] || RARITY_CARD_STYLES.common
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-medium text-text-main">{r.title}</div>
                          <div className="text-xs text-text-muted capitalize mt-0.5">{r.category}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteReward(r)}
                          className="w-8 h-8 rounded-md inline-flex items-center justify-center text-text-muted hover:text-danger cursor-pointer"
                          aria-label={`Delete ${r.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="pt-3 border-t border-line flex items-center justify-between">
                        <span className="font-mono text-sm text-text-main tabular-nums">{r.cost} g</span>
                        <button
                          type="button"
                          disabled={!canAfford || busyId === r.id}
                          onClick={() => handleRedeem(r)}
                          className={
                            canAfford
                              ? "btn-primary !px-3.5 !py-2 !text-xs min-h-[38px]"
                              : "btn-secondary !px-3.5 !py-2 !text-xs min-h-[38px] opacity-50 cursor-not-allowed"
                          }
                        >
                          {busyId === r.id ? "Redeeming..." : canAfford ? "Redeem" : "Need gold"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Custom Reward Modal */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-text-main">New reward</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-text-muted hover:text-text-main cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateReward} className="p-5 flex flex-col gap-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Specialty coffee walk"
                className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-text-main outline-none"
                required
                autoFocus
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="1"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="bg-surface-dim border border-line rounded-lg px-3 py-2.5 text-sm text-text-main outline-none tabular-nums"
                  required
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-surface-dim border border-line rounded-lg px-3 py-2.5 text-sm text-text-main outline-none capitalize"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="capitalize">{c}</option>
                  ))}
                </select>
              </div>
              <select
                value={rarity}
                onChange={(e) => setRarity(e.target.value)}
                className="bg-surface-dim border border-line rounded-lg px-3 py-2.5 text-sm text-text-main outline-none capitalize"
              >
                {RARITIES.map((r) => (
                  <option key={r} value={r} className="capitalize">{r}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2 border-t border-line">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={saving || !title.trim()} className="btn-primary">
                  {saving ? "Adding..." : "Add reward"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SystemFeedback feedbackList={feedbackList} removeFeedback={removeFeedback} />
    </div>
  );
}
