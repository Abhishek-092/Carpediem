"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getUserProfile,
  getUserInventory,
  consumeInventoryItems,
  deleteInventoryItems,
  toggleEquipGear,
} from "@/lib/db";
import { ACHIEVEMENTS_LIST } from "@/lib/constants";
import { getEquipmentById } from "@/lib/equipment";
import { ArrowLeft, Briefcase, Trophy, Trash2, Sparkles, Check, Shirt } from "lucide-react";
import Link from "next/link";

import TopNav from "@/components/ui/TopNav";
import SystemFeedback from "@/components/ui/SystemFeedback";
import EquipmentArt from "@/components/ui/EquipmentArt";
import AchievementMedal from "@/components/ui/AchievementMedal";
import { haptics } from "@/lib/haptics";

export default function InventoryPage() {
  const { user, userProfile, setUserProfile } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [feedbackList, setFeedbackList] = useState([]);
  const [activeTab, setActiveTab] = useState("gear"); // "gear" | "items" | "used"
  const [busyId, setBusyId] = useState(null);

  const addFeedback = useCallback((item) => {
    const id = Date.now() + Math.random();
    setFeedbackList((prev) => [...prev, { ...item, id }]);
  }, []);

  const removeFeedback = useCallback((id) => {
    setFeedbackList((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const fetchInventory = useCallback(async (uid) => {
    const items = await getUserInventory(uid);
    setInventory(items || []);
  }, []);

  useEffect(() => {
    if (!user) {
      setDataLoading(false);
      return;
    }
    Promise.all([getUserProfile(user.uid), fetchInventory(user.uid)])
      .then(([profile]) => profile && setUserProfile(profile))
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [user, fetchInventory, setUserProfile]);

  const equippedGear = userProfile?.equippedGear || {};
  const ownedGear = useMemo(
    () => (Array.isArray(userProfile?.ownedGear) ? userProfile.ownedGear : []),
    [userProfile?.ownedGear]
  );

  // Combine Firestore equipment inventory docs + legacy ownedGear IDs so nothing ever goes missing
  const gearEntries = useMemo(() => {
    const map = new Map();
    inventory
      .filter((item) => item.itemType === "equipment" && item.equipmentId)
      .forEach((docItem) => {
        const meta = getEquipmentById(docItem.equipmentId);
        if (meta) map.set(meta.id, { ...meta, invDocId: docItem.id });
      });
    ownedGear.forEach((id) => {
      if (!map.has(id)) {
        const meta = getEquipmentById(id);
        if (meta) map.set(meta.id, { ...meta, invDocId: null });
      }
    });
    return Array.from(map.values());
  }, [inventory, ownedGear]);

  const consumables = useMemo(() => {
    return inventory.filter((item) => item.itemType !== "equipment");
  }, [inventory]);

  const filteredConsumables = useMemo(() => {
    if (activeTab === "used") return consumables.filter((i) => !!i.used);
    return consumables.filter((i) => !i.used);
  }, [consumables, activeTab]);

  const handleToggleEquip = async (item) => {
    if (!user || busyId === item.id) return;
    setBusyId(item.id);
    try {
      const nextEquipped = await toggleEquipGear(user.uid, item.slot, item.id);
      setUserProfile((prev) => ({ ...prev, equippedGear: nextEquipped }));
      await fetchInventory(user.uid);
      haptics.tap();
      addFeedback({
        type: "task",
        action: "updated",
        message:
          nextEquipped[item.slot] === item.id
            ? `Equipped ${item.name}`
            : `Unequipped ${item.name}`,
      });
    } catch (e) {
      console.error(e);
      addFeedback({ type: "error", title: "Could not update gear", message: e.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleUseItem = async (item) => {
    if (!user) return;
    haptics.complete();
    try {
      const result = await consumeInventoryItems([item.id], user.uid);
      const updatedProfile = await getUserProfile(user.uid);
      if (updatedProfile) setUserProfile(updatedProfile);
      await fetchInventory(user.uid);
      addFeedback({
        type: "task",
        action: "completed",
        xpGained: result.xpGained || 0,
        message: `Used ${item.title}`,
      });
    } catch (e) {
      console.error(e);
      addFeedback({ type: "error", title: "Could not use item", message: "Try again shortly." });
    }
  };

  const handleDeleteItem = async (item) => {
    if (!user) return;
    haptics.tap();
    try {
      await deleteInventoryItems([item.id], user.uid);
      await fetchInventory(user.uid);
      addFeedback({ type: "task", action: "deleted", message: item.title });
    } catch (e) {
      console.error(e);
    }
  };

  const unlocked = userProfile?.achievements || [];

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[1280px] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Inventory Main Panel */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            <div className="surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Link
                  href="/"
                  className="hidden md:inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-main mb-2"
                >
                  <ArrowLeft size={13} />
                  <span>Back to today</span>
                </Link>
                <h1 className="font-heading text-xl font-semibold text-text-main flex items-center gap-2">
                  <Briefcase size={18} className="text-accent" />
                  <span>Inventory</span>
                </h1>
                <p className="text-xs text-text-secondary mt-1">
                  Equip ornaments (one per slot) or redeem saved rewards. Unequipped perks turn off automatically.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-surface-dim border border-line p-1 shrink-0">
                {[
                  { id: "gear", label: `Gear (${gearEntries.length})` },
                  { id: "items", label: "Rewards" },
                  { id: "used", label: "Used" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[36px] px-3 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-surface-raised text-text-main"
                        : "text-text-muted hover:text-text-main"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {dataLoading ? (
              <div className="surface-card p-10 text-center text-sm text-text-muted">
                Opening your inventory...
              </div>
            ) : activeTab === "gear" ? (
              gearEntries.length === 0 ? (
                <div className="surface-card p-10 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-surface-dim border border-line flex items-center justify-center">
                    <Shirt size={20} className="text-text-muted" />
                  </div>
                  <h2 className="font-heading text-base font-medium text-text-main">
                    No equipment owned yet
                  </h2>
                  <p className="text-xs text-text-secondary max-w-xs">
                    Visit the Armory & Shop to unlock cloaks, crowns, relics, charms, and auras with active perks.
                  </p>
                  <Link href="/shop" className="btn-primary !text-xs mt-1">
                    Open shop
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {gearEntries.map((item) => {
                    const isEquipped = equippedGear[item.slot] === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`surface-card p-4 flex flex-col justify-between gap-3 ${
                          isEquipped ? "!border-sage/45 !bg-sage-soft" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <EquipmentArt itemId={item.id} size={62} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-medium capitalize text-text-muted">
                                {item.slot} · {item.rarity}
                              </span>
                              {isEquipped && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sage">
                                  <Check size={12} />
                                  Active
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm font-semibold text-text-main mt-0.5 truncate">
                              {item.name}
                            </h3>
                            <p className="text-xs text-accent mt-0.5">{item.perkShort}</p>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-line flex items-center justify-between gap-2">
                          <span className="text-[11px] text-text-muted">
                            {isEquipped ? "Perk active on Hero" : "Perk inactive while stored"}
                          </span>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleToggleEquip(item)}
                            className={
                              isEquipped
                                ? "btn-secondary !px-3.5 !py-2 !text-xs min-h-[38px]"
                                : "btn-primary !px-3.5 !py-2 !text-xs min-h-[38px]"
                            }
                          >
                            {busyId === item.id ? "Saving..." : isEquipped ? "Unequip" : "Equip"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : filteredConsumables.length === 0 ? (
              <div className="surface-card p-10 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-surface-dim border border-line flex items-center justify-center">
                  <Briefcase size={20} className="text-text-muted" />
                </div>
                <h2 className="font-heading text-base font-medium text-text-main">
                  No rewards here yet
                </h2>
                <p className="text-xs text-text-secondary max-w-xs">
                  Redeem custom rewards from the Shop using gold earned from quests.
                </p>
                <Link href="/shop" className="btn-secondary !text-xs mt-1">
                  Visit shop
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredConsumables.map((item) => (
                  <div
                    key={item.id}
                    className={`surface-card p-4 flex flex-col justify-between gap-3 ${
                      item.used ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-text-main truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-text-muted capitalize mt-0.5">
                          {item.category || "reward"} · {item.rarity || "common"}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-accent tabular-nums shrink-0">
                        {item.cost || 0} g
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                      {!item.used ? (
                        <button
                          type="button"
                          onClick={() => handleUseItem(item)}
                          className="btn-primary !px-3.5 !py-2 !text-xs min-h-[38px]"
                        >
                          <Sparkles size={13} />
                          <span>Use</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          className="btn-ghost !px-3 !py-1.5 !text-xs hover:!text-danger"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 size={14} />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Compact Milestones Sidebar */}
          <aside className="lg:col-span-4 surface-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-semibold text-text-main flex items-center gap-1.5">
                <Trophy size={15} className="text-accent" />
                <span>Milestones</span>
              </h2>
              <span className="font-mono text-xs text-text-muted tabular-nums">
                {unlocked.length}/{ACHIEVEMENTS_LIST.length}
              </span>
            </div>

            <div className="flex flex-col gap-2 max-h-[360px] lg:max-h-[520px] overflow-y-auto custom-scrollbar pr-1">
              {ACHIEVEMENTS_LIST.slice(0, 16).map((ach) => {
                const isUnlocked = unlocked.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-lg border px-3 py-2.5 flex items-center gap-2.5 ${
                      isUnlocked
                        ? "border-accent/30 bg-accent-soft"
                        : "border-line bg-surface-dim opacity-60"
                    }`}
                  >
                    <AchievementMedal category={ach.category} tier={ach.tier} unlocked={isUnlocked} size={32} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-text-main truncate">{ach.title}</div>
                      <div className="text-[11px] text-text-muted truncate">{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link href="/achievements" className="btn-ghost w-full !text-xs">
              View all milestones
            </Link>
          </aside>
        </div>
      </div>

      <SystemFeedback feedbackList={feedbackList} removeFeedback={removeFeedback} />
    </div>
  );
}
