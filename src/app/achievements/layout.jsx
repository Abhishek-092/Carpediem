import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Achievement Medals & Milestones",
  description:
    "Earn distinct Bronze, Silver, and Gold RPG medals for consistency, resilience, focus sessions, and completed quests.",
  path: "/achievements/",
});

export default function AchievementsLayout({ children }) {
  return children;
}
