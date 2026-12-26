/**
 * Pure Roadmap Breakdown & Progression Helpers.
 * Turns large goals into balanced Yearly, Monthly, Weekly, and Daily steps
 * so users only focus on the single current step in each cadence lane.
 */

import { inferTagsFromTitle } from "./constants.js";

export const CADENCE_LANES = [
  { id: "daily", label: "Daily", activeLabel: "Today", defaultXp: 25, hint: "One focused step per day" },
  { id: "weekly", label: "Weekly", activeLabel: "This week", defaultXp: 35, hint: "Weekly checkpoint" },
  { id: "monthly", label: "Monthly", activeLabel: "This month", defaultXp: 60, hint: "Monthly milestone" },
  { id: "yearly", label: "Yearly", activeLabel: "This year", defaultXp: 100, hint: "Year-level target" },
];

export const HORIZON_PRESETS = [
  { id: "1m", label: "1 month", months: 1, weeks: 4, defaultSteps: 14 },
  { id: "3m", label: "3 months", months: 3, weeks: 12, defaultSteps: 21 },
  { id: "6m", label: "6 months", months: 6, weeks: 24, defaultSteps: 24 },
  { id: "1y", label: "1 year", months: 12, weeks: 48, defaultSteps: 30 },
];

function pluralize(unit, count) {
  const clean = String(unit || "step").trim() || "step";
  if (count === 1) return clean;
  if (/s$/i.test(clean)) return clean;
  return `${clean}s`;
}

function formatRange(start, end, unit) {
  const lower = String(unit || "step").trim().toLowerCase() || "step";
  if (start >= end) return `${lower} ${start}`;
  return `${lower}s ${start} to ${end}`;
}

/**
 * Splits a large goal into balanced Yearly, Monthly, Weekly, and Daily tasks.
 * Returns { title, description, horizon, totalUnits, unitLabel, units } compatible
 * with db.js createModule().
 */
export function generateRoadmapPlan({
  title,
  description = "",
  horizon = "3m",
  totalUnits = 12,
  unitLabel = "Chapter",
  dailyCap = 14,
  tags = null,
}) {
  const cleanTitle = String(title || "My goal").trim();
  const preset = HORIZON_PRESETS.find((h) => h.id === horizon) || HORIZON_PRESETS[1];
  const safeTotal = Math.max(1, Math.min(365, Math.round(Number(totalUnits) || preset.defaultSteps)));
  const cleanUnit = String(unitLabel || "Chapter").trim() || "Chapter";
  const resolvedTags = Array.isArray(tags) && tags.length > 0 ? tags : inferTagsFromTitle(cleanTitle);

  const monthsCount = Math.min(preset.months, safeTotal);
  const weeksCount = Math.min(preset.weeks, safeTotal, 12); // Cap preview list cleanly to 12 digestible weekly milestones
  const daysCount = Math.min(Math.max(1, Number(dailyCap) || 14), Math.max(safeTotal, 1), 30);

  // Yearly target (for 3m/6m/1y or big goals)
  const yearlyTasks =
    preset.months >= 6
      ? [
          {
            id: `yr_1_${Date.now()}`,
            title: `${cleanTitle}: finish all ${safeTotal} ${pluralize(cleanUnit, safeTotal)}`,
            type: "normal",
            frequency: "yearly",
            xpReward: 100,
            tags: resolvedTags,
          },
        ]
      : [
          {
            id: `yr_1_${Date.now()}`,
            title: `${cleanTitle}: complete ${safeTotal} ${pluralize(cleanUnit, safeTotal)}`,
            type: "normal",
            frequency: "yearly",
            xpReward: 100,
            tags: resolvedTags,
          },
        ];

  // Monthly breakdown
  const monthlyTasks = [];
  for (let m = 0; m < monthsCount; m++) {
    const start = Math.floor((m * safeTotal) / monthsCount) + 1;
    const end = Math.floor(((m + 1) * safeTotal) / monthsCount);
    if (start > safeTotal) break;
    monthlyTasks.push({
      id: `mo_${m + 1}_${Date.now()}`,
      title: `Month ${m + 1}: Cover ${formatRange(start, Math.max(start, end), cleanUnit)} (${cleanTitle})`,
      type: "normal",
      frequency: "monthly",
      xpReward: 60,
      tags: resolvedTags,
    });
  }

  // Weekly breakdown
  const weeklyTasks = [];
  for (let w = 0; w < weeksCount; w++) {
    const start = Math.floor((w * safeTotal) / weeksCount) + 1;
    const end = Math.floor(((w + 1) * safeTotal) / weeksCount);
    if (start > safeTotal) break;
    weeklyTasks.push({
      id: `wk_${w + 1}_${Date.now()}`,
      title: `Week ${w + 1}: Finish ${formatRange(start, Math.max(start, end), cleanUnit)}`,
      type: "normal",
      frequency: "weekly",
      xpReward: 35,
      tags: resolvedTags,
    });
  }

  // Sequential daily steps (Day 1 -> Day 2 -> Day 3 ...)
  const dailyTasks = [];
  for (let d = 0; d < daysCount; d++) {
    const start = Math.floor((d * safeTotal) / daysCount) + 1;
    const end = Math.floor(((d + 1) * safeTotal) / daysCount);
    if (start > safeTotal) break;
    dailyTasks.push({
      id: `dy_${d + 1}_${Date.now()}`,
      title: `Day ${d + 1}: Work through ${formatRange(start, Math.max(start, end), cleanUnit)}`,
      type: "normal",
      frequency: "daily",
      xpReward: 15,
      tags: resolvedTags,
    });
  }

  return {
    title: cleanTitle,
    description: String(description || "").trim(),
    horizon: preset.id,
    totalUnits: safeTotal,
    unitLabel: cleanUnit,
    tags: resolvedTags,
    units: buildUnitsFromLanes({
      daily: dailyTasks,
      weekly: weeklyTasks,
      monthly: monthlyTasks,
      yearly: yearlyTasks,
    }),
  };
}

/**
 * Wraps the 4 cadence lanes into CarpeDiem's units/chapters module shape
 * for clean backwards compatibility with existing roadmap records.
 */
export function buildUnitsFromLanes({ daily = [], weekly = [], monthly = [], yearly = [] }) {
  return CADENCE_LANES.map((lane) => {
    const rawTasks =
      lane.id === "daily"
        ? daily
        : lane.id === "weekly"
          ? weekly
          : lane.id === "monthly"
            ? monthly
            : yearly;
    return {
      id: `lane_${lane.id}`,
      title: `${lane.label} plan`,
      lane: lane.id,
      status: rawTasks.length > 0 && rawTasks.every((t) => t.status === "completed") ? "completed" : "pending",
      chapters: [
        {
          id: `chap_${lane.id}`,
          title: lane.hint,
          status: rawTasks.length > 0 && rawTasks.every((t) => t.status === "completed") ? "completed" : "pending",
          tasks: rawTasks.map((t, idx) => ({
            ...t,
            id: t.id || `rm_${lane.id}_${idx}_${Date.now()}`,
            frequency: lane.id,
            type: t.type || "normal",
            xpReward: Number(t.xpReward) || lane.defaultXp,
            tags: Array.isArray(t.tags) ? t.tags : [],
            gapDays: 0,
            targetCompletions: Number(t.targetCompletions || 1),
            completedCount: Number(t.completedCount || 0),
            status: t.status || "pending",
            injected: Boolean(t.injected),
            completedAt: t.completedAt || null,
            unlockAt: t.unlockAt || null,
          })),
        },
      ],
    };
  });
}

/**
 * Extracts flat task lists grouped by frequency lane from any module (new or legacy).
 */
export function getModuleTasksByLane(moduleData) {
  const lanes = { daily: [], weekly: [], monthly: [], yearly: [] };
  if (!moduleData || !Array.isArray(moduleData.units)) return lanes;

  moduleData.units.forEach((unit) => {
    (unit.chapters || []).forEach((chap) => {
      (chap.tasks || []).forEach((task) => {
        const freq = ["daily", "weekly", "monthly", "yearly"].includes(task.frequency)
          ? task.frequency
          : unit.lane && lanes[unit.lane]
            ? unit.lane
            : "daily";
        lanes[freq].push({
          ...task,
          unitId: unit.id,
          chapterId: chap.id,
          frequency: freq,
        });
      });
    });
  });

  return lanes;
}

/**
 * Returns completion stats per lane plus overall progress & next active step in each lane.
 */
export function getRoadmapProgress(moduleData) {
  const lanes = getModuleTasksByLane(moduleData);
  const summary = {};
  let totalTasks = 0;
  let completedTasks = 0;

  for (const lane of CADENCE_LANES) {
    const list = lanes[lane.id] || [];
    const done = list.filter((t) => t.status === "completed").length;
    const current = list.find((t) => t.status !== "completed") || null;
    totalTasks += list.length;
    completedTasks += done;
    summary[lane.id] = {
      total: list.length,
      done,
      percent: list.length > 0 ? Math.round((done / list.length) * 100) : 0,
      current,
      tasks: list,
    };
  }

  return {
    totalTasks,
    completedTasks,
    percent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    lanes: summary,
  };
}
