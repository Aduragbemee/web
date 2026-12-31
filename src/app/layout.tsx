import type { Metadata } from "next";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { AudioPlayerProvider } from "@/context/AudioPlayerContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PersistentAudioBar } from "@/components/player/PersistentAudioBar";
import { LaunchNotification } from "@/components/ui/LaunchNotification";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { SitePreloader } from "@/components/ui/SitePreloader";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { LiveSupportWidget } from "@/components/support/LiveSupportWidget";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://aduragbemeesings.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aduragbemeee | Minister Aduragbemi Adekoya — Official Worship Ministry",
    template: "%s | Aduragbemeee",
  },
  description:
    "Aduragbemeee (Minister Aduragbemi Adekoya) leads worship that creates an atmosphere for intimacy with God. Official music, live ministrations, gatherings, bookings, and ministry.",
  keywords: [
    "Aduragbemeee",
    "Minister Aduragbemi Adekoya",
    "Gospel Artist",
    "Nigerian Gospel Music",
    "Worship Leader",
    "Live Worship",
  ],
  authors: [{ name: "Minister Aduragbemi Adekoya" }],
  creator: "0906 Technologies",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Aduragbemeee",
    title: "Aduragbemeee | Minister Aduragbemi Adekoya",
    description:
      "Aduragbemeee leads worship that creates an atmosphere for intimacy with God.",
    images: [
      {
        url: "/images/hero-stage.jpg",
        width: 1200,
        height: 630,
        alt: "Aduragbemeee — Minister Aduragbemi Adekoya",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aduragbemeee | Minister Aduragbemi Adekoya",
    description:
      "Aduragbemeee leads worship that creates an atmosphere for intimacy with God.",
    images: ["/images/hero-stage.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let settings = null;
  try {
    settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });
  } catch {
    // fallback
  }

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Manrope:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "MusicGroup",
              name: "Aduragbemeee",
              alternateName: "Minister Aduragbemi Adekoya",
              genre: ["Gospel", "Contemporary Worship"],
              url: siteUrl,
              image: `${siteUrl}/images/artist-portrait.jpg`,
              description:
                "Aduragbemeee leads worship that creates an atmosphere for intimacy with God.",
              sameAs: [
                settings?.spotifyUrl || "https://open.spotify.com",
                settings?.appleMusicUrl || "https://music.apple.com",
                settings?.youtubeUrl || "https://youtube.com",
                settings?.instagramUrl || "https://instagram.com",
              ],
            }),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=localStorage.getItem('ags_theme_mode')||'system';var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=m==='system'?(d?'dark':'light'):m;document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-ink text-bone antialiased selection:bg-clementine/30 selection:text-bone">
        <ThemeProvider>
          <CurrencyProvider>
            <AudioPlayerProvider>
            <SitePreloader />
            <Navbar artistName="Aduragbemeee" />
          <main className="min-h-screen">{children}</main>
          <Footer
            artistName="Aduragbemeee"
            bookingEmail={
              settings?.bookingEmail || "bookings@aduragbemeesings.com"
            }
            spotifyUrl={settings?.spotifyUrl || "https://open.spotify.com"}
            appleMusicUrl={
              settings?.appleMusicUrl || "https://music.apple.com"
            }
            youtubeUrl={settings?.youtubeUrl || "https://youtube.com"}
            instagramUrl={settings?.instagramUrl || "https://instagram.com"}
          />
          <PersistentAudioBar />
          <LaunchNotification />
            <CookieConsent />
          <LiveSupportWidget />
          <AnalyticsTracker />
          </AudioPlayerProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
