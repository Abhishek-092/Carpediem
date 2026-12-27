"use client";

import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import TopNav from "@/components/ui/TopNav";
import SettingsPanel from "@/components/ui/SettingsPanel";

export default function SettingsPage() {
  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[780px] px-3.5 py-3 md:px-6 md:py-5 flex flex-col gap-4">
        <TopNav />

        <section className="surface-card p-5 md:p-6 flex flex-col gap-3">
          <div>
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-main mb-2"
            >
              <ArrowLeft size={13} />
              <span>Back to today</span>
            </Link>
            <h1 className="font-heading text-xl md:text-2xl font-semibold text-text-main flex items-center gap-2">
              <Settings size={19} className="text-accent" />
              <span>Settings</span>
            </h1>
            <p className="text-xs md:text-sm text-text-secondary mt-1">
              Customize reminders, accountability mode, haptics, and local backups.
            </p>
          </div>

          <SettingsPanel isPage />
        </section>
      </div>
    </div>
  );
}
