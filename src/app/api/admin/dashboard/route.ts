import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/auth";
import { runInternalSeoAudit } from "@/lib/seo-audit";

export async function GET() {
  try {
    const session = await requireAdminPermission("dashboard:view");

    const [
      leads,
      clients,
      services,
      posts,
      locations,
      markets,
      caseStudies,
      audits,
      aiLogs,
      recentActivity,
      seoAudit,
    ] = await Promise.all([
      prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.client.findMany({ include: { projects: true } }),
      prisma.service.findMany(),
      prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } }),
      prisma.location.findMany(),
      prisma.internationalMarket.findMany(),
      prisma.caseStudy.findMany(),
      prisma.websiteAuditRun.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.aiInteractionLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
      runInternalSeoAudit(),
    ]);

    const openPipelineValue = leads
      .filter((l) => !["lost", "converted"].includes(l.stageSlug))
      .reduce((acc, l) => acc + l.estimatedValueInr, 0);

    const convertedCount = leads.filter((l) =>
      ["converted", "client-onboarding"].includes(l.stageSlug)
    ).length;

    const conversionRate = leads.length
      ? Number(((convertedCount / leads.length) * 100).toFixed(1))
      : 0;

    return NextResponse.json({
      user: session,
      metrics: {
        totalLeads: leads.length,
        newLeads: leads.filter((l) => l.stageSlug === "new-lead").length,
        qualifiedLeads: leads.filter((l) =>
          ["qualified", "meeting-scheduled", "proposal-sent", "negotiation"].includes(l.stageSlug)
        ).length,
        convertedLeads: convertedCount,
        conversionRate,
        openPipelineValueInr: openPipelineValue,
        activeClients: clients.filter((c) => c.status === "ACTIVE").length,
        publishedServices: services.filter((s) => s.published).length,
        publishedPosts: posts.filter((p) => p.status === "PUBLISHED").length,
        draftPosts: posts.filter((p) => p.status !== "PUBLISHED" && p.status !== "ARCHIVED").length,
        publishedLocations: locations.filter((l) => l.published).length,
        publishedInternational: markets.filter((m) => m.published).length,
        caseStudiesCount: caseStudies.length,
        seoHealthScore: seoAudit.score,
        seoErrorCount: seoAudit.counts.errors,
        aiInteractionsCount: aiLogs.length,
        aiEstimatedTokens: aiLogs.reduce((acc, x) => acc + x.estimatedTokens, 0),
      },
      recentLeads: leads.slice(0, 6),
      recentPosts: posts.slice(0, 5),
      recentAudits: audits,
      recentActivity,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
