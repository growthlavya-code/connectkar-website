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

export function HomeServicesInteractive({
  categories,
}: {
  categories: InteractiveCategory[];
}) {
  const [activeId, setActiveId] = useState(categories[0]?.id || "");
  const active = categories.find((c) => c.id === activeId) || categories[0];

  if (!active) return null;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Pillar Selector Rail */}
      <div className="space-y-1 lg:col-span-5" role="tablist" aria-label="Service categories">
        {categories.map((cat, idx) => {
          const isSelected = cat.id === active.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(cat.id)}
              className={`group flex w-full items-start justify-between border-b border-[#E5E3DC] py-5 text-left transition-colors ${
                isSelected ? "text-[#111214]" : "text-[#767B84] hover:text-[#111214]"
              }`}
            >
              <div className="flex items-baseline gap-4 pr-4">
                <span
                  className={`font-mono text-xs ${
                    isSelected ? "text-[#D94326]" : "text-[#9CA0A8]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className="block text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                    {cat.name}
                  </span>
                  {isSelected && (
                    <span className="mt-1.5 block text-sm leading-relaxed text-[#52565E]">
                      {cat.description}
                    </span>
                  )}
                </div>
              </div>
              <span
                className={`mt-1 h-2 w-2 shrink-0 rounded-full transition-colors ${
                  isSelected ? "bg-[#D94326]" : "bg-transparent group-hover:bg-[#E5E3DC]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Active Category Details */}
      <div
        role="tabpanel"
        className="border border-[#E5E3DC] bg-[#FFFFFF] p-6 sm:p-10 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D94326]">
              Practice Area
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
              {active.name}
            </h3>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
          >
            All Services
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="divide-y divide-[#E5E3DC]">
          {active.services.map((svc) => (
            <Link
              key={svc.slug}
              href={`/services/${svc.slug}`}
              className="group block py-6 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-lg font-semibold tracking-[-0.015em] text-[#111214] group-hover:text-[#D94326]">
                      {svc.title}
                    </h4>
                    <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#52565E]">
                      {svc.capabilityStatus}
                    </span>
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52565E]">
                    {svc.summary}
                  </p>
                </div>
                <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#9CA0A8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D94326]" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
