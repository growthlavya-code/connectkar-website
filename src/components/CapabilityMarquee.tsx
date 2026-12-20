import React from "react";
import { SeoxSparkIcon } from "./BrandMark";

const ROW_1 = [
  "AI Lead Generation",
  "GEO & AEO Search",
  "WhatsApp AI Chatbots",
  "Custom AI Agents",
  "Performance Marketing",
  "Next.js Engineering",
  "AI Creative Studio",
  "CRM Automation",
];

const ROW_2 = [
  "Mumbai",
  "Bengaluru",
  "Chennai",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
  "United States",
  "United Kingdom",
  "UAE / Dubai",
  "Singapore",
  "India Market Entry",
];

export function CapabilityMarquee() {
  return (
    <div className="overflow-hidden border-y border-white/10 bg-[#090B0E] py-6 text-white">
      {/* Row 1 — AI Capabilities */}
      <div className="relative overflow-hidden">
        <div className="ck-marquee-track items-center gap-4">
          {[...ROW_1, ...ROW_1].map((item, idx) => (
            <span
              key={`r1-${idx}`}
              className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white"
            >
              <SeoxSparkIcon className="h-3 w-3 text-[#ADFF1C]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Row 2 — Served India & Global Markets */}
      <div className="relative mt-3 overflow-hidden">
        <div className="ck-marquee-track-reverse items-center gap-3">
          {[...ROW_2, ...ROW_2].map((item, idx) => (
            <span
              key={`r2-${idx}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#090B0E]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#155FFF]" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
