"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

export interface NavServiceGroup {
  categoryName: string;
  pillar: string;
  items: Array<{ slug: string; shortTitle: string; capabilityStatus: string }>;
}

interface SiteHeaderProps {
  brandName: string;
  logoUrl?: string;
  serviceGroups: NavServiceGroup[];
}

export function SiteHeader({ brandName, logoUrl, serviceGroups }: SiteHeaderProps) {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [marketsOpen, setMarketsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMarketsOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#E5E3DC] bg-[#FAF9F6]/92 backdrop-blur-md"
      onMouseLeave={() => {
        setMegaOpen(false);
        setMarketsOpen(false);
      }}
    >
      <div className="mx-auto flex h-[76px] max-w-[1360px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus-visible:rounded" aria-label={`${brandName} Home`}>
          <BrandMark brandName={brandName} logoUrl={logoUrl} />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 lg:flex">
          <div
            className="relative"
            onMouseEnter={() => {
              setMegaOpen(true);
              setMarketsOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className="inline-flex items-center gap-1.5 py-2 text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
            >
              Services
              <ChevronDown className={`h-4 w-4 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
            </button>
          </div>

          <Link
            href="/work"
            className={`text-[0.9375rem] font-medium transition-colors hover:text-[#D94326] ${
              pathname?.startsWith("/work") || pathname?.startsWith("/case-studies")
                ? "text-[#D94326]"
                : "text-[#111214]"
            }`}
          >
            Work
          </Link>

          <div
            className="relative"
            onMouseEnter={() => {
              setMarketsOpen(true);
              setMegaOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setMarketsOpen((v) => !v)}
              aria-expanded={marketsOpen}
              className="inline-flex items-center gap-1.5 py-2 text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
            >
              Markets
              <ChevronDown className={`h-4 w-4 transition-transform ${marketsOpen ? "rotate-180" : ""}`} />
            </button>

            {marketsOpen && (
              <div className="absolute left-0 top-full w-[440px] border border-[#E5E3DC] bg-[#FFFFFF] p-6 shadow-xl">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#767B84]">
                      India Priority Cities
                    </p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {[
                        { label: "Mumbai", href: "/locations/mumbai" },
                        { label: "Bengaluru", href: "/locations/bengaluru" },
                        { label: "Chennai", href: "/locations/chennai" },
                        { label: "Delhi NCR", href: "/locations/delhi-ncr" },
                        { label: "Hyderabad & Pune", href: "/locations" },
                      ].map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMarketsOpen(false)}
                            className="text-[#111214] transition-colors hover:text-[#D94326]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#767B84]">
                      International
                    </p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {[
                        { label: "International Hub", href: "/international" },
                        { label: "United States", href: "/international/usa" },
                        { label: "United Kingdom", href: "/international/uk" },
                        { label: "UAE / Dubai", href: "/international/uae" },
                        { label: "India Market Entry", href: "/services/india-market-entry-marketing" },
                      ].map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMarketsOpen(false)}
                            className="text-[#111214] transition-colors hover:text-[#D94326]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/industries"
            className="text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
          >
            Industries
          </Link>

          <Link
            href="/insights"
            className="text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
          >
            Insights
          </Link>

          <Link
            href="/tools"
            className="text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
          >
            AI Tools
          </Link>

          <Link
            href="/about"
            className="text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
          >
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/request-proposal"
            className="text-sm font-medium text-[#52565E] transition-colors hover:text-[#111214]"
          >
            Request Proposal
          </Link>
          <Link
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-[#111214] px-5 py-2.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#D94326]"
          >
            Book a Strategy Call
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E3DC] bg-white text-[#111214] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop Service Mega Menu */}
      {megaOpen && (
        <div className="hidden border-t border-[#E5E3DC] bg-[#FFFFFF] shadow-2xl lg:block">
          <div className="mx-auto max-w-[1360px] px-8 py-9">
            <div className="grid grid-cols-3 gap-x-10 gap-y-8">
              {serviceGroups.map((group) => (
                <div key={group.categoryName}>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#767B84]">
                    {group.categoryName}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {group.items.map((svc) => (
                      <li key={svc.slug}>
                        <Link
                          href={`/services/${svc.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="group flex items-center justify-between text-[0.9375rem] font-medium text-[#111214] transition-colors hover:text-[#D94326]"
                        >
                          <span>{svc.shortTitle}</span>
                          {svc.capabilityStatus === "PILOT" && (
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#767B84]">
                              Pilot
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[#E5E3DC] pt-5">
              <div className="flex items-center gap-6 text-sm">
                <Link
                  href="/services"
                  onClick={() => setMegaOpen(false)}
                  className="font-semibold text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
                >
                  Explore All Services &amp; AI Capabilities
                </Link>
                <Link
                  href="/tools/website-audit"
                  onClick={() => setMegaOpen(false)}
                  className="text-[#52565E] hover:text-[#111214]"
                >
                  Free Website Marketing Audit
                </Link>
                <Link
                  href="/tools/budget-estimator"
                  onClick={() => setMegaOpen(false)}
                  className="text-[#52565E] hover:text-[#111214]"
                >
                  Marketing Budget Estimator
                </Link>
              </div>
              <Link
                href="/services/india-market-entry-marketing"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#D94326] hover:underline"
              >
                Entering India? Market Entry Services
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E3DC] bg-[#FFFFFF] px-5 py-6 lg:hidden">
          <nav className="space-y-4">
            {[
              { label: "Our Services", href: "/services" },
              { label: "Our Work & Case Studies", href: "/work" },
              { label: "India Locations", href: "/locations" },
              { label: "International Services", href: "/international" },
              { label: "Industries We Serve", href: "/industries" },
              { label: "Insights & Guides", href: "/insights" },
              { label: "Emerging Marketing Glossary", href: "/resources/glossary" },
              { label: "AI Tools (Audit, Budget, Brief)", href: "/tools" },
              { label: "About ConnectKar", href: "/about" },
              { label: "FAQs", href: "/faqs" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block border-b border-[#F3F1EB] pb-2.5 text-base font-medium text-[#111214]"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/book-consultation"
                onClick={() => setMobileOpen(false)}
                className="bg-[#111214] px-5 py-3 text-center text-sm font-medium text-[#FAF9F6]"
              >
                Book a Strategy Call
              </Link>
              <Link
                href="/request-proposal"
                onClick={() => setMobileOpen(false)}
                className="border border-[#111214] px-5 py-3 text-center text-sm font-medium text-[#111214]"
              >
                Request a Proposal
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
