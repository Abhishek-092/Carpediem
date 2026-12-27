import {
  localDb as db,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  writeBatch,
  serverTimestamp,
  runTransaction,
  deleteDoc,
  exportAllData,
  importAllData,
  resetAllLocalData,
  getStorageStats,
  LOCAL_USER_ID,
} from "./storage/localDb.js";
import { getEquipmentById, getEquipmentBonuses } from "./equipment.js";

export {
  exportAllData,
  importAllData,
  resetAllLocalData,
  getStorageStats,
  LOCAL_USER_ID,
};

export const getTotalXPNeededForLevel = (level) => {
  let total = 0;
  for (let i = 0; i < level; i++) {
    total += 50 * Math.round((1000 * Math.pow(1.12, i)) / 50);
  }
  return total;
};

export const getLevelForXP = (xp) => {
  let level = 0;
  while (xp >= getTotalXPNeededForLevel(level + 1)) {
    level++;
  }
  return level;
};

export const getGoldForXp = (xp) => {
  const val = Number(xp) || 0;
  if (val <= 15) return 5;
  if (val <= 40) return 12;
  if (val <= 75) return 25;
  return 45;
};

export const getPearlsForXp = (xp) => {
  const val = Number(xp) || 0;
  if (val <= 15) return 0;
  if (val <= 40) return 1;
  if (val <= 75) return 3;
  return 6;
};

export const TASK_DIFFICULTY_LEVELS = {
  1: { id: "normal", label: "Gentle", multiplier: 0.0, description: "No XP loss on missed quests. Built for long-term consistency." },
  2: { id: "high", label: "Balanced", multiplier: 0.25, description: "Light 0.25x XP friction when skipping a quest." },
  3: { id: "extreme", label: "Focused", multiplier: 0.5, description: "0.5x XP stakes for players who enjoy tighter accountability." }
};

export const getTaskPenaltyMultiplier = (userProfileOrData) => {
  const level = userProfileOrData?.taskDifficultyLevel !== undefined ? Number(userProfileOrData.taskDifficultyLevel) : 1;
  return (TASK_DIFFICULTY_LEVELS[level] || TASK_DIFFICULTY_LEVELS[1]).multiplier;
};

const TAG_TO_STAT = {
  career: "career",
  finance: "career",
  academics: "learning",
  creative: "creative",
  social: "social",
  fitness: "health",
  mindset: "personality"
};

const ACHIEVEMENTS = [
  { id: "getting_started", title: "First step", description: "Complete your first quest.", condition: (userData) => (userData.tasksCompleted || 0) >= 1, rewardXP: 50 },
  { id: "consistency_i", title: "Steady flame", description: "Reach a rhythm of 3 on any streak.", condition: (userData, currentTaskStreak) => currentTaskStreak >= 3, rewardXP: 100 },
  { id: "level_i", title: "Level 1", description: "Reach Level 1.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 1, rewardXP: 200 },
  { id: "level_ii", title: "Level 2", description: "Reach Level 2.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 2, rewardXP: 200 },
  { id: "level_iii", title: "Level 3", description: "Reach Level 3.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 3, rewardXP: 200 },
  { id: "level_iv", title: "Level 4", description: "Reach Level 4.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 4, rewardXP: 200 },
  { id: "level_v", title: "Level 5", description: "Reach Level 5.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 5, rewardXP: 200 },
  { id: "level_vi", title: "Level 6", description: "Reach Level 6.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 6, rewardXP: 200 },
  { id: "level_vii", title: "Level 7", description: "Reach Level 7.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 7, rewardXP: 200 },
  { id: "level_viii", title: "Level 8", description: "Reach Level 8.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 8, rewardXP: 200 },
  { id: "level_ix", title: "Level 9", description: "Reach Level 9.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 9, rewardXP: 200 },
  { id: "level_x", title: "Level 10", description: "Reach Level 10.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 10, rewardXP: 200 },
  { id: "level_xi", title: "Level 11", description: "Reach Level 11.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 11, rewardXP: 200 },
  { id: "level_xii", title: "Level 12", description: "Reach Level 12.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 12, rewardXP: 200 },
  { id: "level_xiii", title: "Level 13", description: "Reach Level 13.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 13, rewardXP: 200 },
  { id: "level_xiv", title: "Level 14", description: "Reach Level 14.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 14, rewardXP: 200 },
  { id: "level_xv", title: "Level 15", description: "Reach Level 15.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 15, rewardXP: 200 },
  { id: "level_xvi", title: "Level 16", description: "Reach Level 16.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 16, rewardXP: 200 },
  { id: "level_xvii", title: "Level 17", description: "Reach Level 17.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 17, rewardXP: 200 },
  { id: "level_xviii", title: "Level 18", description: "Reach Level 18.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 18, rewardXP: 200 },
  { id: "level_xix", title: "Level 19", description: "Reach Level 19.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 19, rewardXP: 200 },
  { id: "level_xx", title: "Level 20", description: "Reach Level 20.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 20, rewardXP: 200 },
  { id: "level_xxi", title: "Level 21", description: "Reach Level 21.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 21, rewardXP: 200 },
  { id: "level_xxii", title: "Level 22", description: "Reach Level 22.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 22, rewardXP: 200 },
  { id: "level_xxiii", title: "Level 23", description: "Reach Level 23.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 23, rewardXP: 200 },
  { id: "level_xxiv", title: "Level 24", description: "Reach Level 24.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 24, rewardXP: 200 },
  { id: "level_xxv", title: "Level 25", description: "Reach Level 25.", condition: (userData) => getLevelForXP(userData.xp || 0) >= 25, rewardXP: 200 },

  // Reflection: Retiring an active streak (preserving legacy Firestore IDs)
  { id: "heartless_1", title: "Clean slate", description: "Retire a streak that no longer fits.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 1, rewardXP: 50 },
  { id: "heartless_2", title: "Fresh direction", description: "Retire a weeklong streak to refocus.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 7, rewardXP: 100 },
  { id: "heartless_3", title: "New season", description: "Retire a 15-day streak intentionally.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 15, rewardXP: 150 },
  { id: "heartless_4", title: "Turned the page", description: "Retire a 30-day streak with clarity.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 30, rewardXP: 200 },
  { id: "heartless_5", title: "Chapter closed", description: "Retire a 90-day streak.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 90, rewardXP: 300 },
  { id: "heartless_6", title: "Long horizon", description: "Retire a 180-day streak.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 180, rewardXP: 500 },
  { id: "heartless_7", title: "Full circle", description: "Retire a 365-day streak.", condition: (userData) => (userData.heartlessMaxStreak || 0) >= 365, rewardXP: 1000 },

  // Resilience: Choosing to keep an active streak
  { id: "patchup_1", title: "Kept the thread", description: "Choose to keep an active streak.", condition: (userData) => (userData.patchupCount || 0) >= 1, rewardXP: 50 },
  { id: "patchup_2", title: "Held steady", description: "Keep an active streak 10 times.", condition: (userData) => (userData.patchupCount || 0) >= 10, rewardXP: 100 },
  { id: "patchup_3", title: "Anchor keeper", description: "Keep an active streak 50 times.", condition: (userData) => (userData.patchupCount || 0) >= 50, rewardXP: 150 },
  { id: "patchup_4", title: "Steady hands", description: "Keep an active streak 100 times.", condition: (userData) => (userData.patchupCount || 0) >= 100, rewardXP: 200 },
  { id: "patchup_5", title: "Unshaken", description: "Keep an active streak 500 times.", condition: (userData) => (userData.patchupCount || 0) >= 500, rewardXP: 300 },
  { id: "patchup_6", title: "Rooted", description: "Keep an active streak 1000 times.", condition: (userData) => (userData.patchupCount || 0) >= 1000, rewardXP: 500 },
  { id: "patchup_7", title: "Evergreen", description: "Keep an active streak 5555 times.", condition: (userData) => (userData.patchupCount || 0) >= 5555, rewardXP: 1000 },

  // Resilience: Giving a paused streak another try
  { id: "conscience_speaks_1", title: "Second chance", description: "Give a paused streak another try.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 1, rewardXP: 50 },
  { id: "conscience_speaks_2", title: "Open door", description: "Revisit a paused streak 10 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 10, rewardXP: 100 },
  { id: "conscience_speaks_3", title: "Patient return", description: "Revisit a paused streak 50 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 50, rewardXP: 150 },
  { id: "conscience_speaks_4", title: "Warm ember", description: "Revisit a paused streak 100 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 100, rewardXP: 200 },
  { id: "conscience_speaks_5", title: "Renewed vow", description: "Revisit a paused streak 500 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 500, rewardXP: 300 },
  { id: "conscience_speaks_6", title: "Quiet grace", description: "Revisit a paused streak 1000 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 1000, rewardXP: 500 },
  { id: "conscience_speaks_7", title: "Endless start", description: "Revisit a paused streak 5555 times.", condition: (userData) => (userData.conscienceSpeaksCount || 0) >= 5555, rewardXP: 1000 },

  // Reflection: Clearing out paused streaks
  { id: "fake_promises_1", title: "Letting go", description: "Clear out a paused streak to reduce clutter.", condition: (userData) => (userData.fakePromisesCount || 0) >= 1, rewardXP: 50 },
  { id: "fake_promises_2", title: "Lighter pack", description: "Clear out 10 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 10, rewardXP: 100 },
  { id: "fake_promises_3", title: "Clear desk", description: "Clear out 50 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 50, rewardXP: 150 },
  { id: "fake_promises_4", title: "Focused mind", description: "Clear out 100 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 100, rewardXP: 200 },
  { id: "fake_promises_5", title: "Essentialist", description: "Clear out 500 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 500, rewardXP: 300 },
  { id: "fake_promises_6", title: "Minimalist", description: "Clear out 1000 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 1000, rewardXP: 500 },
  { id: "fake_promises_7", title: "Pruned garden", description: "Clear out 5555 paused streaks.", condition: (userData) => (userData.fakePromisesCount || 0) >= 5555, rewardXP: 1000 },

  // Reflection: Dropping urgent quests to protect energy
  { id: "managed_by_disaster_1", title: "Course correction", description: "Drop an urgent quest to protect your energy.", condition: (userData) => (userData.emergencyExitCount || 0) >= 1, rewardXP: 50 },
  { id: "managed_by_disaster_2", title: "Calm triage", description: "Drop 10 urgent quests to protect focus.", condition: (userData) => (userData.emergencyExitCount || 0) >= 10, rewardXP: 100 },
  { id: "managed_by_disaster_3", title: "Clear priorities", description: "Drop 50 urgent quests intentionally.", condition: (userData) => (userData.emergencyExitCount || 0) >= 50, rewardXP: 150 },
  { id: "managed_by_disaster_4", title: "Steady pace", description: "Drop 100 urgent quests intentionally.", condition: (userData) => (userData.emergencyExitCount || 0) >= 100, rewardXP: 200 },
  { id: "managed_by_disaster_5", title: "Protected energy", description: "Drop 500 urgent quests intentionally.", condition: (userData) => (userData.emergencyExitCount || 0) >= 500, rewardXP: 300 },
  { id: "managed_by_disaster_6", title: "Measured steps", description: "Drop 1000 urgent quests intentionally.", condition: (userData) => (userData.emergencyExitCount || 0) >= 1000, rewardXP: 500 },
  { id: "managed_by_disaster_7", title: "Wise boundaries", description: "Drop 5555 urgent quests intentionally.", condition: (userData) => (userData.emergencyExitCount || 0) >= 5555, rewardXP: 1000 },

  // Resilience: Holding onto priority quests
  { id: "emergency_exit_1", title: "Stayed with it", description: "Hold onto an urgent quest instead of dropping it.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 1, rewardXP: 50 },
  { id: "emergency_exit_2", title: "Held the line", description: "Hold onto urgent quests 10 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 10, rewardXP: 100 },
  { id: "emergency_exit_3", title: "Composed", description: "Hold onto urgent quests 50 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 50, rewardXP: 150 },
  { id: "emergency_exit_4", title: "Resolute", description: "Hold onto urgent quests 100 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 100, rewardXP: 200 },
  { id: "emergency_exit_5", title: "True grit", description: "Hold onto urgent quests 500 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 500, rewardXP: 300 },
  { id: "emergency_exit_6", title: "Iron resolve", description: "Hold onto urgent quests 1000 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 1000, rewardXP: 500 },
  { id: "emergency_exit_7", title: "Unbreakable", description: "Hold onto urgent quests 5555 times.", condition: (userData) => (userData.managedByDisasterCount || 0) >= 5555, rewardXP: 1000 },

  // Reflection: Imperfect days
  { id: "first_failure", title: "First stumble", description: "Every hero misses one. Keep moving.", condition: (userData) => (userData.tasksFailed || 0) >= 1, rewardXP: 50 },
  { id: "dozen_failures", title: "Still standing", description: "Logged 12 missed quests and kept showing up.", condition: (userData) => (userData.tasksFailed || 0) >= 12, rewardXP: 100 },
  { id: "deck_failures", title: "Year of tries", description: "Kept going after 52 missed quests.", condition: (userData) => (userData.tasksFailed || 0) >= 52, rewardXP: 150 },
  { id: "failure_centurion", title: "Unbothered", description: "Showed up even after 100 imperfect days.", condition: (userData) => (userData.tasksFailed || 0) >= 100, rewardXP: 200 },
  { id: "ton_failures", title: "Long memory", description: "Kept returning after 1000 imperfect days.", condition: (userData) => (userData.tasksFailed || 0) >= 1000, rewardXP: 300 },
  { id: "mansion_failures", title: "Seasoned traveler", description: "Kept returning after 5000 imperfect days.", condition: (userData) => (userData.tasksFailed || 0) >= 5000, rewardXP: 500 },
  { id: "museum_failures", title: "Timeless resilience", description: "Still showing up after 9999 imperfect days.", condition: (userData) => (userData.tasksFailed || 0) >= 9999, rewardXP: 1000 }
];

const STATS_INIT = {
  career: 0,
  learning: 0,
  creative: 0,
  social: 0,
  health: 0,
  personality: 0
};

export const sanitizeStats = (stats) => {
  const clean = {
    career: 0,
    learning: 0,
    creative: 0,
    social: 0,
    health: 0,
    personality: 0,
    ...stats
  };
  
  if (stats) {
    if (stats.software !== undefined) {
      clean.career = Math.max(clean.career, stats.software);
      delete clean.software;
    }
    if (stats.academic !== undefined) {
      clean.learning = Math.max(clean.learning, stats.academic);
      delete clean.academic;
    }
    if (stats.writer !== undefined) {
      clean.creative = Math.max(clean.creative, stats.writer);
      delete clean.writer;
    }
  }
  return clean;
};

export const getSystemDate = () => {
  if (typeof window !== "undefined") {
    const offset = Number(localStorage.getItem("system_date_offset_days") || 0);
    if (offset > 0) {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return d;
    }
  }
  return new Date();
};

export const parseFirestoreDate = (timestamp) => {
  if (!timestamp) return null;
  if (timestamp instanceof Date) return timestamp;
  if (typeof timestamp.toDate === "function") return timestamp.toDate();
  if (typeof timestamp.seconds === "number") return new Date(timestamp.seconds * 1000);
  return new Date(timestamp);
};

export const getPeriodBoundaries = (frequency, date = getSystemDate(), weekStart = 1) => {
  const start = new Date(date);
  const end = new Date(date);
  
  if (frequency === "daily") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
  } else if (frequency === "weekly") {
    const day = start.getDay();
    const diff = (day - weekStart + 7) % 7;
    start.setDate(start.getDate() - diff);
    start.setHours(0, 0, 0, 0);
    
    end.setTime(start.getTime());
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
  } else if (frequency === "monthly") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    
    end.setMonth(end.getMonth() + 1, 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  } else if (frequency === "quarterly") {
    const quarter = Math.floor(start.getMonth() / 3);
    start.setMonth(quarter * 3, 1);
    start.setHours(0, 0, 0, 0);
    
    end.setMonth((quarter + 1) * 3, 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  } else if (frequency === "yearly") {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
    
    end.setMonth(11, 31);
    end.setHours(23, 59, 59, 999);
  } else {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
  }
  
  return { start, end };
};

export const getCustomIntervalBoundaries = (createdAt, value, unit, referenceDate) => {
  const ref = referenceDate || getSystemDate();
  const start = createdAt ? parseFirestoreDate(createdAt) : getSystemDate();
  start.setHours(0, 0, 0, 0);
  
  const val = Number(value) || 1;

  if (unit === "days") {
    const diffMs = ref.getTime() - start.getTime();
    const periodMs = val * 24 * 60 * 60 * 1000;
    const elapsedPeriods = Math.floor(diffMs / periodMs);
    
    const periodStart = new Date(start.getTime() + elapsedPeriods * periodMs);
    const periodEnd = new Date(start.getTime() + (elapsedPeriods + 1) * periodMs - 1);
    return { start: periodStart, end: periodEnd };
  } else if (unit === "weeks") {
    const diffMs = ref.getTime() - start.getTime();
    const periodMs = val * 7 * 24 * 60 * 60 * 1000;
    const elapsedPeriods = Math.floor(diffMs / periodMs);
    
    const periodStart = new Date(start.getTime() + elapsedPeriods * periodMs);
    const periodEnd = new Date(start.getTime() + (elapsedPeriods + 1) * periodMs - 1);
    return { start: periodStart, end: periodEnd };
  } else if (unit === "months") {
    let currentStart = new Date(start);
    let currentEnd = new Date(start);
    currentEnd.setMonth(currentEnd.getMonth() + val);
    currentEnd.setTime(currentEnd.getTime() - 1);
    
    while (ref > currentEnd) {
      currentStart.setMonth(currentStart.getMonth() + val);
      currentEnd = new Date(currentStart);
      currentEnd.setMonth(currentEnd.getMonth() + val);
      currentEnd.setTime(currentEnd.getTime() - 1);
    }
    return { start: currentStart, end: currentEnd };
  }
  
  return { start: new Date(0), end: new Date(8640000000000000) };
};

export const evaluateStreakTask = (task, now = getSystemDate(), weekStart = 1, extraGraceDays = 0) => {
  const freq = task.frequency || "daily";
  const { start, end } = getPeriodBoundaries(freq, now, weekStart);
  
  const taskStart = task.currentPeriodStart ? parseFirestoreDate(task.currentPeriodStart) : null;
  const taskEnd = task.currentPeriodEnd ? parseFirestoreDate(task.currentPeriodEnd) : null;
  
  if (!taskStart || !taskEnd) {
    return {
      ...task,
      completedInCurrentPeriod: false,
      currentPeriodStart: start,
      currentPeriodEnd: end,
      streakCount: 0,
      lastCompletedAt: task.lastCompletedAt || null,
      status: "pending"
    };
  }

  if (now > taskEnd) {
    const wasCompleted = !!task.completedInCurrentPeriod;
    let newStreak = task.streakCount || 0;
    let bestStreak = Math.max(task.bestStreak || 0, newStreak);
    let graceUsed = !!task.graceUsed;

    if (wasCompleted) {
      newStreak += 1;
      bestStreak = Math.max(bestStreak, newStreak);
      graceUsed = false;
    } else {
      // Base 1-day Grace Buffer + extraGraceDays from equipped Cloak ornaments (Emberweave Mantle / Phoenix Shroud)
      const msPastEnd = now.getTime() - taskEnd.getTime();
      const daysPastEnd = msPastEnd / (1000 * 60 * 60 * 24);
      const allowedGraceDays = 1 + Math.max(0, Number(extraGraceDays) || 0);

      if (daysPastEnd <= allowedGraceDays && newStreak > 0) {
        graceUsed = true;
      } else {
        newStreak = 0;
        graceUsed = false;
      }
    }

    return {
      ...task,
      completedInCurrentPeriod: false,
      currentPeriodStart: start,
      currentPeriodEnd: end,
      streakCount: newStreak,
      bestStreak,
      graceUsed,
      status: "pending",
      order: 0
    };
  }
  
  return task;
};

export const createUserProfile = async (uid, name) => {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const newProfile = {
      uid,
      name,
      xp: 0,
      gold: 0,
      pearls: 0,
      elysianStars: 0,
      title: "Novice",
      stats: { ...STATS_INIT },
      achievements: [],
      tasksCompleted: 0,
      lastActiveDate: getSystemDate().toLocaleDateString("en-CA"), // YYYY-MM-DD
    };
    await setDoc(userRef, newProfile);
    return newProfile;
  } else {
    // Safety check to ensure stats object exists for older users
    const userData = userSnap.data();
    let updates = {};
    if (userData.name && userData.name.includes(" ")) {
      updates.name = userData.name.split(" ")[0];
    }
    if (!userData.stats) {
      updates.stats = { ...STATS_INIT };
    } else {
      const cleanStats = sanitizeStats(userData.stats);
      if (JSON.stringify(cleanStats) !== JSON.stringify(userData.stats)) {
        updates.stats = cleanStats;
      }
    }
    if (!userData.achievements) updates.achievements = [];
    if (!userData.title) updates.title = "Novice";
    if (!userData.lastActiveDate) updates.lastActiveDate = getSystemDate().toLocaleDateString("en-CA");
    if (userData.gold === undefined) updates.gold = 0;
    if (userData.pearls === undefined) updates.pearls = 0;
    if (userData.elysianStars === undefined) updates.elysianStars = 0;
    if (!userData.deletedDefaultTags) updates.deletedDefaultTags = [];
    
    // Title migration check for old user titles
    const currentTitle = userData.title || "Novice";
    const VALID_TITLES = ["Novice", "Knight", "Wizard", "Alchemist", "Diplomat", "Titan", "Enchanter", "Polymath"];
    if (!VALID_TITLES.includes(currentTitle)) {
      updates.title = calculateTitle(userData.stats || { ...STATS_INIT });
    }
    
    if (Object.keys(updates).length > 0) {
      // Non-blocking merge so first load never stalls waiting for migration writes
      setDoc(userRef, updates, { merge: true }).catch((err) =>
        console.error("Profile migration error:", err)
      );
      return { ...userData, ...updates };
    }
    return userData;
  }
};

export const getUserProfile = async (uid) => {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const userData = userSnap.data();
    const VALID_TITLES = ["Novice", "Knight", "Wizard", "Alchemist", "Diplomat", "Titan", "Enchanter", "Polymath"];
    if (userData.title && !VALID_TITLES.includes(userData.title)) {
      const newTitle = calculateTitle(userData.stats || {});
      setDoc(userRef, { title: newTitle }, { merge: true }).catch(err => console.error("Error migrating title in getUserProfile:", err));
      userData.title = newTitle;
    }
    return userData;
  }
  return null;
};

export const createTask = async (userId, taskData) => {
  const tasksRef = doc(collection(db, "tasks"));
  const isStreak = taskData.type === "streak";
  const freq = taskData.frequency || "daily";
  
  let weekStart = 1;
  try {
    const userProfile = await getUserProfile(userId);
    if (userProfile && userProfile.weekStart !== undefined) {
      weekStart = Number(userProfile.weekStart);
    }
  } catch (e) {
    console.error("Failed to load user profile in createTask:", e);
  }
  
  const { start, end } = getPeriodBoundaries(freq, getSystemDate(), weekStart);

  const taskPayload = {
    id: tasksRef.id,
    userId,
    title: taskData.title,
    type: taskData.type,
    frequency: freq,
    xpReward: Number(taskData.xpReward),
    goldReward: taskData.goldReward !== undefined ? Number(taskData.goldReward) : getGoldForXp(Number(taskData.xpReward)),
    pearlsReward: taskData.pearlsReward !== undefined ? Number(taskData.pearlsReward) : getPearlsForXp(Number(taskData.xpReward)),
    elysianStarsReward: taskData.elysianStarsReward !== undefined ? Number(taskData.elysianStarsReward) : 0,
    tags: taskData.tags || [],
    status: "pending",
    streakCount: 0,
    createdAt: getSystemDate().toISOString(),
    keepActiveOnFailure: taskData.keepActiveOnFailure !== false,
    promoteToNormalOnFailure: !!taskData.promoteToNormalOnFailure,
    order: 0,
    ...(isStreak && {
      completedInCurrentPeriod: false,
      currentPeriodStart: start.toISOString(),
      currentPeriodEnd: end.toISOString(),
      lastCompletedAt: null
    }),
    ...(taskData.deadlineDate && { deadlineDate: taskData.deadlineDate }),
    ...(taskData.moduleId && { moduleId: taskData.moduleId }),
    ...(taskData.unitId && { unitId: taskData.unitId }),
    ...(taskData.chapterId && { chapterId: taskData.chapterId }),
    ...(taskData.roadmapTaskId && { roadmapTaskId: taskData.roadmapTaskId })
  };

  const dbPayload = {
    ...taskPayload,
    createdAt: serverTimestamp(),
    ...(isStreak && {
      currentPeriodStart: start,
      currentPeriodEnd: end
    })
  };

  await setDoc(tasksRef, dbPayload);
  return taskPayload;
};

export const getTasks = async (userId) => {
  const q = query(
    collection(db, "tasks"),
    where("userId", "==", userId)
  );
  
  const querySnapshot = await getDocs(q);
  const tasks = querySnapshot.docs.map(doc => doc.data());
  return tasks.sort((a, b) => {
    const timeA = parseFirestoreDate(a.createdAt)?.getTime() || 0;
    const timeB = parseFirestoreDate(b.createdAt)?.getTime() || 0;
    return timeB - timeA;
  });
};

const calculateTitle = (stats) => {
  let highestStat = "";
  let highestValue = -1;
  let isTie = false;

  const titleMap = {
    career: "Knight",
    learning: "Wizard",
    creative: "Alchemist",
    social: "Diplomat",
    health: "Titan",
    personality: "Enchanter"
  };

  for (const [stat, value] of Object.entries(stats)) {
    if (value > highestValue) {
      highestValue = value;
      highestStat = stat;
      isTie = false;
    } else if (value === highestValue && value > 0) {
      isTie = true;
    }
  }

  if (highestValue === 0 || isTie) {
    return "Polymath";
  }

  return titleMap[highestStat] || "Polymath";
};

export const completeTask = async (taskId, userId, customDate = null) => {
  const taskRef = doc(db, "tasks", taskId);
  const userRef = doc(db, "users", userId);
  
  const txResult = await runTransaction(db, async (transaction) => {
    const taskSnap = await transaction.get(taskRef);
    const userSnap = await transaction.get(userRef);
    
    if (!taskSnap.exists() || !userSnap.exists()) {
      throw new Error("Task or User not found");
    }

    let taskData = taskSnap.data();
    let userData = userSnap.data();
    
    const isStreakTask = taskData.type === "streak";
    const now = customDate || getSystemDate();
    
    let taskUpdates = {};
    let currentStreak = isStreakTask ? (taskData.streakCount || 0) : 0;
    
    // Stats safety guard
    if (!userData.stats) {
      userData.stats = { ...STATS_INIT };
    }

    if (isStreakTask) {
      const weekStart = userData.weekStart !== undefined ? Number(userData.weekStart) : 1;
      const evaluated = evaluateStreakTask(taskData, now, weekStart);
      
      const taskStart = taskData.currentPeriodStart ? parseFirestoreDate(taskData.currentPeriodStart) : null;
      const evalStart = evaluated.currentPeriodStart ? parseFirestoreDate(evaluated.currentPeriodStart) : null;
      const hasRolledOver = !taskStart || !evalStart || (taskStart.getTime() !== evalStart.getTime());
      
      if (hasRolledOver) {
        // If it rolled over, check if they completed it in the previous period
        let penaltyXp = 0;
        if (taskStart && !taskData.completedInCurrentPeriod) {
          // Penalty for previous period failure based on taskDifficultyLevel
          const xpReward = Number(taskData.xpReward);
          const penaltyMultiplier = getTaskPenaltyMultiplier(userData);
          penaltyXp = Math.round(xpReward * penaltyMultiplier);
        }
        
        // Update user XP with any penalty before applying reward
        const tempXp = Math.max(0, (userData.xp || 0) - penaltyXp);
        userData.xp = tempXp;
        
        // Use the rolled-over streak count
        currentStreak = evaluated.streakCount;
        
        // Merge the rolled-over properties
        taskData = {
          ...taskData,
          completedInCurrentPeriod: false,
          currentPeriodStart: evaluated.currentPeriodStart,
          currentPeriodEnd: evaluated.currentPeriodEnd,
          streakCount: currentStreak
        };
        
        taskUpdates = {
          ...taskUpdates,
          completedInCurrentPeriod: false,
          currentPeriodStart: evaluated.currentPeriodStart,
          currentPeriodEnd: evaluated.currentPeriodEnd,
          streakCount: currentStreak
        };
      }
      
      // Now check if it is already completed in this new/current period
      if (taskData.completedInCurrentPeriod) {
        throw new Error("Task is already completed for this period");
      }
      
      // Complete for the current period
      taskUpdates.completedInCurrentPeriod = true;
      taskUpdates.lastCompletedAt = now;
    } else {
      // Status Guard for normal tasks
      if (taskData.status !== "pending") {
        throw new Error("Task is not pending");
      }
      taskUpdates.status = "completed";
      taskUpdates.completedAt = now;
    }
    
    // XP Calculation with real equipped RPG ornament bonuses (strict ownership + 1-per-slot check)
    const gearBonuses = getEquipmentBonuses(userData.equippedGear, userData.ownedGear);
    const xpReward = Number.isFinite(Number(taskData.xpReward)) ? Number(taskData.xpReward) : 0;
    const baseXpGain = isStreakTask
      ? Math.floor(xpReward * (1 + 0.32 * Math.log(1 + Math.max(0, currentStreak))))
      : xpReward;

    const taskTagsLower = (taskData.tags || []).map((t) => String(t).toLowerCase());
    const isMindQuest = taskTagsLower.includes("academics") || taskTagsLower.includes("career");
    let bonusMultiplier = 1 + (gearBonuses.allXpBonus || 0);
    if (isStreakTask && gearBonuses.streakXpBonus) bonusMultiplier += gearBonuses.streakXpBonus;
    if (isMindQuest && gearBonuses.mindXpBonus) bonusMultiplier += gearBonuses.mindXpBonus;
    const xpGain = Math.round(baseXpGain * bonusMultiplier);
      
    // Stats updates
    const updatedStats = sanitizeStats(userData.stats);
    const tags = taskData.tags || [];
    const userCustomTags = userData.customTags || [];
    tags.forEach(tag => {
      const statCategory = TAG_TO_STAT[tag];
      if (statCategory) {
        updatedStats[statCategory] += 2;
      } else {
        const customTag = userCustomTags.find(ct => ct.name === tag);
        if (customTag && customTag.attributes) {
          customTag.attributes.forEach(attr => {
            if (updatedStats[attr] !== undefined) {
              updatedStats[attr] += 2;
            }
          });
        }
      }
    });
    
    const newTitle = calculateTitle(updatedStats);
    
    // Calculate new achievements
    const userUnlockedAchievements = userData.achievements || [];
    const unlockedNow = [];
    let achievementXp = 0;
    
    const simUser = { ...userData, xp: (userData.xp || 0) + xpGain, tasksCompleted: (userData.tasksCompleted || 0) + 1 };
    
    ACHIEVEMENTS.forEach(ach => {
      if (!userUnlockedAchievements.includes(ach.id)) {
        if (ach.condition(simUser, isStreakTask ? currentStreak : 0)) {
          unlockedNow.push(ach);
          userUnlockedAchievements.push(ach.id);
          achievementXp += ach.rewardXP;
        }
      }
    });
    
    const baseGold = taskData.goldReward !== undefined ? Number(taskData.goldReward) : getGoldForXp(xpReward);
    const goldGain = Math.round(baseGold * (1 + (gearBonuses.goldMultiplier || 0))) + (isMindQuest ? (gearBonuses.mindGoldBonus || 0) : 0);
    const basePearls = taskData.pearlsReward !== undefined
      ? Number(taskData.pearlsReward) + (isStreakTask ? currentStreak : 0)
      : (getPearlsForXp(xpReward) + (isStreakTask ? currentStreak : 0));
    const pearlsGain = basePearls + (xpReward >= 75 ? (gearBonuses.deepPearlBonus || 0) : 0);
    const elysianStarsGain = (taskData.elysianStarsReward !== undefined ? Number(taskData.elysianStarsReward) : 0) + unlockedNow.length * 5;

    const finalXp = (userData.xp || 0) + xpGain + achievementXp;
    const finalGold = (userData.gold || 0) + goldGain;
    const finalPearls = (userData.pearls || 0) + pearlsGain;
    const finalElysianStars = (userData.elysianStars || 0) + elysianStarsGain;
    
    
    // Check if task is associated with a Module
    let moduleProgressed = false;
    if (taskData.moduleId && taskData.roadmapTaskId) {
      const moduleRef = doc(db, "modules", taskData.moduleId);
      const moduleSnap = await transaction.get(moduleRef);
      if (moduleSnap.exists()) {
        moduleProgressed = true;
        const moduleVal = moduleSnap.data();
        let totalTasks = 0;
        let completedTasksCount = 0;
        const nowStr = now.toISOString();
        
        const updatedUnits = moduleVal.units.map(unit => {
          let allChaptersCompleted = true;
          const updatedChapters = unit.chapters.map(chap => {
            let allTasksCompleted = true;
            const updatedTasks = chap.tasks.map(task => {
              if (task.id === taskData.roadmapTaskId) {
                if (task.type === "streak") {
                  task.completedCount = (task.completedCount || 0) + 1;
                  if (task.completedCount >= (task.targetCompletions || 1)) {
                    task.status = "completed";
                    task.completedAt = nowStr;
                  }
                } else {
                  task.status = "completed";
                  task.completedAt = nowStr;
                }
              }
              
              if (task.status !== "completed") {
                allTasksCompleted = false;
              }
              return task;
            });
            
            const chapStatus = allTasksCompleted ? "completed" : "pending";
            if (chapStatus !== "completed") {
              allChaptersCompleted = false;
            }
            return {
              ...chap,
              status: chapStatus,
              tasks: updatedTasks
            };
          });
          
          const unitStatus = allChaptersCompleted ? "completed" : "pending";
          return {
            ...unit,
            status: unitStatus,
            chapters: updatedChapters
          };
        });
        
        // Calculate totals across all units/chapters/tasks
        updatedUnits.forEach(u => {
          u.chapters.forEach(c => {
            c.tasks.forEach(t => {
              totalTasks++;
              if (t.status === "completed") {
                completedTasksCount++;
              }
            });
          });
        });
        
        const completedUnits = updatedUnits.filter(u => u.status === "completed").length;
        const totalUnits = updatedUnits.length;
        const completedPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
        const isModuleCompleted = completedUnits === totalUnits;
        
        transaction.update(moduleRef, {
          units: updatedUnits,
          completedUnits,
          completedPercent,
          status: isModuleCompleted ? "completed" : "active"
        });
      }
    }

    // Update task
    taskUpdates.xpGained = xpGain;
    taskUpdates.goldGained = goldGain;
    taskUpdates.pearlsGained = pearlsGain;
    transaction.update(taskRef, taskUpdates);
    
    // Update user
     let systemCritical = userData.systemCritical || false;
     let criticalReason = userData.criticalReason || null;
     let negativeXpDebt = userData.negativeXpDebt || 0;

     const totalXpGained = xpGain + achievementXp;
     if (systemCritical && criticalReason === "negative_xp") {
       negativeXpDebt = Math.max(0, negativeXpDebt - totalXpGained);
       if (negativeXpDebt === 0) {
         systemCritical = false;
         criticalReason = null;
       }
     }

     // Update user
     transaction.update(userRef, {
       xp: finalXp,
       gold: finalGold,
       pearls: finalPearls,
       elysianStars: finalElysianStars,
       stats: updatedStats,
       title: newTitle,
       tasksCompleted: (userData.tasksCompleted || 0) + 1,
       achievements: userUnlockedAchievements,
       systemCritical,
       criticalReason,
       negativeXpDebt
     });
    
    return {
      xpGained: xpGain,
      achievementXp,
      totalXp: finalXp,
      goldGained: goldGain,
      pearlsGained: pearlsGain,
      elysianStarsGained: elysianStarsGain,
      streakUpdated: isStreakTask,
      action: "completed",
      stats: updatedStats,
      newTitle: newTitle !== userData.title ? newTitle : null,
      unlockedAchievements: unlockedNow.length > 0 ? unlockedNow : null,
      moduleProgressed,
      systemCritical,
      criticalReason,
      negativeXpDebt
    };
  });

  // Immediately unlock and inject the next sequential step(s) for active roadmaps
  let newlyInjectedTasks = [];
  if (txResult?.moduleProgressed) {
    try {
      newlyInjectedTasks = await checkAndInjectScheduledTasks(userId);
    } catch (e) {
      console.error("Failed to advance roadmap step:", e);
    }
  }

  return {
    ...txResult,
    newlyInjectedTasks,
  };
};

export const failTask = async (taskId, userId, customDate = null) => {
  const taskRef = doc(db, "tasks", taskId);
  const userRef = doc(db, "users", userId);
  
  return await runTransaction(db, async (transaction) => {
    const taskSnap = await transaction.get(taskRef);
    const userSnap = await transaction.get(userRef);
    
    if (!taskSnap.exists() || !userSnap.exists()) {
      throw new Error("Task or User not found");
    }

    let taskData = taskSnap.data();
    let userData = userSnap.data();
    
    const isStreakTask = taskData.type === "streak";
    const now = customDate || getSystemDate();
    
    let taskUpdates = {};
    
    if (isStreakTask) {
      const weekStart = userData.weekStart !== undefined ? Number(userData.weekStart) : 1;
      const evaluated = evaluateStreakTask(taskData, now, weekStart);
      
      const taskStart = taskData.currentPeriodStart ? parseFirestoreDate(taskData.currentPeriodStart) : null;
      const evalStart = evaluated.currentPeriodStart ? parseFirestoreDate(evaluated.currentPeriodStart) : null;
      const hasRolledOver = !taskStart || !evalStart || (taskStart.getTime() !== evalStart.getTime());
      
      if (hasRolledOver) {
        taskData = {
          ...taskData,
          completedInCurrentPeriod: false,
          currentPeriodStart: evaluated.currentPeriodStart,
          currentPeriodEnd: evaluated.currentPeriodEnd,
          streakCount: evaluated.streakCount
        };
        
        taskUpdates = {
          ...taskUpdates,
          completedInCurrentPeriod: false,
          currentPeriodStart: evaluated.currentPeriodStart,
          currentPeriodEnd: evaluated.currentPeriodEnd
        };
      }
      
      // Fail for the current period (breaks streak, resets completedInCurrentPeriod)
      taskUpdates.previousStreakCount = taskData.streakCount || 0;
      taskUpdates.streakCount = 0;
      taskUpdates.completedInCurrentPeriod = false;
    } else {
      if (taskData.status !== "pending") {
        throw new Error("Task is not pending");
      }
      const isTaskExtra =
        Array.isArray(taskData.tags) &&
        (taskData.tags.includes("extra") || taskData.tags.includes("xtra"));
      if (isTaskExtra) {
        // Extra quests carry forward to the next cycle with zero penalty
        taskUpdates.createdAt = getSystemDate();
      } else if (taskData.promoteToNormalOnFailure) {
        const newTags = (taskData.tags || []).filter(t => t !== "xtra" && t !== "extra");
        taskUpdates.createdAt = getSystemDate(); // Today's date for renewal
        taskUpdates.tags = newTags;
        taskUpdates.promoteToNormalOnFailure = false;
      } else if (taskData.keepActiveOnFailure !== false) {
        taskUpdates.createdAt = getSystemDate(); // Today's date for renewal
      } else {
        taskUpdates.status = "failed";
        taskUpdates.failedAt = now; // Yesterday's date
      }
    }

    const xpReward = Number.isFinite(Number(taskData.xpReward)) ? Number(taskData.xpReward) : 0;
    const isXtra =
      Array.isArray(taskData.tags) &&
      (taskData.tags.includes("xtra") || taskData.tags.includes("extra"));

    // Softened, non-punishing economy with Sage Aura penalty reduction (strict ownership + 1-per-slot check)
    const failGearBonuses = getEquipmentBonuses(userData.equippedGear, userData.ownedGear);
    const penaltyMultiplier = getTaskPenaltyMultiplier(userData);
    const reduction = 1 - Math.min(0.9, failGearBonuses.penaltyReduction || 0);
    const xpPenalty = isXtra ? 0 : Math.round(xpReward * penaltyMultiplier * reduction);

    const currentXp = userData.xp || 0;
    const newXp = Math.max(0, currentXp - xpPenalty);
    const xpLost = currentXp - newXp;

    const systemCritical = false;
    const criticalReason = null;
    const negativeXpDebt = 0;

    const newTasksFailedCount = (userData.tasksFailed || 0) + (isXtra ? 0 : 1);
    
    // Stats updates
    const updatedStats = sanitizeStats(userData.stats);
    const tags = taskData.tags || [];
    const userCustomTags = userData.customTags || [];
    
    if (!isXtra) {
      tags.forEach(tag => {
        const statCategory = TAG_TO_STAT[tag];
        if (statCategory) {
          updatedStats[statCategory] = Math.max(0, updatedStats[statCategory] - 2);
        } else {
          const customTag = userCustomTags.find(ct => ct.name === tag);
          if (customTag && customTag.attributes) {
            customTag.attributes.forEach(attr => {
              if (updatedStats[attr] !== undefined) {
                updatedStats[attr] = Math.max(0, updatedStats[attr] - 2);
              }
            });
          }
        }
      });
    }
    
    const newTitle = calculateTitle(updatedStats);

    let userUpdates = {
      xp: newXp,
      tasksFailed: newTasksFailedCount,
      stats: updatedStats,
      title: newTitle,
      systemCritical,
      criticalReason,
      negativeXpDebt
    };

    let unlockedNow = [];
    let achievementXp = 0;
    
    if (!isXtra) {
      const userUnlockedAchievements = [...(userData.achievements || [])];
      const simUser = {
        ...userData,
        tasksFailed: newTasksFailedCount
      };

      ACHIEVEMENTS.forEach(ach => {
        if (!userUnlockedAchievements.includes(ach.id)) {
          if (ach.condition(simUser)) {
            unlockedNow.push(ach);
            userUnlockedAchievements.push(ach.id);
            achievementXp += ach.rewardXP;
          }
        }
      });

      if (achievementXp > 0) {
        userUpdates.xp = newXp + achievementXp;
      }
      if (unlockedNow.length > 0) {
        userUpdates.elysianStars = (userData.elysianStars || 0) + (unlockedNow.length * 5);
      }
      userUpdates.achievements = userUnlockedAchievements;
    }

    taskUpdates.xpLost = xpLost;
    // Revert roadmap step progress if undoing a completed roadmap quest
    if (wasCompleted && taskData.moduleId && taskData.roadmapTaskId) {
      const moduleRef = doc(db, "modules", taskData.moduleId);
      const moduleSnap = await transaction.get(moduleRef);
      if (moduleSnap.exists()) {
        const moduleVal = moduleSnap.data();
        let totalTasks = 0;
        let completedTasksCount = 0;
        const updatedUnits = (moduleVal.units || []).map((unit) => {
          let allChaptersCompleted = true;
          const updatedChapters = (unit.chapters || []).map((chap) => {
            let allTasksCompleted = true;
            const updatedTasks = (chap.tasks || []).map((t) => {
              let next = t;
              if (t.id === taskData.roadmapTaskId) {
                if (t.type === "streak") {
                  next = {
                    ...t,
                    completedCount: Math.max(0, (t.completedCount || 0) - 1),
                    status: "pending",
                    completedAt: null,
                  };
                } else {
                  next = { ...t, status: "pending", completedAt: null };
                }
              }
              if (next.status !== "completed") allTasksCompleted = false;
              totalTasks++;
              if (next.status === "completed") completedTasksCount++;
              return next;
            });
            const chapStatus = allTasksCompleted ? "completed" : "pending";
            if (chapStatus !== "completed") allChaptersCompleted = false;
            return { ...chap, status: chapStatus, tasks: updatedTasks };
          });
          return { ...unit, status: allChaptersCompleted ? "completed" : "pending", chapters: updatedChapters };
        });
        const completedUnits = updatedUnits.filter((u) => u.status === "completed").length;
        const completedPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
        transaction.update(moduleRef, {
          units: updatedUnits,
          completedUnits,
          completedPercent,
          status: moduleVal.status === "completed" ? "active" : moduleVal.status,
        });
      }
    }

    transaction.update(taskRef, taskUpdates);
    transaction.update(userRef, userUpdates);

    return {
      streakUpdated: isStreakTask,
      action: "failed",
      stats: updatedStats,
      newTitle: newTitle !== userData.title ? newTitle : null,
      elysianStarsGained: unlockedNow.length * 5,
      unlockedAchievements: unlockedNow.length > 0 ? unlockedNow : null,
      systemCritical,
      criticalReason,
      negativeXpDebt
    };
  });
};

export const undoTask = async (taskId, userId) => {
  console.log("undoTask db function called, taskId:", taskId, "userId:", userId);
  const taskRef = doc(db, "tasks", taskId);
  const userRef = doc(db, "users", userId);

  return await runTransaction(db, async (transaction) => {
    const taskSnap = await transaction.get(taskRef);
    const userSnap = await transaction.get(userRef);

    if (!taskSnap.exists() || !userSnap.exists()) {
      console.error("undoTask error: taskSnap exists?", taskSnap.exists(), "userSnap exists?", userSnap.exists());
      throw new Error("Task or User not found");
    }

    const taskData = taskSnap.data();
    const userData = userSnap.data();
    console.log("undoTask: taskData status =", taskData.status, "completedInCurrentPeriod =", taskData.completedInCurrentPeriod);
    const isStreakTask = taskData.type === "streak";

    let taskUpdates = {};
    let userUpdates = {};

    const wasCompleted = isStreakTask ? !!taskData.completedInCurrentPeriod : taskData.status === "completed";
    const wasFailed = taskData.status === "failed" || (isStreakTask && taskData.previousStreakCount !== undefined);

    if (wasCompleted) {
      const xpGained = taskData.xpGained !== undefined ? Number(taskData.xpGained) : Number(taskData.xpReward || 0);
      const goldGained = taskData.goldGained !== undefined ? Number(taskData.goldGained) : 0;
      const pearlsGained = taskData.pearlsGained !== undefined ? Number(taskData.pearlsGained) : 0;

      userUpdates.xp = Math.max(0, (userData.xp || 0) - xpGained);
      userUpdates.gold = Math.max(0, (userData.gold || 0) - goldGained);
      userUpdates.pearls = Math.max(0, (userData.pearls || 0) - pearlsGained);
      userUpdates.tasksCompleted = Math.max(0, (userData.tasksCompleted || 0) - 1);

      if (userData.stats) {
        const updatedStats = { ...userData.stats };
        const tags = taskData.tags || [];
        const userCustomTags = userData.customTags || [];
        tags.forEach(tag => {
          const statCategory = TAG_TO_STAT[tag];
          if (statCategory) {
            updatedStats[statCategory] = Math.max(0, updatedStats[statCategory] - 2);
          } else {
            const customTag = userCustomTags.find(ct => ct.name === tag);
            if (customTag && customTag.attributes) {
              customTag.attributes.forEach(attr => {
                if (updatedStats[attr] !== undefined) {
                  updatedStats[attr] = Math.max(0, updatedStats[attr] - 2);
                }
              });
            }
          }
        });
        userUpdates.stats = updatedStats;
        userUpdates.title = calculateTitle(updatedStats);
      }

      if (isStreakTask) {
        taskUpdates.completedInCurrentPeriod = false;
        taskUpdates.lastCompletedAt = null;
      } else {
        taskUpdates.status = "pending";
        taskUpdates.completedAt = null;
      }
      taskUpdates.xpGained = null;
      taskUpdates.goldGained = null;
      taskUpdates.pearlsGained = null;

    } else if (wasFailed) {
      const xpLost = taskData.xpLost !== undefined ? Number(taskData.xpLost) : 0;
      userUpdates.xp = (userData.xp || 0) + xpLost;
      userUpdates.tasksFailed = Math.max(0, (userData.tasksFailed || 0) - 1);

      if (userData.stats) {
        const updatedStats = { ...userData.stats };
        const tags = taskData.tags || [];
        const userCustomTags = userData.customTags || [];
        const isXtra = tags.includes("xtra") || tags.includes("extra");
        if (!isXtra) {
          tags.forEach(tag => {
            const statCategory = TAG_TO_STAT[tag];
            if (statCategory) {
              updatedStats[statCategory] = (updatedStats[statCategory] || 0) + 2;
            } else {
              const customTag = userCustomTags.find(ct => ct.name === tag);
              if (customTag && customTag.attributes) {
                customTag.attributes.forEach(attr => {
                  if (updatedStats[attr] !== undefined) {
                    updatedStats[attr] = (updatedStats[attr] || 0) + 2;
                  }
                });
              }
            }
          });
        }
        userUpdates.stats = updatedStats;
        userUpdates.title = calculateTitle(updatedStats);
      }

      if (isStreakTask) {
        taskUpdates.streakCount = taskData.previousStreakCount !== undefined ? taskData.previousStreakCount : 0;
        taskUpdates.previousStreakCount = null;
      } else {
        taskUpdates.status = "pending";
        taskUpdates.failedAt = null;
      }
      taskUpdates.xpLost = null;
    }

    // Revert roadmap step progress if undoing a completed roadmap quest
    if (wasCompleted && taskData.moduleId && taskData.roadmapTaskId) {
      const moduleRef = doc(db, "modules", taskData.moduleId);
      const moduleSnap = await transaction.get(moduleRef);
      if (moduleSnap.exists()) {
        const moduleVal = moduleSnap.data();
        let totalTasks = 0;
        let completedTasksCount = 0;
        const updatedUnits = (moduleVal.units || []).map((unit) => {
          let allChaptersCompleted = true;
          const updatedChapters = (unit.chapters || []).map((chap) => {
            let allTasksCompleted = true;
            const updatedTasks = (chap.tasks || []).map((t) => {
              let next = t;
              if (t.id === taskData.roadmapTaskId) {
                if (t.type === "streak") {
                  next = {
                    ...t,
                    completedCount: Math.max(0, (t.completedCount || 0) - 1),
                    status: "pending",
                    completedAt: null,
                  };
                } else {
                  next = { ...t, status: "pending", completedAt: null };
                }
              }
              if (next.status !== "completed") allTasksCompleted = false;
              totalTasks++;
              if (next.status === "completed") completedTasksCount++;
              return next;
            });
            const chapStatus = allTasksCompleted ? "completed" : "pending";
            if (chapStatus !== "completed") allChaptersCompleted = false;
            return { ...chap, status: chapStatus, tasks: updatedTasks };
          });
          return { ...unit, status: allChaptersCompleted ? "completed" : "pending", chapters: updatedChapters };
        });
        const completedUnits = updatedUnits.filter((u) => u.status === "completed").length;
        const completedPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
        transaction.update(moduleRef, {
          units: updatedUnits,
          completedUnits,
          completedPercent,
          status: moduleVal.status === "completed" ? "active" : moduleVal.status,
        });
      }
    }

    transaction.update(taskRef, taskUpdates);
    transaction.update(userRef, userUpdates);

    return {
      ...userData,
      ...userUpdates
    };
  });
};

export const VIOLATION_LEVELS = {
  1: { label: "Trivial", threshold: 150, coeff: 3, growth: 1.01 },
  2: { label: "Easy", threshold: 120, coeff: 5, growth: 1.025 },
  3: { label: "Medium", threshold: 90, coeff: 8, growth: 1.038 },
  4: { label: "Standard", threshold: 60, coeff: 10, growth: 1.05 },
  5: { label: "Severe", threshold: 45, coeff: 18, growth: 1.075 },
  6: { label: "Nuclear", threshold: 30, coeff: 30, growth: 1.11 }
};

export const logAddiction = async (userId, addictionName, minutesSpent) => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error("User not found");
  }

  const userData = userSnap.data();
  const activeLevel = userData.violationLoggerLevel !== undefined ? Number(userData.violationLoggerLevel) : 4;
  const config = VIOLATION_LEVELS[activeLevel] || VIOLATION_LEVELS[4];

  const currentXp = Number.isFinite(Number(userData.xp)) ? Number(userData.xp) : 0;
  const safeMinutes = Math.max(0, Number.isFinite(Number(minutesSpent)) ? Number(minutesSpent) : 0);
  const violationCount = (userData.violationCount || 0) + 1;
  const violationMinutes = (userData.violationMinutes || 0) + safeMinutes;
  
  // Penalty Formula: gentle capped friction so a bad day never erases weeks of progress
  const previousPenalty = userData.violationPenaltyToday || 0;
  const totalPenaltyToday = Math.min(60, Math.round(safeMinutes * (activeLevel * 0.25)));
  const penalty = Math.max(0, totalPenaltyToday - previousPenalty);
  const newXp = Math.max(0, currentXp - penalty);

  const todayViolationLogs = Array.isArray(userData.todayViolationLogs) ? userData.todayViolationLogs : [];
  const newLog = {
    id: Math.random().toString(36).substring(2, 9),
    name: addictionName,
    minutes: minutesSpent,
    penalty,
    timestamp: getSystemDate().toISOString()
  };

  // Softened habit balance logger: track time gently without permanent -90% stat debuffs
  const updates = { 
    xp: newXp,
    violationCount,
    violationMinutes,
    violationPenaltyToday: totalPenaltyToday,
    todayViolationLogs: [...todayViolationLogs, newLog],
    permanentDebuffPercent: 0
  };

  await setDoc(userRef, updates, { merge: true });

  return {
    penalty,
    newXp,
    violationCount,
    violationMinutes,
    ...updates
  };
};

export const executeDailyReset = async (userId) => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return null;
  const userData = userSnap.data();
  const weekStart = userData.weekStart !== undefined ? Number(userData.weekStart) : 1;
  
  const todayStr = getSystemDate().toLocaleDateString("en-CA"); // YYYY-MM-DD local
  const lastActiveDate = userData.lastActiveDate || "";
  
  // 1. If lastActiveDate === today -> do nothing
  if (lastActiveDate === todayStr) {
    return null;
  }

  // Find start of today in local time
  const startOfToday = getSystemDate();
  startOfToday.setHours(0, 0, 0, 0);

  // 2. Fetch pending non-streak tasks created before today
  const q = query(
    collection(db, "tasks"),
    where("userId", "==", userId),
    where("status", "==", "pending")
  );
  const pendingTasksSnap = await getDocs(q);
  
  let totalPenalty = 0;
  let tasksFailed = 0;
  
  const updatedStats = sanitizeStats(userData.stats);
  const userCustomTags = userData.customTags || [];

  const batch = writeBatch(db);

  pendingTasksSnap.docs.forEach(taskDoc => {
    const taskData = taskDoc.data();
    // Only fail non-streak tasks here because streak tasks have their own period evaluation
    if (taskData.type !== "streak") {
      const freq = taskData.frequency || "daily";
      const standardFrequencies = ["daily", "weekly", "monthly", "quarterly", "yearly"];

      let cycle = "none";
      let isCustomInterval = false;
      let intervalValue = 1;
      let intervalUnit = "none";

      if (standardFrequencies.includes(freq)) {
        cycle = freq;
      } else if (userData.customListCycles && userData.customListCycles[freq]) {
        const customObj = userData.customListCycles[freq];
        if (customObj && typeof customObj === "object" && customObj.unit && customObj.unit !== "none") {
          isCustomInterval = true;
          intervalValue = customObj.value || 1;
          intervalUnit = customObj.unit;
        } else if (typeof customObj === "string" && standardFrequencies.includes(customObj)) {
          cycle = customObj;
        }
      }

      let end = null;
      let shouldEvaluate = false;

      if (standardFrequencies.includes(cycle)) {
        const createdAtDate = taskData.createdAt ? parseFirestoreDate(taskData.createdAt) : startOfToday;
        const boundaries = getPeriodBoundaries(cycle, createdAtDate, weekStart);
        end = boundaries.end;
        shouldEvaluate = true;
      } else if (isCustomInterval) {
        const createdAtDate = taskData.createdAt ? parseFirestoreDate(taskData.createdAt) : startOfToday;
        const boundaries = getCustomIntervalBoundaries(createdAtDate, intervalValue, intervalUnit, getSystemDate());
        end = boundaries.end;
        shouldEvaluate = true;
      }

      if (shouldEvaluate && end) {
        const now = getSystemDate();
        if (now > end) {
          const xpReward = Number(taskData.xpReward);
          const isXtra =
            Array.isArray(taskData.tags) &&
            (taskData.tags.includes("xtra") || taskData.tags.includes("extra"));
          const penaltyMultiplier = getTaskPenaltyMultiplier(userData);
          const xpPenalty = isXtra ? 0 : Math.round(xpReward * penaltyMultiplier);
          totalPenalty += xpPenalty;
          if (!isXtra) {
            tasksFailed += 1;
            
            // Deduct stats
            const tags = taskData.tags || [];
            tags.forEach(tag => {
              const statCategory = TAG_TO_STAT[tag];
              if (statCategory) {
                updatedStats[statCategory] = Math.max(0, updatedStats[statCategory] - 2);
              } else {
                const customTag = userCustomTags.find(ct => ct.name === tag);
                if (customTag && customTag.attributes) {
                  customTag.attributes.forEach(attr => {
                    if (updatedStats[attr] !== undefined) {
                      updatedStats[attr] = Math.max(0, updatedStats[attr] - 2);
                    }
                  });
                }
              }
            });
          }

          if (isXtra) {
            // Promote next-cycle Extra quests into normal quests when the new cycle begins (zero penalty)
            const promotedTags = (taskData.tags || []).filter(t => t !== "xtra" && t !== "extra");
            batch.update(taskDoc.ref, {
              createdAt: getSystemDate(),
              tags: promotedTags,
              promoteToNormalOnFailure: false
            });
          } else if (taskData.promoteToNormalOnFailure) {
            const newTags = (taskData.tags || []).filter(t => t !== "xtra" && t !== "extra");
            batch.update(taskDoc.ref, {
              createdAt: getSystemDate(),
              tags: newTags,
              promoteToNormalOnFailure: false
            });
          } else if (taskData.keepActiveOnFailure !== false) {
            batch.update(taskDoc.ref, {
              createdAt: getSystemDate()
            });
          } else {
            batch.update(taskDoc.ref, {
              status: "failed",
              failedAt: getSystemDate()
            });
          }
        }
      }
    }
  });

  // 3. Fetch all active user streak tasks and check for period rollovers
  const streakTasksQuery = query(
    collection(db, "tasks"),
    where("userId", "==", userId),
    where("type", "==", "streak")
  );
  const streakTasksSnap = await getDocs(streakTasksQuery);
  const now = getSystemDate();

  streakTasksSnap.docs.forEach(taskDoc => {
    const taskData = taskDoc.data();
    
    // Evaluate the streak task's period using the current date/time
    const evaluated = evaluateStreakTask(taskData, now, weekStart);
    
    // Check if the period rolled over (i.e. start/end boundaries changed)
    const taskStart = taskData.currentPeriodStart ? parseFirestoreDate(taskData.currentPeriodStart) : null;
    const evalStart = evaluated.currentPeriodStart ? parseFirestoreDate(evaluated.currentPeriodStart) : null;
    
    const hasRolledOver = !taskStart || !evalStart || (taskStart.getTime() !== evalStart.getTime());
    
    if (hasRolledOver) {
      // Check if they completed it in the previous period
      if (taskStart) {
        const wasCompleted = !!taskData.completedInCurrentPeriod;
        if (!wasCompleted) {
          // Failure penalty based on taskDifficultyLevel
          const xpReward = Number(taskData.xpReward);
          const penaltyMultiplier = getTaskPenaltyMultiplier(userData);
          const xpPenalty = Math.round(xpReward * penaltyMultiplier);
          totalPenalty += xpPenalty;
          tasksFailed += 1;

          // Deduct stats
          const tags = taskData.tags || [];
          tags.forEach(tag => {
            const statCategory = TAG_TO_STAT[tag];
            if (statCategory) {
              updatedStats[statCategory] = Math.max(0, updatedStats[statCategory] - 2);
            } else {
              const customTag = userCustomTags.find(ct => ct.name === tag);
              if (customTag && customTag.attributes) {
                customTag.attributes.forEach(attr => {
                  if (updatedStats[attr] !== undefined) {
                    updatedStats[attr] = Math.max(0, updatedStats[attr] - 2);
                  }
                });
              }
            }
          });
        }
      }
      
      // Update the task with the new period boundaries and evaluated streak count
      batch.update(taskDoc.ref, {
        completedInCurrentPeriod: false,
        currentPeriodStart: evaluated.currentPeriodStart,
        currentPeriodEnd: evaluated.currentPeriodEnd,
        streakCount: evaluated.streakCount,
        status: "pending", // Ensure it remains active
        order: 0
      });
    }
  });

  // 4. XP Safety: softened reset, never trap returning users in negative XP debt or crisis state
  const currentXp = userData.xp || 0;
  const finalPenalty = Math.min(currentXp, Math.round(totalPenalty * 0.25));
  const newXp = Math.max(0, currentXp - finalPenalty);
  const systemCritical = false;
  const criticalReason = null;
  const negativeXpDebt = 0;

  const newTasksFailedCount = (userData.tasksFailed || 0) + tasksFailed;
  const yesterdayStr = new Date(getSystemDate().getTime() - 24 * 60 * 60 * 1000).toLocaleDateString("en-CA");
  let consecutiveCompromisedDays = userData.consecutiveCompromisedDays || 0;
  if (userData.lastCompromisedDate !== yesterdayStr && userData.lastCompromisedDate !== todayStr) {
    consecutiveCompromisedDays = 0;
  }

  const newTitle = calculateTitle(updatedStats);

  let userUpdates = {
    xp: newXp,
    lastActiveDate: todayStr,
    violationCount: 0,
    violationMinutes: 0,
    violationPenaltyToday: 0,
    consecutiveCompromisedDays,
    tasksFailed: newTasksFailedCount,
    todayViolationLogs: [],
    stats: updatedStats,
    title: newTitle,
    systemCritical,
    criticalReason,
    negativeXpDebt
  };

  let unlockedNow = [];
  let achievementXp = 0;

  if (tasksFailed > 0) {
    const userUnlockedAchievements = [...(userData.achievements || [])];
    const simUser = {
      ...userData,
      tasksFailed: newTasksFailedCount
    };

    ACHIEVEMENTS.forEach(ach => {
      if (!userUnlockedAchievements.includes(ach.id)) {
        if (ach.condition(simUser)) {
          unlockedNow.push(ach);
          userUnlockedAchievements.push(ach.id);
          achievementXp += ach.rewardXP;
        }
      }
    });

    if (achievementXp > 0) {
      userUpdates.xp = newXp + achievementXp;
    }
    if (unlockedNow.length > 0) {
      userUpdates.elysianStars = (userData.elysianStars || 0) + (unlockedNow.length * 5);
    }
    userUpdates.achievements = userUnlockedAchievements;
  }

  // 5. Update User Profile atomically
  batch.update(userRef, userUpdates);

  if (tasksFailed > 0 || lastActiveDate !== todayStr) {
    await batch.commit();
  }

  return {
    tasksFailed,
    totalPenalty: currentXp - newXp, // actual XP lost
    resetDate: todayStr
  };
};

// =======================
// PART 2: SHOP LOGIC
// =======================

export const createReward = async (userId, title, cost, category = "potions", rarity = "common", currency = "gold") => {
  const numericCost = Number(cost);
  if (isNaN(numericCost) || numericCost < 0) {
    throw new Error("Reward cost cannot be negative.");
  }
  const rewardsRef = doc(collection(db, "rewards"));
  await setDoc(rewardsRef, {
    id: rewardsRef.id,
    userId,
    title,
    cost: numericCost,
    category,
    rarity,
    currency,
    createdAt: serverTimestamp(),
  });
  return rewardsRef.id;
};

export const getRewards = async (userId) => {
  const q = query(
    collection(db, "rewards"),
    where("userId", "==", userId)
  );
  
  const querySnapshot = await getDocs(q);
  const rewards = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  // Sort by createdAt in memory (handles missing field gracefully)
  return rewards.sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() || 0;
    const timeB = b.createdAt?.toMillis?.() || 0;
    return timeB - timeA;
  });
};

export const redeemReward = async (rewardId, userId) => {
  const userRef = doc(db, "users", userId);
  const rewardRef = doc(db, "rewards", rewardId);
  const logsRef = doc(collection(db, "reward_logs"));

  return await runTransaction(db, async (transaction) => {
    const userDoc = await transaction.get(userRef);
    const rewardDoc = await transaction.get(rewardRef);

    if (!userDoc.exists() || !rewardDoc.exists()) {
      throw new Error("User or Reward does not exist!");
    }

    const userData = userDoc.data();
    const rewardData = rewardDoc.data();
    const cost = Number(rewardData.cost);
    if (isNaN(cost) || cost < 0) {
      throw new Error("Invalid reward cost detected.");
    }
    const currency = rewardData.currency || "gold";

    let userBalance = 0;
    if (currency === "gold") {
      userBalance = userData.gold || 0;
    } else if (currency === "pearls") {
      userBalance = userData.pearls || 0;
    } else if (currency === "elysianStars") {
      userBalance = userData.elysianStars || 0;
    } else if (currency === "xp") {
      userBalance = userData.xp || 0;
    } else {
      userBalance = userData.gold || 0;
    }

    if (userBalance < cost) {
      throw new Error(`Insufficient ${currency.toUpperCase()} to redeem this reward.`);
    }

    const newBalance = Math.max(0, userBalance - cost);
    let userUpdates = {};
    if (currency === "gold") {
      userUpdates.gold = newBalance;
    } else if (currency === "pearls") {
      userUpdates.pearls = newBalance;
    } else if (currency === "elysianStars") {
      userUpdates.elysianStars = newBalance;
    } else if (currency === "xp") {
      userUpdates.xp = newBalance;
    } else {
      userUpdates.gold = newBalance;
    }

    // Deduct currency safely
    transaction.update(userRef, userUpdates);

    // Add to Inventory
    const inventoryRef = doc(collection(db, "inventory"));
    transaction.set(inventoryRef, {
      id: inventoryRef.id,
      userId,
      rewardId,
      title: rewardData.title,
      cost,
      category: rewardData.category || "potions",
      rarity: rewardData.rarity || "common",
      currency,
      used: false,
      purchasedAt: serverTimestamp()
    });

    // Log Redemption
    transaction.set(logsRef, {
      id: logsRef.id,
      userId,
      rewardId,
      title: rewardData.title,
      cost,
      currency,
      createdAt: serverTimestamp()
    });

    return { success: true, deductedCost: cost, deductedCurrency: currency, title: rewardData.title, newBalance };
  });
};

export const updateReward = async (rewardId, userId, title, cost, category = "potions", rarity = "common", currency = "gold") => {
  const numericCost = Number(cost);
  if (isNaN(numericCost) || numericCost < 0) {
    throw new Error("Reward cost cannot be negative.");
  }
  const rewardRef = doc(db, "rewards", rewardId);
  const rewardDoc = await getDoc(rewardRef);

  if (!rewardDoc.exists()) {
    throw new Error("Reward does not exist!");
  }

  if (rewardDoc.data().userId !== userId) {
    throw new Error("Unauthorized to update this reward!");
  }

  await setDoc(rewardRef, {
    title,
    cost: numericCost,
    category,
    rarity,
    currency
  }, { merge: true });
};

export const deleteReward = async (rewardId, userId) => {
  const rewardRef = doc(db, "rewards", rewardId);
  const rewardDoc = await getDoc(rewardRef);

  if (!rewardDoc.exists()) {
    throw new Error("Reward does not exist!");
  }

  if (rewardDoc.data().userId !== userId) {
    throw new Error("Unauthorized to delete this reward!");
  }

  await deleteDoc(rewardRef);
};

export const renameTasksFrequency = async (userId, oldFrequency, newFrequency) => {
  const q = query(
    collection(db, "tasks"),
    where("userId", "==", userId),
    where("frequency", "==", oldFrequency)
  );
  const querySnapshot = await getDocs(q);
  const batch = writeBatch(db);
  querySnapshot.docs.forEach(docSnap => {
    batch.update(docSnap.ref, { frequency: newFrequency });
  });
  await batch.commit();
};

export const deleteTasksByFrequency = async (userId, frequency) => {
  const q = query(
    collection(db, "tasks"),
    where("userId", "==", userId),
    where("frequency", "==", frequency)
  );
  const querySnapshot = await getDocs(q);
  const batch = writeBatch(db);
  querySnapshot.docs.forEach(docSnap => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
};

export const resetViolations = async (userId) => {
  const userRef = doc(db, "users", userId);
  await setDoc(userRef, { 
    violationCount: 0,
    violationMinutes: 0,
    violationPenaltyToday: 0,
    todayViolationLogs: []
  }, { merge: true });
  return 0;
};

export const updateUserSettings = async (userId, settings) => {
  const userRef = doc(db, "users", userId);
  await setDoc(userRef, settings, { merge: true });
};

export const deleteTask = async (taskId, userId, isStreakTask = false, streakCount = 0, isEmergencyTask = false) => {
  const taskRef = doc(db, "tasks", taskId);
  const userRef = doc(db, "users", userId);
  
  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User profile not found");
    }
    
    let userData = userSnap.data();
    let userUpdates = {};
    let unlockedNow = [];
    let achievementXp = 0;
    
    let newHeartlessMax = userData.heartlessMaxStreak || 0;
    let newFakePromisesCount = userData.fakePromisesCount || 0;
    let newEmergencyExitCount = userData.emergencyExitCount || 0;
    let statsChanged = false;
    
    if (isStreakTask) {
      const currentStreak = Number(streakCount) || 0;
      if (currentStreak > 0) {
        newHeartlessMax = Math.max(newHeartlessMax, currentStreak);
        userUpdates.heartlessMaxStreak = newHeartlessMax;
      } else {
        newFakePromisesCount += 1;
        userUpdates.fakePromisesCount = newFakePromisesCount;
      }
      statsChanged = true;
    }
    
    if (isEmergencyTask) {
      newEmergencyExitCount += 1;
      userUpdates.emergencyExitCount = newEmergencyExitCount;
      statsChanged = true;
    }
    
    if (statsChanged) {
      const userUnlockedAchievements = [...(userData.achievements || [])];
      const simUser = {
        ...userData,
        heartlessMaxStreak: newHeartlessMax,
        fakePromisesCount: newFakePromisesCount,
        emergencyExitCount: newEmergencyExitCount
      };
      
      ACHIEVEMENTS.forEach(ach => {
        if (!userUnlockedAchievements.includes(ach.id)) {
          if (ach.condition(simUser)) {
            unlockedNow.push(ach);
            userUnlockedAchievements.push(ach.id);
            achievementXp += ach.rewardXP;
          }
        }
      });
      
      if (achievementXp > 0) {
        userUpdates.xp = (userData.xp || 0) + achievementXp;
      }
      if (unlockedNow.length > 0) {
        userUpdates.elysianStars = (userData.elysianStars || 0) + (unlockedNow.length * 5);
      }
      userUpdates.achievements = userUnlockedAchievements;
    }
    
    // Perform updates and delete task
    if (Object.keys(userUpdates).length > 0) {
      transaction.update(userRef, userUpdates);
    }
    transaction.delete(taskRef);
    
    return {
      achievementXp,
      newXp: userUpdates.xp !== undefined ? userUpdates.xp : userData.xp || 0,
      unlockedAchievements: unlockedNow.length > 0 ? unlockedNow : null
    };
  });
};

export const restoreTask = async (task) => {
  const taskRef = doc(db, "tasks", task.id);
  const dbPayload = {
    ...task,
    createdAt: task.createdAt ? (typeof task.createdAt === "string" ? new Date(task.createdAt) : parseFirestoreDate(task.createdAt)) : serverTimestamp(),
    ...(task.currentPeriodStart && { currentPeriodStart: typeof task.currentPeriodStart === "string" ? new Date(task.currentPeriodStart) : parseFirestoreDate(task.currentPeriodStart) }),
    ...(task.currentPeriodEnd && { currentPeriodEnd: typeof task.currentPeriodEnd === "string" ? new Date(task.currentPeriodEnd) : parseFirestoreDate(task.currentPeriodEnd) }),
    ...(task.lastCompletedAt && { lastCompletedAt: typeof task.lastCompletedAt === "string" ? new Date(task.lastCompletedAt) : parseFirestoreDate(task.lastCompletedAt) })
  };
  await setDoc(taskRef, dbPayload);
  return task;
};

export const recordRefuseDeletion = async (userId, isStreakActive = false, isEmergency = false) => {
  const userRef = doc(db, "users", userId);
  
  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User profile not found");
    }
    
    let userData = userSnap.data();
    let userUpdates = {};
    let unlockedNow = [];
    let achievementXp = 0;
    
    let newPatchupCount = userData.patchupCount || 0;
    let newConscienceSpeaksCount = userData.conscienceSpeaksCount || 0;
    let newManagedByDisasterCount = userData.managedByDisasterCount || 0;
    
    if (isEmergency) {
      newManagedByDisasterCount += 1;
      userUpdates.managedByDisasterCount = newManagedByDisasterCount;
    } else if (isStreakActive) {
      newPatchupCount += 1;
      userUpdates.patchupCount = newPatchupCount;
    } else {
      newConscienceSpeaksCount += 1;
      userUpdates.conscienceSpeaksCount = newConscienceSpeaksCount;
    }
    
    const userUnlockedAchievements = [...(userData.achievements || [])];
    const simUser = {
      ...userData,
      patchupCount: newPatchupCount,
      conscienceSpeaksCount: newConscienceSpeaksCount,
      managedByDisasterCount: newManagedByDisasterCount
    };
    
    ACHIEVEMENTS.forEach(ach => {
      if (!userUnlockedAchievements.includes(ach.id)) {
        if (ach.condition(simUser)) {
          unlockedNow.push(ach);
          userUnlockedAchievements.push(ach.id);
          achievementXp += ach.rewardXP;
        }
      }
    });
    
    if (achievementXp > 0) {
      userUpdates.xp = (userData.xp || 0) + achievementXp;
    }
    if (unlockedNow.length > 0) {
      userUpdates.elysianStars = (userData.elysianStars || 0) + (unlockedNow.length * 5);
    }
    userUpdates.achievements = userUnlockedAchievements;
    
    transaction.update(userRef, userUpdates);
    
    return {
      achievementXp,
      newXp: userUpdates.xp !== undefined ? userUpdates.xp : userData.xp || 0,
      unlockedAchievements: unlockedNow.length > 0 ? unlockedNow : null
    };
  });
};

export const updateTasksOrder = async (taskOrders) => {
  const batch = writeBatch(db);
  taskOrders.forEach(({ id, order }) => {
    const ref = doc(db, "tasks", id);
    batch.update(ref, { order });
  });
  await batch.commit();
};

export const updateTask = async (taskId, updates) => {
  const taskRef = doc(db, "tasks", taskId);
  await setDoc(taskRef, updates, { merge: true });
};

export const addCustomTag = async (userId, name, attributes) => {
  const userRef = doc(db, "users", userId);
  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User not found");
    }
    const userData = userSnap.data();
    const customTags = userData.customTags || [];
    if (customTags.some(t => t.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("Tag already exists");
    }
    const updatedTags = [...customTags, { name, attributes }];
    transaction.update(userRef, { customTags: updatedTags });
    return updatedTags;
  });
};

export const deleteCustomTag = async (userId, name) => {
  const userRef = doc(db, "users", userId);
  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User not found");
    }
    const userData = userSnap.data();
    const customTags = userData.customTags || [];
    const updatedTags = customTags.filter(t => t.name.toLowerCase() !== name.toLowerCase());
    transaction.update(userRef, { customTags: updatedTags });
    return updatedTags;
  });
};

export const deleteDefaultTag = async (userId, name) => {
  const userRef = doc(db, "users", userId);
  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User not found");
    }
    const userData = userSnap.data();
    const deletedDefaultTags = userData.deletedDefaultTags || [];
    if (!deletedDefaultTags.includes(name)) {
      const updated = [...deletedDefaultTags, name];
      transaction.update(userRef, { deletedDefaultTags: updated });
      return updated;
    }
    return deletedDefaultTags;
  });
};

export const getUserInventory = async (userId) => {
  const q = query(
    collection(db, "inventory"),
    where("userId", "==", userId)
  );
  const querySnapshot = await getDocs(q);
  const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return items.sort((a, b) => {
    const timeA = a.purchasedAt?.toMillis?.() || 0;
    const timeB = b.purchasedAt?.toMillis?.() || 0;
    return timeB - timeA;
  });
};

export const useInventoryItem = async (itemId, userId) => {
  const itemRef = doc(db, "inventory", itemId);
  const userRef = doc(db, "users", userId);

  return await runTransaction(db, async (transaction) => {
    const itemSnap = await transaction.get(itemRef);
    const userSnap = await transaction.get(userRef);

    if (!itemSnap.exists() || !userSnap.exists()) {
      throw new Error("Item or User profile does not exist!");
    }

    const itemData = itemSnap.data();
    const userData = userSnap.data();

    if (itemData.userId !== userId) {
      throw new Error("Unauthorized action!");
    }

    if (itemData.used) {
      throw new Error("Item is already used!");
    }

    // Apply RPG stat modifiers
    const cost = itemData.cost || 100;
    const category = itemData.category || "potions";
    const rarity = itemData.rarity || "common";

    let stats = sanitizeStats(userData.stats);
    let xpGain = 0;
    let statBuffs = [];

    // Let's determine stat multiplier/strength based on rarity
    let multiplier = 1;
    if (rarity === "uncommon") multiplier = 1.5;
    if (rarity === "rare") multiplier = 2;
    if (rarity === "epic") multiplier = 3;
    if (rarity === "legendary") multiplier = 4.5;
    if (rarity === "mythic") multiplier = 6;

    if (category === "potions") {
      xpGain = Math.ceil(cost * 0.25 * multiplier);
      const statsList = ["health", "personality", "career"];
      const randomStat = statsList[Math.floor(Math.random() * statsList.length)];
      stats[randomStat] = (stats[randomStat] || 0) + Math.ceil(3 * multiplier);
      statBuffs.push(`${randomStat.toUpperCase()} +${Math.ceil(3 * multiplier)}`);
    } else if (category === "gear") {
      stats.health = (stats.health || 0) + Math.ceil(5 * multiplier);
      statBuffs.push(`HEALTH +${Math.ceil(5 * multiplier)}`);
    } else if (category === "skill books") {
      const isCareer = Math.random() > 0.5;
      const targetStat = isCareer ? "career" : "learning";
      stats[targetStat] = (stats[targetStat] || 0) + Math.ceil(6 * multiplier);
      statBuffs.push(`${targetStat.toUpperCase()} +${Math.ceil(6 * multiplier)}`);
    } else if (category === "cosmetics") {
      stats.personality = (stats.personality || 0) + Math.ceil(4 * multiplier);
      stats.social = (stats.social || 0) + Math.ceil(2 * multiplier);
      statBuffs.push(`PERSONALITY +${Math.ceil(4 * multiplier)}`, `SOCIAL +${Math.ceil(2 * multiplier)}`);
    } else if (category === "boosts") {
      xpGain = Math.ceil(cost * 0.5 * multiplier);
    } else if (category === "scrolls") {
      const statsList = ["career", "learning", "creative"];
      const randomStat = statsList[Math.floor(Math.random() * statsList.length)];
      stats[randomStat] = (stats[randomStat] || 0) + Math.ceil(4 * multiplier);
      statBuffs.push(`${randomStat.toUpperCase()} +${Math.ceil(4 * multiplier)}`);
    }

    const newXp = (userData.xp || 0) + xpGain;
    
    // Update user profile
    transaction.update(userRef, {
      xp: newXp,
      stats: stats
    });

    // Mark item as used or delete if autoCleanStash is enabled
    if (userData.autoCleanStash) {
      transaction.delete(itemRef);
    } else {
      transaction.update(itemRef, {
        used: true,
        usedAt: serverTimestamp()
      });
    }

    return {
      success: true,
      xpGained: xpGain,
      statBuffs,
      title: itemData.title
    };
  });
};

export const consumeInventoryItems = async (itemIds, userId) => {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new Error("No items specified!");
  }
  const userRef = doc(db, "users", userId);

  return await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("User profile does not exist!");
    }
    const userData = userSnap.data();
    let stats = sanitizeStats(userData.stats);
    let totalXpGain = 0;
    let accumulatedBuffs = {};
    let title = "";

    for (const itemId of itemIds) {
      const itemRef = doc(db, "inventory", itemId);
      const itemSnap = await transaction.get(itemRef);
      if (!itemSnap.exists()) {
        throw new Error(`Item ${itemId} does not exist!`);
      }
      const itemData = itemSnap.data();
      if (itemData.userId !== userId) {
        throw new Error("Unauthorized action!");
      }
      if (itemData.used) {
        throw new Error("Some items are already used!");
      }

      title = itemData.title;
      const cost = itemData.cost || 100;
      const category = itemData.category || "potions";
      const rarity = itemData.rarity || "common";

      let multiplier = 1;
      if (rarity === "uncommon") multiplier = 1.5;
      if (rarity === "rare") multiplier = 2;
      if (rarity === "epic") multiplier = 3;
      if (rarity === "legendary") multiplier = 4.5;
      if (rarity === "mythic") multiplier = 6;

      let itemXpGain = 0;

      if (category === "potions") {
        itemXpGain = Math.ceil(cost * 0.25 * multiplier);
        const statsList = ["health", "personality", "career"];
        const randomStat = statsList[Math.floor(Math.random() * statsList.length)];
        stats[randomStat] = (stats[randomStat] || 0) + Math.ceil(3 * multiplier);
        accumulatedBuffs[randomStat.toUpperCase()] = (accumulatedBuffs[randomStat.toUpperCase()] || 0) + Math.ceil(3 * multiplier);
      } else if (category === "gear") {
        stats.health = (stats.health || 0) + Math.ceil(5 * multiplier);
        accumulatedBuffs["HEALTH"] = (accumulatedBuffs["HEALTH"] || 0) + Math.ceil(5 * multiplier);
      } else if (category === "skill books") {
        const isCareer = Math.random() > 0.5;
        const targetStat = isCareer ? "career" : "learning";
        stats[targetStat] = (stats[targetStat] || 0) + Math.ceil(6 * multiplier);
        accumulatedBuffs[targetStat.toUpperCase()] = (accumulatedBuffs[targetStat.toUpperCase()] || 0) + Math.ceil(6 * multiplier);
      } else if (category === "cosmetics") {
        stats.personality = (stats.personality || 0) + Math.ceil(4 * multiplier);
        stats.social = (stats.social || 0) + Math.ceil(2 * multiplier);
        accumulatedBuffs["PERSONALITY"] = (accumulatedBuffs["PERSONALITY"] || 0) + Math.ceil(4 * multiplier);
        accumulatedBuffs["SOCIAL"] = (accumulatedBuffs["SOCIAL"] || 0) + Math.ceil(2 * multiplier);
      } else if (category === "boosts") {
        itemXpGain = Math.ceil(cost * 0.5 * multiplier);
      } else if (category === "scrolls") {
        const statsList = ["career", "learning", "creative"];
        const randomStat = statsList[Math.floor(Math.random() * statsList.length)];
        stats[randomStat] = (stats[randomStat] || 0) + Math.ceil(4 * multiplier);
        accumulatedBuffs[randomStat.toUpperCase()] = (accumulatedBuffs[randomStat.toUpperCase()] || 0) + Math.ceil(4 * multiplier);
      }

      totalXpGain += itemXpGain;

      if (userData.autoCleanStash) {
        transaction.delete(itemRef);
      } else {
        transaction.update(itemRef, {
          used: true,
          usedAt: serverTimestamp()
        });
      }
    }

    const newXp = (userData.xp || 0) + totalXpGain;

    transaction.update(userRef, {
      xp: newXp,
      stats: stats
    });

    const statBuffs = Object.entries(accumulatedBuffs).map(([statName, val]) => `${statName} +${val}`);

    return {
      success: true,
      xpGained: totalXpGain,
      statBuffs,
      title
    };
  });
};

export const deleteInventoryItems = async (itemIds, userId) => {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new Error("No items specified!");
  }
  const batch = writeBatch(db);
  for (const itemId of itemIds) {
    const itemRef = doc(db, "inventory", itemId);
    batch.delete(itemRef);
  }
  await batch.commit();
};

export const createModule = async (userId, moduleData) => {
  const modulesRef = doc(collection(db, "modules"));
  
  const units = (moduleData.units || []).map((unit, uIdx) => {
    const unitId = unit.id || `unit_${uIdx}_${Date.now()}`;
    const chapters = (unit.chapters || []).map((chap, cIdx) => {
      const chapterId = chap.id || `chap_${uIdx}_${cIdx}_${Date.now()}`;
      const tasks = (chap.tasks || []).map((task, tIdx) => {
        return {
          id: task.id || `task_${uIdx}_${cIdx}_${tIdx}_${Date.now()}`,
          title: task.title,
          type: task.type || "normal",
          frequency: task.frequency || unit.lane || "daily",
          xpReward: Number(task.xpReward || 25),
          tags: Array.isArray(task.tags) ? task.tags : [],
          gapDays: Number(task.gapDays || 0),
          targetCompletions: Number(task.targetCompletions || 1),
          completedCount: 0,
          status: "pending",
          injected: false,
          completedAt: null,
          unlockAt: null
        };
      });
      return {
        id: chapterId,
        title: chap.title,
        status: tasks.length > 0 && tasks.every((t) => t.status === "completed") ? "completed" : "pending",
        tasks
      };
    });
    return {
      id: unitId,
      title: unit.title,
      ...(unit.lane && { lane: unit.lane }),
      status: chapters.length > 0 && chapters.every((c) => c.status === "completed") ? "completed" : "pending",
      chapters
    };
  });

  const payload = {
    id: modulesRef.id,
    userId,
    title: moduleData.title,
    description: moduleData.description || "",
    horizon: moduleData.horizon || "3m",
    unitLabel: moduleData.unitLabel || "Step",
    totalTargetUnits: Number(moduleData.totalUnits || 0),
    status: "inactive",
    createdAt: new Date().toISOString(),
    completedUnits: units.filter((u) => u.status === "completed").length,
    totalUnits: units.length,
    completedPercent: 0,
    units
  };

  await setDoc(modulesRef, payload);
  return payload;
};

export const getModules = async (userId) => {
  const q = query(
    collection(db, "modules"),
    where("userId", "==", userId)
  );
  const querySnapshot = await getDocs(q);
  const modules = querySnapshot.docs.map(doc => doc.data());
  return modules.sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    return timeB - timeA;
  });
};

export const deleteModule = async (moduleId) => {
  const moduleRef = doc(db, "modules", moduleId);
  
  // Get all pending/active tasks associated with this module
  const q = query(
    collection(db, "tasks"),
    where("moduleId", "==", moduleId)
  );
  const taskSnaps = await getDocs(q);
  
  const batch = writeBatch(db);
  batch.delete(moduleRef);
  
  taskSnaps.forEach(tDoc => {
    batch.delete(tDoc.ref);
  });
  
  await batch.commit();
};

export const checkAndInjectScheduledTasks = async (userId) => {
  const q = query(
    collection(db, "modules"),
    where("userId", "==", userId),
    where("status", "==", "active")
  );
  
  const querySnapshot = await getDocs(q);
  const activeModules = querySnapshot.docs.map(doc => doc.data());
  
  const now = getSystemDate();
  const batch = writeBatch(db);
  let updatedModulesCount = 0;
  const newlyInjectedTasks = [];

  for (const roadmapMod of activeModules) {
    let moduleUpdated = false;
    const isLaneBased = Array.isArray(roadmapMod.units) && roadmapMod.units.some((u) => Boolean(u.lane));

    if (isLaneBased) {
      // Hierarchical cadence mode: advance each lane (daily, weekly, monthly, yearly) independently.
      // Only 1 active uncompleted quest per lane sits on the board at a time.
      for (const unit of roadmapMod.units) {
        if (unit.status === "completed") continue;
        for (const chapter of (unit.chapters || [])) {
          const allTasks = chapter.tasks || [];
          const pendingNormal = allTasks.filter((t) => t.type !== "streak" && t.status !== "completed");
          const pendingStreak = allTasks.filter((t) => t.type === "streak" && t.status !== "completed" && !t.injected);

          // Inject any uninjected habit tasks in this lane
          for (const task of pendingStreak) {
            const tasksRef = doc(collection(db, "tasks"));
            const newTaskPayload = {
              id: tasksRef.id,
              userId,
              title: task.title,
              type: "streak",
              frequency: task.frequency || unit.lane || "daily",
              xpReward: Number(task.xpReward || 25),
              goldReward: getGoldForXp(task.xpReward || 25),
              pearlsReward: getPearlsForXp(task.xpReward || 25),
              tags: Array.isArray(task.tags) ? task.tags : [],
              status: "pending",
              keepActiveOnFailure: true,
              streakCount: 0,
              createdAt: serverTimestamp(),
              moduleId: roadmapMod.id,
              moduleTitle: roadmapMod.title,
              unitId: unit.id,
              chapterId: chapter.id,
              roadmapTaskId: task.id,
              completedInCurrentPeriod: false
            };
            batch.set(tasksRef, newTaskPayload);
            task.injected = true;
            moduleUpdated = true;
            newlyInjectedTasks.push(newTaskPayload);
          }

          // Inject only the NEXT sequential pending task in this cadence lane
          if (pendingNormal.length > 0) {
            const firstPending = pendingNormal[0];
            if (!firstPending.injected) {
              const tasksRef = doc(collection(db, "tasks"));
              const xp = Number(firstPending.xpReward || 25);
              const newTaskPayload = {
                id: tasksRef.id,
                userId,
                title: firstPending.title,
                type: "normal",
                frequency: firstPending.frequency || unit.lane || "daily",
                xpReward: xp,
                goldReward: getGoldForXp(xp),
                pearlsReward: getPearlsForXp(xp),
                tags: Array.isArray(firstPending.tags) ? firstPending.tags : [],
                status: "pending",
                keepActiveOnFailure: true,
                streakCount: 0,
                createdAt: serverTimestamp(),
                moduleId: roadmapMod.id,
                moduleTitle: roadmapMod.title,
                unitId: unit.id,
                chapterId: chapter.id,
                roadmapTaskId: firstPending.id
              };
              batch.set(tasksRef, newTaskPayload);
              firstPending.injected = true;
              moduleUpdated = true;
              newlyInjectedTasks.push(newTaskPayload);
            }
          }
        }
      }
    } else {
      // Legacy sequential unit/chapter mode (backwards compatible)
      for (let uIdx = 0; uIdx < roadmapMod.units.length; uIdx++) {
        const unit = roadmapMod.units[uIdx];
        if (unit.status === "completed") continue;
        
        for (let cIdx = 0; cIdx < unit.chapters.length; cIdx++) {
          const chapter = unit.chapters[cIdx];
          if (chapter.status === "completed") continue;
          
          const normalTasks = chapter.tasks.filter(t => t.type === "normal");
          const streakTasks = chapter.tasks.filter(t => t.type === "streak");
          
          for (const task of streakTasks) {
            if (task.status === "pending" && !task.injected) {
              const tasksRef = doc(collection(db, "tasks"));
              const newTaskPayload = {
                id: tasksRef.id,
                userId,
                title: task.title,
                type: "streak",
                frequency: task.frequency,
                xpReward: task.xpReward,
                goldReward: getGoldForXp(task.xpReward),
                pearlsReward: getPearlsForXp(task.xpReward),
                tags: task.tags,
                status: "pending",
                keepActiveOnFailure: true,
                streakCount: 0,
                createdAt: serverTimestamp(),
                moduleId: roadmapMod.id,
                moduleTitle: roadmapMod.title,
                unitId: unit.id,
                chapterId: chapter.id,
                roadmapTaskId: task.id,
                completedInCurrentPeriod: false
              };
              batch.set(tasksRef, newTaskPayload);
              task.injected = true;
              moduleUpdated = true;
              newlyInjectedTasks.push(newTaskPayload);
            }
          }
          
          let prevNormalCompleted = true;
          let prevCompletedAt = null;
          
          for (let tIdx = 0; tIdx < normalTasks.length; tIdx++) {
            const task = normalTasks[tIdx];
            if (task.status === "completed") {
              prevNormalCompleted = true;
              prevCompletedAt = task.completedAt ? new Date(task.completedAt) : null;
              continue;
            }
            
            if (!task.injected) {
              let isUnlocked = false;
              if (tIdx === 0) {
                isUnlocked = true;
              } else if (prevNormalCompleted && prevCompletedAt) {
                const unlockTime = prevCompletedAt.getTime() + (task.gapDays || 0) * 24 * 60 * 60 * 1000;
                if (now.getTime() >= unlockTime) {
                  isUnlocked = true;
                } else {
                  const unlockStr = new Date(unlockTime).toISOString();
                  if (task.unlockAt !== unlockStr) {
                    task.unlockAt = unlockStr;
                    moduleUpdated = true;
                  }
                }
              }
              
              if (isUnlocked) {
                const tasksRef = doc(collection(db, "tasks"));
                const newTaskPayload = {
                  id: tasksRef.id,
                  userId,
                  title: task.title,
                  type: "normal",
                  frequency: task.frequency,
                  xpReward: task.xpReward,
                  goldReward: getGoldForXp(task.xpReward),
                  pearlsReward: getPearlsForXp(task.xpReward),
                  tags: task.tags,
                  status: "pending",
                  keepActiveOnFailure: true,
                  streakCount: 0,
                  createdAt: serverTimestamp(),
                  moduleId: roadmapMod.id,
                  moduleTitle: roadmapMod.title,
                  unitId: unit.id,
                  chapterId: chapter.id,
                  roadmapTaskId: task.id
                };
                batch.set(tasksRef, newTaskPayload);
                task.injected = true;
                moduleUpdated = true;
                newlyInjectedTasks.push(newTaskPayload);
              }
            }
            break;
          }
          break;
        }
        break;
      }
    }
    
    if (moduleUpdated) {
      const modRef = doc(db, "modules", roadmapMod.id);
      batch.update(modRef, { units: roadmapMod.units });
      updatedModulesCount++;
    }
  }
  
  if (updatedModulesCount > 0) {
    await batch.commit();
  }
  return newlyInjectedTasks;
};

export const activateModule = async (userId, moduleId) => {
  const moduleRef = doc(db, "modules", moduleId);
  
  await runTransaction(db, async (transaction) => {
    const modSnap = await transaction.get(moduleRef);
    if (!modSnap.exists()) throw new Error("Module not found");
    
    const modData = modSnap.data();
    if (modData.status === "active") return;
    
    transaction.update(moduleRef, { status: "active" });
  });

  return await checkAndInjectScheduledTasks(userId);
};

export const pauseModule = async (moduleId) => {
  const moduleRef = doc(db, "modules", moduleId);
  await setDoc(moduleRef, { status: "inactive" }, { merge: true });
};

function recomputeModuleProgress(moduleVal) {
  let totalTasks = 0;
  let completedTasksCount = 0;
  const units = (moduleVal.units || []).map((unit) => {
    let allChaptersCompleted = true;
    const chapters = (unit.chapters || []).map((chap) => {
      const tasks = chap.tasks || [];
      const allTasksCompleted = tasks.every((t) => t.status === "completed");
      tasks.forEach((t) => {
        totalTasks++;
        if (t.status === "completed") completedTasksCount++;
      });
      if (!allTasksCompleted) allChaptersCompleted = false;
      return { ...chap, status: allTasksCompleted ? "completed" : "pending" };
    });
    return { ...unit, status: allChaptersCompleted ? "completed" : "pending", chapters };
  });

  const completedUnits = units.filter((u) => u.status === "completed").length;
  const completedPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
  const allDone = totalTasks > 0 && completedTasksCount === totalTasks;
  return {
    units,
    completedUnits,
    totalUnits: units.length,
    completedPercent,
    status: allDone ? "completed" : moduleVal.status === "completed" ? "active" : moduleVal.status,
  };
}

export const addRoadmapStep = async (userId, moduleId, laneId, stepData) => {
  const moduleRef = doc(db, "modules", moduleId);
  const snap = await getDoc(moduleRef);
  if (!snap.exists()) throw new Error("Module not found");

  const moduleVal = snap.data();
  const units = [...(moduleVal.units || [])];
  let laneUnit = units.find((u) => u.lane === laneId);
  if (!laneUnit) {
    laneUnit = {
      id: `lane_${laneId}`,
      title: `${laneId.charAt(0).toUpperCase() + laneId.slice(1)} plan`,
      lane: laneId,
      status: "pending",
      chapters: [{ id: `chap_${laneId}`, title: `${laneId} steps`, status: "pending", tasks: [] }],
    };
    units.push(laneUnit);
  }
  if (!laneUnit.chapters || laneUnit.chapters.length === 0) {
    laneUnit.chapters = [{ id: `chap_${laneId}`, title: `${laneId} steps`, status: "pending", tasks: [] }];
  }

  const newStep = {
    id: `rm_${laneId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: String(stepData.title || "").trim(),
    type: stepData.type || "normal",
    frequency: laneId,
    xpReward: Number(stepData.xpReward || 25),
    tags: Array.isArray(stepData.tags) ? stepData.tags : [],
    gapDays: 0,
    targetCompletions: 1,
    completedCount: 0,
    status: "pending",
    injected: false,
    completedAt: null,
    unlockAt: null,
  };

  laneUnit.chapters[0].tasks = [...(laneUnit.chapters[0].tasks || []), newStep];
  const progress = recomputeModuleProgress({ ...moduleVal, units });
  await setDoc(moduleRef, progress, { merge: true });

  let newlyInjectedTasks = [];
  if (progress.status === "active") {
    newlyInjectedTasks = await checkAndInjectScheduledTasks(userId);
  }
  return { step: newStep, newlyInjectedTasks };
};

export const updateRoadmapStep = async (moduleId, roadmapTaskId, updates) => {
  const moduleRef = doc(db, "modules", moduleId);
  const snap = await getDoc(moduleRef);
  if (!snap.exists()) throw new Error("Module not found");

  const moduleVal = snap.data();
  const units = (moduleVal.units || []).map((unit) => ({
    ...unit,
    chapters: (unit.chapters || []).map((chap) => ({
      ...chap,
      tasks: (chap.tasks || []).map((t) =>
        t.id === roadmapTaskId ? { ...t, ...updates } : t
      ),
    })),
  }));
  await setDoc(moduleRef, { units }, { merge: true });

  // Mirror title/xp/tag changes onto any matching pending quest already on the board
  const linkedSnap = await getDocs(
    query(collection(db, "tasks"), where("roadmapTaskId", "==", roadmapTaskId))
  );
  const batch = writeBatch(db);
  linkedSnap.forEach((d) => {
    const data = d.data();
    if (data.status === "pending") {
      const patch = {};
      if (updates.title !== undefined) patch.title = updates.title;
      if (updates.xpReward !== undefined) {
        patch.xpReward = Number(updates.xpReward);
        patch.goldReward = getGoldForXp(patch.xpReward);
        patch.pearlsReward = getPearlsForXp(patch.xpReward);
      }
      if (updates.tags !== undefined) patch.tags = updates.tags;
      if (Object.keys(patch).length > 0) batch.update(d.ref, patch);
    }
  });
  await batch.commit();
};

export const deleteRoadmapStep = async (userId, moduleId, roadmapTaskId) => {
  const moduleRef = doc(db, "modules", moduleId);
  const snap = await getDoc(moduleRef);
  if (!snap.exists()) throw new Error("Module not found");

  const moduleVal = snap.data();
  const units = (moduleVal.units || []).map((unit) => ({
    ...unit,
    chapters: (unit.chapters || []).map((chap) => ({
      ...chap,
      tasks: (chap.tasks || []).filter((t) => t.id !== roadmapTaskId),
    })),
  }));
  const progress = recomputeModuleProgress({ ...moduleVal, units });
  await setDoc(moduleRef, progress, { merge: true });

  // Remove linked board task if still pending
  const linkedSnap = await getDocs(
    query(collection(db, "tasks"), where("roadmapTaskId", "==", roadmapTaskId))
  );
  const batch = writeBatch(db);
  linkedSnap.forEach((d) => {
    if (d.data().status === "pending") batch.delete(d.ref);
  });
  await batch.commit();

  if (progress.status === "active") {
    return await checkAndInjectScheduledTasks(userId);
  }
  return [];
};

export const completeRoadmapStep = async (userId, moduleId, roadmapTaskId) => {
  // If this step already sits on the quest board as pending, complete it through the full RPG engine
  const linkedSnap = await getDocs(
    query(collection(db, "tasks"), where("roadmapTaskId", "==", roadmapTaskId))
  );
  const pendingDoc = linkedSnap.docs.find((d) => d.data().status === "pending");
  if (pendingDoc) {
    return await completeTask(pendingDoc.id, userId);
  }

  // Otherwise mark it done directly inside the roadmap and unlock the next queued step
  const moduleRef = doc(db, "modules", moduleId);
  const snap = await getDoc(moduleRef);
  if (!snap.exists()) throw new Error("Module not found");

  const moduleVal = snap.data();
  const nowStr = getSystemDate().toISOString();
  const units = (moduleVal.units || []).map((unit) => ({
    ...unit,
    chapters: (unit.chapters || []).map((chap) => ({
      ...chap,
      tasks: (chap.tasks || []).map((t) =>
        t.id === roadmapTaskId ? { ...t, status: "completed", completedAt: nowStr } : t
      ),
    })),
  }));
  const progress = recomputeModuleProgress({ ...moduleVal, units });
  await setDoc(moduleRef, progress, { merge: true });

  let newlyInjectedTasks = [];
  if (progress.status === "active") {
    newlyInjectedTasks = await checkAndInjectScheduledTasks(userId);
  }
  return { newlyInjectedTasks };
};



// =======================
// PART 3: HERO EQUIPMENT & ORNAMENTS
// =======================

export const buyEquipment = async (userId, itemId) => {
  const item = getEquipmentById(itemId);
  if (!item) throw new Error("Equipment item not found");

  const userRef = doc(db, "users", userId);
  const invCol = collection(db, "inventory");

  // Atomically update user profile first (zero cross-collection contention)
  const txResult = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRef);
    if (!snap.exists()) throw new Error("User profile not found");

    const data = snap.data();
    const ownedGear = Array.isArray(data.ownedGear) ? [...data.ownedGear] : [];
    const rawEquipped = data.equippedGear && typeof data.equippedGear === "object" ? data.equippedGear : {};
    // Build a clean map replacing only this slot (strict 1-per-slot rule)
    const equippedGear = { ...rawEquipped, [item.slot]: item.id };

    if (ownedGear.includes(item.id)) {
      transaction.update(userRef, { equippedGear });
      return { alreadyOwned: true, ownedGear, equippedGear, newBalance: data[item.currency || "gold"] || 0, currency: item.currency || "gold" };
    }

    const curr = item.currency || "gold";
    const balance = Number(data[curr] || 0);
    if (balance < item.cost) {
      throw new Error(`Need ${item.cost} ${curr} to unlock ${item.name}.`);
    }

    const newBalance = balance - item.cost;
    ownedGear.push(item.id);

    transaction.update(userRef, {
      [curr]: newBalance,
      ownedGear,
      equippedGear,
    });

    return { alreadyOwned: false, ownedGear, equippedGear, currency: curr, newBalance };
  });

  // Sync Firestore inventory docs cleanly using writeBatch (best-effort, never blocks equipping)
  try {
    const existingInvSnap = await getDocs(query(invCol, where("userId", "==", userId)));
    const batch = writeBatch(db);
    let foundSelf = false;

    existingInvSnap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.itemType === "equipment" && d.slot === item.slot) {
        const isSelf = d.equipmentId === item.id;
        if (isSelf) foundSelf = true;
        if (Boolean(d.equipped) !== isSelf) {
          batch.update(docSnap.ref, { equipped: isSelf });
        }
      }
    });

    if (!foundSelf) {
      const newInvRef = doc(invCol);
      batch.set(newInvRef, {
        id: newInvRef.id,
        userId,
        itemType: "equipment",
        equipmentId: item.id,
        slot: item.slot,
        title: item.name,
        category: item.slot,
        rarity: item.rarity,
        cost: item.cost,
        currency: txResult.currency,
        perkShort: item.perkShort,
        equipped: true,
        used: false,
        purchasedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (syncErr) {
    console.warn("Inventory sync warning (equipment still unlocked on profile):", syncErr);
  }

  return txResult;
};

export const toggleEquipGear = async (userId, slot, itemId) => {
  const userRef = doc(db, "users", userId);
  const invCol = collection(db, "inventory");

  // Gather inventory docs first so we also heal ownership if an item exists in inventory
  let existingDocs = [];
  try {
    const existingInvSnap = await getDocs(query(invCol, where("userId", "==", userId)));
    existingDocs = existingInvSnap.docs.map((d) => ({ ref: d.ref, ...d.data() }));
  } catch (err) {
    console.warn("Could not read inventory docs during equip:", err);
  }

  const invOwnedIds = new Set(
    existingDocs
      .filter((d) => d.itemType === "equipment" && d.equipmentId)
      .map((d) => d.equipmentId)
  );

  // Atomically update user profile equippedGear & self-heal ownedGear
  const { nextEquipped, shouldUnequip } = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRef);
    if (!snap.exists()) throw new Error("User profile not found");

    const data = snap.data();
    const ownedSet = new Set(Array.isArray(data.ownedGear) ? data.ownedGear : []);
    invOwnedIds.forEach((id) => ownedSet.add(id));

    if (itemId && !ownedSet.has(itemId)) {
      throw new Error("You don't own this ornament yet.");
    }

    const currentEquipped = data.equippedGear && typeof data.equippedGear === "object" ? { ...data.equippedGear } : {};
    const unequipping = !itemId || currentEquipped[slot] === itemId;

    if (unequipping) {
      delete currentEquipped[slot];
    } else {
      // Strictly 1 item per slot: replaces any previously equipped item in this slot
      currentEquipped[slot] = itemId;
    }

    transaction.update(userRef, {
      equippedGear: currentEquipped,
      ownedGear: Array.from(ownedSet),
    });

    return { nextEquipped: currentEquipped, shouldUnequip: unequipping };
  });

  // Sync inventory doc equipped flags via writeBatch (never blocks the user)
  if (existingDocs.length > 0) {
    try {
      const batch = writeBatch(db);
      let dirty = false;
      existingDocs.forEach((docData) => {
        if (docData.itemType === "equipment" && docData.slot === slot) {
          const targetEquipped = !shouldUnequip && docData.equipmentId === itemId;
          if (Boolean(docData.equipped) !== targetEquipped) {
            batch.update(docData.ref, { equipped: targetEquipped });
            dirty = true;
          }
        }
      });
      if (dirty) await batch.commit();
    } catch (syncErr) {
      console.warn("Inventory flag sync warning:", syncErr);
    }
  }

  return nextEquipped;
};
