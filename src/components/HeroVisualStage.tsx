"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const REELS = [
  {
    id: "01",
    label: "AI Agents & Lead Gen",
    tag: "AI AUTOMATION",
    image: "/images/ai-agents.jpg",
    alt: "Sculptural obsidian glass and aluminum nodes representing ConnectKar AI agents and lead automation",
    href: "/services/ai-lead-generation",
  },
  {
    id: "02",
    label: "AI Search • GEO & AEO",
    tag: "SEARCH DISCOVERY",
    image: "/images/geo-search.jpg",
    alt: "Precision optical glass prisms and cinema lenses refracting light representing GEO and AI search clarity",
    href: "/services/ai-search-optimization",
  },
  {
    id: "03",
    label: "Performance & Creative",
    tag: "STUDIO CRAFT",
    image: "/images/performance-studio.jpg",
    alt: "Minimalist sculpted black and frosted glass studio podiums representing performance creative direction",
    href: "/services/performance-marketing",
  },
];

export function HeroVisualStage() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % REELS.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const current = REELS[active];

  return (
    <div className="relative w-full">
      {/* Main Framed Studio Visual Canvas */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] border border-white/15 bg-[#12151B] shadow-2xl">
        <Image
          src={current.image}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-all duration-700"
        />

        {/* Subtle Dark Vignette for HUD Readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B0E]/85 via-transparent to-[#090B0E]/35" />

        {/* Viewfinder Corner Framing */}
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l-2 border-t-2 border-[#ADFF1C]/80" />
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-5 w-5 border-r-2 border-t-2 border-white/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-white/40" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 border-[#ADFF1C]/80" />

        {/* Top Studio HUD */}
        <div className="absolute left-6 right-6 top-5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-white/85">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E]/75 px-3 py-1 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#ADFF1C]" />
            {current.tag}
          </span>
          <span className="rounded-full bg-[#090B0E]/75 px-3 py-1 text-white/75 backdrop-blur-md">
            {current.id} / 03
          </span>
        </div>

        {/* Bottom Interactive Label + Switcher */}
        <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
          <Link
            href={current.href}
            className="group inline-flex items-center gap-2 text-lg font-semibold text-white hover:text-[#ADFF1C]"
          >
            <span>{current.label}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Showcase visual reel">
            {REELS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={idx === active}
                onClick={() => setActive(idx)}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-all ${
                  idx === active
                    ? "bg-[#ADFF1C] text-[#090B0E]"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                {r.id}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
