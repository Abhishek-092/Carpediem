import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Shop & RPG Equipment",
  description:
    "Spend gold and pearls earned from real-life quests on ornaments across 5 hero equipment slots and custom rewards.",
  path: "/shop/",
});

export default function ShopLayout({ children }) {
  return children;
}
