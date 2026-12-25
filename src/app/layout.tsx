import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ogImage } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import "./fonts.css";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#14110d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: "%s | IronBuddy",
  },
  description: siteConfig.description,
  applicationName: siteConfig.fullName,
  authors: [{ name: "IronBuddy", url: siteConfig.url }],
  creator: "IronBuddy",
  publisher: "IronBuddy",
  // No `alternates` here on purpose: a canonical set at the layout level is inherited by every page that
  // does not override it, which would point those pages at the home page. Each page sets its own via pageMetadata().
  // Fallback social card for routes without their own metadata (for example the 404 page).
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.fullName,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "health",
  appLinks: {
    ios: { app_store_id: siteConfig.appStoreId, app_name: siteConfig.fullName, url: siteConfig.appStoreUrl },
    ...(siteConfig.playListingLive
      ? { android: { package: siteConfig.playStoreId, app_name: siteConfig.fullName, url: siteConfig.playStoreUrl } }
      : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch the Latin text and heading fonts early, since every page uses both (Plus Jakarta Sans is only a fallback now).
  for (const file of ["/fonts/inter/latin.woff2", "/fonts/space-grotesk/latin.woff2"]) {
    preload(file, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background font-sans text-white antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
        >
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
