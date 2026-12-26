"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getUserProfile,
  getTasks,
  createTask,
  completeTask,
  failTask,
  undoTask,
  executeDailyReset,
  renameTasksFrequency,
  deleteTasksByFrequency,
  logAddiction,
  evaluateStreakTask,
  deleteTask,
  restoreTask,
  getSystemDate,
  updateTasksOrder,
  updateTask,
  updateUserSettings,
  getLevelForXP,
  parseFirestoreDate,
  getPeriodBoundaries,
  getCustomIntervalBoundaries,
  checkAndInjectScheduledTasks,
} from "@/lib/db";
import { getDaysBetweenDates } from "@/lib/constants";
import { Plus, Clock, X, ArrowRight, Check } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import CharacterPanel from "@/components/ui/CharacterPanel";
import TopNav from "@/components/ui/TopNav";
import TaskBoard from "@/components/ui/TaskBoard";
import AddTaskModal from "@/components/ui/AddTaskModal";
import EditTaskModal from "@/components/ui/EditTaskModal";
import SystemFeedback from "@/components/ui/SystemFeedback";
import LevelUpOverlay from "@/components/ui/LevelUpOverlay";
import LevelDownOverlay from "@/components/ui/LevelDownOverlay";
import PipMascot from "@/components/ui/PipMascot";
import FocusTimer from "@/components/ui/FocusTimer";
import { getEquipmentBonuses } from "@/lib/equipment";
import HeroAvatar from "@/components/ui/HeroAvatar";
import { haptics } from "@/lib/haptics";
import { checkScheduledReminders } from "@/lib/notifications";

export default function Home() {
  const { user, userProfile, setUserProfile, tasks, setTasks, loading, hasSynced, loginWithGoogle } = useAuth();
  const profileRef = useRef(userProfile);
  useEffect(() => {
    profileRef.current = userProfile;
  }, [userProfile]);
  const tasksCountRef = useRef(tasks.length);
  useEffect(() => {
    tasksCountRef.current = tasks.length;
  }, [tasks.length]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedbackList, setFeedbackList] = useState([]);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showLevelDown, setShowLevelDown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddInput, setShowAddInput] = useState(false);
  const [currentTaskFrequency, setCurrentTaskFrequency] = useState("daily");
  const [processingTasks, setProcessingTasks] = useState(new Set());
  const [recentCelebration, setRecentCelebration] = useState(false);
  const [daysAway, setDaysAway] = useState(0);

  // Calm Balance / Distraction Logger
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [activityName, setActivityName] = useState("Scrolling");
  const [activityMinutes, setActivityMinutes] = useState("");
  const [isLoggingBalance, setIsLoggingBalance] = useState(false);

  // Single calm delete confirm
  const [deletingTask, setDeletingTask] = useState(null);

  // Warm Welcome Back check-in (replaces hostile retrospective ambush)
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [welcomeTab, setWelcomeTab] = useState("choice"); // "choice" | "review"
  const [reviewTasks, setReviewTasks] = useState([]);
  const [isSettlingReturn, setIsSettlingReturn] = useState(false);

  const addFeedback = useCallback((item) => {
    const id = item.id || Date.now() + Math.random();
    setFeedbackList((prev) => {
      const exists = prev.some((f) => f.id === id);
      if (exists) return prev.map((f) => (f.id === id ? { ...f, ...item } : f));
      return [...prev, { ...item, id }];
    });
  }, []);

  const removeFeedback = useCallback((id) => {
    setFeedbackList((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const fetchData = useCallback(async () => {
    if (!user) return;
    if (tasksCountRef.current === 0) setDataLoading(true);
    try {
      const [profile, userTasks] = await Promise.all([
        getUserProfile(user.uid),
        getTasks(user.uid),
      ]);
      if (profile) setUserProfile(profile);

      // Run module task injection quietly in background so it never blocks first render
      checkAndInjectScheduledTasks(user.uid).catch((me) => {
        console.error("Failed to inject module tasks:", me);
      });

      const now = getSystemDate();
      const todayStr = now.toLocaleDateString("en-CA");
      const lastActiveDate = profile?.lastActiveDate || todayStr;
      const isNewDay = lastActiveDate !== todayStr;
      const missedDays = getDaysBetweenDates(lastActiveDate, now);
      setDaysAway(missedDays);

      const safeTasks = userTasks || [];
      const extraGrace = getEquipmentBonuses(profile?.equippedGear, profile?.ownedGear).extraGraceDays || 0;
      const weekStart = profile?.weekStart !== undefined ? Number(profile.weekStart) : 1;
      const evaluatedTasks = safeTasks.map((t) => {
        if (t.type === "streak") {
          return evaluateStreakTask(t, now, weekStart, extraGrace);
        }
        return t;
      });
      setTasks(evaluatedTasks);

      // Show calm Welcome Back sheet when returning after missing a day with pending items
      if (isNewDay && profile?.taskReview !== false) {
        const expired = safeTasks.filter((t) => {
          if (t.type === "streak") {
            const periodEnd = t.currentPeriodEnd ? parseFirestoreDate(t.currentPeriodEnd) : null;
            return !t.completedInCurrentPeriod && periodEnd && now > periodEnd;
          }
          if (t.status !== "pending") return false;
          const freq = t.frequency || "daily";
          const std = ["daily", "weekly", "monthly", "quarterly", "yearly"];
          if (std.includes(freq)) {
            const created = t.createdAt ? parseFirestoreDate(t.createdAt) : now;
            return now > getPeriodBoundaries(freq, created, weekStart).end;
          }
          const custom = profile?.customListCycles?.[freq];
          if (custom && typeof custom === "object" && custom.unit && custom.unit !== "none") {
            const created = t.createdAt ? parseFirestoreDate(t.createdAt) : now;
            return now > getCustomIntervalBoundaries(created, custom.value || 1, custom.unit, now).end;
          }
          return false;
        });

        if (expired.length > 0 || missedDays >= 2) {
          setReviewTasks(expired);
          setWelcomeTab("choice");
          setShowWelcomeBack(true);
          setDataLoading(false);
          return;
        }
      }

      if (isNewDay) {
        await executeDailyReset(user.uid);
        const [refreshedProfile, refreshedTasks] = await Promise.all([
          getUserProfile(user.uid),
          getTasks(user.uid),
        ]);
        if (refreshedProfile) setUserProfile(refreshedProfile);
        setTasks((refreshedTasks || []).map((t) => (t.type === "streak" ? evaluateStreakTask(t, now, weekStart, extraGrace) : t)));
      }
    } catch (err) {
      console.error("Failed to load planner data:", err);
      addFeedback({ type: "error", title: "Sync paused", message: "Could not reach saved data." });
    } finally {
      setDataLoading(false);
    }
  }, [user, setUserProfile, setTasks, addFeedback]);

  useEffect(() => {
    if (!user || !hasSynced) return;
    // Only run daily check & background module injection once initial AuthContext sync finishes
    checkAndInjectScheduledTasks(user.uid).catch((me) => {
      console.error("Failed to inject module tasks:", me);
    });

    const now = getSystemDate();
    const todayStr = now.toLocaleDateString("en-CA");
    const lastActiveDate = userProfile?.lastActiveDate || todayStr;
    const isNewDay = lastActiveDate !== todayStr;
    const missedDays = getDaysBetweenDates(lastActiveDate, now);
    setDaysAway(missedDays);

    if (!isNewDay) return;

    const weekStart = userProfile?.weekStart !== undefined ? Number(userProfile.weekStart) : 1;
    if (userProfile?.taskReview !== false) {
      const expired = tasks.filter((t) => {
        if (t.type === "streak") {
          const periodEnd = t.currentPeriodEnd ? parseFirestoreDate(t.currentPeriodEnd) : null;
          return !t.completedInCurrentPeriod && periodEnd && now > periodEnd;
        }
        if (t.status !== "pending") return false;
        const freq = t.frequency || "daily";
        const std = ["daily", "weekly", "monthly", "quarterly", "yearly"];
        if (std.includes(freq)) {
          const created = t.createdAt ? parseFirestoreDate(t.createdAt) : now;
          return now > getPeriodBoundaries(freq, created, weekStart).end;
        }
        const custom = userProfile?.customListCycles?.[freq];
        if (custom && typeof custom === "object" && custom.unit && custom.unit !== "none") {
          const created = t.createdAt ? parseFirestoreDate(t.createdAt) : now;
          return now > getCustomIntervalBoundaries(created, custom.value || 1, custom.unit, now).end;
        }
        return false;
      });

      if (expired.length > 0 || missedDays >= 2) {
        setReviewTasks(expired);
        setWelcomeTab("choice");
        setShowWelcomeBack(true);
        return;
      }
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, hasSynced]);

  // Check scheduled local reminders while the app is open
  useEffect(() => {
    if (!user || tasks.length === 0) return;
    checkScheduledReminders(tasks);
    const id = setInterval(() => checkScheduledReminders(tasks), 60000);
    return () => clearInterval(id);
  }, [user, tasks]);

  const handleFocusComplete = useCallback(async (mins) => {
    const current = profileRef.current;
    if (!user || !current) return;
    const bonuses = getEquipmentBonuses(current.equippedGear, current.ownedGear);
    const bonusXp = 10 + (bonuses.focusXpBonus || 0);
    const bonusGold = bonuses.focusGoldBonus || 0;
    const nextXp = (Number(current.xp) || 0) + bonusXp;
    const nextGold = (Number(current.gold) || 0) + bonusGold;

    setUserProfile((prev) => (prev ? { ...prev, xp: nextXp, gold: nextGold } : prev));
    updateUserSettings(user.uid, { xp: nextXp, gold: nextGold }).catch(console.error);
    addFeedback({
      type: "task",
      action: "completed",
      xpGained: bonusXp,
      message: bonusGold > 0 ? `${mins}m focus finished (+${bonusGold}g)` : `${mins}m focus finished`,
    });
  }, [user, setUserProfile, addFeedback]);

  // Handlers
  const handleAddTask = async (taskData) => {
    try {
      const created = await createTask(user.uid, taskData);
      setTasks((prev) => [created, ...prev]);
      addFeedback({ type: "task", action: "updated", message: "Quest added" });
    } catch (error) {
      console.error("Failed to add task:", error);
      addFeedback({ type: "error", title: "Could not add quest", message: "Try again in a moment." });
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await updateTask(taskId, updates);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t)));
      addFeedback({ type: "task", action: "updated", message: "Changes saved" });
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleReorderTasks = async (reordered) => {
    setTasks((prev) => {
      const others = prev.filter((t) => !reordered.some((rt) => rt.id === t.id));
      return [...others, ...reordered];
    });
    try {
      await updateTasksOrder(reordered.map((t) => ({ id: t.id, order: t.order })));
    } catch (error) {
      console.error("Failed to save order:", error);
    }
  };

  const handleCompleteTask = async (taskId) => {
    if (processingTasks.has(taskId)) return;
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    setProcessingTasks((prev) => new Set(prev).add(taskId));
    const prevTasks = [...tasks];

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? t.type === "streak"
            ? { ...t, completedInCurrentPeriod: true, graceUsed: false, lastCompletedAt: getSystemDate() }
            : { ...t, status: "completed", completedAt: getSystemDate() }
          : t
      )
    );

    setRecentCelebration(true);
    setTimeout(() => setRecentCelebration(false), 3200);
    haptics.complete();

    addFeedback({
      id: `task-${taskId}`,
      type: "task",
      action: "completed",
      xpGained: target.xpReward,
      streakUpdated: target.type === "streak",
    });

    try {
      const result = await completeTask(taskId, user.uid);
      const prevLevel = getLevelForXP(userProfile?.xp || 0);
      const nextLevel = getLevelForXP(result.totalXp);

      setUserProfile((prev) => ({
        ...prev,
        xp: result.totalXp,
        gold: (prev?.gold || 0) + result.goldGained,
        pearls: (prev?.pearls || 0) + result.pearlsGained,
        elysianStars: (prev?.elysianStars || 0) + result.elysianStarsGained,
        stats: result.stats,
        ...(result.newTitle && { title: result.newTitle }),
      }));

      if (nextLevel > prevLevel) setShowLevelUp(true);

      if (result.unlockedAchievements?.length) {
        result.unlockedAchievements.forEach((ach) => {
          addFeedback({ type: "achievement", achievement: ach });
        });
      }

      if (result.newlyInjectedTasks?.length) {
        setTasks((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const fresh = result.newlyInjectedTasks.filter((t) => !existingIds.has(t.id));
          return fresh.length > 0 ? [...fresh, ...prev] : prev;
        });
        result.newlyInjectedTasks.slice(0, 2).forEach((nextTask) => {
          addFeedback({
            type: "task",
            action: "updated",
            message: `Next ${nextTask.frequency || "daily"} step: ${nextTask.title}`,
          });
        });
      }
    } catch (error) {
      console.error("Failed to complete task:", error);
      setTasks(prevTasks);
      removeFeedback(`task-${taskId}`);
    } finally {
      setProcessingTasks((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleFailTask = async (taskId) => {
    if (processingTasks.has(taskId)) return;
    setProcessingTasks((prev) => new Set(prev).add(taskId));
    const prevTasks = [...tasks];

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? t.type === "streak"
            ? { ...t, completedInCurrentPeriod: false, graceUsed: true }
            : { ...t, status: "failed", failedAt: getSystemDate() }
          : t
      )
    );

    try {
      const result = await failTask(taskId, user.uid);
      setUserProfile((prev) => ({
        ...prev,
        stats: result.stats,
        ...(result.newTitle && { title: result.newTitle }),
      }));
      addFeedback({
        type: "task",
        action: "failed",
        streakUpdated: result.streakUpdated,
      });
    } catch (error) {
      console.error("Failed to skip task:", error);
      setTasks(prevTasks);
    } finally {
      setProcessingTasks((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleUndoTask = async (taskId) => {
    try {
      const updatedProfile = await undoTask(taskId, user.uid);
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          if (t.type === "streak") {
            return {
              ...t,
              completedInCurrentPeriod: false,
              streakCount: t.previousStreakCount !== undefined ? t.previousStreakCount : t.streakCount,
              previousStreakCount: undefined,
              status: "pending",
            };
          }
          return { ...t, status: "pending", completedAt: null, failedAt: null };
        })
      );
      if (updatedProfile) setUserProfile(updatedProfile);
      addFeedback({ type: "task", action: "updated", message: "Quest restored" });
    } catch (error) {
      console.error("Undo failed:", error);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    const target = deletingTask;
    setDeletingTask(null);
    setTasks((prev) => prev.filter((t) => t.id !== target.id));

    try {
      await deleteTask(target.id, user.uid, target.type === "streak", target.streakCount || 0, target.type === "emergency");
      addFeedback({
        type: "task",
        action: "deleted",
        message: target.title,
        onUndo: async () => {
          await restoreTask(target);
          setTasks((prev) => [target, ...prev]);
          addFeedback({ type: "task", action: "restored", message: "Quest restored" });
        },
      });
    } catch (error) {
      console.error("Delete failed:", error);
      setTasks((prev) => [target, ...prev]);
    }
  };

  const handleFreshStartReturn = async () => {
    setIsSettlingReturn(true);
    try {
      await executeDailyReset(user.uid);
      const refreshedProfile = await getUserProfile(user.uid);
      if (refreshedProfile) setUserProfile(refreshedProfile);
      const refreshedTasks = (await getTasks(user.uid)) || [];
      const weekStart = refreshedProfile?.weekStart !== undefined ? Number(refreshedProfile.weekStart) : 1;
      const extraGrace = getEquipmentBonuses(refreshedProfile?.equippedGear, refreshedProfile?.ownedGear).extraGraceDays || 0;
      setTasks(
        refreshedTasks.map((t) =>
          t.type === "streak" ? evaluateStreakTask(t, getSystemDate(), weekStart, extraGrace) : t
        )
      );
      setShowWelcomeBack(false);
      setDaysAway(0);
      addFeedback({ type: "task", action: "restored", message: "Fresh day ready" });
    } finally {
      setIsSettlingReturn(false);
    }
  };

  const handleCommitReview = async () => {
    setIsSettlingReturn(true);
    try {
      const yesterday = new Date(getSystemDate().getTime() - 24 * 60 * 60 * 1000);
      await Promise.all(
        reviewTasks.map((t) => {
          if (t.reviewStatus === "completed") return completeTask(t.id, user.uid, yesterday);
          if (t.reviewStatus === "failed") return failTask(t.id, user.uid, yesterday);
          return Promise.resolve();
        })
      );
      await handleFreshStartReturn();
    } catch (e) {
      console.error(e);
      setIsSettlingReturn(false);
    }
  };

  const handleLogBalance = async (e) => {
    e.preventDefault();
    const mins = Number(activityMinutes);
    if (!activityName.trim() || !mins || mins <= 0) return;
    setIsLoggingBalance(true);
    try {
      const result = await logAddiction(user.uid, activityName.trim(), mins);
      setUserProfile((prev) => ({
        ...prev,
        xp: result.newXp,
        violationCount: result.violationCount,
        violationMinutes: result.violationMinutes,
        violationPenaltyToday: result.violationPenaltyToday,
        todayViolationLogs: result.todayViolationLogs,
      }));
      addFeedback({ type: "penalty", penalty: result.penalty, message: `Logged ${mins}m of ${activityName}` });
      setActivityMinutes("");
      setShowBalanceModal(false);
    } finally {
      setIsLoggingBalance(false);
    }
  };

  const handleRenameTab = async (oldName, newName) => {
    setTasks((prev) => prev.map((t) => (t.frequency === oldName ? { ...t, frequency: newName } : t)));
    await renameTasksFrequency(user.uid, oldName, newName).catch(console.error);
  };

  const handleTerminateTab = async (tabName) => {
    setTasks((prev) => prev.filter((t) => t.frequency !== tabName));
    await deleteTasksByFrequency(user.uid, tabName).catch(console.error);
  };

  const handleTestXP = async (amount) => {
    if (!user || !userProfile) return;
    const prevXP = userProfile.xp || 0;
    const nextXP = Math.max(0, prevXP + amount);
    const prevLvl = getLevelForXP(prevXP);
    const nextLvl = getLevelForXP(nextXP);
    setUserProfile((prev) => ({ ...prev, xp: nextXP }));
    await updateUserSettings(user.uid, { xp: nextXP }).catch(console.error);
    if (nextLvl > prevLvl) setShowLevelUp(true);
    if (nextLvl < prevLvl) setShowLevelDown(true);
  };

  const handleAdvanceDay = () => {
    const next = Number(localStorage.getItem("system_date_offset_days") || 0) + 1;
    localStorage.setItem("system_date_offset_days", String(next));
    fetchData();
  };

  const handleResetDay = () => {
    localStorage.removeItem("system_date_offset_days");
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center gap-3">
        <PipMascot mood="loading" size={116} />
        <p className="text-sm text-text-secondary">Ready to seize the day...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center p-6">
        <div className="surface-card w-full max-w-md p-8 text-center flex flex-col items-center gap-5">
          <HeroAvatar level={1} size={136} />
          <div>
            <h1 className="brand-wordmark text-2xl sm:text-3xl">CarpeDiem</h1>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Seize the day. A forgiving real-life RPG planner where your Hero evolves with every quest.
            </p>
          </div>
          <button type="button" onClick={loginWithGoogle} className="btn-primary w-full py-3">
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardLayout>
        {/* Left Sidebar */}
        <div className="flex flex-col gap-4">
          <CharacterPanel
            userProfile={userProfile}
            tasks={tasks}
            recentCelebration={recentCelebration}
            daysAway={daysAway}
          />
          <FocusTimer onCompleteSession={handleFocusComplete} />
          <button
            type="button"
            onClick={() => setShowBalanceModal(true)}
            className="surface-card px-4 py-3 flex items-center justify-between text-xs text-text-secondary hover:text-text-main hover:border-line-strong transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Clock size={14} strokeWidth={1.6} className="text-text-muted" />
              <span>Balance log</span>
            </span>
            <span className="font-mono text-text-muted tabular-nums">
              {userProfile?.violationMinutes || 0}m today
            </span>
          </button>
        </div>

        {/* Right Main Workspace */}
        <>
          <TopNav
            onTestXP={handleTestXP}
            onAdvanceDay={handleAdvanceDay}
            onResetDay={handleResetDay}
          />

          {dataLoading ? (
            <div className="flex-1 surface-card flex flex-col items-center justify-center gap-3 text-sm text-text-muted">
              <PipMascot mood="loading" size={88} />
              <span>Preparing today&apos;s quests...</span>
            </div>
          ) : (
            <TaskBoard
              tasks={tasks}
              onCompleteTask={handleCompleteTask}
              onFailTask={handleFailTask}
              onUndoTask={handleUndoTask}
              onDeleteTask={setDeletingTask}
              onQuickAdd={handleAddTask}
              onRenameTab={handleRenameTab}
              onTerminateTab={handleTerminateTab}
              onReorderTasks={handleReorderTasks}
              onEditTask={setEditingTask}
              dragAnywhere={!!userProfile?.dragAnywhere}
              isEditing={isEditing}
              setIsEditing={setIsEditing}
              showAddInput={showAddInput}
              setShowAddInput={setShowAddInput}
              onOpenAddTaskModal={(freq) => {
                setCurrentTaskFrequency(freq);
                setIsModalOpen(true);
              }}
              onActiveTabChange={(tab) => setCurrentTaskFrequency(tab)}
            />
          )}
        </>
      </DashboardLayout>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTask}
        currentFrequency={currentTaskFrequency}
        defaultKeepActive={userProfile?.autoKeepActiveOnFailure !== false}
        defaultPromoteXtra={!!userProfile?.autoPromoteXtraTasks}
      />

      <EditTaskModal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onUpdate={handleUpdateTask}
        task={editingTask}
      />

      <SystemFeedback feedbackList={feedbackList} removeFeedback={removeFeedback} />

      {/* Warm Welcome Back Check-in */}
      {showWelcomeBack && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="surface-card w-full max-w-md p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex flex-col items-center text-center gap-2">
              <PipMascot mood="returning" size={96} />
              <h2 className="font-heading text-xl font-semibold text-text-main mt-1">
                {daysAway >= 2 ? `Welcome back after ${daysAway} days` : "Ready for a new day"}
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                No need to catch up on everything at once. Your streaks have a grace buffer.
              </p>
            </div>

            {welcomeTab === "choice" ? (
              <div className="flex flex-col gap-2.5 mt-1">
                <button
                  type="button"
                  disabled={isSettlingReturn}
                  onClick={handleFreshStartReturn}
                  className="btn-primary w-full py-2.5"
                >
                  <span>{isSettlingReturn ? "Resetting..." : "Start fresh with today"}</span>
                  <ArrowRight size={15} />
                </button>
                {reviewTasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWelcomeTab("review")}
                    className="btn-secondary w-full py-2.5"
                  >
                    Review {reviewTasks.length} earlier quest{reviewTasks.length === 1 ? "" : "s"}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="max-h-56 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                  {reviewTasks.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg bg-surface-dim border border-line px-3 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-sm text-text-main truncate">{t.title}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setReviewTasks((prev) =>
                              prev.map((item) => (item.id === t.id ? { ...item, reviewStatus: "completed" } : item))
                            )
                          }
                          className={`px-2 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                            t.reviewStatus === "completed"
                              ? "bg-sage text-[#111512] border-sage"
                              : "border-line-strong text-text-secondary hover:text-text-main"
                          }`}
                        >
                          <Check size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewTasks((prev) =>
                              prev.map((item) => (item.id === t.id ? { ...item, reviewStatus: "failed" } : item))
                            )
                          }
                          className={`px-2 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                            t.reviewStatus === "failed"
                              ? "bg-surface-bright text-text-main border-line-strong"
                              : "border-line text-text-muted hover:text-text-main"
                          }`}
                        >
                          Skip
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setWelcomeTab("choice")} className="btn-ghost flex-1">
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSettlingReturn}
                    onClick={handleCommitReview}
                    className="btn-primary flex-1"
                  >
                    {isSettlingReturn ? "Saving..." : "Save and begin"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Calm Delete Confirmation */}
      {deletingTask && (
        <div
          onClick={() => setDeletingTask(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-sm p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div>
              <h3 className="font-heading text-base font-semibold text-text-main">Remove this quest?</h3>
              <p className="text-sm text-text-secondary mt-1">
                “{deletingTask.title}” will be removed. You can undo right after if needed.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeletingTask(null)} className="btn-ghost">
                Keep it
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center rounded-lg bg-danger/15 border border-danger/40 text-danger px-4 py-2 text-sm font-medium hover:bg-danger/25 transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calm Balance Logger Modal */}
      {showBalanceModal && (
        <div
          onClick={() => setShowBalanceModal(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-sm p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-text-main">Balance log</h3>
              <button
                type="button"
                onClick={() => setShowBalanceModal(false)}
                className="w-7 h-7 rounded-md inline-flex items-center justify-center text-text-muted hover:text-text-main cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Notice time spent off-track without beating yourself up. No permanent debuffs apply.
            </p>
            <form onSubmit={handleLogBalance} className="flex flex-col gap-3">
              <input
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                placeholder="Activity (e.g. Scrolling, Gaming)"
                className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2 text-sm text-text-main outline-none"
                required
              />
              <input
                type="number"
                min="1"
                value={activityMinutes}
                onChange={(e) => setActivityMinutes(e.target.value)}
                placeholder="Minutes"
                className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2 text-sm text-text-main outline-none tabular-nums"
                required
              />
              <div className="flex justify-end gap-2 mt-1">
                <button type="button" onClick={() => setShowBalanceModal(false)} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={isLoggingBalance} className="btn-primary">
                  {isLoggingBalance ? "Saving..." : "Log time"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <LevelUpOverlay
        isVisible={showLevelUp}
        level={getLevelForXP(userProfile?.xp || 0)}
        userProfile={userProfile}
        onClose={() => setShowLevelUp(false)}
      />

      <LevelDownOverlay
        isVisible={showLevelDown}
        level={getLevelForXP(userProfile?.xp || 0)}
        onClose={() => setShowLevelDown(false)}
      />
    </>
  );
}
