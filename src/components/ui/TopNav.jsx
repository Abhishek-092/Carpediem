"use client";

import { useState } from "react";
import {
  User,
  ShoppingBag,
  Settings,
  X,
  Briefcase,
  Milestone,
  Home,
  Trophy,
  Download,
} from "lucide-react";
import { useIsAndroidApp } from "@/lib/platform";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import SettingsPanel from "./SettingsPanel";

const normalizePath = (p) => (p ? p.replace(/\/+$/, "") || "/" : "/");

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: Home },
  { href: "/modules", label: "Roadmaps", icon: Milestone },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/achievements", label: "Milestones", icon: Trophy },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/inventory", label: "Inventory", icon: Briefcase },
];

export default function TopNav() {
  const { user, userProfile } = useAuth();
  const pathname = usePathname();
  const currentPath = normalizePath(pathname);
  const isAndroid = useIsAndroidApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const brandName = userProfile?.replaceProtocolName
    ? `${userProfile?.name || (user?.displayName ? user.displayName.split(" ")[0] : "My")}'s CarpeDiem`
    : "CarpeDiem";

  return (
    <>
      {/* Web-only Top Navbar (completely hidden on Android APK so screens start cleanly at content) */}
      {!isAndroid && (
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
              const active = currentPath === normalizePath(href);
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
              onClick={() => setIsSettingsOpen(true)}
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
      )}

      {/* Mobile Bottom Dock: solid high-contrast surface (no expensive backdrop-blur overdraw) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#17191E] border-t border-line px-2 pt-2 pb-safe flex justify-around items-center"
      >
        {(isAndroid
          ? [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[4], NAV_ITEMS[2]]
          : [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[4], NAV_ITEMS[5], NAV_ITEMS[2]]
        ).map(({ href, label, icon: Icon }) => {
          const active = currentPath === normalizePath(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-lg px-2 py-1 transition-colors ${
                active ? "text-accent" : "text-text-muted hover:text-text-main"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2 : 1.7} />
              <span className={`text-[11px] mt-1 ${active ? "font-semibold" : "font-medium"}`}>{label}</span>
            </Link>
          );
        })}

        {/* Android-only Settings route tab in the bottom-right corner (opens as a full page, not an overlay) */}
        {isAndroid && (
          <Link
            href="/settings"
            className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-lg px-2 py-1 transition-colors ${
              currentPath === "/settings" ? "text-accent" : "text-text-muted hover:text-text-main"
            }`}
          >
            <Settings size={18} strokeWidth={currentPath === "/settings" ? 2 : 1.7} />
            <span className={`text-[11px] mt-1 ${currentPath === "/settings" ? "font-semibold" : "font-medium"}`}>
              Settings
            </span>
          </Link>
        )}
      </nav>

      {/* Web-only Settings Modal Overlay */}
      {!isAndroid && isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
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

            <SettingsPanel
              autoFocusSearch
              onNavigate={() => setIsSettingsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
