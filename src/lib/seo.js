export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://abhishek-092.github.io/Carpediem"
).replace(/\/+$/, "");

export const SITE_NAME = "CarpeDiem";

export function buildPageMetadata({ title, description, path = "/" }) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  return {
    title,
    description,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      locale: "en_US",
      images: [
        {
          url: "/icon-512.png",
          width: 512,
          height: 512,
          alt: "CarpeDiem knight, scroll, sword, quill, and golden gems icon",
        },
      ],
    },
    twitter: {
      card: "summary",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/icon-512.png"],
    },
  };
}
