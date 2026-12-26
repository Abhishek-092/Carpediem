"use client";

import { useState, useEffect, useRef } from "react";
import {
  User,
  ShoppingBag,
  Settings,
  X,
  Check,
  Edit2,
  Briefcase,
  Search,
  Milestone,
  Home,
  Trophy,
  Download,
  FlaskConical,
  Bell,
  HardDrive,
  Upload,
  Trash2,
  Bug,
} from "lucide-react";
import {
  getNotificationSupport,
  getNotificationPrefs,
  saveNotificationPrefs,
  requestNotificationPermission,
  sendLocalNotification,
} from "@/lib/notifications";
import { isHapticsEnabled, setHapticsEnabled, haptics } from "@/lib/haptics";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import { updateUserSettings, exportAllData, importAllData, resetAllLocalData } from "@/lib/db";

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: Home },
  { href: "/modules", label: "Roadmaps", icon: Milestone },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/achievements", label: "Milestones", icon: Trophy },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/inventory", label: "Inventory", icon: Briefcase },
];

export default function TopNav({ onTestXP, onAdvanceDay, onResetDay }) {
  const { user, userProfile, setUserProfile, storageMode, reloadLocalData } = useAuth();
  const pathname = usePathname();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifPerm, setNotifPerm] = useState("default");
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
  }, [isSettingsOpen]);

  useEffect(() => {
    if (!isSettingsOpen) {
      setSearchQuery("");
      setIsEditingName(false);
      return;
    }
    const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [isSettingsOpen]);

  const matchesSearch = (label, desc = "") => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return label.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
  };

  const brandName = userProfile?.replaceProtocolName
    ? `${userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "My")}'s CarpeDiem`
    : "CarpeDiem";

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

  const dayOffset =
    typeof window !== "undefined" ? Number(localStorage.getItem("system_date_offset_days") || 0) : 0;

  return (
    <>
      <header className="w-full surface-card px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition-opacity">
          <img
            src="/icon-192.png"
            alt="CarpeDiem"
            width={30}
            height={30}
            className="w-[30px] h-[30px] shrink-0 select-none"
          />
          <span className="brand-wordmark text-[17px] leading-none truncate">
            {brandName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-surface-raised text-text-main border border-line-strong"
                    : "text-text-secondary hover:text-text-main hover:bg-surface-raised/60 border border-transparent"
                }`}
              >
                <Icon size={14} strokeWidth={1.6} className={active ? "text-accent" : "text-text-muted"} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/download"
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg text-text-secondary hover:text-text-main hover:bg-surface-raised transition-colors"
            title="Download Android app"
            aria-label="Download Android app"
          >
            <Download size={16} strokeWidth={1.6} />
          </Link>
          <button
            type="button"
            onClick={() => {
              setNewName(userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "") || "");
              setIsSettingsOpen(true);
            }}
            className={`inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-lg transition-colors cursor-pointer ${
              isSettingsOpen
                ? "bg-surface-raised text-text-main"
                : "text-text-secondary hover:text-text-main hover:bg-surface-raised"
            }`}
            title="Settings"
            aria-label="Settings"
          >
            <Settings size={16} strokeWidth={1.6} />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Dock: solid high-contrast surface (no expensive backdrop-blur overdraw) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#17191E] border-t border-line px-2 pt-2 pb-safe flex justify-around items-center"
      >
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[4], NAV_ITEMS[5], NAV_ITEMS[2]].map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-lg px-2 py-1 transition-colors ${
                active ? "text-accent" : "text-text-muted hover:text-text-main"
              }`}
            >
              <Icon size={18} strokeWidth={1.7} />
              <span className="text-[11px] font-medium mt-1">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Spacious, Calm Settings Modal */}
      {isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-lg max-h-[82vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings size={16} strokeWidth={1.7} className="text-accent" />
                <h2 className="font-heading text-base font-semibold text-text-main">Settings</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-text-muted hover:text-text-main hover:bg-surface-raised transition-colors cursor-pointer"
                aria-label="Close settings"
              >
                <X size={16} />
              </button>
            </div>

            <div className="px-5 pt-3 pb-2">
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

            <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-3 space-y-4">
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

              {matchesSearch("Personalize header", "replace name header almanac") && (
                <SettingToggle
                  label="Personalize header"
                  description="Show your name in the top bar"
                  checked={!!userProfile?.replaceProtocolName}
                  onToggle={() => toggleSetting("replaceProtocolName")}
                />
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
                  description="Reorder by dragging any part of a quest card"
                  checked={!!userProfile?.dragAnywhere}
                  onToggle={() => toggleSetting("dragAnywhere")}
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
                    onClick={() => setIsSettingsOpen(false)}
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

              {/* Developer Sandbox tucked safely inside Settings */}
              {(onTestXP || onAdvanceDay) && matchesSearch("Sandbox testing day xp", "developer test") && (
                <div className="pt-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-text-muted mb-2.5">
                    <FlaskConical size={13} />
                    <span>Sandbox controls</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {onTestXP && (
                      <>
                        <button
                          type="button"
                          onClick={() => onTestXP(250)}
                          className="btn-secondary !py-1.5 !text-xs"
                        >
                          +250 XP
                        </button>
                        <button
                          type="button"
                          onClick={() => onTestXP(-250)}
                          className="btn-secondary !py-1.5 !text-xs"
                        >
                          -250 XP
                        </button>
                      </>
                    )}
                    {onAdvanceDay && (
                      <button
                        type="button"
                        onClick={() => onAdvanceDay()}
                        className="btn-secondary !py-1.5 !text-xs col-span-1"
                      >
                        Advance +1 day
                      </button>
                    )}
                    {onResetDay && dayOffset > 0 && (
                      <button
                        type="button"
                        onClick={() => onResetDay()}
                        className="btn-secondary !py-1.5 !text-xs !border-accent/40 !text-accent col-span-1"
                      >
                        Reset clock (+{dayOffset}d)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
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
