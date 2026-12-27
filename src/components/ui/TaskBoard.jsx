"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Pencil, Check, Plus, Trash2, CornerDownLeft } from "lucide-react";
import { Reorder, useDragControls, motion } from "framer-motion";
import TaskItem from "./TaskItem";
import PipMascot from "./PipMascot";
import WeeklyRhythm from "./WeeklyRhythm";
import { useAuth } from "@/context/AuthContext";
import { useIsAndroidApp } from "@/lib/platform";
import { haptics } from "@/lib/haptics";
import {
  updateUserSettings,
  getSystemDate,
  getPeriodBoundaries,
  parseFirestoreDate,
  getCustomIntervalBoundaries,
} from "@/lib/db";
import { DEFAULT_TABS, TAB_LABELS, QUEST_TIERS, TAG_COLORS, TAG_BADGE_STYLES, inferTagsFromTitle } from "@/lib/constants";
import { getGoldForXp, getPearlsForXp } from "@/lib/db";

function ReorderTaskItem({
  task,
  dragAnywhere,
  isAndroid,
  isEditing,
  onCompleteTask,
  onFailTask,
  onUndoTask,
  onDeleteTask,
  onEditTask,
}) {
  const dragControls = useDragControls();
  const longPressTimerRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => clearLongPress, []);

  const useLongPressDrag = isAndroid && dragAnywhere;

  const handlePointerDown = (e) => {
    if (!useLongPressDrag) return;
    if (e.target.closest("button, a, input, select, textarea")) return;
    clearLongPress();
    const nativeEvent = e.nativeEvent;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    longPressTimerRef.current = setTimeout(() => {
      longPressTimerRef.current = null;
      setIsDragging(true);
      haptics.tap();
      dragControls.start(nativeEvent);
    }, 280);
  };

  const handlePointerMove = (e) => {
    if (!longPressTimerRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 8 || dy > 8) {
      clearLongPress();
    }
  };

  const handlePointerEnd = () => {
    clearLongPress();
  };

  return (
    <Reorder.Item
      value={task}
      dragListener={useLongPressDrag ? false : dragAnywhere}
      dragControls={dragControls}
      onDragEnd={() => setIsDragging(false)}
      onPointerDown={useLongPressDrag ? handlePointerDown : undefined}
      onPointerMove={useLongPressDrag ? handlePointerMove : undefined}
      onPointerUp={useLongPressDrag ? handlePointerEnd : undefined}
      onPointerCancel={useLongPressDrag ? handlePointerEnd : undefined}
      whileDrag={{ scale: 1.015, zIndex: 20 }}
      className={`outline-none ${
        dragAnywhere && !isAndroid ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      style={{
        listStyleType: "none",
        padding: 0,
        touchAction: useLongPressDrag ? (isDragging ? "none" : "pan-y") : undefined,
      }}
    >
      <TaskItem
        task={task}
        isEditing={isEditing}
        onComplete={onCompleteTask}
        onFail={onFailTask}
        onUndo={onUndoTask}
        onDelete={onDeleteTask}
        onEdit={onEditTask}
        dragControls={dragAnywhere && !isAndroid ? undefined : dragControls}
      />
    </Reorder.Item>
  );
}

export default function TaskBoard({
  tasks,
  onCompleteTask,
  onFailTask,
  onUndoTask,
  onDeleteTask,
  onQuickAdd,
  onRenameTab,
  onTerminateTab,
  onReorderTasks,
  onEditTask,
  dragAnywhere,
  isEditing,
  setIsEditing,
  showAddInput,
  setShowAddInput,
  onOpenAddTaskModal,
  onActiveTabChange,
}) {
  const { user, userProfile, setUserProfile } = useAuth();
  const isAndroid = useIsAndroidApp();
  const [tabs, setTabs] = useState(DEFAULT_TABS);
  const [activeTab, setActiveTab] = useState("daily");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickXp, setQuickXp] = useState(35);
  const [isQuickAdding, setIsQuickAdding] = useState(false);

  const [newTabName, setNewTabName] = useState("");
  const [newTabUnit, setNewTabUnit] = useState("none");
  const [newTabValue, setNewTabValue] = useState(1);
  const [showRenameInput, setShowRenameInput] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [mounted, setMounted] = useState(false);

  const listContainerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isEditing) {
      setShowAddInput(false);
      setShowRenameInput(false);
      setNewTabName("");
      setRenameValue("");
    }
  }, [isEditing, setShowAddInput]);

  useEffect(() => {
    if (onActiveTabChange) onActiveTabChange(activeTab);
  }, [activeTab, onActiveTabChange]);

  useEffect(() => {
    if (!mounted) return;
    const enabledDefaults = userProfile?.enabledDefaultLists || DEFAULT_TABS;
    let currentTabs = [];
    try {
      const saved = localStorage.getItem("task_board_tabs_order");
      currentTabs = saved ? JSON.parse(saved) : [...DEFAULT_TABS];
    } catch {
      currentTabs = [...DEFAULT_TABS];
    }

    let updatedTabs = currentTabs.filter((t) =>
      DEFAULT_TABS.includes(t) ? enabledDefaults.includes(t) : true
    );
    enabledDefaults.forEach((def) => {
      if (!updatedTabs.includes(def)) {
        updatedTabs.splice(DEFAULT_TABS.indexOf(def), 0, def);
      }
    });

    setTabs(updatedTabs);
    try {
      localStorage.setItem("task_board_tabs_order", JSON.stringify(updatedTabs));
    } catch {}

    if (updatedTabs.length > 0) {
      setActiveTab((cur) => (updatedTabs.includes(cur) ? cur : updatedTabs[0]));
    }
  }, [userProfile?.enabledDefaultLists, mounted]);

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

  const { sortedTasks, totalCount, doneCount, progressPct } = useMemo(() => {
    const standardFrequencies = ["daily", "weekly", "monthly", "quarterly", "yearly"];
    const filtered = tasks.filter((t) => {
      const freq = t.frequency || "daily";
      if (freq !== activeTab) return false;

      if (t.type === "streak") return true;
      if (t.status === "pending") return true;

      let cycle = standardFrequencies.includes(freq) ? freq : "none";
      let isCustomInterval = false;
      let intervalValue = 1;
      let intervalUnit = "none";

      if (!standardFrequencies.includes(freq) && userProfile?.customListCycles?.[freq]) {
        const customObj = userProfile.customListCycles[freq];
        if (customObj && typeof customObj === "object" && customObj.unit && customObj.unit !== "none") {
          isCustomInterval = true;
          intervalValue = customObj.value || 1;
          intervalUnit = customObj.unit;
        } else if (typeof customObj === "string" && standardFrequencies.includes(customObj)) {
          cycle = customObj;
        }
      }

      if (t.status === "completed") {
        if (userProfile?.removeCompletedInstantly) return false;
        const parsedDate = parseFirestoreDate(t.completedAt);
        const completedTime = parsedDate ? parsedDate.getTime() : 0;
        if (!completedTime) return false;
        if (cycle === "none" && !isCustomInterval) return true;

        let start = null;
        if (standardFrequencies.includes(cycle)) {
          const weekStart = userProfile?.weekStart !== undefined ? Number(userProfile.weekStart) : 1;
          start = getPeriodBoundaries(cycle, getSystemDate(), weekStart).start;
        } else if (isCustomInterval) {
          const created = parseFirestoreDate(t.createdAt) || getSystemDate();
          start = getCustomIntervalBoundaries(created, intervalValue, intervalUnit, getSystemDate()).start;
        }
        return !start || completedTime >= start.getTime();
      }

      if (t.status === "failed") {
        const parsedDate = parseFirestoreDate(t.failedAt);
        const failedTime = parsedDate ? parsedDate.getTime() : 0;
        if (!failedTime) return false;
        if (cycle === "none" && !isCustomInterval) return true;

        let start = null;
        if (standardFrequencies.includes(cycle)) {
          const weekStart = userProfile?.weekStart !== undefined ? Number(userProfile.weekStart) : 1;
          start = getPeriodBoundaries(cycle, getSystemDate(), weekStart).start;
        } else if (isCustomInterval) {
          const created = parseFirestoreDate(t.createdAt) || getSystemDate();
          start = getCustomIntervalBoundaries(created, intervalValue, intervalUnit, getSystemDate()).start;
        }
        return !start || failedTime >= start.getTime();
      }

      return false;
    });

    const isDoneOrSkipped = (t) =>
      t.type === "streak" ? !!t.completedInCurrentPeriod : t.status === "completed" || t.status === "failed";

    const getPriority = (t) => {
      if (t.type === "emergency") return 1;
      if (t.type === "streak") return 2;
      if (t.type === "normal") {
        const isExtra = t.tags && (t.tags.includes("extra") || t.tags.includes("xtra"));
        return isExtra ? 4 : 3;
      }
      return 99;
    };

    const sorted = filtered.sort((a, b) => {
      const doneA = isDoneOrSkipped(a);
      const doneB = isDoneOrSkipped(b);
      if (doneA !== doneB) return doneA ? 1 : -1;
      if (a.order !== undefined && b.order !== undefined && a.order !== b.order) return a.order - b.order;
      if (activeTab === "deadlines") {
        const dA = parseDeadlineDate(a.deadlineDate)?.getTime() || Infinity;
        const dB = parseDeadlineDate(b.deadlineDate)?.getTime() || Infinity;
        if (dA !== dB) return dA - dB;
      }
      const pA = getPriority(a);
      const pB = getPriority(b);
      if (pA !== pB) return pA - pB;
      return 0;
    });

    const total = sorted.length;
    const done = sorted.filter((t) =>
      t.type === "streak" ? !!t.completedInCurrentPeriod : t.status === "completed"
    ).length;
    return {
      sortedTasks: sorted,
      totalCount: total,
      doneCount: done,
      progressPct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [tasks, activeTab, userProfile?.customListCycles, userProfile?.removeCompletedInstantly, userProfile?.weekStart]);

  const detectedTags = useMemo(() => inferTagsFromTitle(quickTitle), [quickTitle]);

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    const cleaned = quickTitle.trim();
    if (!cleaned || !onQuickAdd || activeTab === "deadlines") return;
    setIsQuickAdding(true);
    try {
      await onQuickAdd({
        title: cleaned,
        type: "normal",
        frequency: activeTab,
        xpReward: quickXp,
        goldReward: getGoldForXp(quickXp),
        pearlsReward: getPearlsForXp(quickXp),
        elysianStarsReward: 0,
        tags: detectedTags,
        keepActiveOnFailure: true,
        promoteToNormalOnFailure: false,
      });
      setQuickTitle("");
    } finally {
      setIsQuickAdding(false);
    }
  };

  const handleAddCustomList = async (e) => {
    e?.preventDefault();
    const name = newTabName.trim().toLowerCase();
    if (!name || tabs.includes(name)) return;
    try {
      const updatedCycles = {
        ...(userProfile?.customListCycles || {}),
        [name]: { value: newTabUnit === "none" ? 0 : parseInt(newTabValue, 10) || 1, unit: newTabUnit },
      };
      await updateUserSettings(user.uid, { customListCycles: updatedCycles });
      setUserProfile((prev) => ({ ...prev, customListCycles: updatedCycles }));
    } catch (err) {
      console.error(err);
    }
    const nextTabs = [...tabs, name];
    setTabs(nextTabs);
    try {
      localStorage.setItem("task_board_tabs_order", JSON.stringify(nextTabs));
    } catch {}
    setActiveTab(name);
    setNewTabName("");
    setNewTabUnit("none");
    setNewTabValue(1);
    setShowAddInput(false);
  };

  const handleRenameCustomList = (e) => {
    e?.preventDefault();
    const oldName = activeTab;
    const newName = renameValue.trim().toLowerCase();
    if (!newName || newName === oldName || tabs.includes(newName)) {
      setShowRenameInput(false);
      return;
    }
    const nextTabs = tabs.map((t) => (t === oldName ? newName : t));
    setTabs(nextTabs);
    try {
      localStorage.setItem("task_board_tabs_order", JSON.stringify(nextTabs));
    } catch {}
    setActiveTab(newName);
    onRenameTab && onRenameTab(oldName, newName);
    setShowRenameInput(false);
  };

  const handleDeleteCurrentList = () => {
    if (DEFAULT_TABS.includes(activeTab)) return;
    const target = activeTab;
    const nextTabs = tabs.filter((t) => t !== target);
    setTabs(nextTabs);
    try {
      localStorage.setItem("task_board_tabs_order", JSON.stringify(nextTabs));
    } catch {}
    setActiveTab(nextTabs[0] || "daily");
    onTerminateTab && onTerminateTab(target);
    setShowConfirmDelete(false);
  };

  const handleReorder = (newOrder) => {
    const updated = newOrder.map((t, idx) => ({ ...t, order: idx }));
    onReorderTasks && onReorderTasks(updated);
  };

  const formattedToday = getSystemDate().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const displayTabLabel = (tab) => TAB_LABELS[tab] || tab.charAt(0).toUpperCase() + tab.slice(1);

  return (
    <section className="flex-1 flex flex-col min-h-0 surface-card overflow-hidden">
      {/* Header & Tabs */}
      <div className="px-5 pt-4 pb-3 border-b border-line flex flex-col gap-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-lg font-semibold text-text-main">
              {activeTab === "deadlines" ? "Deadlines" : `${displayTabLabel(activeTab)} quests`}
            </h1>
            <p className="text-xs text-text-muted mt-0.5 tabular-nums">
              {activeTab === "deadlines"
                ? `${totalCount} upcoming ${totalCount === 1 ? "deadline" : "deadlines"}`
                : `${formattedToday} · ${doneCount} of ${totalCount} done`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAddTaskModal && onOpenAddTaskModal(activeTab)}
              className={`btn-primary !px-3 !py-2 sm:!py-1.5 !text-xs min-h-[40px] sm:min-h-0 whitespace-nowrap ${
                isAndroid ? "order-2" : ""
              }`}
            >
              <Plus size={14} strokeWidth={2} />
              <span>{activeTab === "deadlines" ? "Add deadline" : "New quest"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className={`w-10 h-10 sm:w-8 sm:h-8 rounded-lg inline-flex items-center justify-center border transition-colors cursor-pointer ${
                isAndroid ? "order-1" : ""
              } ${
                isEditing
                  ? "border-accent/50 bg-accent-soft text-accent"
                  : "border-line bg-surface-dim text-text-muted hover:text-text-main hover:border-line-strong"
              }`}
              title={isEditing ? "Finish editing lists" : "Manage lists"}
              aria-label="Manage lists"
            >
              {isEditing ? <Check size={14} /> : <Pencil size={14} />}
            </button>
          </div>
        </div>

        {/* Cadence Tabs */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar -mx-1 px-1">
            {tabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-text-main" : "text-text-muted hover:text-text-main"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-cadence-tab"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-surface-raised border border-line-strong -z-0"
                    />
                  )}
                  <span className="relative z-10">{displayTabLabel(tab)}</span>
                </button>
              );
            })}
            {isEditing && (
              <button
                type="button"
                onClick={() => setShowAddInput(true)}
                className="px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-medium text-accent border border-accent/30 bg-accent-soft hover:bg-accent/20 inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus size={13} />
                <span>List</span>
              </button>
            )}
          </div>

          {activeTab === "daily" && (
            <WeeklyRhythm
              doneToday={doneCount}
              totalToday={totalCount}
              activeHabits={tasks.filter((t) => t.type === "streak" && ((t.streakCount || 0) > 0 || t.completedInCurrentPeriod)).length}
            />
          )}
        </div>

        {/* Subtle Progress Line for Active Tab */}
        {activeTab !== "deadlines" && totalCount > 0 && (
          <div className="h-1 w-full rounded-full bg-surface-raised overflow-hidden">
            <div
              className="h-full rounded-full bg-sage transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Edit List Bar */}
      {isEditing && (
        <div className="px-5 py-3 bg-surface-dim border-b border-line flex flex-wrap items-center justify-between gap-2 text-xs">
          {showAddInput ? (
            <form onSubmit={handleAddCustomList} className="flex flex-wrap items-center gap-2 w-full">
              <input
                type="text"
                value={newTabName}
                onChange={(e) => setNewTabName(e.target.value)}
                placeholder="New list name"
                autoFocus
                className="bg-surface border border-line-strong rounded-lg px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-accent/50"
              />
              <select
                value={newTabUnit}
                onChange={(e) => setNewTabUnit(e.target.value)}
                className="bg-surface border border-line-strong rounded-lg px-2 py-1.5 text-xs text-text-main outline-none cursor-pointer"
              >
                <option value="none">No reset</option>
                <option value="days">Every N days</option>
                <option value="weeks">Every N weeks</option>
                <option value="months">Every N months</option>
              </select>
              {newTabUnit !== "none" && (
                <input
                  type="number"
                  min="1"
                  value={newTabValue}
                  onChange={(e) => setNewTabValue(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-16 bg-surface border border-line-strong rounded-lg px-2 py-1.5 text-xs text-text-main outline-none"
                />
              )}
              <button type="submit" className="btn-primary !px-3 !py-1.5 !text-xs">
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowAddInput(false)}
                className="btn-ghost !px-2.5 !py-1.5 !text-xs"
              >
                Cancel
              </button>
            </form>
          ) : showRenameInput ? (
            <form onSubmit={handleRenameCustomList} className="flex items-center gap-2 w-full">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                placeholder="Rename list"
                autoFocus
                className="bg-surface border border-line-strong rounded-lg px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-accent/50"
              />
              <button type="submit" className="btn-primary !px-3 !py-1.5 !text-xs">
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowRenameInput(false)}
                className="btn-ghost !px-2.5 !py-1.5 !text-xs"
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <span className="text-text-secondary">
                Managing <strong className="text-text-main font-medium">{displayTabLabel(activeTab)}</strong>
              </span>
              <div className="flex items-center gap-2">
                {!DEFAULT_TABS.includes(activeTab) && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameValue(activeTab);
                        setShowRenameInput(true);
                      }}
                      className="btn-secondary !px-2.5 !py-1 !text-xs"
                    >
                      Rename
                    </button>
                    {showConfirmDelete ? (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentList}
                        className="rounded-lg bg-danger/20 border border-danger/40 text-danger px-2.5 py-1 text-xs font-medium cursor-pointer"
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowConfirmDelete(true)}
                        className="btn-ghost !px-2 !py-1 !text-xs hover:!text-danger"
                      >
                        <Trash2 size={13} />
                        <span>Delete list</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Inline Quick-Add Bar with 1-Tap Effort Size Selector */}
      {activeTab !== "deadlines" && onQuickAdd && (
        <form onSubmit={handleQuickSubmit} className="px-3.5 sm:px-5 py-3 border-b border-line shrink-0 flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-surface-dim border border-line focus-within:border-accent/50 rounded-lg px-3 py-2 transition-colors">
            <Plus size={15} className="text-text-muted shrink-0" />
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder={`Add a ${displayTabLabel(activeTab).toLowerCase()} quest and press Enter`}
              className="flex-1 bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none min-w-0"
            />
            {quickTitle.trim() && (
              <button
                type="submit"
                disabled={isQuickAdding}
                className="inline-flex items-center gap-1 rounded-md bg-accent text-accent-ink px-2.5 py-1 text-xs font-medium cursor-pointer shrink-0"
              >
                <span>Add</span>
                <CornerDownLeft size={12} />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-text-muted">Effort & reward:</span>
              {detectedTags.length > 0 && (
                <div className="flex items-center gap-1">
                  {detectedTags.map((tag) => {
                    const key = tag.toLowerCase().trim();
                    const badgeStyle = TAG_BADGE_STYLES[key];
                    return (
                      <span
                        key={tag}
                        style={badgeStyle}
                        className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold border capitalize ${
                          badgeStyle ? "" : TAG_COLORS[tag] || "text-text-secondary border-line bg-surface-dim"
                        }`}
                        title="Auto-assigned attribute from quest title"
                      >
                        {tag}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 max-w-full">
              {QUEST_TIERS.map((tier) => {
                const active = quickXp === tier.xp;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setQuickXp(tier.xp)}
                    title={`${tier.label} (${tier.hint}) · +${tier.xp} XP · +${tier.gold}g`}
                    className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-mono tabular-nums whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                      active
                        ? "border-accent/50 bg-accent-soft text-accent font-medium"
                        : "border-line bg-surface-dim text-text-muted hover:text-text-main"
                    }`}
                  >
                    {tier.short} · {tier.xp}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      )}

      {/* Scrollable Quest List */}
      <div
        ref={listContainerRef}
        className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 min-h-0"
      >
        {sortedTasks.length === 0 ? (
          <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center py-8 px-4">
            {!isAndroid && <PipMascot mood="idle" size={88} />}
            <h3 className={`font-heading text-base font-medium text-text-main ${isAndroid ? "" : "mt-3"}`}>
              Nothing on the {displayTabLabel(activeTab).toLowerCase()} board yet
            </h3>
            <p className="text-sm text-text-muted mt-1 max-w-sm">
              {activeTab === "deadlines"
                ? "Add an upcoming exam, trip, or project deadline to keep it in view."
                : "Start with one small quest you can finish in under 10 minutes."}
            </p>
            <button
              type="button"
              onClick={() => onOpenAddTaskModal && onOpenAddTaskModal(activeTab)}
              className="btn-secondary mt-4 !text-xs"
            >
              <Plus size={14} />
              <span>{activeTab === "deadlines" ? "Add a deadline" : "Add your first quest"}</span>
            </button>
          </div>
        ) : (
          <Reorder.Group
            axis="y"
            values={sortedTasks}
            onReorder={handleReorder}
            className="flex flex-col gap-2"
          >
            {sortedTasks.map((task) => (
              <ReorderTaskItem
                key={task.id}
                task={task}
                dragAnywhere={dragAnywhere}
                isAndroid={isAndroid}
                isEditing={isEditing}
                onCompleteTask={onCompleteTask}
                onFailTask={onFailTask}
                onUndoTask={onUndoTask}
                onDeleteTask={onDeleteTask}
                onEditTask={onEditTask}
              />
            ))}
          </Reorder.Group>
        )}
      </div>
    </section>
  );
}
