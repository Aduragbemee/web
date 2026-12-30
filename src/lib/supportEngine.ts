import { prisma } from "@/lib/prisma";

export interface ConciergeResponse {
  reply: string;
  topic: "GENERAL" | "BOOKINGS" | "STORE" | "PARTNERSHIP" | "PRAYER";
  escalateToHuman: boolean;
}

export async function generateConciergeReply(
  userMessage: string
): Promise<ConciergeResponse> {
  const msg = userMessage.trim();
  const lower = msg.toLowerCase();

  // 1. Live Store Order Lookup (e.g. AGS-ORD-2026-1234)
  const orderMatch = msg.match(/AGS-ORD-\d{4}-\d{4}/i);
  if (orderMatch) {
    const code = orderMatch[0].toUpperCase();
    const order = await prisma.storeOrder.findUnique({
      where: { orderNumber: code },
      include: { items: true },
    });
    if (order) {
      return {
        topic: "STORE",
        escalateToHuman: false,
        reply: `Order ${order.orderNumber} is currently marked as ${order.status}. Total: ${order.totalAmount.toFixed(
          2
        )} (${order.items.length} item${
          order.items.length === 1 ? "" : "s"
        } shipping to ${order.city}, ${order.country}). If you need delivery assistance, type "speak to management".`,
      };
    }
    return {
      topic: "STORE",
      escalateToHuman: false,
      reply: `I couldn't find an order with reference ${code}. Please double-check the code or type "speak to management" for help from our store desk.`,
    };
  }

  // 2. Live Booking Reference Lookup (e.g. AGS-2026-1234)
  const bookingMatch = msg.match(/AGS-\d{4}-\d{4}/i);
  if (bookingMatch) {
    const code = bookingMatch[0].toUpperCase();
    const booking = await prisma.booking.findUnique({
      where: { referenceCode: code },
    });
    if (booking) {
      return {
        topic: "BOOKINGS",
        escalateToHuman: false,
        reply: `Booking inquiry ${booking.referenceCode} for ${booking.organizationName} (${booking.city}, ${booking.country} on ${booking.eventDate}) is currently ${booking.status}. Our management desk responds within 48–72 hours.`,
      };
    }
  }

  // 3. Human Escalation Request
  if (
    /(human|agent|person|representative|management|manager|real person|live support|talk to someone|speak to)/i.test(
      lower
    )
  ) {
    return {
      topic: "GENERAL",
      escalateToHuman: true,
      reply:
        "I have connected your conversation to our live management desk (0906 Technologies / Aduragbemeee Team). An agent will reply right here shortly—feel free to share your email if you'd also like a follow-up.",
    };
  }

  // 4. Ministration Bookings
  if (/(book|invite|ministration|concert|church|event|schedule|fee)/i.test(lower)) {
    return {
      topic: "BOOKINGS",
      escalateToHuman: false,
      reply:
        "To invite Minister Aduragbemi Adekoya for a church service, worship night, or conference, please submit your event details on our official Booking Portal at /bookings. Our management desk reviews every invitation within 48–72 hours.",
    };
  }

  // 5. Store, Merch & Shipping
  if (/(store|merch|hoodie|vinyl|order|shipping|paystack|naira|ngn|price)/i.test(lower)) {
    return {
      topic: "STORE",
      escalateToHuman: false,
      reply:
        "You can browse official editions and apparel at /store. We support NGN (₦), USD ($), GBP (£), and EUR (€) with Paystack, Direct Bank Transfer, and International Cards. You can also paste an order reference (e.g. AGS-ORD-2026-XXXX) here to check its live status.",
    };
  }

  // 6. Partnership & Sponsorship
  if (/(partner|sponsor|give|giving|sow|donate|donation|seed)/i.test(lower)) {
    return {
      topic: "PARTNERSHIP",
      escalateToHuman: false,
      reply:
        "Thank you for your heart to partner with Aduragbemeee Ministries. You can sow willingly (monthly or one-time) in NGN, USD, GBP, or EUR via the Partnership section on /store or the Sponsorship section on the Home page.",
    };
  }

  // 7. Prayer & Devotionals
  if (/(pray|prayer|testimony|devotional|intercede)/i.test(lower)) {
    return {
      topic: "PRAYER",
      escalateToHuman: false,
      reply:
        "Our intercession team would be honored to stand in prayer with you. You can submit a confidential prayer request or share a testimony anytime at /ministry.",
    };
  }

  // 8. Music, Videos & Gatherings (live DB check)
  if (/(music|song|album|listen|video|youtube|spotify|gathering|tour)/i.test(lower)) {
    const [latestRelease, nextEvent] = await Promise.all([
      prisma.release.findFirst({ orderBy: { createdAt: "desc" } }),
      prisma.event.findFirst({
        where: { date: { gte: new Date() } },
        orderBy: { date: "asc" },
      }),
    ]);

    const releaseNote = latestRelease
      ? `Latest release: "${latestRelease.title}" (${latestRelease.releaseYear}) on /music.`
      : "Explore official music on /music and live worship recordings on /videos.";
    const eventNote = nextEvent
      ? ` Next gathering: ${nextEvent.title} in ${nextEvent.city}, ${nextEvent.country}.`
      : " Upcoming gatherings are listed at /events.";

    return {
      topic: "GENERAL",
      escalateToHuman: false,
      reply: `${releaseNote}${eventNote}`,
    };
  }

  // 9. Optional Live Gemini AI Enhancement (when GEMINI_API_KEY is configured)
  if (process.env.GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are the calm, solemn, warm live support concierge for Minister Aduragbemi Adekoya (Aduragbemeee). Keep answers concise (2-3 sentences), reverent, no exclamation marks. Guide visitors to /bookings, /music, /videos, /events, /store, /ministry, or /contact. Visitor asked: "${msg}"`,
                  },
                ],
              },
            ],
          }),
        }
      );
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return {
          topic: "GENERAL",
          escalateToHuman: false,
          reply: text.trim(),
        };
      }
    } catch {
      // fall back cleanly
    }
  }

  // Default calm concierge response
  return {
    topic: "GENERAL",
    escalateToHuman: false,
    reply:
      "Peace to you. I can help with ministration bookings (/bookings), music & gatherings (/music, /events), store orders (/store), ministry partnership, or prayer requests (/ministry). You can also type 'speak to management' to connect with a live team member.",
  };
}
