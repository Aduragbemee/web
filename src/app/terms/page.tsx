import React from "react";
import { SectionHeading } from "@/components/ui/MotionPrimitives";

export const metadata = {
  title: "Terms of Service | Aduragbemeee",
};

export default function TermsPage() {
  return (
    <div className="pt-36 pb-28 px-6 sm:px-10 max-w-4xl mx-auto">
      <SectionHeading
        eyebrow="Legal & Compliance"
        title="Terms of Service"
        subtitle="Last updated: December 2026 · Aduragbemeee (Minister Aduragbemi Adekoya)"
      />

      <div className="mt-12 space-y-8 text-sm sm:text-base text-bone/80 leading-relaxed">
        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            1. Intellectual Property
          </h2>
          <p>
            All music recordings, lyrics, visual media, photography, and the
            official <em>Aduragbemeee</em> wordmark displayed on this platform
            are the exclusive intellectual property of Minister Aduragbemi
            Adekoya / Aduragbemeee Ministries and may not be reproduced,
            redistributed, or commercially exploited without written permission.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            2. Ministration Bookings &amp; Events
          </h2>
          <p>
            Submitting a booking invitation through our portal constitutes an
            inquiry and does not confirm an engagement until formally approved
            in writing by the management desk. Event schedules and venues are
            subject to change with notice.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            3. Community &amp; Listening Room Conduct
          </h2>
          <p>
            Visitors participating in the Listening Room worship wall or
            submitting testimonies agree to maintain a respectful, reverent
            environment. Management reserves the right to moderate or remove
            inappropriate content.
          </p>
        </section>

        <section>
          <h2 className="font-editorial text-2xl text-bone mb-3">
            4. Store &amp; Digital Orders
          </h2>
          <p>
            Official merchandise, collector vinyl, and devotional editions are
            subject to availability. For order support, contact{" "}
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
