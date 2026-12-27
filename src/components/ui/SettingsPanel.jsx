"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  X,
  Check,
  Edit2,
  Search,
  Download,
  Bell,
  HardDrive,
  Upload,
  Trash2,
  Bug,
  Sun,
  Moon,
  MonitorSmartphone,
} from "lucide-react";
import { useIsAndroidApp } from "@/lib/platform";
import { getSavedTheme, setThemePreference } from "@/lib/theme";
import {
  getNotificationSupport,
  getNotificationPrefs,
  saveNotificationPrefs,
  requestNotificationPermission,
  sendLocalNotification,
} from "@/lib/notifications";
import { isHapticsEnabled, setHapticsEnabled, haptics } from "@/lib/haptics";
import { useAuth } from "@/context/AuthContext";
import { updateUserSettings, exportAllData, importAllData, resetAllLocalData } from "@/lib/db";

export default function SettingsPanel({ onNavigate, autoFocusSearch = false, isPage = false }) {
  const { user, userProfile, setUserProfile, reloadLocalData, storageMode } = useAuth();
  const isAndroid = useIsAndroidApp();
  const [themePref, setThemePref] = useState("system");
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(
    userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "") || ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [notifPerm, setNotifPerm] = useState("unsupported");
  const [notifPrefs, setNotifPrefs] = useState({ enabled: false, morningTime: "09:00", eveningTime: "20:00" });
  const [hapticsOn, setHapticsOn] = useState(true);
  const [backupStatus, setBackupStatus] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const searchInputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setNotifPerm(getNotificationSupport());
    setNotifPrefs(getNotificationPrefs());
    setHapticsOn(isHapticsEnabled());
    setThemePref(getSavedTheme());
  }, []);

  useEffect(() => {
    if (!autoFocusSearch) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [autoFocusSearch]);

  useEffect(() => {
    setNewName(userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "") || "");
  }, [userProfile?.name, user?.displayName]);

  const matchesSearch = (label, desc = "") => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return label.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
  };

  const handleSaveName = async () => {
    if (!newName.trim() || !user) return;
    setIsSaving(true);
    try {
      const cleaned = newName.trim().slice(0, 24);
      await updateUserSettings(user.uid, { name: cleaned });
      setUserProfile((prev) => ({ ...prev, name: cleaned }));
      setIsEditingName(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSetting = async (key) => {
    if (!user) return;
    const nextVal = !userProfile?.[key];
    setUserProfile((prev) => ({ ...prev, [key]: nextVal }));
    try {
      await updateUserSettings(user.uid, { [key]: nextVal });
    } catch (e) {
      console.error(e);
      setUserProfile((prev) => ({ ...prev, [key]: !nextVal }));
    }
  };

  const updateSettingValue = async (key, value) => {
    if (!user) return;
    const prevVal = userProfile?.[key];
    setUserProfile((prev) => ({ ...prev, [key]: value }));
    try {
      await updateUserSettings(user.uid, { [key]: value });
    } catch (e) {
      console.error(e);
      setUserProfile((prev) => ({ ...prev, [key]: prevVal }));
    }
  };

  const handleExportBackup = async () => {
    try {
      const payload = await exportAllData();
      const json = JSON.stringify(payload, null, 2);
      const stamp = new Date().toISOString().slice(0, 10);
      const filename = `carpediem-backup-${stamp}.json`;

      if (typeof window !== "undefined" && typeof window.CarpeDiemNative?.saveBackupFile === "function") {
        const saved = window.CarpeDiemNative.saveBackupFile(filename, json);
        setBackupStatus(saved ? `Saved ${filename}` : "Could not save backup file.");
        return;
      }

      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupStatus(`Downloaded ${filename}`);
    } catch {
      setBackupStatus("Export failed. Try again.");
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importAllData(parsed, { mode: "replace" });
      if (reloadLocalData) await reloadLocalData();
      setBackupStatus("Backup restored on this device.");
    } catch {
      setBackupStatus("Invalid CarpeDiem backup file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleResetLocal = async () => {
    try {
      await resetAllLocalData();
      setConfirmReset(false);
      if (reloadLocalData) await reloadLocalData();
      setBackupStatus("Local data cleared.");
    } catch {
      setBackupStatus("Could not reset data.");
    }
  };

  return (
    <>
      <div className={isPage ? "pb-3" : "px-5 pt-3 pb-2"}>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search settings"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-dim border border-line focus:border-accent/50 rounded-lg pl-9 pr-8 py-2 text-sm text-text-main placeholder:text-text-muted outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className={isPage ? "space-y-4 pt-2" : "flex-1 overflow-y-auto custom-scrollbar px-5 py-3 space-y-4"}>
        {matchesSearch("Theme appearance dark light system mode", "color display") && (
          <div className="flex flex-col gap-2 pb-4 border-b border-line">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text-main">Theme</span>
              <span className="text-xs font-mono text-accent capitalize">{themePref}</span>
            </div>
            <p className="text-xs text-text-muted">
              {isAndroid
                ? "Follows your device theme by default. Switch anytime."
                : "Dark mode by default. Switch to light or system anytime."}
            </p>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {[
                { id: "system", label: "System", Icon: MonitorSmartphone },
                { id: "light", label: "Light", Icon: Sun },
                { id: "dark", label: "Dark", Icon: Moon },
              ].map(({ id, label, Icon }) => {
                const active = themePref === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setThemePref(id);
                      setThemePreference(id);
                    }}
                    className={`rounded-lg border px-2.5 py-2.5 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer min-h-[54px] ${
                      active
                        ? "border-accent/55 bg-accent-soft text-accent font-semibold"
                        : "border-line bg-surface-dim text-text-secondary hover:border-line-strong"
                    }`}
                  >
                    <Icon size={16} strokeWidth={active ? 2 : 1.7} />
                    <span className="text-xs">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {matchesSearch("Display name", "name profile traveler") && (
          <SettingRow label="Display name" description="How CheezWhiz greets you across the app">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-32 bg-surface-dim border border-line-strong rounded-lg px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-accent/50"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  disabled={isSaving || !newName.trim()}
                  className="btn-primary !px-2.5 !py-1.5 !text-xs"
                  aria-label="Save name"
                >
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingName(true)}
                className="btn-secondary !px-3 !py-1.5 !text-xs"
              >
                <span>{userProfile?.name || "Traveler"}</span>
                <Edit2 size={12} />
              </button>
            )}
          </SettingRow>
        )}

        {matchesSearch("Accountability mode", "difficulty penalty gentle balanced focused") && (
          <div className="flex flex-col gap-2 pb-4 border-b border-line">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-text-main">Accountability mode</span>
              <span className="text-xs font-mono text-accent">
                {(userProfile?.taskDifficultyLevel || 1) === 1
                  ? "Gentle"
                  : userProfile?.taskDifficultyLevel === 2
                    ? "Balanced"
                    : "Focused"}
              </span>
            </div>
            <p className="text-xs text-text-muted">
              Gentle removes XP loss when you miss days so returning feels effortless.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {[
                { level: 1, label: "Gentle", sub: "No XP loss" },
                { level: 2, label: "Balanced", sub: "0.25x skip" },
                { level: 3, label: "Focused", sub: "0.5x skip" },
              ].map((opt) => {
                const active = (userProfile?.taskDifficultyLevel || 1) === opt.level;
                return (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() => updateSettingValue("taskDifficultyLevel", opt.level)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-accent/50 bg-accent-soft text-text-main"
                        : "border-line bg-surface-dim text-text-secondary hover:border-line-strong"
                    }`}
                  >
                    <div className="text-xs font-medium">{opt.label}</div>
                    <div className="text-[11px] text-text-muted">{opt.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {matchesSearch("Week starts on", "monday sunday weekly") && (
          <SettingRow label="Week starts on" description="Used to reset weekly quests">
            <select
              value={userProfile?.weekStart !== undefined ? userProfile.weekStart : 1}
              onChange={(e) => updateSettingValue("weekStart", Number(e.target.value))}
              className="bg-surface-dim border border-line-strong rounded-lg px-2.5 py-1.5 text-xs text-text-main outline-none focus:border-accent/50 cursor-pointer"
            >
              <option value={1}>Monday</option>
              <option value={2}>Tuesday</option>
              <option value={3}>Wednesday</option>
              <option value={4}>Thursday</option>
              <option value={5}>Friday</option>
              <option value={6}>Saturday</option>
              <option value={0}>Sunday</option>
            </select>
          </SettingRow>
        )}

        {matchesSearch("Gentle check-in on return", "review modal welcome back") && (
          <SettingToggle
            label="Gentle return check-in"
            description="Offer a calm reset when returning after missed days"
            checked={userProfile?.taskReview !== false}
            onToggle={() => toggleSetting("taskReview")}
          />
        )}

        {matchesSearch("Allow undo on tasks", "clumsy hands revert") && (
          <SettingToggle
            label="Show undo button"
            description="Let you quickly revert completed or skipped quests"
            checked={!!userProfile?.clumsyHands}
            onToggle={() => toggleSetting("clumsyHands")}
          />
        )}

        {matchesSearch("Hide completed instantly", "remove completed tasks") && (
          <SettingToggle
            label="Hide completed right away"
            description="Keep the active list extra minimal"
            checked={!!userProfile?.removeCompletedInstantly}
            onToggle={() => toggleSetting("removeCompletedInstantly")}
          />
        )}

        {matchesSearch("Drag anywhere", "reorder tasks") && (
          <SettingToggle
            label="Drag quests anywhere"
            description="Long-press a quest on Android, or drag anywhere on desktop"
            checked={userProfile?.dragAnywhere !== false}
            onToggle={() => updateSettingValue("dragAnywhere", !(userProfile?.dragAnywhere !== false))}
          />
        )}

        {matchesSearch("Custom rewards per quest", "xp gold slider") && (
          <SettingToggle
            label="Custom quest rewards"
            description="Show fine-grained XP and coin controls when adding quests"
            checked={!!userProfile?.customiseTaskRewards}
            onToggle={() => toggleSetting("customiseTaskRewards")}
          />
        )}

        {matchesSearch("Notifications reminders push alerts", "morning evening cheezwhiz") && (
          <div className="pb-4 border-b border-line flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-text-main flex items-center gap-1.5">
                  <Bell size={14} className="text-accent" />
                  <span>Daily reminders</span>
                </div>
                <div className="text-xs text-text-muted mt-0.5">
                  {notifPerm === "unsupported"
                    ? "Notifications are not supported in this browser"
                    : notifPerm === "denied"
                      ? "Blocked in browser settings"
                      : "Gentle morning & evening check-ins from CheezWhiz"}
                </div>
              </div>
              {notifPerm === "granted" ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifPrefs.enabled}
                  onClick={() => {
                    const next = !notifPrefs.enabled;
                    saveNotificationPrefs({ enabled: next });
                    setNotifPrefs((p) => ({ ...p, enabled: next }));
                  }}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-150 cursor-pointer flex items-center shrink-0 ${
                    notifPrefs.enabled ? "bg-accent" : "bg-surface-bright"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-background transition-transform duration-150 ${
                      notifPrefs.enabled ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              ) : notifPerm !== "unsupported" && notifPerm !== "denied" ? (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await requestNotificationPermission();
                    setNotifPerm(res);
                    if (res === "granted") {
                      setNotifPrefs(getNotificationPrefs());
                      sendLocalNotification("CheezWhiz is ready", "Daily gentle reminders are now enabled.");
                    }
                  }}
                  className="btn-secondary !px-3 !py-1.5 !text-xs shrink-0"
                >
                  Enable
                </button>
              ) : null}
            </div>

            {notifPerm === "granted" && notifPrefs.enabled && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                  <span>Morning</span>
                  <input
                    type="time"
                    value={notifPrefs.morningTime}
                    onChange={(e) => {
                      saveNotificationPrefs({ morningTime: e.target.value });
                      setNotifPrefs((p) => ({ ...p, morningTime: e.target.value }));
                    }}
                    className="bg-surface-dim border border-line-strong rounded-md px-2 py-1 text-xs text-text-main outline-none"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                  <span>Evening</span>
                  <input
                    type="time"
                    value={notifPrefs.eveningTime}
                    onChange={(e) => {
                      saveNotificationPrefs({ eveningTime: e.target.value });
                      setNotifPrefs((p) => ({ ...p, eveningTime: e.target.value }));
                    }}
                    className="bg-surface-dim border border-line-strong rounded-md px-2 py-1 text-xs text-text-main outline-none"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    sendLocalNotification("Check-in from CheezWhiz", "Your Android notification is working.")
                  }
                  className="btn-ghost !px-2.5 !py-1 !text-xs !text-accent"
                >
                  Send test
                </button>
              </div>
            )}
          </div>
        )}

        {matchesSearch("Haptic feedback vibration android", "touch") && (
          <SettingToggle
            label="Haptic feedback"
            description="Subtle vibration on quest completion (Android)"
            checked={hapticsOn}
            onToggle={() => {
              const next = !hapticsOn;
              setHapticsEnabled(next);
              setHapticsOn(next);
              if (next) haptics.tap();
            }}
          />
        )}

        {matchesSearch("Storage backup export import json offline local reset", "data file device") && (
          <div className="pb-4 border-b border-line flex flex-col gap-3">
            <div>
              <div className="text-sm font-medium text-text-main flex items-center gap-1.5">
                <HardDrive size={14} className="text-sage" />
                <span>Local storage & backup</span>
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                {storageMode || "Stored on this device"} · Works completely offline
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="btn-secondary !px-3 !py-2 !text-xs min-h-[40px]"
              >
                <Download size={14} />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary !px-3 !py-2 !text-xs min-h-[40px]"
              >
                <Upload size={14} />
                <span>Import JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackup}
                className="hidden"
              />

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn-ghost !px-3 !py-2 !text-xs hover:!text-danger min-h-[40px]"
                >
                  <Trash2 size={14} />
                  <span>Reset data</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleResetLocal}
                    className="rounded-lg bg-danger/20 border border-danger/40 text-danger px-3 py-2 text-xs font-medium min-h-[40px] cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="btn-ghost !px-2.5 !py-2 !text-xs min-h-[40px]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {backupStatus && (
              <div className="text-xs text-sage font-medium">{backupStatus}</div>
            )}
          </div>
        )}

        {/* Subtle Support & Bug Report link tucked inside Settings */}
        {matchesSearch("Report a bug contact developer email support feedback", "issue mail github") && (
          <div className="pt-2 border-t border-line/60">
            <Link
              href="/support/"
              onClick={() => onNavigate && onNavigate()}
              className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-text-secondary hover:text-text-main hover:bg-surface-hover transition-colors min-h-[40px]"
            >
              <span className="flex items-center gap-2">
                <Bug size={14} strokeWidth={1.6} className="text-text-muted" />
                <span>Report a bug or contact developer</span>
              </span>
              <span className="text-[11px] text-text-muted">Support</span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 pb-4 border-b border-line">
      <div className="min-w-0">
        <div className="text-sm font-medium text-text-main">{label}</div>
        {description && <div className="text-xs text-text-muted mt-0.5">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SettingToggle({ label, description, checked, onToggle }) {
  return (
    <SettingRow label={label} description={description}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-150 cursor-pointer flex items-center ${
          checked ? "bg-accent" : "bg-surface-bright"
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-background transition-transform duration-150 ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </SettingRow>
  );
}
