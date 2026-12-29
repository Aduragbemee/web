import React from "react";
import { SectionHeading } from "@/components/ui/MotionPrimitives";

export const metadata = {
  title: "Cookie Policy | Aduragbemeee",
};

export default function CookiesPage() {
  return (
    <div className="pt-36 pb-28 px-6 sm:px-10 max-w-4xl mx-auto">
      <SectionHeading
        eyebrow="Legal & Compliance"
        title="Cookie Policy"
        subtitle="Last updated: December 2026 · Aduragbemeee (Minister Aduragbemi Adekoya)"
      />

      <div className="mt-12 space-y-8 text-sm sm:text-base text-bone/80 leading-relaxed">
        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            1. Essential Cookies
          </h2>
          <p>
            We use strictly necessary cookies to ensure core site security,
            session integrity, and form protection. These cannot be disabled as
            the platform cannot function securely without them.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            2. Functional &amp; Preference Storage
          </h2>
          <p>
            We use lightweight browser storage to remember your cookie consent
            choice and whether you have dismissed the release launch
            notification during your session.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            3. Managing Your Preferences
          </h2>
          <p>
            You can clear or restrict cookies at any time through your browser
            settings. For questions regarding privacy or cookies, email{" "}
            <a
              href="mailto:bookings@aduragbemeesings.com"
              className="text-lemon hover:underline"
            >
              bookings@aduragbemeesings.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
