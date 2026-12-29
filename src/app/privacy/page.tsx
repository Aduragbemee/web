import React from "react";
import { SectionHeading } from "@/components/ui/MotionPrimitives";

export const metadata = {
  title: "Privacy Policy | Aduragbemeee",
};

export default function PrivacyPage() {
  return (
    <div className="pt-36 pb-28 px-6 sm:px-10 max-w-4xl mx-auto">
      <SectionHeading
        eyebrow="Legal & Compliance"
        title="Privacy Policy"
        subtitle="Last updated: December 2026 · Aduragbemeee (Minister Aduragbemi Adekoya)"
      />

      <div className="mt-12 space-y-8 text-sm sm:text-base text-bone/80 leading-relaxed">
        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            1. Information We Collect
          </h2>
          <p>
            When you interact with this platform—such as submitting a
            ministration booking invitation, subscribing to the Inner Circle
            newsletter, reserving a VIP Listening Party pass, or sharing a
            prayer request—we collect only the information you voluntarily
            provide (such as your name, email address, phone number, city, and
            message details).
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            2. How We Use Your Information
          </h2>
          <p>
            Your information is used strictly to respond to booking and press
            inquiries, deliver requested release and gathering updates, issue
            Listening Room passes, and pray over submitted requests. We never
            sell, rent, or trade your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            3. Data Stewardship &amp; Platform Management
          </h2>
          <p>
            This platform is technically engineered and maintained on retainer
            by <strong>0906 Technologies</strong> on behalf of Aduragbemeee
            Ministries. Administrative access is strictly role-restricted and
            audit-logged.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            4. Your Rights (NDPA &amp; GDPR)
          </h2>
          <p>
            You may request access to, correction of, or deletion of your
            personal information at any time by contacting{" "}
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
