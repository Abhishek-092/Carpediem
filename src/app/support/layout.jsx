import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Support & Bug Reports",
  description:
    "Report a bug, share feedback, or contact the CarpeDiem developer via GitHub Issues or email.",
  path: "/support/",
});

export default function SupportLayout({ children }) {
  return children;
}
