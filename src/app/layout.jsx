import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import ServiceWorkerRegistrar from "@/components/ui/ServiceWorkerRegistrar";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CarpeDiem: Seize the Day | Your Life RPG",
    template: "%s | CarpeDiem",
  },
  description:
    "Seize the day with CarpeDiem, an open-source, local-first, offline real-life RPG planner for daily, weekly, monthly, and yearly quests on web and Android.",
  applicationName: SITE_NAME,
  keywords: [
    "CarpeDiem",
    "real-life RPG",
    "RPG planner",
    "streak tracker",
    "daily planner",
    "goal roadmap",
    "offline to-do app",
    "local-first productivity",
    "open-source planner",
    "Android APK planner",
  ],
  authors: [{ name: "Abhishek", url: "https://github.com/Abhishek-092" }],
  creator: "Abhishek (abhishek-092)",
  publisher: SITE_NAME,
  category: "productivity",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "CarpeDiem: Seize the Day | Your Life RPG",
    description:
      "Turn daily quests, streaks, and roadmaps into XP, gear, and steady momentum. 100% offline, open-source, and private on web and Android.",
    url: `${SITE_URL}/`,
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
    title: "CarpeDiem: Seize the Day | Your Life RPG",
    description:
      "Open-source, local-first real-life RPG planner for daily quests, streaks, and roadmaps. Zero cloud database required.",
    images: ["/icon-512.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#131417",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  downloadUrl: "https://github.com/Abhishek-092/Carpediem/raw/main/public/CarpeDiem.apk",
  softwareVersion: "2.4.0",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web, Android 7.0+",
  isAccessibleForFree: true,
  license: "https://opensource.org/licenses/MIT",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "An open-source, local-first, offline real-life RPG planner for daily, weekly, monthly, and yearly quests.",
  image: `${SITE_URL}/icon-512.png`,
};

const androidThemeBootstrap = `(function(){try{if(typeof window.CarpeDiemNative==="undefined")return;var p=localStorage.getItem("carpediem-theme")||"system";var d=p==="dark"||(p==="system"&&(typeof window.CarpeDiemNative.isSystemDarkMode==="function"?window.CarpeDiemNative.isSystemDarkMode():(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)));document.documentElement.setAttribute("data-theme",d?"dark":"light");if(typeof window.CarpeDiemNative.setSystemBarTheme==="function"){window.CarpeDiemNative.setSystemBarTheme(!!d);}}catch(e){}})();`;

export default function RootLayout({ children }) {
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: androidThemeBootstrap }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd }}
        />
      </head>
      <body className="bg-background text-text-main font-body antialiased">
        <ServiceWorkerRegistrar />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
