export async function notifyOnCallAgents(payload: {
  conversationId: string;
  topic: string;
  visitorName?: string | null;
  message: string;
}) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const supportUrl = `${siteUrl}/admin/support`;
  const text = `🔔 Live Support Alert (Aduragbemeee)\nTopic: ${payload.topic}\nVisitor: ${
    payload.visitorName || "Guest"
  }\nMessage: "${payload.message.slice(0, 180)}"\nReply now: ${supportUrl}`;

  // 1. Optional Telegram Bot instant mobile push notification
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    try {
      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: process.env.TELEGRAM_CHAT_ID,
            text,
          }),
        }
      );
    } catch (err) {
      console.error("Telegram alert failed:", err);
    }
  }

  // 2. Optional Slack / Discord / WhatsApp Gateway Webhook
  if (process.env.SUPPORT_ALERT_WEBHOOK_URL) {
    try {
      await fetch(process.env.SUPPORT_ALERT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          content: text,
          conversationId: payload.conversationId,
          topic: payload.topic,
          url: supportUrl,
        }),
      });
    } catch (err) {
      console.error("Webhook alert failed:", err);
    }
  }
}
