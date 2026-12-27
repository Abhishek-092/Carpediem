"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Smartphone, ShieldCheck, CheckCircle2, ArrowLeft, Bell, WifiOff } from "lucide-react";
import TopNav from "@/components/ui/TopNav";
import HeroAvatar from "@/components/ui/HeroAvatar";

export default function DownloadPage() {
  const [downloadStarted, setDownloadStarted] = useState(false);

  const handleDownload = () => {
    setDownloadStarted(true);
    setTimeout(() => setDownloadStarted(false), 5000);
  };

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[1000px] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        <Link
          href="/"
          className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-main transition-colors w-fit"
        >
          <ArrowLeft size={14} />
          <span>Back to today</span>
        </Link>

        <section className="surface-card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
          <div className="rounded-2xl bg-surface-dim border border-line p-4 shrink-0">
            <HeroAvatar level={6} equippedGear={{ cloak: "emberweave_mantle", headgear: "scholars_circlet" }} size={136} />
          </div>

          <div className="flex-1 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft border border-accent/30 px-2.5 py-0.5 text-xs font-medium text-accent">
              <Smartphone size={13} />
              <span>Android app & PWA</span>
            </span>
            <h1 className="font-heading text-2xl md:text-3xl font-semibold text-text-main mt-3">
              <span className="brand-wordmark">CarpeDiem</span> on Android
            </h1>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed max-w-xl">
              Install directly to your home screen for full-screen standalone mode, gentle daily reminders, haptic touch feedback, and fast offline loading.
            </p>

            <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href="/CarpeDiem.apk"
                download="CarpeDiem.apk"
                onClick={handleDownload}
                className="btn-primary !py-3 !px-5 justify-center min-h-[46px]"
              >
                {downloadStarted ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Download started</span>
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    <span>Download APK</span>
                  </>
                )}
              </a>
              <span className="inline-flex items-center justify-center gap-1.5 text-xs text-text-muted">
                <ShieldCheck size={14} className="text-sage" />
                <span>Android 7.0+ · Or install from Chrome menu</span>
              </span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="surface-card p-5 flex flex-col gap-2">
            <Smartphone size={18} strokeWidth={1.6} className="text-accent" />
            <h2 className="font-heading text-sm font-semibold text-text-main">Home screen install</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Open in Chrome on Android, tap the menu, and choose “Add to Home screen” for an instant standalone app without sideloading.
            </p>
          </div>

          <div className="surface-card p-5 flex flex-col gap-2">
            <Bell size={18} strokeWidth={1.6} className="text-sage" />
            <h2 className="font-heading text-sm font-semibold text-text-main">Gentle reminders</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Turn on daily morning and evening check-ins from Settings so CheezWhiz taps you lightly when streaks need attention.
            </p>
          </div>

          <div className="surface-card p-5 flex flex-col gap-2">
            <WifiOff size={18} strokeWidth={1.6} className="text-secondary" />
            <h2 className="font-heading text-sm font-semibold text-text-main">100% offline local storage</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Your Hero, quests, streaks, and inventory save directly on your device with no login or cloud database required. Export JSON backups anytime from Settings.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
