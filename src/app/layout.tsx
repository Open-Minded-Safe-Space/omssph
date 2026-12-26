import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import { Alata, Geist_Mono, Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const alata = Alata({
  variable: "--font-alata",
  subsets: ["latin"],
  weight: "400",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Canonical / social base URL for metadata (OG images, canonical links).
// Set NEXT_PUBLIC_SITE_URL to the production origin; dev falls back to localhost.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const HOME_TITLE = "OMSSPH — Open-Minded Safe Space";
const SITE_DESCRIPTION =
  "OMSS is an adults-only community for flirty banter, playful events, and open-minded connections. Respect boundaries, keep it consensual, and make yourself at home.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s | OMSSPH",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "OMSS",
    "OMSSPH",
    "open-minded",
    "safe space",
    "adults-only community",
    "discord server",
    "flirty banter",
    "playful events",
    "open-minded connections",
  ],
  authors: [{ name: "OMSS PH Community" }],
  creator: "OMSS PH Community",
  publisher: "OMSS PH Community",
  category: "community",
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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "OMSSPH",
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/img/logo.png",
        width: 1254,
        height: 1254,
        alt: "Open-Minded Safe Space (OMSSPH) logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/img/logo.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/img/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", alata.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
