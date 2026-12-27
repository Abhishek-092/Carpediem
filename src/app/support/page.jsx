"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bug, Mail, Copy, Check, Lightbulb, ExternalLink } from "lucide-react";
import TopNav from "@/components/ui/TopNav";

const DEVELOPER_EMAIL = "astatyncodes@gmail.com";
const BUG_REPORT_URL =
  "https://github.com/Abhishek-092/Carpediem/issues/new?template=bug_report.md";
const FEATURE_REQUEST_URL =
  "https://github.com/Abhishek-092/Carpediem/issues/new?template=feature_request.md";

export default function SupportPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-text-main pb-24 md:pb-12">
      <div className="mx-auto max-w-[780px] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-5">
        <TopNav />

        <Link
          href="/"
          className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-main transition-colors w-fit"
        >
          <ArrowLeft size={14} />
          <span>Back to today</span>
        </Link>

        <section className="surface-card p-6 md:p-7 flex flex-col gap-2">
          <h1 className="font-heading text-xl md:text-2xl font-semibold text-text-main">
            Report a bug & contact
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed">
            Found something broken or have an idea to make <span className="brand-wordmark">CarpeDiem</span> better? Open an issue on GitHub or email the developer directly.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href={BUG_REPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card p-5 flex flex-col gap-2 hover:border-accent/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <Bug size={18} strokeWidth={1.6} className="text-accent" />
              <ExternalLink size={14} className="text-text-muted" />
            </div>
            <h2 className="font-heading text-sm font-semibold text-text-main">
              Report a bug on GitHub
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Best for reproducible bugs. Include your platform (Web, PWA, or Android APK) and steps to reproduce.
            </p>
          </a>

          <a
            href={FEATURE_REQUEST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card p-5 flex flex-col gap-2 hover:border-accent/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <Lightbulb size={18} strokeWidth={1.6} className="text-sage" />
              <ExternalLink size={14} className="text-text-muted" />
            </div>
            <h2 className="font-heading text-sm font-semibold text-text-main">
              Suggest a feature
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Share ideas for RPG mechanics, quest flows, or offline improvements directly in GitHub Issues.
            </p>
          </a>
        </section>

        <section className="surface-card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Mail size={18} strokeWidth={1.6} className="text-secondary mt-0.5 shrink-0" />
            <div>
              <h2 className="font-heading text-sm font-semibold text-text-main">
                Contact the developer
              </h2>
              <p className="text-xs text-text-secondary mt-0.5 font-mono">
                {DEVELOPER_EMAIL}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`mailto:${DEVELOPER_EMAIL}?subject=CarpeDiem%20Bug%20Report%20%2F%20Feedback`}
              className="btn-primary !py-2 !px-4 !text-xs min-h-[40px]"
            >
              <Mail size={14} />
              <span>Email developer</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="btn-secondary !py-2 !px-3 !text-xs min-h-[40px]"
            >
              {copied ? <Check size={14} className="text-sage" /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </section>

        <p className="text-xs text-text-muted text-center">
          Tip: If a bug affects your saved progress, export a JSON backup from Settings before troubleshooting.
        </p>
      </div>
    </div>
  );
}
