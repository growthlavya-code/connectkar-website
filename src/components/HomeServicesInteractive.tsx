"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  "ai-lead-generation",
  "ai-search-optimization",
  "ai-agents-automation",
  "whatsapp-ai-chatbots",
  "performance-marketing",
  "ai-creative-production",
];

function getVisualForService(slug: string): { src: string; alt: string } {
  if (slug.includes("agent") || slug.includes("whatsapp") || slug.includes("crm") || slug.includes("lead")) {
    return {
      src: "/images/ai-agents.jpg",
      alt: "Obsidian glass geometric nodes representing AI automation and lead systems",
    };
  }
  if (slug.includes("search") || slug.includes("seo") || slug.includes("research")) {
    return {
      src: "/images/geo-search.jpg",
      alt: "Precision optical lenses and prisms representing SEO, AEO and GEO clarity",
    };
  }
  if (slug.includes("creative") || slug.includes("video") || slug.includes("social")) {
    return {
      src: "/images/ai-studio.jpg",
      alt: "Commercial film camera and precision studio lighting setup",
    };
  }
  if (slug.includes("brand") || slug.includes("pr") || slug.includes("strategy")) {
    return {
      src: "/images/brand-identity.jpg",
      alt: "Minimalist brand guidelines book and strategy cards",
    };
  }
  if (slug.includes("india") || slug.includes("outsourced")) {
    return {
      src: "/images/india-global.jpg",
      alt: "Contemporary Indian commercial architecture representing global scale",
    };
  }
  return {
    src: "/images/performance-studio.jpg",
    alt: "Sculpted studio lighting podiums representing performance and web engineering",
  };
}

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
      {/* Compact Horizontal Filter Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services">
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "AI_PRIORITY"}
          onClick={() => setActiveId("AI_PRIORITY")}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition-all ${
            activeId === "AI_PRIORITY"
              ? "bg-[#090B0E] text-[#ADFF1C]"
              : "bg-white text-[#3D4C5E] hover:bg-[#ADFF1C] hover:text-[#090B0E]"
          }`}
        >
          ★ Top AI Stack (6)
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
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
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
          className={`rounded-full border border-[#090B0E]/20 px-4 py-2 text-xs font-semibold transition-all ${
            activeId === "ALL_SERVICES"
              ? "bg-[#090B0E] text-[#ADFF1C]"
              : "bg-white text-[#090B0E] hover:bg-[#ADFF1C]"
          }`}
        >
          All ({allServices.length})
        </button>
      </div>

      {/* Graphical Image-First Service Cards (60% Visual / Minimal Punchy Copy) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" role="tabpanel">
        {visibleServices.map((svc, idx) => {
          const visual = getVisualForService(svc.slug);
          return (
            <Link
              key={svc.slug}
              href={`/services/${svc.slug}`}
              className="seox-card-hover group flex flex-col overflow-hidden rounded-[12px] bg-white"
            >
              {/* Tall Graphical Header */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B0E]">
                <Image
                  src={visual.src}
                  alt={visual.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/80 via-[#090B0E]/15 to-transparent" />
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ADFF1C] text-xs font-bold text-[#090B0E]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-[#090B0E]/75 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                    {svc.capabilityStatus}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                  <h3 className="text-lg font-semibold leading-snug text-white group-hover:text-[#ADFF1C]">
                    {svc.shortTitle}
                  </h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Tight 2-line Punchy Caption Only */}
              <div className="p-5">
                <p className="line-clamp-2 text-sm leading-relaxed text-[#3D4C5E]">
                  {svc.summary}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
