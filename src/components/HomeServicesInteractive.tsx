"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface InteractiveCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  services: Array<{
    slug: string;
    title: string;
    shortTitle: string;
    summary: string;
    capabilityStatus: string;
  }>;
}

const AI_PRIORITY_SLUGS = [
  "ai-marketing-strategy",
  "ai-lead-generation",
  "ai-search-optimization",
  "ai-agents-automation",
  "whatsapp-ai-chatbots",
  "performance-marketing",
];

export function HomeServicesInteractive({
  categories,
}: {
  categories: InteractiveCategory[];
}) {
  const [activeId, setActiveId] = useState<string>("AI_PRIORITY");

  const allServices = categories.flatMap((c) =>
    c.services.map((s) => ({ ...s, categoryName: c.name }))
  );

  const visibleServices =
    activeId === "AI_PRIORITY"
      ? AI_PRIORITY_SLUGS.map((slug) => allServices.find((s) => s.slug === slug)).filter(
          (x): x is (typeof allServices)[number] => Boolean(x)
        )
      : activeId === "ALL_SERVICES"
      ? allServices
      : (categories.find((c) => c.id === activeId)?.services || []).map((s) => ({
          ...s,
          categoryName: categories.find((c) => c.id === activeId)?.name || "",
        }));

  return (
    <div className="space-y-8">
      {/* Category Pill Tabs — AI-Led Stack First */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services by practice area">
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "AI_PRIORITY"}
          onClick={() => setActiveId("AI_PRIORITY")}
          className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
            activeId === "AI_PRIORITY"
              ? "bg-[#090B0E] text-[#ADFF1C]"
              : "bg-white text-[#3D4C5E] hover:bg-[#ADFF1C] hover:text-[#090B0E]"
          }`}
        >
          ★ AI-Led Growth Stack (Top 6)
        </button>
        {categories.map((cat) => {
          const isSelected = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(cat.id)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                isSelected
                  ? "bg-[#090B0E] text-[#ADFF1C]"
                  : "bg-white text-[#3D4C5E] hover:bg-[#ADFF1C] hover:text-[#090B0E]"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "ALL_SERVICES"}
          onClick={() => setActiveId("ALL_SERVICES")}
          className={`rounded-full border border-[#090B0E]/20 px-5 py-2.5 text-xs font-semibold transition-all ${
            activeId === "ALL_SERVICES"
              ? "bg-[#090B0E] text-[#ADFF1C]"
              : "bg-white text-[#090B0E] hover:bg-[#ADFF1C]"
          }`}
        >
          View All ({allServices.length})
        </button>
      </div>

      {/* SEOX 3x2 White Cards with 34px Numbered Circles Turning #ADFF1C on Hover */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" role="tabpanel">
        {visibleServices.map((svc, idx) => (
          <Link
            key={svc.slug}
            href={`/services/${svc.slug}`}
            className="seox-card-hover group flex flex-col justify-between rounded-[9px] bg-white p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F4F4] text-sm font-bold text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                  {idx + 1}
                </span>
                <span className="rounded-full bg-[#F4F4F4] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3D4C5E]">
                  {svc.capabilityStatus}
                </span>
              </div>

              <h3 className="mt-5 text-[1.25rem] font-semibold leading-snug text-[#090B0E] transition-colors group-hover:text-[#BD3F3D]">
                {svc.title}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-[#3D4C5E]">
                {svc.summary}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#F4F4F4] pt-4 text-xs font-semibold text-[#090B0E]">
              <span>Explore Deliverables</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F4] transition-colors group-hover:bg-[#ADFF1C]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
