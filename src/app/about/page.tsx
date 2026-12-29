import React from "react";
import Link from "next/link";
import { FileText, Mail, Award, Globe, Music } from "lucide-react";
import { FadeIn, SectionHeading } from "@/components/ui/MotionPrimitives";

export default function AboutPage() {
  return (
    <div className="pt-36 pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <FadeIn className="lg:col-span-5">
          <div className="gold-border p-3 bg-[#121216]">
            <img
              src="/images/artist-portrait.jpg"
              alt="AduragbemeeSings Official Portrait"
              className="w-full aspect-[3/4] object-cover"
            />
          </div>
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-7">
          <SectionHeading
            eyebrow="Biography & Ministry"
            title="AduragbemeeSings"
            subtitle="Contemporary Gospel Minister · Songwriter · Worship Leader"
          />
          <div className="mt-8 space-y-5 text-sm sm:text-base text-[#D5D1C8] leading-relaxed">
            <p>
              AduragbemeeSings is a dynamic Nigerian gospel artist, worship
              leader, and songwriter whose ministry is marked by deep spiritual
              authenticity, sonic excellence, and an unmistakable anointing for
              corporate worship.
            </p>
            <p>
              Blending rich indigenous Yoruba liturgical expressions with
              sweeping modern orchestral and contemporary gospel arrangements,
              AduragbemeeSings has ministered across major churches, worship
              conferences, and arenas in Nigeria, the United Kingdom, and North
              America.
            </p>
            <p>
              At the heart of the ministry is a simple mandate: to raise altars
              of prayer and pure worship that draw hearts back to Jesus Christ
              and release healing, hope, and revival across generations.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[#121216] gold-border">
              <Music className="w-5 h-5 text-[#D4AF37]" />
              <p className="mt-3 font-editorial text-2xl text-[#F5F2EB]">
                12M+ Streams
              </p>
              <p className="text-xs text-[#A19E95]">
                Across Spotify, Apple Music &amp; YouTube
              </p>
            </div>
            <div className="p-5 bg-[#121216] gold-border">
              <Globe className="w-5 h-5 text-[#D4AF37]" />
              <p className="mt-3 font-editorial text-2xl text-[#F5F2EB]">
                40+ Cities
              </p>
              <p className="text-xs text-[#A19E95]">
                Lagos, London, Houston, Toronto &amp; more
              </p>
            </div>
            <div className="p-5 bg-[#121216] gold-border">
              <Award className="w-5 h-5 text-[#D4AF37]" />
              <p className="mt-3 font-editorial text-2xl text-[#F5F2EB]">
                Live Worship
              </p>
              <p className="text-xs text-[#A19E95]">
                Full orchestral &amp; acoustic configurations
              </p>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Electronic Press Kit (EPK) */}
      <FadeIn className="mt-24 p-8 sm:p-12 bg-[#121216] gold-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]">
              Media &amp; Event Organizers
            </p>
            <h2 className="mt-1 font-editorial text-4xl text-[#F5F2EB]">
              Electronic Press Kit (EPK)
            </h2>
          </div>
          <Link
            href="/bookings"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#D4AF37] text-[#09090B] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#E8D08B] transition shrink-0"
          >
            <Mail className="w-4 h-4" />
            Request Full Press &amp; Rider Pack
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#A19E95]">
          <div className="p-5 bg-[#09090B] border border-white/10">
            <FileText className="w-5 h-5 text-[#D4AF37] mb-3" />
            <h3 className="text-[#F5F2EB] font-medium mb-2">
              Official Short Bio
            </h3>
            <p className="text-xs leading-relaxed">
              &ldquo;AduragbemeeSings is a contemporary gospel minister and
              worship leader known for prophetic anthems including &lsquo;Oba
              Mimo&rsquo;, &lsquo;Crown of Mercy&rsquo;, and &lsquo;Still
              Waters&rsquo;.&rdquo;
            </p>
          </div>
          <div className="p-5 bg-[#09090B] border border-white/10">
            <FileText className="w-5 h-5 text-[#D4AF37] mb-3" />
            <h3 className="text-[#F5F2EB] font-medium mb-2">
              Technical &amp; Stage Rider
            </h3>
            <p className="text-xs leading-relaxed">
              Supports full 6-piece live band + vocalists (IEM stereo mixes) or
              intimate grand piano + vocal acoustic ministration setups.
            </p>
          </div>
          <div className="p-5 bg-[#09090B] border border-white/10">
            <FileText className="w-5 h-5 text-[#D4AF37] mb-3" />
            <h3 className="text-[#F5F2EB] font-medium mb-2">
              Management &amp; Press Desk
            </h3>
            <p className="text-xs leading-relaxed">
              Bookings: bookings@aduragbemeesings.com
              <br />
              Digital &amp; Platform Management: 0906 Technologies
            </p>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
