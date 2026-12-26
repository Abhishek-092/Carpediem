import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Download Android APK & PWA",
  description:
    "Download the standalone, offline-ready CarpeDiem Android APK (no internet permission required) or install as a PWA.",
  path: "/download/",
});

export default function DownloadLayout({ children }) {
  return children;
}
