import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Hero Profile & Attributes",
  description:
    "Track your Knight, Wizard, or Ranger evolution path, radar attribute balance, XP progression, and active gear perks.",
  path: "/profile/",
});

export default function ProfileLayout({ children }) {
  return children;
}
