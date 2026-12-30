import crypto from "node:crypto";

export type PaymentProvider = "PAYSTACK" | "STRIPE" | "BANK_TRANSFER" | string;

export interface InitializeCheckoutParams {
  provider: PaymentProvider;
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface InitializeCheckoutResult {
  mode: "LIVE" | "MANUAL_FALLBACK";
  authorizationUrl: string | null;
  reference: string;
  message?: string;
}

export async function initializeCheckout({
  provider,
  email,
  amount,
  currency,
  reference,
  callbackUrl,
  metadata,
}: InitializeCheckoutParams): Promise<InitializeCheckoutResult> {
  const minorUnits = Math.round(amount * 100);

  if (provider === "PAYSTACK" && process.env.PAYSTACK_SECRET_KEY) {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: minorUnits,
        currency: currency.toUpperCase(),
        reference,
        ...(callbackUrl ? { callback_url: callbackUrl } : {}),
        ...(metadata ? { metadata } : {}),
      }),
    });

    const data = (await res.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    };

    if (!res.ok || !data.status || !data.data?.authorization_url) {
      throw new Error(data.message || "Paystack checkout initialization failed");
    }

    return {
      mode: "LIVE",
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference || reference,
    };
  }

  if (provider === "STRIPE" && process.env.STRIPE_SECRET_KEY) {
    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("client_reference_id", reference);
    params.set("customer_email", email);
    params.set("line_items[0][price_data][currency]", currency.toLowerCase());
    params.set("line_items[0][price_data][unit_amount]", String(minorUnits));
    params.set(
      "line_items[0][price_data][product_data][name]",
      typeof metadata?.title === "string" && metadata.title.trim()
        ? metadata.title.trim()
        : `Payment ${reference}`
    );
    params.set("line_items[0][quantity]", "1");

    const baseCallback = callbackUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    params.set("success_url", `${baseCallback}${baseCallback.includes("?") ? "&" : "?"}status=success&ref=${encodeURIComponent(reference)}`);
    params.set("cancel_url", `${baseCallback}${baseCallback.includes("?") ? "&" : "?"}status=cancelled&ref=${encodeURIComponent(reference)}`);

    if (metadata) {
      for (const [key, value] of Object.entries(metadata)) {
        if (value !== undefined && value !== null) {
          params.set(`metadata[${key}]`, String(value));
        }
      }
    }

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = (await res.json()) as {
      url?: string;
      error?: { message?: string };
    };

    if (!res.ok || !data.url) {
      throw new Error(data.error?.message || "Stripe checkout initialization failed");
    }

    return {
      mode: "LIVE",
      authorizationUrl: data.url,
      reference,
    };
  }

  return {
    mode: "MANUAL_FALLBACK",
    authorizationUrl: null,
    reference,
    message:
      "Online gateway keys not configured yet; use Direct Bank Transfer or configure PAYSTACK_SECRET_KEY / STRIPE_SECRET_KEY.",
  };
}

export function verifyPaystackSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;

  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;

  let timestamp: string | null = null;
  const signatures: string[] = [];

  for (const part of signatureHeader.split(",")) {
    const [key, value] = part.split("=", 2).map((s) => s.trim());
    if (key === "t" && value) {
      timestamp = value;
    } else if (key === "v1" && value) {
      signatures.push(value);
    }
  }

  if (!timestamp || signatures.length === 0) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");
  const expBuf = Buffer.from(expected, "utf8");

  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
  });
}
