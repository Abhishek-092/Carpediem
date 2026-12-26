import { SITE_URL } from "@/lib/seo";

export default function sitemap() {
  const lastModified = new Date("2026-12-26");
  const routes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/download/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/modules/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/shop/", priority: 0.7, changeFrequency: "monthly" },
    { path: "/inventory/", priority: 0.6, changeFrequency: "monthly" },
    { path: "/profile/", priority: 0.7, changeFrequency: "monthly" },
    { path: "/achievements/", priority: 0.7, changeFrequency: "monthly" },
  ];

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
