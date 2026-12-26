import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Roadmaps & Goal Breakdown",
  description:
    "Break long-term goals into yearly, monthly, weekly, and daily quests that unlock one calm step at a time.",
  path: "/modules/",
});

export default function ModulesLayout({ children }) {
  return children;
}
