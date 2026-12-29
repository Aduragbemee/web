import type { Metadata } from "next";
import { Playfair_Display, Manrope, Great_Vibes } from "next/font/google";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { AudioPlayerProvider } from "@/context/AudioPlayerContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PersistentAudioBar } from "@/components/player/PersistentAudioBar";
import { LaunchNotification } from "@/components/ui/LaunchNotification";
import { CookieConsent } from "@/components/ui/CookieConsent";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script-wordmark",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aduragbemeee | Minister Aduragbemi Adekoya — Official Worship Ministry",
  description:
    "Aduragbemeee leads worship that creates an atmosphere for intimacy with God. Official music, live ministrations, tour schedule, and ministry.",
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${manrope.variable} ${greatVibes.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=localStorage.getItem('ags_theme_mode')||'system';var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=m==='system'?(d?'dark':'light'):m;document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-ink text-bone antialiased selection:bg-clementine/30 selection:text-bone">
        <ThemeProvider>
          <AudioPlayerProvider>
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
        </AudioPlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
