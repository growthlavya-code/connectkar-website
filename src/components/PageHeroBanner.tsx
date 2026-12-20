import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs";
import { SeoxSparkIcon } from "./BrandMark";
import { assetPath } from "@/lib/visuals";

interface PageHeroBannerProps {
  crumbs: Array<{ name: string; path: string }>;
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: string;
  image?: string;
  imageAlt?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  metaPills?: string[];
}

export function PageHeroBanner({
  crumbs,
  eyebrow,
  title,
  subtitle,
  badge,
  image,
  imageAlt,
  primaryCta,
  secondaryCta,
  metaPills,
}: PageHeroBannerProps) {
  return (
    <section className="seox-dark-canvas relative overflow-hidden py-14 text-white lg:py-20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <Breadcrumbs items={crumbs} dark />

        <div className={`grid items-center gap-10 ${image ? "lg:grid-cols-12" : ""}`}>
          <div className={image ? "lg:col-span-7" : "max-w-3xl"}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#ADFF1C]" />
                {eyebrow}
              </span>
              {badge && (
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                  {badge}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                {subtitle}
              </p>
            )}

            {metaPills && metaPills.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {metaPills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/85"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            )}

            {(primaryCta || secondaryCta) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {primaryCta && (
                  <Link href={primaryCta.href} className="seox-btn-lime px-6 py-3 text-sm">
                    {primaryCta.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
                  >
                    {secondaryCta.label}
                  </Link>
                )}
              </div>
            )}
          </div>

          {image && (
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-white/15 bg-[#12151B] shadow-2xl">
                <Image
                  src={assetPath(image)}
                  alt={imageAlt || title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 border-l-2 border-t-2 border-[#ADFF1C]/80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3.5 right-3.5 h-4 w-4 border-b-2 border-r-2 border-[#ADFF1C]/80"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
