"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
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
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello ConnectKar team, I would like to discuss a marketing or growth project."
  )}`;

  return (
    <footer className="border-t border-[#26282E] bg-[#111214] text-[#FAF9F6]">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark brandName={settings.brandName} logoUrl={settings.logoUrl} inverted />
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-[#B6BAC2]">
              {settings.positioning}
            </p>
            <p className="mt-4 font-mono text-xs text-[#8D929C]">{settings.registeredCity}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/book-consultation"
                className="inline-flex items-center gap-1.5 bg-[#D94326] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B8351C]"
              >
                Book Strategy Call
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#34373F] px-4 py-2.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:border-[#FAF9F6]"
              >
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8D929C]">
                Capabilities
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D2D5DC]">
                <li><Link href="/services/digital-marketing" className="hover:text-white">Digital Marketing</Link></li>
                <li><Link href="/services/brand-strategy" className="hover:text-white">Brand Strategy</Link></li>
                <li><Link href="/services/search-engine-optimization" className="hover:text-white">Technical &amp; Local SEO</Link></li>
                <li><Link href="/services/ai-search-optimization" className="hover:text-white">AI Search (GEO &amp; AEO)</Link></li>
                <li><Link href="/services/performance-marketing" className="hover:text-white">Performance Ads</Link></li>
                <li><Link href="/services/website-design-nextjs" className="hover:text-white">Next.js Engineering</Link></li>
                <li><Link href="/services/ai-agents-automation" className="hover:text-white">AI Agents &amp; CRM</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8D929C]">
                India Markets
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D2D5DC]">
                <li><Link href="/locations/mumbai" className="hover:text-white">Mumbai</Link></li>
                <li><Link href="/locations/bengaluru" className="hover:text-white">Bengaluru</Link></li>
                <li><Link href="/locations/chennai" className="hover:text-white">Chennai</Link></li>
                <li><Link href="/locations/delhi-ncr" className="hover:text-white">Delhi NCR</Link></li>
                <li><Link href="/locations/hyderabad" className="hover:text-white">Hyderabad</Link></li>
                <li><Link href="/locations/pune" className="hover:text-white">Pune</Link></li>
                <li><Link href="/locations" className="text-[#D94326] hover:underline">All Served Cities</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8D929C]">
                International
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D2D5DC]">
                <li><Link href="/international" className="hover:text-white">Global Delivery Hub</Link></li>
                <li><Link href="/international/usa" className="hover:text-white">United States</Link></li>
                <li><Link href="/international/uk" className="hover:text-white">United Kingdom</Link></li>
                <li><Link href="/international/uae" className="hover:text-white">UAE / Dubai</Link></li>
                <li><Link href="/international/australia" className="hover:text-white">Australia</Link></li>
                <li><Link href="/international/singapore" className="hover:text-white">Singapore</Link></li>
                <li>
                  <Link href="/services/india-market-entry-marketing" className="text-[#D94326] hover:underline">
                    India Market Entry
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8D929C]">
                Company &amp; Tools
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D2D5DC]">
                <li><Link href="/about" className="hover:text-white">About ConnectKar</Link></li>
                <li><Link href="/work" className="hover:text-white">Work &amp; Case Studies</Link></li>
                <li><Link href="/insights" className="hover:text-white">Insights &amp; Guides</Link></li>
                <li><Link href="/resources/glossary" className="hover:text-white">Marketing Glossary</Link></li>
                <li><Link href="/tools/website-audit" className="hover:text-white">Website Audit Tool</Link></li>
                <li><Link href="/tools/budget-estimator" className="hover:text-white">Budget Estimator</Link></li>
                <li><Link href="/faqs" className="hover:text-white">FAQs</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[#26282E] pt-8 text-xs text-[#8D929C] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</span>
            <span>{settings.contactEmail}</span>
            <span>{settings.contactPhone}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
            <Link href="/sitemap.xml" className="hover:text-white">XML Sitemap</Link>
            <Link href="/llms.txt" className="hover:text-white">llms.txt</Link>
            <Link href="/admin" className="text-[#B6BAC2] hover:text-white">Admin CMS</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
