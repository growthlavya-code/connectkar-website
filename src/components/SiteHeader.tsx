"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowUpRight, Search } from "lucide-react";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMarketsOpen(false);
        setMobileOpen(false);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-white/10 bg-[#090B0E]/96 shadow-[0_4px_30px_rgba(0,0,0,0.22)] backdrop-blur-md"
          : "border-white/10 bg-[#090B0E]"
      }`}
      onMouseLeave={() => {
        setMegaOpen(false);
        setMarketsOpen(false);
      }}
    >
      <div className="mx-auto flex h-[82px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus-visible:rounded" aria-label={`${brandName} Home`}>
          <BrandMark brandName={brandName} logoUrl={logoUrl} inverted />
        </Link>

        {/* Desktop Navigation — SEOX dark bar with #ADFF1C lime hover */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 lg:flex">
          <Link
            href="/"
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname === "/" ? "text-[#ADFF1C]" : "text-white"
            }`}
          >
            Home
          </Link>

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
              className={`inline-flex items-center gap-1 py-2 text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
                megaOpen || pathname?.startsWith("/services") ? "text-[#ADFF1C]" : "text-white"
              }`}
            >
              Services
              <ChevronDown className={`h-4 w-4 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
            </button>
          </div>

          <Link
            href="/work"
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname?.startsWith("/work") || pathname?.startsWith("/case-studies")
                ? "text-[#ADFF1C]"
                : "text-white"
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
              className={`inline-flex items-center gap-1 py-2 text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
                marketsOpen || pathname?.startsWith("/locations") || pathname?.startsWith("/international")
                  ? "text-[#ADFF1C]"
                  : "text-white"
              }`}
            >
              Markets
              <ChevronDown className={`h-4 w-4 transition-transform ${marketsOpen ? "rotate-180" : ""}`} />
            </button>

            {marketsOpen && (
              <div className="absolute left-0 top-full mt-0 w-[440px] rounded-[10px] border border-white/10 bg-[#12151B] p-6 text-white shadow-2xl">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ADFF1C]">
                      India Priority Cities
                    </p>
                    <ul className="mt-3 space-y-2.5 text-sm">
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
                            className="text-white/80 transition-colors hover:text-[#ADFF1C]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#ADFF1C]">
                      International
                    </p>
                    <ul className="mt-3 space-y-2.5 text-sm">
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
                            className="text-white/80 transition-colors hover:text-[#ADFF1C]"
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
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname?.startsWith("/industries") ? "text-[#ADFF1C]" : "text-white"
            }`}
          >
            Industries
          </Link>

          <Link
            href="/insights"
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname?.startsWith("/insights") ? "text-[#ADFF1C]" : "text-white"
            }`}
          >
            Blogs
          </Link>

          <Link
            href="/tools"
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname?.startsWith("/tools") ? "text-[#ADFF1C]" : "text-white"
            }`}
          >
            AI Tools
          </Link>

          <Link
            href="/about"
            className={`text-[0.95rem] font-medium transition-colors hover:text-[#ADFF1C] ${
              pathname?.startsWith("/about") ? "text-[#ADFF1C]" : "text-white"
            }`}
          >
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3.5 lg:flex">
          <Link
            href="/tools/website-audit"
            aria-label="Free Website Audit"
            title="Website SEO & AI Audit"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
          >
            <Search className="h-4 w-4" />
          </Link>
          <Link
            href="/book-consultation"
            className="seox-btn-lime px-6 py-3 text-sm"
          >
            Contact Us
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop Service Mega Menu — 7 AI & Growth Categories (24 Services) */}
      {megaOpen && (
        <div className="hidden max-h-[78vh] overflow-y-auto border-t border-white/10 bg-[#12151B] text-white shadow-2xl lg:block">
          <div className="mx-auto max-w-[1320px] px-8 py-8">
            <div className="grid grid-cols-4 gap-x-8 gap-y-7">
              {serviceGroups.map((group) => (
                <div key={group.categoryName}>
                  <p className="font-mono text-[11px] uppercase tracking-[0.11em] text-[#ADFF1C]">
                    {group.categoryName}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {group.items.map((svc) => (
                      <li key={svc.slug}>
                        <Link
                          href={`/services/${svc.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="group flex items-center justify-between text-[0.875rem] font-medium text-white/85 transition-colors hover:text-[#ADFF1C]"
                        >
                          <span>{svc.shortTitle}</span>
                          {svc.capabilityStatus === "PILOT" && (
                            <span className="rounded-full border border-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-white/60">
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

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
              <div className="flex items-center gap-6 text-sm">
                <Link
                  href="/services"
                  onClick={() => setMegaOpen(false)}
                  className="font-semibold text-[#ADFF1C] hover:underline"
                >
                  Explore All Services &amp; AI Capabilities →
                </Link>
                <Link
                  href="/tools/website-audit"
                  onClick={() => setMegaOpen(false)}
                  className="text-white/75 hover:text-white"
                >
                  Free Website Audit
                </Link>
                <Link
                  href="/tools/budget-estimator"
                  onClick={() => setMegaOpen(false)}
                  className="text-white/75 hover:text-white"
                >
                  Budget Estimator
                </Link>
              </div>
              <Link
                href="/services/india-market-entry-marketing"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
              >
                Entering India? Market Entry Services
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#090B0E] px-5 py-6 text-white lg:hidden">
          <nav className="space-y-3.5">
            {[
              { label: "Our Services", href: "/services" },
              { label: "Our Work & Case Studies", href: "/work" },
              { label: "India Locations", href: "/locations" },
              { label: "International Services", href: "/international" },
              { label: "Industries We Serve", href: "/industries" },
              { label: "Insights & Blogs", href: "/insights" },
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
                className="block border-b border-white/10 pb-2.5 text-base font-medium text-white/90 hover:text-[#ADFF1C]"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/book-consultation"
                onClick={() => setMobileOpen(false)}
                className="seox-btn-lime px-5 py-3 text-center text-sm"
              >
                Book a Strategy Call
              </Link>
              <Link
                href="/request-proposal"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-white/25 px-5 py-3 text-center text-sm font-medium text-white"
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
