import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateLeadCode } from "@/lib/utils";
import { requireAdminPermission, recordAuditLog } from "@/lib/auth";

const publicLeadSchema = z.object({
  fullName: z.string().min(2).max(120),
  companyName: z.string().max(150).optional().default(""),
  designation: z.string().max(100).optional().default(""),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional().default(""),
  countryCode: z.string().max(12).optional().default("+91"),
  website: z.string().max(240).optional().default(""),
  country: z.string().max(80).optional().default("India"),
  state: z.string().max(80).optional().default(""),
  city: z.string().max(80).optional().default(""),
  industry: z.string().max(100).optional().default(""),
  businessType: z.string().max(60).optional().default(""),
  requiredServices: z.array(z.string()).optional().default([]),
  estimatedBudget: z.string().max(100).optional().default(""),
  estimatedValueInr: z.number().int().min(0).optional().default(0),
  projectRequirements: z.string().max(4000).optional().default(""),
  preferredContact: z.string().max(40).optional().default("Email"),
  leadSource: z.string().max(80).optional().default("Website Enquiry"),
  campaign: z.string().max(120).optional().default(""),
  utmSource: z.string().max(120).optional().default(""),
  utmMedium: z.string().max(120).optional().default(""),
  utmCampaign: z.string().max(120).optional().default(""),
  utmTerm: z.string().max(120).optional().default(""),
  utmContent: z.string().max(120).optional().default(""),
  consentMarketing: z.boolean().optional().default(false),
  honeypot: z.string().optional().default(""),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`lead:${ip}`, 12, 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = publicLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please verify the required fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Honeypot bot check — silently accept without writing spam
    if (data.honeypot && data.honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true, leadCode: "CK-RECEIVED" });
    }

    const normalizedEmail = data.email.toLowerCase().trim();
    const existingDuplicate = await prisma.lead.findFirst({
      where: { email: normalizedEmail },
      orderBy: { createdAt: "desc" },
    });

    const leadCode = generateLeadCode();
    const lead = await prisma.lead.create({
      data: {
        leadCode,
        fullName: data.fullName.trim(),
        companyName: data.companyName.trim(),
        designation: data.designation.trim(),
        email: normalizedEmail,
        phone: data.phone.trim(),
        countryCode: data.countryCode.trim(),
        website: data.website.trim(),
        country: data.country.trim(),
        state: data.state.trim(),
        city: data.city.trim(),
        industry: data.industry.trim(),
        businessType: data.businessType.trim(),
        requiredServicesJson: JSON.stringify(data.requiredServices),
        estimatedBudget: data.estimatedBudget.trim(),
        estimatedValueInr: data.estimatedValueInr,
        projectRequirements: data.projectRequirements.trim(),
        preferredContact: data.preferredContact.trim(),
        leadSource: data.leadSource.trim(),
        campaign: data.campaign.trim(),
        utmSource: data.utmSource.trim(),
        utmMedium: data.utmMedium.trim(),
        utmCampaign: data.utmCampaign.trim(),
        utmTerm: data.utmTerm.trim(),
        utmContent: data.utmContent.trim(),
        stageSlug: "new-lead",
        consentMarketing: data.consentMarketing,
        consentTimestamp: data.consentMarketing ? new Date() : null,
        duplicateOfId: existingDuplicate?.id ?? null,
      },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: "SYSTEM",
        content: existingDuplicate
          ? `Lead captured via ${data.leadSource}. Potential duplicate of ${existingDuplicate.leadCode} (${existingDuplicate.email}).`
          : `Lead captured via ${data.leadSource}.`,
        actorEmail: "system",
      },
    });

    return NextResponse.json(
      {
        ok: true,
        leadCode: lead.leadCode,
        message: "Your enquiry has been received. Our strategy team will respond within one business day.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Lead submission error:", err);
    return NextResponse.json({ error: "Unable to process enquiry right now." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await requireAdminPermission("crm:read");
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const q = searchParams.get("q")?.trim();
    const format = searchParams.get("format");

    const leads = await prisma.lead.findMany({
      where: {
        ...(stage && stage !== "ALL" ? { stageSlug: stage } : {}),
        ...(q
          ? {
              OR: [
                { fullName: { contains: q } },
                { companyName: { contains: q } },
                { email: { contains: q } },
                { city: { contains: q } },
                { country: { contains: q } },
                { leadCode: { contains: q } },
              ],
            }
          : {}),
      },
      include: { activities: { orderBy: { createdAt: "desc" }, take: 15 } },
      orderBy: { createdAt: "desc" },
    });

    if (format === "csv") {
      await requireAdminPermission("crm:export");
      const headers = [
        "LeadCode",
        "FullName",
        "Company",
        "Email",
        "Phone",
        "Country",
        "City",
        "Stage",
        "Source",
        "Budget",
        "EstimatedValueINR",
        "CreatedAt",
      ];
      const rows = leads.map((l) =>
        [
          l.leadCode,
          l.fullName,
          l.companyName,
          l.email,
          `${l.countryCode} ${l.phone}`.trim(),
          l.country,
          l.city,
          l.stageSlug,
          l.leadSource,
          l.estimatedBudget,
          String(l.estimatedValueInr),
          l.createdAt.toISOString(),
        ]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      );
      const csv = [headers.join(","), ...rows].join("\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="connectkar-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({ leads });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminPermission("crm:write");
    const body = await req.json();
    const { id, stageSlug, assignedTo, notes, estimatedValueInr, nextFollowUpAt, activityNote, mergeIntoId } =
      body;

    if (!id) return NextResponse.json({ error: "Lead id required" }, { status: 400 });

    if (mergeIntoId) {
      const source = await prisma.lead.findUnique({ where: { id } });
      const target = await prisma.lead.findUnique({ where: { id: mergeIntoId } });
      if (!source || !target) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

      await prisma.leadActivity.create({
        data: {
          leadId: target.id,
          type: "SYSTEM",
          content: `Merged duplicate lead ${source.leadCode} (${source.fullName}). Notes merged: ${source.projectRequirements || "None"}`,
          actorEmail: session.email,
        },
      });
      await prisma.lead.delete({ where: { id: source.id } });
      await recordAuditLog({
        session,
        action: "MERGE",
        entityType: "LEAD",
        entityId: target.id,
        summary: `Merged lead ${source.leadCode} into ${target.leadCode}`,
      });
      return NextResponse.json({ ok: true, mergedInto: target.id });
    }

    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    const updated = await prisma.lead.update({
      where: { id },
      data: {
        ...(stageSlug ? { stageSlug } : {}),
        ...(assignedTo !== undefined ? { assignedTo } : {}),
        ...(notes !== undefined ? { notes } : {}),
        ...(estimatedValueInr !== undefined ? { estimatedValueInr: Number(estimatedValueInr) || 0 } : {}),
        ...(nextFollowUpAt !== undefined
          ? { nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null }
          : {}),
      },
    });

    if (stageSlug && stageSlug !== existing.stageSlug) {
      await prisma.leadActivity.create({
        data: {
          leadId: id,
          type: "STAGE_CHANGE",
          content: `Moved stage from "${existing.stageSlug}" to "${stageSlug}".`,
          actorEmail: session.email,
        },
      });
    }

    if (activityNote && String(activityNote).trim()) {
      await prisma.leadActivity.create({
        data: {
          leadId: id,
          type: "NOTE",
          content: String(activityNote).trim(),
          actorEmail: session.email,
        },
      });
    }

    await recordAuditLog({
      session,
      action: "UPDATE",
      entityType: "LEAD",
      entityId: id,
      summary: `Updated lead ${existing.leadCode}`,
    });

    return NextResponse.json({ lead: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}
