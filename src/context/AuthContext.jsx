"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  createUserProfile,
  getTasks,
  evaluateStreakTask,
  getSystemDate,
  VIOLATION_LEVELS,
  LOCAL_USER_ID,
} from "@/lib/db";
import {
  ensureStoreReady,
  getStorageStats,
  subscribeLocalChanges,
} from "@/lib/storage/localDb";
import { getEquipmentBonuses } from "@/lib/equipment";

const AuthContext = createContext({});

const LOCAL_USER = {
  uid: LOCAL_USER_ID,
  displayName: "Traveler",
  isLocal: true,
};

export const AuthProvider = ({ children }) => {
  const [user] = useState(LOCAL_USER);
  const [userProfile, setUserProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasSynced, setHasSynced] = useState(false);
  const [storageMode, setStorageMode] = useState("On this device");

  const loadLocalState = useCallback(async () => {
    // Hard failsafe: never allow the loading screen to hang indefinitely
    const failsafe = setTimeout(() => {
      setHasSynced(true);
      setLoading(false);
    }, 2500);
    try {
      await ensureStoreReady();
      const [profile, userTasks] = await Promise.all([
        createUserProfile(LOCAL_USER_ID, "Traveler"),
        getTasks(LOCAL_USER_ID),
      ]);

      if (profile) {
        setUserProfile(profile);
      }

      const now = getSystemDate();
      const weekStart = profile?.weekStart !== undefined ? Number(profile.weekStart) : 1;
      const extraGrace = getEquipmentBonuses(profile?.equippedGear, profile?.ownedGear).extraGraceDays || 0;
      const evaluated = (Array.isArray(userTasks) ? userTasks : []).map((t) =>
        t.type === "streak" ? evaluateStreakTask(t, now, weekStart, extraGrace) : t
      );
      setTasks(evaluated);
      setStorageMode(getStorageStats().mode);
    } catch (error) {
      console.error("Local store init error:", error);
    } finally {
      clearTimeout(failsafe);
      setHasSynced(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLocalState();
  }, [loadLocalState]);

  // Keep storage mode fresh after first hydration
  useEffect(() => {
    return subscribeLocalChanges(() => {
      setStorageMode(getStorageStats().mode);
    });
  }, []);

  const loginWithGoogle = async () => {
    // Local-first mode works completely offline with no account required.
    // Google Drive appDataFolder sync will plug in here in a future release.
    await loadLocalState();
  };

  const logout = async () => {
    // No remote session to sign out from in local-first mode.
  };

  const xp = userProfile?.xp || 0;
  const violationMinutes = userProfile?.violationMinutes || 0;
  const maxStreak = tasks.length > 0 ? Math.max(0, ...tasks.map((t) => t.streakCount || 0)) : 0;

  let avatarState = "STEADY";
  if (userProfile) {
    const activeLevel =
      userProfile.violationLoggerLevel !== undefined ? Number(userProfile.violationLoggerLevel) : 4;
    const activeThreshold = VIOLATION_LEVELS[activeLevel]?.threshold || 60;
    if (xp > 2000 && maxStreak > 3) {
      avatarState = "STRONG";
    } else if (violationMinutes >= activeThreshold) {
      avatarState = "RESTING";
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        setUserProfile,
        tasks,
        setTasks,
        avatarState,
        loading,
        hasSynced,
        storageMode,
        reloadLocalData: loadLocalState,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
