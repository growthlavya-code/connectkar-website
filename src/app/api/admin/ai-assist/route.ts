import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("blog:write");
    const body = await req.json();
    const topic = String(body.topic || body.title || "Digital Marketing Strategy in India").trim();
    const primaryKeyword = String(body.primaryKeyword || topic).trim();

    const services = await prisma.service.findMany({
      where: { published: true },
      select: { slug: true, shortTitle: true, title: true, summary: true },
    });

    const tokens = `${topic} ${primaryKeyword}`.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const matchedLinks = services
      .map((s) => ({
        ...s,
        score: tokens.reduce(
          (acc, t) => (`${s.title} ${s.summary}`.toLowerCase().includes(t) ? acc + 1 : acc),
          0
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const seoTitleSuggestion = `${topic.slice(0, 44)} | ConnectKar Guide`;
    const metaDescriptionSuggestion = `Practical breakdown of ${topic.toLowerCase()} for Indian and international growth leaders—covering strategy, evaluation steps, and measurable execution.`;

    const outlineHtml = `<p><em>[Editorial Draft — Review &amp; verify all claims before publishing. Do not insert unverified statistics.]</em></p>
<h2>Why ${topic} Matters for Growing Businesses</h2>
<p>Summarize the commercial problem your target buyers face today and what changes when they address ${primaryKeyword} systematically.</p>
<h2>Key Strategic Pillars to Evaluate</h2>
<ul><li><strong>Clarity &amp; Positioning:</strong> Align messaging with verified customer objections.</li><li><strong>Technical Foundation:</strong> Ensure fast, crawlable server-rendered experiences.</li><li><strong>Accountable Measurement:</strong> Connect channel output directly to qualified CRM pipeline.</li></ul>
<h2>Implementation Roadmap</h2>
<p>Outline a realistic 30 / 60 / 90-day rollout distinguishing immediate quick wins from compounding organic work.</p>
<h2>Common Mistakes to Avoid</h2>
<p>Highlight realistic pitfalls such as fragmented vendor ownership, vanity metrics, or unverified ranking guarantees.</p>`;

    const suggestedFaqs = [
      {
        question: `How should businesses get started with ${primaryKeyword}?`,
        answer: `Start with a structured diagnostic covering current funnel gaps, technical readiness, and buyer intent before scaling recurring channel spend.`,
      },
      {
        question: `How do you measure success for ${primaryKeyword}?`,
        answer: `Track qualified enquiries, pipeline velocity, and organic or AI search visibility indicators rather than isolated vanity impressions.`,
      },
    ];

    await prisma.aiInteractionLog.create({
      data: {
        feature: "BLOG_ASSISTANT",
        sessionHash: session.email,
        promptSummary: `Assist request for: ${topic.slice(0, 140)}`,
        responseSummary: `Generated outline, meta suggestions, 2 FAQs, and ${matchedLinks.length} internal link recommendations.`,
        estimatedTokens: 320,
      },
    });

    return NextResponse.json({
      editorialNotice:
        "AI-assisted draft template. Never publish invented statistics or citations; editorial approval is required before publishing.",
      seoTitleSuggestion,
      metaDescriptionSuggestion,
      outlineHtml,
      suggestedFaqs,
      internalLinks: matchedLinks.map((s) => ({
        label: s.shortTitle,
        href: `/services/${s.slug}`,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "AI writing assistant unavailable" }, { status: 500 });
  }
}
