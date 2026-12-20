import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getSiteSettings } from "@/lib/seo";
import crypto from "crypto";

const querySchema = z.object({
  message: z.string().min(2).max(800),
  sessionId: z.string().max(80).optional().default("anon"),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-consultant:${ip}`, 25, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded. Please wait a moment." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = querySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }

    const q = parsed.data.message.trim();
    const qLower = q.toLowerCase();

    const [settings, services, locations, markets, faqs] = await Promise.all([
      getSiteSettings(),
      prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
      prisma.location.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
      prisma.internationalMarket.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
      prisma.faqItem.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    ]);

    const tokens = qLower
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const scoreText = (text: string) => {
      const lower = text.toLowerCase();
      return tokens.reduce((acc, tok) => (lower.includes(tok) ? acc + 1 : acc), 0);
    };

    const matchedServices = services
      .map((s) => ({
        s,
        score: scoreText(`${s.title} ${s.shortTitle} ${s.summary} ${s.primaryKeyword} ${s.heroIntro}`),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const matchedLocation = locations.find(
      (l) => qLower.includes(l.city.toLowerCase()) || (l.slug === "bengaluru" && qLower.includes("bangalore"))
    );

    const matchedMarket = markets.find(
      (m) =>
        qLower.includes(m.country.toLowerCase()) ||
        (m.slug === "usa" && (qLower.includes("us ") || qLower.includes("america"))) ||
        (m.slug === "uk" && (qLower.includes("uk") || qLower.includes("london"))) ||
        (m.slug === "uae" && (qLower.includes("uae") || qLower.includes("dubai")))
    );

    const matchedFaq = faqs
      .map((f) => ({ f, score: scoreText(`${f.question} ${f.answer}`) }))
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score)[0];

    let reply = "";
    const suggestedLinks: Array<{ label: string; href: string }> = [];

    if (qLower.includes("price") || qLower.includes("cost") || qLower.includes("budget") || qLower.includes("quote")) {
      reply =
        "I am ConnectKar's AI Marketing Assistant. I cannot invent custom pricing or binding quotes, because final scope depends on your channels, market competitiveness, and deliverables. However, you can explore indicative monthly ranges built from ConnectKar's approved pricing rules using our Interactive Budget Estimator, or request a tailored proposal directly.";
      suggestedLinks.push(
        { label: "Open Budget Estimator", href: "/tools/budget-estimator" },
        { label: "Request a Proposal", href: "/request-proposal" }
      );
    } else if (qLower.includes("guarantee") || qLower.includes("rank #1") || qLower.includes("first page")) {
      reply =
        "ConnectKar does not promise guaranteed search rankings, fixed ROAS, or guaranteed AI citations—search engines and generative platforms are external dynamic systems. Instead, we focus on clean technical architecture, transparent attribution, conversion testing, and verifiable commercial progress.";
      suggestedLinks.push(
        { label: "SEO & Technical Search", href: "/services/search-engine-optimization" },
        { label: "AI Search (GEO & AEO)", href: "/services/ai-search-optimization" }
      );
    } else if (matchedLocation) {
      reply = `ConnectKar serves businesses in ${matchedLocation.city}, ${matchedLocation.state} through a ${matchedLocation.serviceModel.toLowerCase()} delivery model. ${matchedLocation.intro}`;
      suggestedLinks.push(
        { label: `Explore ${matchedLocation.city} Services`, href: `/locations/${matchedLocation.slug}` },
        { label: "Book a Strategy Call", href: "/book-consultation" }
      );
    } else if (matchedMarket) {
      reply = `ConnectKar works with businesses in ${matchedMarket.country} (${matchedMarket.region}). Time-zone coordination: ${matchedMarket.timezoneOverlap} ${matchedMarket.intro}`;
      suggestedLinks.push(
        { label: `${matchedMarket.country} Engagement Model`, href: `/international/${matchedMarket.slug}` },
        { label: "Book a Strategy Call", href: "/book-consultation" }
      );
    } else if (matchedFaq) {
      reply = matchedFaq.f.answer;
      suggestedLinks.push({ label: "Browse All FAQs", href: "/faqs" });
    } else if (matchedServices.length > 0) {
      const list = matchedServices
        .map((m) => `• ${m.s.title} (${m.s.capabilityStatus}): ${m.s.summary}`)
        .join("\n");
      reply = `Based on ConnectKar's approved service catalogue, these capabilities match your enquiry:\n\n${list}\n\nWould you like to build a structured project brief or schedule a strategy consultation with our team?`;
      matchedServices.forEach((m) =>
        suggestedLinks.push({ label: m.s.shortTitle, href: `/services/${m.s.slug}` })
      );
      suggestedLinks.push({ label: "Generate Project Brief", href: "/tools/brief-generator" });
    } else {
      reply = `${settings.brandName} — "${settings.positioning}"\n\nI am an AI assistant grounded in ConnectKar's verified services. I can help you compare services (SEO, GEO/AEO, Brand Strategy, Performance Marketing, Next.js Web Engineering, AI Automation, or India Market Entry), estimate indicative budgets, run a quick website audit, or prepare a project brief for our team.`;
      suggestedLinks.push(
        { label: "Explore All Services", href: "/services" },
        { label: "Website Marketing Audit", href: "/tools/website-audit" },
        { label: "Book a Strategy Call", href: "/book-consultation" }
      );
    }

    const sessionHash = crypto
      .createHash("sha256")
      .update(`${parsed.data.sessionId}:${ip}`)
      .digest("hex")
      .slice(0, 16);

    await prisma.aiInteractionLog.create({
      data: {
        feature: "CONSULTANT",
        sessionHash,
        promptSummary: q.slice(0, 180),
        responseSummary: reply.slice(0, 240),
        estimatedTokens: Math.ceil((q.length + reply.length) / 4),
      },
    });

    return NextResponse.json({
      isAiDisclosure: true,
      reply,
      suggestedLinks,
    });
  } catch {
    return NextResponse.json({ error: "Assistant unavailable right now." }, { status: 500 });
  }
}
