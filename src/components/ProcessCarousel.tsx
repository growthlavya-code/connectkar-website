"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

const PROCESS_SLIDES = [
  {
    step: 1,
    title: "Business Understanding",
    summary:
      "We begin with your commercial unit economics, sales cycle, target markets, and internal goals before recommending any marketing channel.",
    image: "/images/hero-studio.jpg",
    imageAlt: "ConnectKar strategy workspace for business discovery",
    bullets: [
      "Commercial KPI & acquisition cost baseline",
      "Existing website, analytics & CRM ownership audit",
      "Priority market mapping (India metros & international)",
    ],
  },
  {
    step: 2,
    title: "Research & Strategy",
    summary:
      "Category positioning, buyer search intent, competitor white-space, and AI search discoverability mapping translated into a 90-day roadmap.",
    image: "/images/india-global.jpg",
    imageAlt: "Contemporary Indian commercial architecture representing market research",
    bullets: [
      "ICP messaging & value-proposition architecture",
      "Commercial SEO, AEO & GEO keyword cluster mapping",
      "Capital-efficient channel allocation model",
    ],
  },
  {
    step: 3,
    title: "Creative Direction",
    summary:
      "Art-directed brand identity, conversion-focused UX, and campaign creative systems crafted to stand out cleanly across digital touchpoints.",
    image: "/images/brand-identity.jpg",
    imageAlt: "Tactile brand identity stationery and positioning system",
    bullets: [
      "Original visual systems & typography standards",
      "High-converting Next.js landing architectures",
      "Human-governed creative & video production assets",
    ],
  },
  {
    step: 4,
    title: "Campaign Execution",
    summary:
      "Synchronized rollout across technical SEO, AI Search Optimization, Google & Meta paid acquisition, social ecosystems, and WhatsApp/CRM workflows.",
    image: "/images/ai-studio.jpg",
    imageAlt: "Commercial production camera and lighting rig in studio",
    bullets: [
      "Clean server-rendered code, JSON-LD & sitemaps",
      "Structured paid media creative testing sprints",
      "Governed lead qualification & CRM automation",
    ],
  },
  {
    step: 5,
    title: "Measurement & Attribution",
    summary:
      "First-party analytics, server-side Conversions API tracking, and CRM pipeline reporting that clearly distinguishes verified results from estimates.",
    image: "/images/hero-studio.jpg",
    imageAlt: "ConnectKar executive measurement and strategy review",
    bullets: [
      "GA4, Search Console & server-side conversion signals",
      "Lead source, city, country & pipeline attribution",
      "Zero vanity metrics or fabricated performance claims",
    ],
  },
  {
    step: 6,
    title: "Continuous Improvement",
    summary:
      "Disciplined bi-weekly conversion experiments, fresh editorial authority publishing, and quarterly roadmap calibration tied to revenue growth.",
    image: "/images/india-global.jpg",
    imageAlt: "Architectural landmark symbolizing compounding business scale",
    bullets: [
      "Landing page CRO & messaging split tests",
      "AI search visibility & crawl health monitoring",
      "Quarterly executive strategy calibration",
    ],
  },
];

export function ProcessCarousel() {
  const [index, setIndex] = useState(0);
  const slide = PROCESS_SLIDES[index];

  const prev = () => setIndex((i) => (i === 0 ? PROCESS_SLIDES.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === PROCESS_SLIDES.length - 1 ? 0 : i + 1));

  return (
    <div className="relative mt-12 flex items-center justify-center gap-4 lg:gap-8">
      {/* Left Circular Button */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous workflow step"
        className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-[#090B0E] shadow-[0_4px_24px_rgba(0,0,0,0.07)] transition-all hover:bg-[#ADFF1C] lg:flex"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      {/* Main SEOX Process Card */}
      <div className="w-full max-w-[960px] rounded-[12px] bg-white p-6 shadow-[0_4px_40px_rgba(0,0,0,0.08)] sm:p-10">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-5">
            <div className="relative h-60 w-60 overflow-hidden rounded-full border-8 border-[#F4F4F4] shadow-md sm:h-72 sm:w-72">
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                fill
                sizes="300px"
                className="object-cover"
              />
              <div className="absolute bottom-4 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#ADFF1C] font-bold text-[#090B0E] shadow-lg">
                0{slide.step}
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ADFF1C] text-xs font-bold text-[#090B0E]">
                {slide.step}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-[#3D4C5E]">
                Stage {slide.step} of {PROCESS_SLIDES.length}
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[#090B0E] sm:text-3xl">
              {slide.title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[#3D4C5E]">{slide.summary}</p>

            <ul className="mt-6 space-y-3">
              {slide.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm font-medium text-[#090B0E]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#090B0E] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {/* Step Dots + Mobile Nav */}
            <div className="mt-7 flex items-center justify-between border-t border-[#F4F4F4] pt-5">
              <div className="flex items-center gap-2">
                {PROCESS_SLIDES.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Go to step ${s.step}: ${s.title}`}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === index ? "w-8 bg-[#090B0E]" : "w-2.5 bg-[#D4D8DF] hover:bg-[#ADFF1C]"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous step"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F4F4] text-[#090B0E] hover:bg-[#ADFF1C]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next step"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F4F4] text-[#090B0E] hover:bg-[#ADFF1C]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Circular Button */}
      <button
        type="button"
        onClick={next}
        aria-label="Next workflow step"
        className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-[#090B0E] shadow-[0_4px_24px_rgba(0,0,0,0.07)] transition-all hover:bg-[#ADFF1C] lg:flex"
      >
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
