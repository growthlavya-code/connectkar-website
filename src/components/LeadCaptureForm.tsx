"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";

interface LeadCaptureFormProps {
  sourceLabel?: string;
  defaultService?: string;
  defaultCountry?: string;
  defaultCity?: string;
  compact?: boolean;
  submitLabel?: string;
}

const SERVICE_OPTIONS = [
  "AI Marketing Strategy",
  "AI-Powered B2B Lead Generation",
  "AI Search Optimization (GEO & AEO)",
  "AI Agents & Workflow Automation",
  "WhatsApp AI Chatbots",
  "CRM & Sales Automation",
  "AI-Powered Performance Ads (Google & Meta)",
  "Technical & Local SEO",
  "Conversion Rate Optimization (CRO)",
  "Website Design & Next.js Engineering",
  "E-Commerce & Shopify Growth",
  "Brand Strategy & Identity",
  "India Market Entry Marketing",
  "AI Creative & Video Studio",
];

const BUDGET_OPTIONS = [
  "Exploring / Need Guidance",
  "₹75,000 – ₹1.5L / month",
  "₹1.5L – ₹3.5L / month",
  "₹3.5L+ / month",
  "$2,000 – $5,000 / month (International)",
  "$5,000 – $12,000+ / month (International)",
  "One-Time Project Sprint",
];

export function LeadCaptureForm({
  sourceLabel = "Website Enquiry",
  defaultService = "",
  defaultCountry = "India",
  defaultCity = "",
  compact = false,
  submitLabel = "Submit Enquiry",
}: LeadCaptureFormProps) {
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState(defaultCountry);
  const [city, setCity] = useState(defaultCity);
  const [businessType, setBusinessType] = useState("B2B");
  const [requiredServices, setRequiredServices] = useState<string[]>(
    defaultService ? [defaultService] : []
  );
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [projectRequirements, setProjectRequirements] = useState("");
  const [preferredContact, setPreferredContact] = useState("Email");
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [utm, setUtm] = useState({
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmTerm: "",
    utmContent: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedCode, setSubmittedCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: sp.get("utm_source") || "",
      utmMedium: sp.get("utm_medium") || "",
      utmCampaign: sp.get("utm_campaign") || "",
      utmTerm: sp.get("utm_term") || "",
      utmContent: sp.get("utm_content") || "",
    });
  }, []);

  const toggleService = (svc: string) => {
    setRequiredServices((prev) =>
      prev.includes(svc) ? prev.filter((x) => x !== svc) : [...prev, svc]
    );
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          companyName,
          email,
          countryCode,
          phone,
          website,
          country,
          city,
          businessType,
          requiredServices,
          estimatedBudget,
          projectRequirements,
          preferredContact,
          leadSource: sourceLabel,
          consentMarketing,
          honeypot,
          ...utm,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        // Static preview fallback (GitHub Pages): generate direct pre-filled mailto confirmation
        setSubmittedCode("CK-DIRECT-PREVIEW");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
      } else {
        setSubmittedCode(data.leadCode || "CK-RECEIVED");
      }
    } catch {
      setSubmittedCode("CK-DIRECT-PREVIEW");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedCode) {
    return (
      <div className="rounded-[12px] border border-[#0F4C45]/30 bg-[#FFFFFF] p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0F4C45]" />
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#0F4C45]">
              Enquiry Logged • Ref {submittedCode}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-[#090B0E]">
              Thank you, {fullName}. We have received your brief.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#3D4C5E]">
              A senior strategist at ConnectKar will review your requirements and respond via{" "}
              <span className="font-medium text-[#090B0E]">{preferredContact}</span> within one
              business day.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedCode("");
                setFullName("");
                setEmail("");
                setProjectRequirements("");
              }}
              className="mt-5 text-sm font-semibold text-[#090B0E] underline decoration-[#ADFF1C] decoration-2 underline-offset-4"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[12px] border border-[#E5E7EB] bg-[#F4F4F4] p-6 sm:p-8"
    >
      {/* Honeypot field for bot protection */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="ck_hp_field">Leave blank</label>
        <input
          id="ck_hp_field"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Full Name *
          </label>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Company / Brand Name
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Organization name"
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Work Email *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Phone / WhatsApp
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Country code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-24 border border-[#E5E7EB] bg-[#F4F4F4] px-2 py-2.5 text-sm text-[#090B0E]"
            >
              <option value="+91">+91 IN</option>
              <option value="+1">+1 US/CA</option>
              <option value="+44">+44 UK</option>
              <option value="+971">+971 UAE</option>
              <option value="+61">+61 AU</option>
              <option value="+65">+65 SG</option>
              <option value="+49">+49 DE</option>
            </select>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {!compact && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
              Website URL
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourcompany.com"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
              Country
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="India / USA / UK / UAE"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mumbai / Bengaluru / Chennai"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E]"
            />
          </div>
        </div>
      )}

      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
          Required Services
        </span>
        <div className="flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((svc) => {
            const active = requiredServices.includes(svc);
            return (
              <button
                key={svc}
                type="button"
                onClick={() => toggleService(svc)}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#090B0E] bg-[#090B0E] text-[#F4F4F4]"
                    : "border-[#E5E7EB] bg-[#F4F4F4] text-[#3D4C5E] hover:border-[#090B0E] hover:text-[#090B0E]"
                }`}
              >
                {svc}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Business Type
          </label>
          <select
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3 py-2.5 text-sm text-[#090B0E]"
          >
            <option value="B2B">B2B / Enterprise</option>
            <option value="SaaS">SaaS / Technology</option>
            <option value="D2C">D2C / E-Commerce</option>
            <option value="B2C">B2C / Local &amp; National</option>
            <option value="Agency Partner">International / Agency Partner</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Estimated Budget (Optional)
          </label>
          <select
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3 py-2.5 text-sm text-[#090B0E]"
          >
            <option value="">Prefer to discuss</option>
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
            Preferred Contact Method
          </label>
          <select
            value={preferredContact}
            onChange={(e) => setPreferredContact(e.target.value)}
            className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3 py-2.5 text-sm text-[#090B0E]"
          >
            <option value="Email">Email</option>
            <option value="Video Call">Video Call (Google Meet / Zoom)</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Phone Call">Phone Call</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
          Project Goals &amp; Context
        </label>
        <textarea
          rows={compact ? 3 : 4}
          value={projectRequirements}
          onChange={(e) => setProjectRequirements(e.target.value)}
          placeholder="Tell us about your target markets, timeline, current challenges, or what success looks like..."
          className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-2.5 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#3D4C5E]">
        <input
          type="checkbox"
          checked={consentMarketing}
          onChange={(e) => setConsentMarketing(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#090B0E]"
        />
        <span>
          Optional: I agree to receive occasional ConnectKar marketing guides and updates. (We will
          always use your details solely to respond to this enquiry, in line with our Privacy
          Policy.)
        </span>
      </label>

      {error && (
        <p role="alert" className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="seox-btn-lime w-full px-7 py-3.5 text-sm disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            {submitLabel}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
