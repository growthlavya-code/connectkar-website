"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface SiteFooterProps {
  settings: {
    brandName: string;
    positioning: string;
    logoUrl: string;
    contactEmail: string;
    contactPhone: string;
    whatsappNumber: string;
    registeredCity: string;
  };
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname();
  const [subEmail, setSubEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello ConnectKar team, I would like to discuss a marketing or growth project."
  )}`;

  async function handleQuickSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!subEmail.trim()) return;
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Newsletter Subscriber",
          email: subEmail.trim(),
          leadSource: "Footer Growth Brief Signup",
          consentMarketing: true,
        }),
      });
    } catch {
      // Static host fallback handled cleanly
    }
    setSubscribed(true);
    setSubEmail("");
  }

  return (
    <footer className="seox-dark-canvas text-white">
      {/* SEOX Centered Top CTA / Newsletter Band */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-[1320px] px-5 py-16 text-center sm:px-8 lg:py-20">
          <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-5xl">
            Ready To Grow Your Business With {settings.brandName}?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/75">
            Get actionable SEO, AEO, GEO, and digital acquisition playbooks—or book a direct
            strategy call with our team.
          </p>

          {subscribed ? (
            <p className="mx-auto mt-7 inline-block rounded-full border border-[#ADFF1C]/40 bg-[#ADFF1C]/10 px-6 py-3 text-sm font-medium text-[#ADFF1C]">
              Thank you — you&apos;re subscribed to ConnectKar growth insights.
            </p>
          ) : (
            <form
              onSubmit={handleQuickSubscribe}
              className="mx-auto mt-8 flex max-w-lg flex-col gap-3 rounded-[28px] border border-white/15 bg-white/10 p-2 sm:flex-row sm:rounded-full"
            >
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Enter your work email..."
                aria-label="Work email for growth insights"
                className="flex-1 bg-transparent px-5 py-2.5 text-sm text-white placeholder:text-white/60 focus:outline-none"
              />
              <button type="submit" className="seox-btn-lime px-7 py-3 text-sm">
                Subscribe
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main 4-Column SEOX Footer */}
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark brandName={settings.brandName} logoUrl={settings.logoUrl} inverted />
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/70">
              {settings.positioning}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ConnectKar"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#090B0E] transition-all hover:-translate-y-1 hover:bg-[#ADFF1C]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <Link
                href="/contact"
                aria-label="Email ConnectKar"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#090B0E] transition-all hover:-translate-y-1 hover:bg-[#ADFF1C]"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href="/book-consultation"
                className="seox-btn-lime px-5 py-2.5 text-xs"
              >
                Book Strategy Call
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-lg font-medium text-white">AI-Led Capabilities</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                <li><Link href="/services/ai-marketing-strategy" className="hover:text-[#ADFF1C]">AI Marketing Strategy</Link></li>
                <li><Link href="/services/ai-lead-generation" className="hover:text-[#ADFF1C]">AI B2B Lead Generation</Link></li>
                <li><Link href="/services/ai-search-optimization" className="hover:text-[#ADFF1C]">AI Search (GEO &amp; AEO)</Link></li>
                <li><Link href="/services/ai-agents-automation" className="hover:text-[#ADFF1C]">AI Agents &amp; Workflows</Link></li>
                <li><Link href="/services/whatsapp-ai-chatbots" className="hover:text-[#ADFF1C]">WhatsApp AI Chatbots</Link></li>
                <li><Link href="/services/performance-marketing" className="hover:text-[#ADFF1C]">AI Performance Marketing</Link></li>
                <li><Link href="/services/website-design-nextjs" className="hover:text-[#ADFF1C]">Next.js Web Engineering</Link></li>
                <li><Link href="/services" className="text-[#ADFF1C] hover:underline">View All 24 Services →</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-medium text-white">Markets &amp; Tools</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                <li><Link href="/locations/mumbai" className="hover:text-[#ADFF1C]">Mumbai</Link></li>
                <li><Link href="/locations/bengaluru" className="hover:text-[#ADFF1C]">Bengaluru</Link></li>
                <li><Link href="/locations/chennai" className="hover:text-[#ADFF1C]">Chennai</Link></li>
                <li><Link href="/international" className="hover:text-[#ADFF1C]">International Hub</Link></li>
                <li><Link href="/services/india-market-entry-marketing" className="text-[#ADFF1C] hover:underline">India Market Entry</Link></li>
                <li><Link href="/tools/website-audit" className="hover:text-[#ADFF1C]">Website Audit Tool</Link></li>
                <li><Link href="/tools/budget-estimator" className="hover:text-[#ADFF1C]">Budget Estimator</Link></li>
                <li><Link href="/resources/glossary" className="hover:text-[#ADFF1C]">AI &amp; SEO Glossary</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-lg font-medium text-white">Contact Information</h3>
              <ul className="mt-4 space-y-3.5 text-sm text-white/75">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <span>{settings.contactEmail}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <span>{settings.contactPhone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <span className="text-xs leading-relaxed text-white/65">
                    {settings.registeredCity}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-white/25 pt-7 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-[#ADFF1C]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#ADFF1C]">Terms</Link>
            <Link href="/cookie-policy" className="hover:text-[#ADFF1C]">Cookie Policy</Link>
            <Link href="/sitemap.xml" className="hover:text-[#ADFF1C]">XML Sitemap</Link>
            <Link href="/llms.txt" className="hover:text-[#ADFF1C]">llms.txt</Link>
            <Link href="/admin" className="text-[#ADFF1C] hover:underline">Admin CMS</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
