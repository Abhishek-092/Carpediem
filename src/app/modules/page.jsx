"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getModules,
  getTasks,
  createModule,
  deleteModule,
  activateModule,
  pauseModule,
  addRoadmapStep,
  updateRoadmapStep,
  deleteRoadmapStep,
  completeRoadmapStep,
} from "@/lib/db";
import {
  CADENCE_LANES,
  HORIZON_PRESETS,
  generateRoadmapPlan,
  getRoadmapProgress,
} from "@/lib/roadmap";
import { inferTagsFromTitle } from "@/lib/constants";
import {
  Milestone,
  Plus,
  Trash2,
  Play,
  Pause,
  X,
  CheckCircle2,
  Check,
  ArrowLeft,
  Edit2,
  Lock,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

import TopNav from "@/components/ui/TopNav";
import SystemFeedback from "@/components/ui/SystemFeedback";
import { haptics } from "@/lib/haptics";

const UNIT_PRESETS = ["Chapter", "Lesson", "Module", "Day", "Session", "Step"];

export default function ModulesPage() {
  const { user, setTasks } = useAuth();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackList, setFeedbackList] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [selectedId, setSelectedId] = useState(null);
  const [activeLane, setActiveLane] = useState("daily");
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Step inline editing / adding
  const [newStepTitle, setNewStepTitle] = useState("");
  const [editingStepId, setEditingStepId] = useState(null);
  const [editingStepTitle, setEditingStepTitle] = useState("");
  const [busyStepId, setBusyStepId] = useState(null);

  // Create roadmap guided breakdown modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [horizon, setHorizon] = useState("3m");
  const [totalUnits, setTotalUnits] = useState(12);
  const [unitLabel, setUnitLabel] = useState("Chapter");
  const [dailyCap, setDailyCap] = useState(14);
  const [previewLane, setPreviewLane] = useState("daily");
  const [customDraft, setCustomDraft] = useState(null); // { daily, weekly, monthly, yearly }
  const [saving, setSaving] = useState(false);

  const addFeedback = useCallback((item) => {
    const id = Date.now() + Math.random();
    setFeedbackList((prev) => [...prev, { ...item, id }]);
  }, []);

  const removeFeedback = useCallback((id) => {
    setFeedbackList((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const syncGlobalTasks = useCallback(async () => {
    if (!user) return;
    const latest = await getTasks(user.uid);
    if (Array.isArray(latest)) setTasks(latest);
  }, [user, setTasks]);

  const fetchModules = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getModules(user.uid);
      setModules(data || []);
    } catch (e) {
      console.error(e);
      addFeedback({ type: "error", title: "Could not load roadmaps", message: "Try again shortly." });
    } finally {
      setLoading(false);
    }
  }, [user, addFeedback]);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const filtered = useMemo(
    () => modules.filter((m) => m.status === activeTab),
    [modules, activeTab]
  );

  const selectedModule = useMemo(() => {
    if (!selectedId) return filtered[0] || null;
    return modules.find((m) => m.id === selectedId) || filtered[0] || null;
  }, [modules, filtered, selectedId]);

  const selectedProgress = useMemo(
    () => (selectedModule ? getRoadmapProgress(selectedModule) : null),
    [selectedModule]
  );

  // Live auto-breakdown preview for the New Roadmap modal
  const generatedPlan = useMemo(() => {
    if (!isCreateOpen) return null;
    return generateRoadmapPlan({
      title: modTitle.trim() || "My big goal",
      description: modDesc.trim(),
      horizon,
      totalUnits,
      unitLabel,
      dailyCap,
    });
  }, [isCreateOpen, modTitle, modDesc, horizon, totalUnits, unitLabel, dailyCap]);

  const draftUnits = useMemo(() => {
    if (customDraft) return customDraft;
    if (!generatedPlan) return { daily: [], weekly: [], monthly: [], yearly: [] };
    const map = { daily: [], weekly: [], monthly: [], yearly: [] };
    generatedPlan.units.forEach((u) => {
      if (u.lane && map[u.lane]) map[u.lane] = u.chapters[0]?.tasks || [];
    });
    return map;
  }, [customDraft, generatedPlan]);

  // Reset manual edits whenever core generator params change
  const resetCustomDraft = () => setCustomDraft(null);

  const updateDraftTaskTitle = (lane, idx, title) => {
    const base = {
      daily: [...draftUnits.daily],
      weekly: [...draftUnits.weekly],
      monthly: [...draftUnits.monthly],
      yearly: [...draftUnits.yearly],
    };
    base[lane][idx] = { ...base[lane][idx], title };
    setCustomDraft(base);
  };

  const removeDraftTask = (lane, idx) => {
    const base = {
      daily: [...draftUnits.daily],
      weekly: [...draftUnits.weekly],
      monthly: [...draftUnits.monthly],
      yearly: [...draftUnits.yearly],
    };
    base[lane] = base[lane].filter((_, i) => i !== idx);
    setCustomDraft(base);
  };

  const addDraftTask = (lane) => {
    const laneMeta = CADENCE_LANES.find((l) => l.id === lane) || CADENCE_LANES[0];
    const base = {
      daily: [...draftUnits.daily],
      weekly: [...draftUnits.weekly],
      monthly: [...draftUnits.monthly],
      yearly: [...draftUnits.yearly],
    };
    base[lane].push({
      id: `draft_${lane}_${Date.now()}`,
      title: `${laneMeta.label} step ${base[lane].length + 1}`,
      type: "normal",
      frequency: lane,
      xpReward: laneMeta.defaultXp,
      tags: inferTagsFromTitle(modTitle),
    });
    setCustomDraft(base);
  };

  const handleOpenCreate = () => {
    setModTitle("");
    setModDesc("");
    setHorizon("3m");
    setTotalUnits(12);
    setUnitLabel("Chapter");
    setDailyCap(14);
    setPreviewLane("daily");
    setCustomDraft(null);
    setIsCreateOpen(true);
  };

  const handleCreate = async (activateNow = false) => {
    if (!user || !modTitle.trim() || saving) return;
    setSaving(true);
    try {
      const units = CADENCE_LANES.map((lane) => ({
        id: `lane_${lane.id}`,
        title: `${lane.label} plan`,
        lane: lane.id,
        chapters: [
          {
            id: `chap_${lane.id}`,
            title: lane.hint,
            tasks: (draftUnits[lane.id] || [])
              .filter((t) => t.title && t.title.trim())
              .map((t, i) => ({
                ...t,
                id: `rm_${lane.id}_${i}_${Date.now()}`,
                title: t.title.trim(),
                frequency: lane.id,
                xpReward: Number(t.xpReward) || lane.defaultXp,
                tags: Array.isArray(t.tags) && t.tags.length > 0 ? t.tags : inferTagsFromTitle(t.title),
              })),
          },
        ],
      }));

      const created = await createModule(user.uid, {
        title: modTitle.trim(),
        description: modDesc.trim(),
        horizon,
        totalUnits: Number(totalUnits) || 12,
        unitLabel,
        units,
      });

      if (activateNow) {
        const injected = await activateModule(user.uid, created.id);
        await syncGlobalTasks();
        setActiveTab("active");
        setSelectedId(created.id);
        haptics.celebrate();
        addFeedback({
          type: "task",
          action: "completed",
          message: `Started with ${injected.length} step${injected.length === 1 ? "" : "s"} added to your board`,
        });
      } else {
        setActiveTab("inactive");
        setSelectedId(created.id);
        haptics.tap();
        addFeedback({ type: "task", action: "updated", message: "Roadmap saved as draft" });
      }

      setIsCreateOpen(false);
      await fetchModules();
    } catch (e) {
      console.error(e);
      addFeedback({ type: "error", title: "Could not save roadmap", message: "Try again shortly." });
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async (modId) => {
    if (!user) return;
    haptics.complete();
    try {
      const injected = await activateModule(user.uid, modId);
      await syncGlobalTasks();
      await fetchModules();
      setActiveTab("active");
      setSelectedId(modId);
      addFeedback({
        type: "task",
        action: "completed",
        message: injected.length > 0 ? `Added ${injected.length} current step(s) to your board` : "Roadmap active",
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handlePause = async (modId) => {
    haptics.tap();
    try {
      await pauseModule(modId);
      await fetchModules();
      setActiveTab("inactive");
      setSelectedId(modId);
      addFeedback({ type: "task", action: "updated", message: "Roadmap paused" });
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      await deleteModule(id);
      await syncGlobalTasks();
      if (selectedId === id) setSelectedId(null);
      await fetchModules();
      addFeedback({ type: "task", action: "deleted", message: deleteTarget.title });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddStep = async (e) => {
    e.preventDefault();
    if (!user || !selectedModule || !newStepTitle.trim()) return;
    const laneMeta = CADENCE_LANES.find((l) => l.id === activeLane) || CADENCE_LANES[0];
    try {
      const { newlyInjectedTasks } = await addRoadmapStep(user.uid, selectedModule.id, activeLane, {
        title: newStepTitle.trim(),
        xpReward: laneMeta.defaultXp,
        tags: inferTagsFromTitle(`${newStepTitle.trim()} ${selectedModule.title}`),
      });
      setNewStepTitle("");
      await fetchModules();
      if (newlyInjectedTasks?.length) await syncGlobalTasks();
      haptics.tap();
      addFeedback({
        type: "task",
        action: "updated",
        message: newlyInjectedTasks?.length ? "Step added & queued on your board" : `Added to ${laneMeta.label} plan`,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStepEdit = async (stepId) => {
    if (!selectedModule || !editingStepTitle.trim()) {
      setEditingStepId(null);
      return;
    }
    try {
      await updateRoadmapStep(selectedModule.id, stepId, { title: editingStepTitle.trim() });
      setEditingStepId(null);
      await fetchModules();
      await syncGlobalTasks();
      addFeedback({ type: "task", action: "updated", message: "Step updated" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStep = async (stepId) => {
    if (!user || !selectedModule) return;
    try {
      await deleteRoadmapStep(user.uid, selectedModule.id, stepId);
      await fetchModules();
      await syncGlobalTasks();
      haptics.tap();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteStep = async (stepId) => {
    if (!user || !selectedModule || busyStepId === stepId) return;
    setBusyStepId(stepId);
    try {
      const res = await completeRoadmapStep(user.uid, selectedModule.id, stepId);
      await fetchModules();
      await syncGlobalTasks();
      haptics.complete();
      if (res?.newlyInjectedTasks?.length) {
        const nextTitle = res.newlyInjectedTasks[0].title;
        addFeedback({
          type: "task",
          action: "completed",
          xpGained: res.xpGained || 0,
          message: `Unlocked next: ${nextTitle}`,
        });
      } else {
        addFeedback({
          type: "task",
          action: "completed",
          xpGained: res?.xpGained || 0,
          message: "Step completed",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBusyStepId(null);
    }
  };

  const currentLaneData = selectedProgress?.lanes?.[activeLane] || {
    tasks: [],
    done: 0,
    total: 0,
    percent: 0,
    current: null,
  };

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[1280px] px-3.5 py-3 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        {/* Header */}
        <section className="surface-card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-main mb-2"
            >
              <ArrowLeft size={13} />
              <span>Back to today</span>
            </Link>
            <h1 className="font-heading text-xl md:text-2xl font-semibold text-text-main flex items-center gap-2">
              <Milestone size={19} className="text-accent" />
              <span>Roadmaps</span>
            </h1>
            <p className="text-xs md:text-sm text-text-secondary mt-1 max-w-2xl">
              Break big goals into Yearly, Monthly, Weekly, and Daily steps. Finish today&apos;s step and the next day unlocks automatically on your board.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-primary !text-xs min-h-[42px] w-full sm:w-auto shrink-0"
          >
            <Plus size={15} />
            <span>New roadmap</span>
          </button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Roadmap List */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface border border-line p-1">
              {[
                { id: "active", label: "Active" },
                { id: "inactive", label: "Drafts" },
                { id: "completed", label: "Done" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedId(null);
                  }}
                  className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-surface-raised text-text-main"
                      : "text-text-muted hover:text-text-main"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="surface-card p-8 text-center text-sm text-text-muted">
                Charting your roadmaps...
              </div>
            ) : filtered.length === 0 ? (
              <div className="surface-card p-8 flex flex-col items-center text-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-surface-dim border border-line flex items-center justify-center">
                  <Milestone size={18} className="text-text-muted" />
                </div>
                <p className="text-sm font-medium text-text-main">
                  No {activeTab === "inactive" ? "draft" : activeTab} roadmaps yet
                </p>
                <p className="text-xs text-text-secondary">
                  Turn a big goal into Yearly, Monthly, Weekly, and Daily steps in seconds.
                </p>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="btn-secondary !text-xs mt-1 min-h-[38px]"
                >
                  <Sparkles size={13} className="text-accent" />
                  <span>Break down a goal</span>
                </button>
              </div>
            ) : (
              filtered.map((mod) => {
                const selected = selectedModule?.id === mod.id;
                const prog = getRoadmapProgress(mod);
                const todayStep = prog.lanes.daily.current;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedId(mod.id)}
                    className={`w-full text-left surface-card p-4 flex flex-col gap-2.5 transition-colors cursor-pointer ${
                      selected ? "!border-accent/55 !bg-accent-soft" : "hover:border-line-strong"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-text-main">{mod.title}</span>
                      <span className="font-mono text-xs text-accent tabular-nums shrink-0">
                        {prog.percent}%
                      </span>
                    </div>
                    {todayStep && mod.status === "active" && (
                      <p className="text-[11px] text-text-secondary truncate">
                        Today: {todayStep.title}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-[11px] text-text-muted font-mono tabular-nums">
                      <span>D {prog.lanes.daily.done}/{prog.lanes.daily.total}</span>
                      <span>·</span>
                      <span>W {prog.lanes.weekly.done}/{prog.lanes.weekly.total}</span>
                      <span>·</span>
                      <span>M {prog.lanes.monthly.done}/{prog.lanes.monthly.total}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-raised overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-300"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Active Roadmap Detail & Auto-Progression Lanes */}
          <div className="lg:col-span-8">
            {selectedModule && selectedProgress ? (
              <div className="surface-card p-5 md:p-6 flex flex-col gap-5">
                {/* Detail Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-line">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-heading text-lg font-semibold text-text-main">
                        {selectedModule.title}
                      </h2>
                      <span className="rounded-md bg-surface-dim border border-line px-2 py-0.5 text-[11px] font-mono text-text-muted uppercase">
                        {selectedModule.horizon || "plan"}
                      </span>
                    </div>
                    {selectedModule.description && (
                      <p className="text-xs sm:text-sm text-text-secondary mt-1">
                        {selectedModule.description}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center gap-3 text-xs text-text-muted tabular-nums">
                      <span>
                        {selectedProgress.completedTasks} of {selectedProgress.totalTasks} steps completed ({selectedProgress.percent}%)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {selectedModule.status === "inactive" && (
                      <button
                        type="button"
                        onClick={() => handleActivate(selectedModule.id)}
                        className="btn-primary !px-3.5 !py-2 !text-xs min-h-[40px]"
                      >
                        <Play size={13} />
                        <span>Start</span>
                      </button>
                    )}
                    {selectedModule.status === "active" && (
                      <button
                        type="button"
                        onClick={() => handlePause(selectedModule.id)}
                        className="btn-secondary !px-3 !py-2 !text-xs min-h-[40px]"
                      >
                        <Pause size={13} />
                        <span>Pause</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(selectedModule)}
                      aria-label="Delete roadmap"
                      className="btn-ghost !px-2.5 !py-2 hover:!text-danger min-h-[40px]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* "What to Cover Right Now" 4-Horizon Focus Grid */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-text-secondary">
                      Current pace targets
                    </span>
                    <Link
                      href="/"
                      className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
                    >
                      <span>Open quest board</span>
                      <ArrowUpRight size={12} />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CADENCE_LANES.map((lane) => {
                      const data = selectedProgress.lanes[lane.id];
                      const active = activeLane === lane.id;
                      return (
                        <button
                          key={lane.id}
                          type="button"
                          onClick={() => setActiveLane(lane.id)}
                          className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? "border-accent/50 bg-accent-soft"
                              : "border-line bg-surface-dim hover:border-line-strong"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-medium text-accent">{lane.activeLabel}</span>
                            <span className="font-mono text-text-muted tabular-nums">
                              {data.done}/{data.total}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-text-main mt-1 line-clamp-2">
                            {data.current
                              ? data.current.title
                              : data.total > 0
                                ? "All steps completed"
                                : "No steps yet"}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Cadence Lane Queue */}
                <div className="flex flex-col gap-3 pt-2 border-t border-line">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar">
                      {CADENCE_LANES.map((lane) => {
                        const data = selectedProgress.lanes[lane.id];
                        const isSel = activeLane === lane.id;
                        return (
                          <button
                            key={lane.id}
                            type="button"
                            onClick={() => setActiveLane(lane.id)}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                              isSel
                                ? "bg-surface-raised text-text-main border border-line-strong"
                                : "text-text-muted hover:text-text-main border border-transparent"
                            }`}
                          >
                            {lane.label} ({data.done}/{data.total})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step List */}
                  <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                    {currentLaneData.tasks.length === 0 ? (
                      <div className="rounded-xl bg-surface-dim border border-line p-6 text-center text-xs text-text-muted">
                        No {activeLane} steps yet. Add one below to include it in this roadmap.
                      </div>
                    ) : (
                      currentLaneData.tasks.map((task) => {
                        const isDone = task.status === "completed";
                        const isCurrent =
                          !isDone && currentLaneData.current?.id === task.id;
                        const isEditingRow = editingStepId === task.id;

                        return (
                          <div
                            key={task.id}
                            className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                              isDone
                                ? "border-line bg-surface-dim/60 opacity-70"
                                : isCurrent
                                  ? "border-accent/45 bg-accent-soft"
                                  : "border-line bg-surface-dim"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              {isDone ? (
                                <CheckCircle2 size={16} className="text-sage shrink-0" />
                              ) : isCurrent ? (
                                <button
                                  type="button"
                                  disabled={busyStepId === task.id}
                                  onClick={() => handleCompleteStep(task.id)}
                                  title="Mark current step done & unlock next"
                                  aria-label={`Complete ${task.title}`}
                                  className="w-7 h-7 sm:w-6 sm:h-6 rounded-md border border-accent/60 hover:bg-accent hover:text-accent-ink flex items-center justify-center text-accent transition-colors shrink-0 cursor-pointer"
                                >
                                  <Check size={13} />
                                </button>
                              ) : (
                                <Lock size={14} className="text-text-muted/70 shrink-0" />
                              )}

                              {isEditingRow ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSaveStepEdit(task.id);
                                  }}
                                  className="flex items-center gap-1.5 flex-1 min-w-0"
                                >
                                  <input
                                    type="text"
                                    value={editingStepTitle}
                                    onChange={(e) => setEditingStepTitle(e.target.value)}
                                    autoFocus
                                    className="flex-1 bg-surface border border-line-strong rounded-md px-2 py-1 text-xs text-text-main outline-none min-w-0"
                                  />
                                  <button type="submit" className="btn-primary !px-2 !py-1 !text-[11px]">
                                    Save
                                  </button>
                                </form>
                              ) : (
                                <div className="min-w-0 flex-1">
                                  <div
                                    className={`text-xs sm:text-sm truncate ${
                                      isDone ? "line-through text-text-muted" : "text-text-main font-medium"
                                    }`}
                                  >
                                    {task.title}
                                  </div>
                                  <div className="text-[11px] text-text-muted flex items-center gap-2">
                                    {isCurrent && selectedModule.status === "active" && (
                                      <span className="text-accent font-medium">On your board</span>
                                    )}
                                    {!isDone && !isCurrent && <span>Unlocks after previous step</span>}
                                    <span className="font-mono tabular-nums">+{task.xpReward || 25} xp</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {!isEditingRow && (
                              <div className="flex items-center gap-1 shrink-0">
                                {!isDone && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingStepId(task.id);
                                      setEditingStepTitle(task.title);
                                    }}
                                    aria-label="Edit step"
                                    className="w-8 h-8 rounded-md inline-flex items-center justify-center text-text-muted hover:text-text-main hover:bg-surface-raised cursor-pointer"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteStep(task.id)}
                                  aria-label="Delete step"
                                  className="w-8 h-8 rounded-md inline-flex items-center justify-center text-text-muted hover:text-danger hover:bg-surface-raised cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Quick-Add Step to Active Lane */}
                  <form onSubmit={handleAddStep} className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={newStepTitle}
                      onChange={(e) => setNewStepTitle(e.target.value)}
                      placeholder={`Add a new ${activeLane} step to this roadmap`}
                      className="flex-1 bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2 text-xs sm:text-sm text-text-main placeholder:text-text-muted outline-none min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={!newStepTitle.trim()}
                      className="btn-secondary !px-3.5 !py-2 !text-xs min-h-[40px] shrink-0"
                    >
                      <Plus size={14} />
                      <span>Add</span>
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="surface-card p-10 flex flex-col items-center text-center gap-3">
                <Milestone size={24} className="text-text-muted" />
                <p className="text-sm font-medium text-text-main">
                  Select a roadmap or create a new one
                </p>
                <p className="text-xs text-text-secondary max-w-sm">
                  CarpeDiem splits your goal into manageable Yearly, Monthly, Weekly, and Daily steps and unlocks them one at a time.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Guided Auto-Breakdown Roadmap Builder Modal */}
      {isCreateOpen && (
        <div
          onClick={() => setIsCreateOpen(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-accent" />
                <h2 className="font-heading text-base font-semibold text-text-main">
                  Break down a big goal
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-text-muted hover:text-text-main cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
              {/* Goal title & description */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-text-secondary">
                  What big goal do you want to finish?
                </label>
                <input
                  type="text"
                  value={modTitle}
                  onChange={(e) => {
                    setModTitle(e.target.value);
                    resetCustomDraft();
                  }}
                  placeholder="e.g. Learn Cybersecurity, Read 12 Books, Build My Portfolio"
                  className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-text-main placeholder:text-text-muted outline-none"
                  autoFocus
                />
                <input
                  type="text"
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  placeholder="Why it matters (optional note)"
                  className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2 text-xs text-text-main placeholder:text-text-muted outline-none"
                />
              </div>

              {/* Horizon & Units Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-secondary">Timeframe</label>
                  <select
                    value={horizon}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHorizon(val);
                      const preset = HORIZON_PRESETS.find((h) => h.id === val);
                      if (preset) setDailyCap(Math.min(30, preset.defaultSteps));
                      resetCustomDraft();
                    }}
                    className="bg-surface-dim border border-line-strong rounded-lg px-3 py-2.5 text-xs text-text-main outline-none cursor-pointer min-h-[42px]"
                  >
                    {HORIZON_PRESETS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-secondary">Total pieces</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={totalUnits}
                    onChange={(e) => {
                      setTotalUnits(Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 1)));
                      resetCustomDraft();
                    }}
                    className="bg-surface-dim border border-line-strong rounded-lg px-3 py-2.5 text-xs text-text-main font-mono tabular-nums outline-none min-h-[42px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-secondary">Unit name</label>
                  <select
                    value={unitLabel}
                    onChange={(e) => {
                      setUnitLabel(e.target.value);
                      resetCustomDraft();
                    }}
                    className="bg-surface-dim border border-line-strong rounded-lg px-3 py-2.5 text-xs text-text-main outline-none cursor-pointer min-h-[42px]"
                  >
                    {UNIT_PRESETS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Daily Step Count Slider */}
              <div className="flex items-center justify-between gap-4 rounded-xl bg-surface-dim border border-line px-3.5 py-2.5">
                <div>
                  <div className="text-xs font-medium text-text-main">Daily steps to queue</div>
                  <div className="text-[11px] text-text-muted">
                    Only Day 1 goes on today&apos;s board; completing it unlocks Day 2 automatically.
                  </div>
                </div>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={dailyCap}
                  onChange={(e) => {
                    setDailyCap(Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1)));
                    resetCustomDraft();
                  }}
                  className="w-16 bg-surface border border-line-strong rounded-lg px-2 py-1.5 text-xs text-center font-mono text-text-main tabular-nums outline-none"
                />
              </div>

              {/* Live Editable Cadence Breakdown Preview */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-medium text-text-secondary">
                    Auto-generated breakdown (tap any step to edit)
                  </span>
                  <div className="flex items-center gap-1 overflow-x-auto">
                    {CADENCE_LANES.map((lane) => (
                      <button
                        key={lane.id}
                        type="button"
                        onClick={() => setPreviewLane(lane.id)}
                        className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-medium cursor-pointer border transition-colors ${
                          previewLane === lane.id
                            ? "border-accent/50 bg-accent-soft text-accent"
                            : "border-line bg-surface-dim text-text-muted hover:text-text-main"
                        }`}
                      >
                        {lane.label} ({(draftUnits[lane.id] || []).length})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="max-h-52 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
                  {(draftUnits[previewLane] || []).map((step, idx) => (
                    <div key={step.id || idx} className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-text-muted w-6 text-right tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => updateDraftTaskTitle(previewLane, idx, e.target.value)}
                        className="flex-1 bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-2.5 py-2 text-xs text-text-main outline-none min-w-0"
                      />
                      <button
                        type="button"
                        onClick={() => removeDraftTask(previewLane, idx)}
                        aria-label="Remove step"
                        className="w-8 h-8 rounded-md inline-flex items-center justify-center text-text-muted hover:text-danger shrink-0 cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addDraftTask(previewLane)}
                    className="btn-ghost !py-1.5 !text-xs w-fit text-accent"
                  >
                    <Plus size={13} />
                    <span>Add {previewLane} step</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-line flex flex-col sm:flex-row justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="btn-ghost min-h-[42px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || !modTitle.trim()}
                onClick={() => handleCreate(false)}
                className="btn-secondary !text-xs min-h-[42px]"
              >
                Save draft
              </button>
              <button
                type="button"
                disabled={saving || !modTitle.trim()}
                onClick={() => handleCreate(true)}
                className="btn-primary !text-xs min-h-[42px]"
              >
                <Play size={13} />
                <span>{saving ? "Starting..." : "Create & start"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-sm p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div>
              <h3 className="font-heading text-base font-semibold text-text-main">
                Delete this roadmap?
              </h3>
              <p className="text-sm text-text-secondary mt-1">
                &ldquo;{deleteTarget.title}&rdquo; and its linked board steps will be removed.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn-ghost">
                Keep it
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-danger/15 border border-danger/40 text-danger px-4 py-2 text-sm font-medium hover:bg-danger/25 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <SystemFeedback feedbackList={feedbackList} removeFeedback={removeFeedback} />
    </div>
  );
}
