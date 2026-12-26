"use client";

import { useState, useEffect, useRef } from "react";
import { X, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AVAILABLE_TAGS, QUEST_TIERS, TAG_COLORS, TAG_SELECTED_COLORS } from "@/lib/constants";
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
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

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
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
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

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-text-secondary">Area</label>
                <div className="flex flex-wrap gap-1.5">
                  {allTags.map((tag) => {
                    const active = selectedTags.includes(tag);
                    const key = tag.toLowerCase();
                    const activeCls =
                      TAG_SELECTED_COLORS[key] || "bg-accent text-accent-ink border-accent";
                    const idleCls =
                      TAG_COLORS[key] || "text-text-secondary border-line bg-surface-dim";
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active ? activeCls : `${idleCls} hover:border-line-strong`
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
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
