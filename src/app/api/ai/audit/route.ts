import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const auditSchema = z.object({
  url: z.string().min(4).max(300),
  email: z.string().email().optional().or(z.literal("")),
});

function isUnsafeHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().trim();
  if (
    h === "localhost" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h === "::1" ||
    h.startsWith("fe80:") ||
    h.startsWith("fc00:") ||
    h.startsWith("fd")
  ) {
    return true;
  }
  const ipv4Match = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export interface AuditFinding {
  category: string;
  check: string;
  status: "PASS" | "WARN" | "FAIL" | "UNAVAILABLE";
  detail: string;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`audit:${ip}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Audit rate limit reached. Please wait a minute before scanning another URL." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = auditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid public website URL (e.g., https://example.com)." }, { status: 400 });
    }

    let rawUrl = parsed.data.url.trim();
    if (!/^https?:\/\//i.test(rawUrl)) {
      rawUrl = `https://${rawUrl}`;
    }

    let target: URL;
    try {
      target = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
    }

    if (target.protocol !== "https:" && target.protocol !== "http:") {
      return NextResponse.json({ error: "Only HTTP and HTTPS public URLs are permitted." }, { status: 400 });
    }

    if (isUnsafeHostname(target.hostname)) {
      return NextResponse.json(
        { error: "Private, internal, or loopback addresses are blocked for security." },
        { status: 400 }
      );
    }

    const findings: AuditFinding[] = [];
    const manualChecklist: string[] = [
      "Real-user Core Web Vitals (CrUX field LCP, INP, CLS) require PageSpeed Insights / Google Search Console verification.",
      "Actual Google & Bing indexation status and crawl errors require authenticated Search Console review.",
      "Conversion rate UX, messaging positioning, and competitive AI Share of Voice require human strategist evaluation.",
      "WCAG 2.2 AA color contrast and keyboard focus audit should be verified manually across key landing pages.",
    ];

    let html = "";
    let statusCode = 0;
    let fetchError = "";
    const started = Date.now();
    let responseHeaders = new Headers();

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(target.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "ConnectKar-AuditBot/1.0 (+https://connectkar.com/tools/website-audit)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
      clearTimeout(timer);
      statusCode = res.status;
      responseHeaders = res.headers;
      const text = await res.text();
      html = text.slice(0, 350_000);
    } catch (e) {
      fetchError = e instanceof Error ? e.message : "Could not reach public URL";
    }

    const ttfbMs = Date.now() - started;

    if (fetchError) {
      findings.push({
        category: "Connectivity",
        check: "Public HTML Fetch",
        status: "UNAVAILABLE",
        detail: `Could not fetch ${target.hostname} directly from our audit scanner (${fetchError}). Some sites restrict automated scanners or outbound access may be unavailable in this sandbox.`,
      });
    } else {
      findings.push({
        category: "Technical SEO",
        check: "HTTPS & HTTP Status",
        status: target.protocol === "https:" && statusCode >= 200 && statusCode < 300 ? "PASS" : "WARN",
        detail: `Responded with HTTP ${statusCode} over ${target.protocol.replace(":", "").toUpperCase()} in ${ttfbMs}ms.`,
      });

      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
      findings.push({
        category: "On-Page SEO",
        check: "Title Tag",
        status: title.length >= 20 && title.length <= 65 ? "PASS" : title ? "WARN" : "FAIL",
        detail: title
          ? `Found (${title.length} chars): "${title.slice(0, 80)}"`
          : "No <title> tag detected in initial HTML.",
      });

      const descMatch = html.match(
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
      );
      const desc = descMatch ? descMatch[1].trim() : "";
      findings.push({
        category: "On-Page SEO",
        check: "Meta Description",
        status: desc.length >= 70 && desc.length <= 165 ? "PASS" : desc ? "WARN" : "FAIL",
        detail: desc
          ? `Found (${desc.length} chars): "${desc.slice(0, 100)}"`
          : "No meta description detected in initial HTML.",
      });

      const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
      findings.push({
        category: "Content Structure",
        check: "H1 Heading Hierarchy",
        status: h1Matches.length === 1 ? "PASS" : "WARN",
        detail:
          h1Matches.length === 1
            ? "Single H1 heading found in server-rendered HTML."
            : `Detected ${h1Matches.length} H1 elements (best practice is 1 clear primary H1).`,
      });

      const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
      findings.push({
        category: "Technical SEO",
        check: "Canonical URL Tag",
        status: hasCanonical ? "PASS" : "WARN",
        detail: hasCanonical
          ? "Canonical link tag present."
          : "No rel='canonical' tag found in initial HTML.",
      });

      const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
      findings.push({
        category: "Mobile Usability",
        check: "Responsive Viewport Meta",
        status: hasViewport ? "PASS" : "FAIL",
        detail: hasViewport
          ? "Viewport meta tag configured for mobile rendering."
          : "Missing responsive viewport meta tag.",
      });

      const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["']/gi) || [];
      findings.push({
        category: "Structured Data & GEO",
        check: "JSON-LD Schema Markup",
        status: jsonLdMatches.length > 0 ? "PASS" : "WARN",
        detail:
          jsonLdMatches.length > 0
            ? `Detected ${jsonLdMatches.length} JSON-LD structured data block(s).`
            : "No JSON-LD structured data detected in initial HTML.",
      });

      const imgs = html.match(/<img\b[^>]*>/gi) || [];
      const imgsMissingAlt = imgs.filter((img) => !/\balt=["'][^"']+["']/i.test(img)).length;
      findings.push({
        category: "Accessibility & Visual SEO",
        check: "Image ALT Attributes",
        status: imgs.length === 0 || imgsMissingAlt === 0 ? "PASS" : "WARN",
        detail:
          imgs.length === 0
            ? "No <img> elements found in initial HTML."
            : `${imgs.length - imgsMissingAlt}/${imgs.length} images include descriptive ALT attributes.`,
      });

      const hasCsp = Boolean(responseHeaders.get("content-security-policy") || responseHeaders.get("x-frame-options"));
      findings.push({
        category: "Security & Trust",
        check: "Security Headers",
        status: hasCsp ? "PASS" : "WARN",
        detail: hasCsp
          ? "Standard browser protection headers present."
          : "Missing X-Frame-Options or Content-Security-Policy header.",
      });

      // Check robots.txt for AI crawler accessibility
      try {
        const robotsRes = await fetch(`${target.origin}/robots.txt`, {
          signal: AbortSignal.timeout(4000),
        });
        if (robotsRes.ok) {
          const rText = await robotsRes.text();
          const hasSitemap = /sitemap:/i.test(rText);
          const blocksOai = /user-agent:\s*oai-searchbot[\s\S]{0,60}disallow:\s*\/(\s|$)/i.test(rText);
          findings.push({
            category: "AI Crawler Access",
            check: "robots.txt & Sitemap Reference",
            status: hasSitemap && !blocksOai ? "PASS" : "WARN",
            detail: `robots.txt reachable. Sitemap declaration: ${hasSitemap ? "Yes" : "Not detected"}. OAI-SearchBot blocked: ${blocksOai ? "Yes" : "No"}.`,
          });
        } else {
          findings.push({
            category: "AI Crawler Access",
            check: "robots.txt",
            status: "WARN",
            detail: `robots.txt returned HTTP ${robotsRes.status}.`,
          });
        }
      } catch {
        findings.push({
          category: "AI Crawler Access",
          check: "robots.txt",
          status: "UNAVAILABLE",
          detail: "Could not inspect robots.txt within timeout.",
        });
      }
    }

    const scoreFor = (cats: string[]) => {
      const subset = findings.filter((f) => cats.includes(f.category) && f.status !== "UNAVAILABLE");
      if (!subset.length) return 0;
      const pts = subset.reduce((acc, f) => acc + (f.status === "PASS" ? 100 : f.status === "WARN" ? 60 : 20), 0);
      return Math.round(pts / subset.length);
    };

    const scoreTechnical = scoreFor(["Technical SEO", "Mobile Usability", "Security & Trust"]);
    const scoreOnPage = scoreFor(["On-Page SEO", "Content Structure", "Accessibility & Visual SEO"]);
    const scoreAiReadiness = scoreFor(["Structured Data & GEO", "AI Crawler Access"]);

    const saved = await prisma.websiteAuditRun.create({
      data: {
        targetUrl: target.toString(),
        domain: target.hostname,
        status: fetchError ? "PARTIAL_UNREACHABLE" : "COMPLETED",
        scoreTechnical,
        scoreOnPage,
        scoreAiReadiness,
        findingsJson: JSON.stringify(findings),
        manualChecklistJson: JSON.stringify(manualChecklist),
        requesterEmail: parsed.data.email || "",
      },
    });

    return NextResponse.json({
      id: saved.id,
      targetUrl: target.toString(),
      domain: target.hostname,
      status: saved.status,
      scores: {
        technical: scoreTechnical,
        onPage: scoreOnPage,
        aiReadiness: scoreAiReadiness,
      },
      findings,
      manualChecklist,
    });
  } catch {
    return NextResponse.json({ error: "Audit failed unexpectedly." }, { status: 500 });
  }
}
