import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { safeJsonParse, slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminPermission("crm:read");
    const [stages, leads, clients, rules] = await Promise.all([
      prisma.pipelineStage.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.client.findMany({ include: { projects: true }, orderBy: { createdAt: "desc" } }),
      prisma.crmAutomationRule.findMany({ orderBy: { createdAt: "asc" } }),
    ]);

    // Real calculated CRM analytics (never fabricated)
    const bySource: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    const byCity: Record<string, number> = {};
    const byStage: Record<string, { count: number; valueInr: number }> = {};
    const byService: Record<string, { count: number; valueInr: number }> = {};

    for (const l of leads) {
      const src = l.leadSource || "Direct";
      bySource[src] = (bySource[src] || 0) + 1;
      const ctry = l.country || "Unknown";
      byCountry[ctry] = (byCountry[ctry] || 0) + 1;
      if (l.city) byCity[l.city] = (byCity[l.city] || 0) + 1;
      if (!byStage[l.stageSlug]) byStage[l.stageSlug] = { count: 0, valueInr: 0 };
      byStage[l.stageSlug].count += 1;
      byStage[l.stageSlug].valueInr += l.estimatedValueInr;

      const svcs = safeJsonParse<string[]>(l.requiredServicesJson, []);
      for (const s of svcs) {
        if (!byService[s]) byService[s] = { count: 0, valueInr: 0 };
        byService[s].count += 1;
        byService[s].valueInr += l.estimatedValueInr;
      }
    }

    const total = leads.length;
    const converted = leads.filter((l) => ["converted", "client-onboarding"].includes(l.stageSlug)).length;
    const lost = leads.filter((l) => l.stageSlug === "lost").length;
    const qualified = leads.filter((l) =>
      ["qualified", "meeting-scheduled", "proposal-sent", "negotiation", "converted", "client-onboarding"].includes(
        l.stageSlug
      )
    ).length;
    const pipelineValueInr = leads
      .filter((l) => l.stageSlug !== "lost")
      .reduce((acc, l) => acc + l.estimatedValueInr, 0);

    return NextResponse.json({
      stages,
      clients,
      rules,
      reports: {
        totalLeads: total,
        qualifiedLeads: qualified,
        convertedLeads: converted,
        lostLeads: lost,
        conversionRate: total ? Number(((converted / total) * 100).toFixed(1)) : 0,
        pipelineValueInr,
        bySource,
        byCountry,
        byCity,
        byStage,
        byService,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load CRM data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("crm:write");
    const body = await req.json();

    if (body.kind === "stage") {
      const slug = slugify(body.name);
      const count = await prisma.pipelineStage.count();
      const stage = await prisma.pipelineStage.create({
        data: {
          slug,
          name: body.name,
          color: body.color || "#52565E",
          sortOrder: count + 1,
          isDefault: false,
        },
      });
      return NextResponse.json({ stage }, { status: 201 });
    }

    if (body.kind === "client") {
      const client = await prisma.client.create({
        data: {
          companyName: body.companyName,
          primaryContactName: body.primaryContactName,
          email: body.email,
          phone: body.phone || "",
          country: body.country || "India",
          city: body.city || "",
          industry: body.industry || "",
          website: body.website || "",
          accountManager: body.accountManager || session.email,
          status: body.status || "ONBOARDING",
          totalContractValueInr: Number(body.totalContractValueInr) || 0,
          paymentStatus: body.paymentStatus || "PENDING",
          notes: body.notes || "",
        },
      });
      await recordAuditLog({
        session,
        action: "CREATE",
        entityType: "CLIENT",
        entityId: client.id,
        summary: `Added client account ${client.companyName}`,
      });
      return NextResponse.json({ client }, { status: 201 });
    }

    if (body.kind === "automation") {
      const rule = await prisma.crmAutomationRule.create({
        data: {
          name: body.name,
          trigger: body.trigger,
          action: body.action,
          templateBody: body.templateBody || "",
          channel: body.channel || "EMAIL",
          enabled: Boolean(body.enabled),
          requiresConsent: body.requiresConsent !== false,
        },
      });
      return NextResponse.json({ rule }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown CRM kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "CRM save failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdminPermission("crm:write");
    const body = await req.json();

    if (body.kind === "automation") {
      const updated = await prisma.crmAutomationRule.update({
        where: { id: body.id },
        data: { enabled: Boolean(body.enabled) },
      });
      return NextResponse.json({ rule: updated });
    }

    if (body.kind === "client") {
      const updated = await prisma.client.update({
        where: { id: body.id },
        data: {
          status: body.status,
          paymentStatus: body.paymentStatus,
          totalContractValueInr:
            body.totalContractValueInr !== undefined ? Number(body.totalContractValueInr) : undefined,
          notes: body.notes,
        },
      });
      return NextResponse.json({ client: updated });
    }

    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
