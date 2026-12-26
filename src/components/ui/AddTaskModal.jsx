"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, X, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getSystemDate, getGoldForXp, getPearlsForXp } from "@/lib/db";
import {
  AVAILABLE_TAGS,
  EXTRA_TAG,
  QUEST_TIERS,
  TAG_SELECTED_STYLES,
  hasExtraTag,
  inferTagsFromTitle,
} from "@/lib/constants";

export default function AddTaskModal({
  isOpen,
  onClose,
  onAdd,
  currentFrequency = "daily",
  defaultKeepActive = true,
  defaultPromoteXtra = false,
}) {
  const { userProfile } = useAuth();
  const titleRef = useRef(null);

  const [title, setTitle] = useState("");
  const [type, setType] = useState("normal");
  const [xpReward, setXpReward] = useState(35);
  const [selectedTags, setSelectedTags] = useState([]);
  const [manualTags, setManualTags] = useState(false);
  const [keepActiveOnFailure, setKeepActiveOnFailure] = useState(defaultKeepActive);
  const [deadlineDate, setDeadlineDate] = useState("");
  const [loading, setLoading] = useState(false);

  const customTags = userProfile?.customTags || [];
  const allTags = [...AVAILABLE_TAGS, ...customTags.map((t) => t.name)];

  useEffect(() => {
    if (!isOpen) return;
    setTitle("");
    setType("normal");
    setXpReward(35);
    setSelectedTags([]);
    setManualTags(false);
    setKeepActiveOnFailure(defaultKeepActive);
    const today = getSystemDate();
    setDeadlineDate(today.toISOString().split("T")[0]);
    setTimeout(() => titleRef.current?.focus(), 60);
  }, [isOpen, defaultKeepActive, defaultPromoteXtra]);

  if (!isOpen) return null;

  const isDeadline = currentFrequency === "deadlines";

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!isDeadline && !manualTags) {
      setSelectedTags(inferTagsFromTitle(val));
    }
  };

  const toggleTag = (tag) => {
    setManualTags(true);
    setSelectedTags((prev) => {
      if (tag === EXTRA_TAG) {
        return prev.includes(EXTRA_TAG) ? prev.filter((t) => t !== EXTRA_TAG && t !== "xtra") : [...prev, EXTRA_TAG];
      }
      return prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag];
    });
  };

  const extraSelected = hasExtraTag(selectedTags);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      if (isDeadline) {
        await onAdd({
          title: title.trim(),
          type: "normal",
          frequency: "deadlines",
          xpReward: 0,
          goldReward: 0,
          pearlsReward: 0,
          elysianStarsReward: 0,
          tags: [],
          deadlineDate,
        });
      } else {
        await onAdd({
          title: title.trim(),
          type,
          frequency: currentFrequency,
          xpReward,
          goldReward: getGoldForXp(xpReward),
          pearlsReward: getPearlsForXp(xpReward),
          elysianStarsReward: 0,
          tags: selectedTags,
          keepActiveOnFailure: extraSelected ? true : keepActiveOnFailure,
          promoteToNormalOnFailure: false,
        });
      }
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="surface-card w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold text-text-main">
            {isDeadline ? "Add deadline" : "New quest"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-text-muted hover:text-text-main hover:bg-surface-raised transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-secondary">
              {isDeadline ? "Deadline name" : "What do you want to do?"}
            </label>
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder={isDeadline ? "e.g. Semester finals" : "e.g. Read 20 pages"}
              className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-text-main placeholder:text-text-muted outline-none transition-colors"
              required
            />
          </div>

          {isDeadline ? (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-text-secondary">Date</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-text-main outline-none"
                required
              />
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-text-secondary">Quest type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "normal", label: "Quest", sub: "One-off" },
                    { id: "streak", label: "Streak", sub: "Repeating" },
                    { id: "emergency", label: "Priority", sub: "Focus first" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setType(opt.id)}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        type === opt.id
                          ? "border-accent/50 bg-accent-soft text-text-main"
                          : "border-line bg-surface-dim text-text-secondary hover:border-line-strong"
                      }`}
                    >
                      <div className="text-xs font-medium">{opt.label}</div>
                      <div className="text-[11px] text-text-muted">{opt.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-text-secondary">Size</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {QUEST_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setXpReward(tier.xp)}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        xpReward === tier.xp
                          ? "border-accent/50 bg-accent-soft text-text-main"
                          : "border-line bg-surface-dim text-text-secondary hover:border-line-strong"
                      }`}
                    >
                      <div className="text-xs font-medium flex items-center justify-between gap-1">
                        <span>{tier.label}</span>
                        <span className="font-mono text-[11px] text-accent tabular-nums">+{tier.xp}</span>
                      </div>
                      <div className="text-[11px] text-text-muted">{tier.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-text-secondary">
                    Attribute area{selectedTags.length > 0 ? ` (${selectedTags.length} selected)` : ""}
                  </label>
                  {!manualTags && selectedTags.length > 0 && (
                    <span className="text-[11px] text-accent">Auto-detected</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {allTags.map((tag) => {
                    const active = selectedTags.includes(tag);
                    const key = tag.toLowerCase();
                    const activeStyle =
                      TAG_SELECTED_STYLES[key] || {
                        backgroundColor: "#E5A93B",
                        color: "#171207",
                        borderColor: "#F6D280",
                      };
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(tag)}
                        style={active ? activeStyle : undefined}
                        className={`inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border px-2.5 py-1 text-xs capitalize transition-[background-color,border-color,color,transform,box-shadow] duration-100 active:scale-95 cursor-pointer select-none ${
                          active
                            ? "font-semibold ring-2 ring-white/25 shadow-sm"
                            : "bg-surface-dim text-text-muted border-line opacity-80 hover:opacity-100 hover:border-line-strong hover:text-text-main font-medium"
                        }`}
                      >
                        {active && <Check size={12} strokeWidth={3} className="shrink-0" />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}

                  {/* Compact green parallelogram "Extra" tag for next-cycle, zero-penalty quests */}
                  <button
                    type="button"
                    aria-pressed={extraSelected}
                    onClick={() => toggleTag(EXTRA_TAG)}
                    title="Next cycle · no penalty if carried over."
                    style={extraSelected ? TAG_SELECTED_STYLES.extra : undefined}
                    className={`inline-flex items-center min-h-[34px] px-2.5 py-1 -skew-x-12 rounded-[4px] border text-xs transition-[background-color,border-color,color,transform,box-shadow] duration-100 active:scale-95 cursor-pointer select-none ${
                      extraSelected
                        ? "font-semibold ring-2 ring-emerald-400/40 shadow-sm"
                        : "bg-surface-dim text-text-muted border-line opacity-80 hover:opacity-100 hover:border-line-strong hover:text-text-main font-medium"
                    }`}
                  >
                    <span className="skew-x-12 inline-flex items-center gap-1">
                      {extraSelected && <Check size={11} strokeWidth={3} className="shrink-0" />}
                      <span>Extra</span>
                    </span>
                  </button>
                </div>
                {extraSelected && (
                  <p className="text-[11px] text-emerald-300">
                    Next cycle · no penalty if carried over.
                  </p>
                )}
              </div>

              {(type === "normal" || type === "emergency") && (
                <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={keepActiveOnFailure}
                    onChange={(e) => setKeepActiveOnFailure(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#E5A93B] cursor-pointer"
                  />
                  <span>
                    Carry over to the{" "}
                    {{
                      daily: "next day",
                      weekly: "next week",
                      monthly: "next month",
                      quarterly: "next quarter",
                      yearly: "next year",
                    }[currentFrequency] || "next cycle"}{" "}
                    if unfinished
                  </span>
                </label>
              )}
            </>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={loading || !title.trim()} className="btn-primary">
              <Plus size={15} />
              <span>{loading ? "Saving..." : isDeadline ? "Add deadline" : "Add quest"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
