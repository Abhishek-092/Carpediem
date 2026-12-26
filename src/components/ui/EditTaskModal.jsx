"use client";

import { useState, useEffect, useRef } from "react";
import { X, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  AVAILABLE_TAGS,
  EXTRA_TAG,
  QUEST_TIERS,
  TAG_SELECTED_STYLES,
  hasExtraTag,
} from "@/lib/constants";
import { getGoldForXp, getPearlsForXp } from "@/lib/db";

export default function EditTaskModal({ isOpen, onClose, onUpdate, task }) {
  const { userProfile } = useAuth();
  const titleRef = useRef(null);

  const [title, setTitle] = useState("");
  const [xpReward, setXpReward] = useState(15);
  const [selectedTags, setSelectedTags] = useState([]);
  const [deadlineDate, setDeadlineDate] = useState("");
  const [saving, setSaving] = useState(false);

  const customTags = userProfile?.customTags || [];
  const allTags = [...AVAILABLE_TAGS, ...customTags.map((t) => t.name)];

  useEffect(() => {
    if (!isOpen || !task) return;
    setTitle(task.title || "");
    setXpReward(task.xpReward || 15);
    setSelectedTags(task.tags || []);
    setDeadlineDate(task.deadlineDate || "");
    setTimeout(() => titleRef.current?.focus(), 60);
  }, [isOpen, task]);

  if (!isOpen || !task) return null;

  const isDeadline = task.frequency === "deadlines";

  const toggleTag = (tag) => {
    setSelectedTags((prev) => {
      if (tag === EXTRA_TAG) {
        return hasExtraTag(prev)
          ? prev.filter((t) => t !== EXTRA_TAG && t !== "xtra")
          : [...prev, EXTRA_TAG];
      }
      return prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag];
    });
  };

  const extraSelected = hasExtraTag(selectedTags);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const updates = isDeadline
        ? { title: title.trim(), deadlineDate }
        : {
            title: title.trim(),
            xpReward,
            goldReward: getGoldForXp(xpReward),
            pearlsReward: getPearlsForXp(xpReward),
            tags: selectedTags,
          };
      await onUpdate(task.id, updates);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="surface-card w-full max-w-md flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold text-text-main">
            {isDeadline ? "Edit deadline" : "Edit quest"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-text-muted hover:text-text-main hover:bg-surface-raised cursor-pointer"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-text-secondary">Title</label>
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-text-main outline-none"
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
              />
            </div>
          ) : (
            <>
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
                <label className="text-xs font-medium text-text-secondary">
                  Area{selectedTags.length > 0 ? ` (${selectedTags.length} selected)` : ""}
                </label>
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

                  <button
                    type="button"
                    aria-pressed={extraSelected}
                    title="Schedule quest for next cycle"
                    onClick={() => toggleTag(EXTRA_TAG)}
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
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving || !title.trim()} className="btn-primary">
              <Check size={15} />
              <span>{saving ? "Saving..." : "Save changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
