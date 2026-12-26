import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Inventory & Equipped Gear",
  description:
    "Equip or unequip RPG ornaments, activate real gameplay perks, and manage earned consumable rewards offline.",
  path: "/inventory/",
});

export default function InventoryLayout({ children }) {
  return children;
}
