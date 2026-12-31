import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Bootstrapping Aduragbemeee production database...");

  // 1. Admin Users (0906 Technologies Agency Admin + Artist Management)
  const adminEmail = process.env.ADMIN_EMAIL || "admin@0906technologies.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@0906!";
  const artistEmail =
    process.env.ARTIST_MANAGER_EMAIL || "team@aduragbemeesings.com";
  const artistPassword = process.env.ARTIST_MANAGER_PASSWORD || "Artist@2026!";

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "0906 Technologies Admin",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "AGENCY_ADMIN",
    },
  });

  await prisma.adminUser.upsert({
    where: { email: artistEmail },
    update: {},
    create: {
      email: artistEmail,
      name: "Aduragbemeee Management",
      passwordHash: await bcrypt.hash(artistPassword, 10),
      role: "ARTIST_MANAGER",
    },
  });

  // 2. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      artistName: "Aduragbemeee",
      heroTitle: "Intimacy.",
      heroSubtitle:
        "Aduragbemeee leads worship that creates an atmosphere for intimacy with God.",
      heroCtaLabel: "Listen Now",
      announcementText: "",
      announcementLink: "/music",
      showAnnouncement: false,
      spotifyUrl: "https://open.spotify.com",
      appleMusicUrl: "https://music.apple.com",
      youtubeUrl: "https://youtube.com",
      audiomackUrl: "https://audiomack.com",
      instagramUrl: "https://instagram.com",
      bookingEmail: "bookings@aduragbemeesings.com",
      managementName: "0906 Technologies",
    },
  });

  // 3. Default Retainer Subscription
  const renewalDate = new Date();
  renewalDate.setDate(renewalDate.getDate() + 30);

  await prisma.retainerSubscription.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      renewalDate,
    },
  });

  console.log("Production bootstrap complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
