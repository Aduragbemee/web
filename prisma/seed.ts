import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding AduragbemeeSings database...");

  // 1. Admin Users (0906 Technologies Agency Admin + Artist Manager)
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
      name: "AduragbemeeSings Management",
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
      artistName: "AduragbemeeSings",
      heroTitle: "Sound of Heaven. Crafted in Worship.",
      heroSubtitle:
        "Contemporary Gospel Minister, Songwriter & Worship Leader carrying an authentic sound of revival, grace, and prophetic praise across the nations.",
      heroCtaLabel: "Listen to Latest Release",
      announcementText:
        "NEW ALBUM 'CROWN OF MERCY (LIVE)' — EXCLUSIVE LISTENING PARTY & WORLDWIDE RELEASE",
      announcementLink: "/listening-party",
      showAnnouncement: true,
      spotifyUrl: "https://open.spotify.com",
      appleMusicUrl: "https://music.apple.com",
      youtubeUrl: "https://youtube.com",
      audiomackUrl: "https://audiomack.com",
      instagramUrl: "https://instagram.com",
      bookingEmail: "bookings@aduragbemeesings.com",
      managementName: "0906 Technologies",
    },
  });

  // 3. Releases & Tracks
  const crownOfMercy = await prisma.release.upsert({
    where: { slug: "crown-of-mercy-live" },
    update: {},
    create: {
      slug: "crown-of-mercy-live",
      title: "Crown of Mercy (Live)",
      type: "ALBUM",
      releaseYear: 2026,
      coverImage: "/images/album-1.svg",
      description:
        "Recorded live in Lagos before 12,000 worshippers, Crown of Mercy is a 10-track symphonic worship journey blending Yoruba liturgical heritage with cinematic contemporary gospel.",
      scriptureRef: "Psalm 103:4 — Who crowns you with lovingkindness and tender mercies.",
      isFeatured: true,
      isPreSave: true,
      preSaveUrl: "https://open.spotify.com",
      spotifyUrl: "https://open.spotify.com",
      appleMusicUrl: "https://music.apple.com",
      youtubeUrl: "https://youtube.com",
      audiomackUrl: "https://audiomack.com",
      tracks: {
        create: [
          {
            trackNumber: 1,
            title: "Crown of Mercy (Overture)",
            duration: "6:14",
            storyNote:
              "Born during a 3 AM prayer watch in Lagos, declaring God's unfailing mercy over every generation.",
            lyrics:
              "You crown my days with mercy / Your glory fills this house / Oba awon oba, we lift our voice to You...",
          },
          {
            trackNumber: 2,
            title: "Oba Mimo (Holy King)",
            duration: "7:42",
            storyNote:
              "A reverent anthem of awe and surrender featuring a 40-voice gospel choir and live brass.",
            lyrics:
              "Oba Mimo, Holy King / Heaven and earth bow before Your throne / Worthy is the Lamb...",
          },
          {
            trackNumber: 3,
            title: "Overflow of Grace",
            duration: "5:28",
            storyNote:
              "Celebratory praise celebrating testimonies of restoration and open doors.",
            lyrics:
              "Grace upon grace, mercy upon mercy / My cup runs over in Your presence...",
          },
          {
            trackNumber: 4,
            title: "Altar of Fire (Spontaneous)",
            duration: "8:55",
            storyNote:
              "An unscripted prophetic worship moment captured live during the closing altar call.",
            lyrics:
              "Let the fire fall on this altar / Consume us with Your love, Lord...",
          },
        ],
      },
    },
  });

  await prisma.release.upsert({
    where: { slug: "waters-of-shalom" },
    update: {},
    create: {
      slug: "waters-of-shalom",
      title: "Waters of Shalom",
      type: "EP",
      releaseYear: 2025,
      coverImage: "/images/album-2.svg",
      description:
        "An intimate, deeply meditative 4-track EP crafted for personal devotion, quiet times, and healing moments.",
      scriptureRef: "Psalm 23:2 — He leads me beside the still waters.",
      isFeatured: false,
      spotifyUrl: "https://open.spotify.com",
      appleMusicUrl: "https://music.apple.com",
      youtubeUrl: "https://youtube.com",
      audiomackUrl: "https://audiomack.com",
      tracks: {
        create: [
          {
            trackNumber: 1,
            title: "Still Waters",
            duration: "5:04",
            storyNote: "A prayer of peace in the midst of life's storms.",
          },
          {
            trackNumber: 2,
            title: "Yahweh Nissi (My Banner)",
            duration: "6:19",
            storyNote: "Declaring victory and peace over families and nations.",
          },
          {
            trackNumber: 3,
            title: "Secret Place",
            duration: "5:47",
            storyNote: "Acoustic piano and vocal worship from the secret place.",
          },
        ],
      },
    },
  });

  await prisma.release.upsert({
    where: { slug: "midnight-anthems-acoustic" },
    update: {},
    create: {
      slug: "midnight-anthems-acoustic",
      title: "Midnight Anthems (Acoustic Sessions)",
      type: "LIVE",
      releaseYear: 2024,
      coverImage: "/images/album-3.svg",
      description:
        "Stripped-back grand piano, strings, and raw vocal worship recorded in one continuous take.",
      scriptureRef: "Acts 16:25 — At midnight Paul and Silas were praying and singing hymns to God.",
      isFeatured: false,
      spotifyUrl: "https://open.spotify.com",
      appleMusicUrl: "https://music.apple.com",
      youtubeUrl: "https://youtube.com",
      audiomackUrl: "https://audiomack.com",
      tracks: {
        create: [
          {
            trackNumber: 1,
            title: "Adura Mi (My Prayer)",
            duration: "6:32",
            storyNote: "The signature prayer song that introduced AduragbemeeSings to global audiences.",
          },
          {
            trackNumber: 2,
            title: "Hallelujah Forever",
            duration: "5:18",
            storyNote: "A timeless acoustic hymn of gratitude.",
          },
        ],
      },
    },
  });

  // 4. Listening Party (linked to Crown of Mercy)
  const existingLp = await prisma.listeningParty.findUnique({
    where: { slug: "crown-of-mercy-global-listening" },
  });

  if (!existingLp) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 14);
    futureDate.setHours(20, 0, 0, 0);

    await prisma.listeningParty.create({
      data: {
        slug: "crown-of-mercy-global-listening",
        title: "Crown of Mercy — Global Listening Experience",
        subtitle:
          "An intimate evening of first-listen worship, song stories, live Q&A, and prophetic prayer ahead of the worldwide album release.",
        releaseId: crownOfMercy.id,
        scheduledAt: futureDate,
        status: "UPCOMING",
        coverImage: "/images/live-session.svg",
        streamEmbedUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
        hostMessage:
          "Beloved, I cannot wait to share the stories and scripture behind every song on Crown of Mercy with you live. Reserve your VIP pass below and invite a friend.",
        capacity: 1000,
        messages: {
          create: [
            {
              authorName: "Toluwani A. (Lagos)",
              message: "Counting down the days! Oba Mimo already blessed my spirit from the snippet.",
              type: "COMMENT",
            },
            {
              authorName: "Grace O. (London)",
              message: "Praying for an extraordinary outpouring of God's presence during this launch!",
              type: "PRAYER",
            },
            {
              authorName: "David K. (Houston)",
              message: "Hallelujah! Ready to worship with the global family.",
              type: "AMEN",
            },
          ],
        },
      },
    });
  }

  // 5. Tour & Ministration Events
  const eventCount = await prisma.event.count();
  if (eventCount === 0) {
    await prisma.event.createMany({
      data: [
        {
          title: "Crown of Mercy: Live Album Experience",
          date: new Date("2027-02-14T18:00:00Z"),
          city: "Lagos",
          country: "Nigeria",
          venue: "Eko Convention Centre, Victoria Island",
          category: "CONCERT",
          status: "TICKETS",
          ticketUrl: "/bookings",
          isFeatured: true,
          description: "A historic night of orchestral worship celebrating the release of Crown of Mercy.",
        },
        {
          title: "Sound of Revival — UK Worship Night",
          date: new Date("2027-03-21T19:00:00Z"),
          city: "London",
          country: "United Kingdom",
          venue: "Indigo at The O2",
          category: "INTERNATIONAL",
          status: "TICKETS",
          ticketUrl: "/bookings",
          isFeatured: true,
          description: "An unforgettable evening of prophetic worship and praise in the heart of London.",
        },
        {
          title: "Abuja Atmosphere of Grace",
          date: new Date("2027-04-11T17:30:00Z"),
          city: "Abuja",
          country: "Nigeria",
          venue: "National Ecumenical Centre",
          category: "WORSHIP_NIGHT",
          status: "FREE_RSVP",
          ticketUrl: "/bookings",
          isFeatured: false,
          description: "Open-admission citywide worship gathering with guest ministers.",
        },
        {
          title: "North America Worship Tour — Houston",
          date: new Date("2027-05-09T19:00:00Z"),
          city: "Houston, TX",
          country: "United States",
          venue: "Smart Financial Centre",
          category: "INTERNATIONAL",
          status: "TICKETS",
          ticketUrl: "/bookings",
          isFeatured: true,
          description: "Part of the 2027 Crown of Mercy International Worship Tour.",
        },
        {
          title: "Kingdom Worshippers Conference",
          date: new Date("2027-06-19T18:00:00Z"),
          city: "Toronto",
          country: "Canada",
          venue: "Meridian Hall",
          category: "CONFERENCE",
          status: "SOLD_OUT",
          ticketUrl: "/bookings",
          isFeatured: false,
          description: "Annual gathering of worship leaders, psalmists, and believers.",
        },
      ],
    });
  }

  // 6. Videos
  const videoCount = await prisma.video.count();
  if (videoCount === 0) {
    await prisma.video.createMany({
      data: [
        {
          title: "Oba Mimo (Live at Lagos Worship Arena)",
          youtubeId: "jfKfPfyJRdk",
          category: "LIVE_WORSHIP",
          duration: "7:42",
          venue: "Lagos, Nigeria",
          thumbnail: "/images/live-session.svg",
          isFeatured: true,
        },
        {
          title: "Crown of Mercy — Official Music Video",
          youtubeId: "jfKfPfyJRdk",
          category: "OFFICIAL_VIDEO",
          duration: "6:14",
          venue: "Official Visual",
          thumbnail: "/images/hero-stage.jpg",
          isFeatured: false,
        },
        {
          title: "Adura Mi (Midnight Acoustic Session)",
          youtubeId: "jfKfPfyJRdk",
          category: "SESSION",
          duration: "6:32",
          venue: "Cathedral Studio",
          thumbnail: "/images/album-3.svg",
          isFeatured: false,
        },
        {
          title: "Still Waters — Live Devotional Moment",
          youtubeId: "jfKfPfyJRdk",
          category: "LIVE_WORSHIP",
          duration: "5:04",
          venue: "London, UK",
          thumbnail: "/images/album-2.svg",
          isFeatured: false,
        },
      ],
    });
  }

  // 7. Store Products
  const productCount = await prisma.storeProduct.count();
  if (productCount === 0) {
    await prisma.storeProduct.createMany({
      data: [
        {
          title: "Crown of Mercy Heavyweight Hoodie",
          category: "APPAREL",
          price: 85.0,
          badge: "Limited Edition",
          image: "/images/merch-hoodie.svg",
          description:
            "480gsm obsidian-black luxury cotton fleece with subtle champagne-gold embroidered emblem on chest and sleeve.",
          inStock: true,
        },
        {
          title: "Crown of Mercy — 180g Gold Collector Vinyl",
          category: "MUSIC",
          price: 42.0,
          badge: "Pre-Order",
          image: "/images/album-1.svg",
          description:
            "Gatefold double LP pressed on translucent champagne-gold vinyl with 16-page lyric and scripture booklet.",
          inStock: true,
        },
        {
          title: "Waters of Shalom — Deluxe CD & Booklet",
          category: "MUSIC",
          price: 22.0,
          badge: null,
          image: "/images/album-2.svg",
          description:
            "Physical collector's edition CD featuring full devotional reflections and acoustic bonus track.",
          inStock: true,
        },
        {
          title: "The Sound of the Secret Place (Hardcover Devotional)",
          category: "BOOKS",
          price: 34.0,
          badge: "Bestseller",
          image: "/images/album-3.svg",
          description:
            "40-day worship devotional by AduragbemeeSings on cultivating intimacy, prayer, and prophetic praise.",
          inStock: true,
        },
      ],
    });
  }

  // 8. Sample Bookings & Prayers
  const bookingCount = await prisma.booking.count();
  if (bookingCount === 0) {
    await prisma.booking.create({
      data: {
        referenceCode: "AGS-2026-1042",
        organizationName: "House on the Rock — London",
        contactName: "Pastor Daniel Adeyemi",
        email: "events@hotrlondon.org",
        phone: "+44 20 7946 0912",
        eventType: "Concert / Worship Night",
        eventDate: "2027-07-18",
        city: "London",
        country: "United Kingdom",
        expectedAttendance: "3,500",
        ticketingType: "Free Entry",
        details: "Annual Summer Worship Experience — evening ministration (60 mins).",
        status: "REVIEWING",
        adminNotes: "Checking international flight window with 0906 Technologies tour desk.",
      },
    });
  }

  const prayerCount = await prisma.prayerRequest.count();
  if (prayerCount === 0) {
    await prisma.prayerRequest.createMany({
      data: [
        {
          name: "Chidinma O.",
          category: "TESTIMONY",
          message:
            "Playing 'Still Waters' every night during my recovery brought a peace I cannot explain. Thank you for yielding to God's call.",
          isPublic: true,
        },
        {
          name: "Samuel B.",
          category: "TESTIMONY",
          message:
            "Our entire youth choir in Atlanta learned 'Oba Mimo' and our Sunday service turned into a 2-hour revival!",
          isPublic: true,
        },
      ],
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
