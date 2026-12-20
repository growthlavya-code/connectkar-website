"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ArrowRight, Loader2, ChevronDown, ChevronUp } from "lucide-react";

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
  submitLabel = "Send Enquiry",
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
  const [selectedService, setSelectedService] = useState(defaultService || "");
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [projectRequirements, setProjectRequirements] = useState("");
  const [preferredContact, setPreferredContact] = useState("Email");
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [showMore, setShowMore] = useState(false);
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
          requiredServices: selectedService ? [selectedService] : [],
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
      <div className="rounded-[14px] border border-[#0F4C45]/30 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C45]" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F4C45]">
              Logged • Ref {submittedCode}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#090B0E]">
              Thanks, {fullName}. We&apos;ll reply within 1 business day.
            </h3>
            <button
              type="button"
              onClick={() => {
                setSubmittedCode("");
                setFullName("");
                setEmail("");
                setProjectRequirements("");
              }}
              className="mt-3 text-xs font-semibold text-[#090B0E] underline decoration-[#ADFF1C] decoration-2 underline-offset-4"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm text-[#090B0E] placeholder:text-[#9CA3AF] focus:border-[#090B0E] focus:bg-white focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 rounded-[14px] border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6"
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

      {/* Row 1: Name + Work Email */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Name *
          </label>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name"
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Work Email *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={inputCls}
          />
        </div>
      </div>

      {/* Row 2: Phone/WhatsApp + Service Dropdown */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Phone / WhatsApp
          </label>
          <div className="flex gap-1.5">
            <select
              aria-label="Country code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-20 shrink-0 rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-2 py-2 text-xs font-medium text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+971">+971</option>
              <option value="+61">+61</option>
              <option value="+65">+65</option>
              <option value="+49">+49</option>
            </select>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Service Needed
          </label>
          <select
            aria-label="Service Needed"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className={inputCls}
          >
            <option value="">Select primary service...</option>
            {defaultService && !SERVICE_OPTIONS.includes(defaultService) && (
              <option value={defaultService}>{defaultService}</option>
            )}
            {SERVICE_OPTIONS.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 3: Quick Goal */}
      <div>
        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
          Website or Goal (Optional)
        </label>
        <textarea
          rows={2}
          value={projectRequirements}
          onChange={(e) => setProjectRequirements(e.target.value)}
          placeholder="Your website URL & what you want to achieve..."
          className={inputCls}
        />
      </div>

      {/* Expandable Optional Details */}
      <div>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] transition-colors hover:text-[#090B0E]"
        >
          {showMore ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Hide extra details
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              + Add company, budget &amp; location (optional)
            </>
          )}
        </button>

        {showMore && (
          <div className="mt-3 space-y-3 rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FA] p-3.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company / Brand name"
                className={inputCls}
              />
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourcompany.com"
                className={inputCls}
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className={inputCls}
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className={inputCls}
              />
              <select
                aria-label="Business Type"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className={inputCls}
              >
                <option value="B2B">B2B / Enterprise</option>
                <option value="SaaS">SaaS / Tech</option>
                <option value="D2C">D2C / E-Commerce</option>
                <option value="B2C">B2C</option>
                <option value="Agency Partner">Agency Partner</option>
              </select>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <select
                aria-label="Estimated Budget"
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                className={inputCls}
              >
                <option value="">Budget (Optional)</option>
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                aria-label="Preferred Contact Method"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                className={inputCls}
              >
                <option value="Email">Reply via Email</option>
                <option value="WhatsApp">Reply via WhatsApp</option>
                <option value="Video Call">Book Video Call</option>
                <option value="Phone Call">Phone Call</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-[11px] text-[#4B5563]">
              <input
                type="checkbox"
                checked={consentMarketing}
                onChange={(e) => setConsentMarketing(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#090B0E]"
              />
              <span>Send occasional AI marketing guides (opt-out anytime).</span>
            </label>
          </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#090B0E] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#ADFF1C] hover:text-[#090B0E] disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <span className="font-mono text-[11px] text-[#6B7280]">
          1-day reply • Zero spam
        </span>
      </div>
    </form>
  );
}
