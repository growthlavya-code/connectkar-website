import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const [locations, international, industries] = await Promise.all([
      prisma.location.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.internationalMarket.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.industry.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ locations, international, industries });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to load markets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("markets:manage");
    const body = await req.json();

    if (body.kind === "location") {
      const slug = slugify(body.slug || body.city);
      const loc = await prisma.location.create({
        data: {
          slug,
          city: body.city,
          state: body.state || "India",
          tier: body.tier || "TIER_2",
          serviceModel: body.serviceModel || "REMOTE",
          officeAddress: body.officeAddress || null,
          headline: body.headline || `Digital Marketing & Branding Services for ${body.city}`,
          intro: body.intro || "",
          challengesJson: JSON.stringify(body.challenges || []),
          industriesJson: JSON.stringify(body.industries || []),
          localConsiderationsJson: JSON.stringify(body.localConsiderations || []),
          servicesJson: JSON.stringify(body.services || ["digital-marketing", "search-engine-optimization"]),
          published: body.published !== false,
          seoTitle: body.seoTitle || `Digital Marketing Services for ${body.city} | ConnectKar`,
          metaDescription: body.metaDescription || body.intro || "",
          primaryKeyword: body.primaryKeyword || `digital marketing agency ${body.city}`,
        },
      });
      await recordAuditLog({
        session,
        action: "CREATE",
        entityType: "LOCATION",
        entityId: loc.id,
        summary: `Added city market ${loc.city} (${loc.serviceModel})`,
      });
      revalidatePath("/locations");
      revalidatePath("/sitemaps/locations.xml");
      return NextResponse.json({ location: loc }, { status: 201 });
    }

    if (body.kind === "international") {
      const slug = slugify(body.slug || body.country);
      const market = await prisma.internationalMarket.create({
        data: {
          slug,
          country: body.country,
          region: body.region || "Global",
          currency: body.currency || "USD",
          timezoneOverlap: body.timezoneOverlap || "Structured IST overlapping windows",
          deliveryModel: body.deliveryModel || "Remote dedicated agency pod",
          headline: body.headline || `India Marketing Partner for ${body.country}`,
          intro: body.intro || "",
          valuePropsJson: JSON.stringify(body.valueProps || []),
          servicesJson: JSON.stringify(body.services || ["digital-marketing", "ai-search-optimization"]),
          workflowJson: JSON.stringify(body.workflow || []),
          published: body.published !== false,
          seoTitle: body.seoTitle || `Indian Marketing Partner for ${body.country} | ConnectKar`,
          metaDescription: body.metaDescription || body.intro || "",
          primaryKeyword: body.primaryKeyword || "",
        },
      });
      revalidatePath("/international");
      revalidatePath("/sitemaps/international.xml");
      return NextResponse.json({ market }, { status: 201 });
    }

    if (body.kind === "industry") {
      const slug = slugify(body.slug || body.name);
      const ind = await prisma.industry.create({
        data: {
          slug,
          name: body.name,
          headline: body.headline || `Marketing & Growth for ${body.name}`,
          intro: body.intro || "",
          challengesJson: JSON.stringify(body.challenges || []),
          solutionsJson: JSON.stringify(body.solutions || []),
          servicesJson: JSON.stringify(body.services || ["digital-marketing"]),
          published: body.published !== false,
          seoTitle: body.seoTitle || `${body.name} Marketing Agency India | ConnectKar`,
          metaDescription: body.metaDescription || body.intro || "",
        },
      });
      revalidatePath("/industries");
      revalidatePath("/sitemaps/industries.xml");
      return NextResponse.json({ industry: ind }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdminPermission("markets:manage");
    const body = await req.json();

    if (body.kind === "location") {
      const updated = await prisma.location.update({
        where: { id: body.id },
        data: {
          published: body.published,
          serviceModel: body.serviceModel,
          officeAddress: body.officeAddress,
          seoTitle: body.seoTitle,
          metaDescription: body.metaDescription,
          noindex: body.noindex,
        },
      });
      revalidatePath("/locations");
      revalidatePath(`/locations/${updated.slug}`);
      revalidatePath("/sitemaps/locations.xml");
      return NextResponse.json({ location: updated });
    }

    if (body.kind === "international") {
      const updated = await prisma.internationalMarket.update({
        where: { id: body.id },
        data: {
          published: body.published,
          seoTitle: body.seoTitle,
          metaDescription: body.metaDescription,
          noindex: body.noindex,
        },
      });
      revalidatePath("/international");
      revalidatePath(`/international/${updated.slug}`);
      revalidatePath("/sitemaps/international.xml");
      return NextResponse.json({ market: updated });
    }

    if (body.kind === "industry") {
      const updated = await prisma.industry.update({
        where: { id: body.id },
        data: {
          published: body.published,
          seoTitle: body.seoTitle,
          metaDescription: body.metaDescription,
        },
      });
      revalidatePath("/industries");
      revalidatePath("/sitemaps/industries.xml");
      return NextResponse.json({ industry: updated });
    }

    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
