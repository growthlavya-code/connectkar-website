export interface StudioVisual {
  src: string;
  alt: string;
}

const STATIC_BASE_PATH = "";

export function assetPath(src: string): string {
  if (!src) return src;
  if (STATIC_BASE_PATH && src.startsWith("/images/")) {
    return `${STATIC_BASE_PATH}${src}`;
  }
  return src;
}

export function getVisualForService(slug: string): StudioVisual {
  if (
    slug.includes("agent") ||
    slug.includes("whatsapp") ||
    slug.includes("crm") ||
    slug.includes("lead")
  ) {
    return {
      src: "/images/ai-agents.jpg",
      alt: "Sculptural obsidian glass and aluminum nodes representing ConnectKar AI agents and lead automation",
    };
  }
  if (slug.includes("search") || slug.includes("seo") || slug.includes("research")) {
    return {
      src: "/images/geo-search.jpg",
      alt: "Precision optical lenses and prisms refracting light representing SEO, AEO and GEO clarity",
    };
  }
  if (slug.includes("creative") || slug.includes("video") || slug.includes("social")) {
    return {
      src: "/images/ai-studio.jpg",
      alt: "Commercial film camera and precision studio lighting setup",
    };
  }
  if (slug.includes("brand") || slug.includes("pr") || slug.includes("strategy")) {
    return {
      src: "/images/brand-identity.jpg",
      alt: "Minimalist brand guidelines book and strategy cards arranged on stone",
    };
  }
  if (slug.includes("india") || slug.includes("outsourced")) {
    return {
      src: "/images/india-global.jpg",
      alt: "Contemporary Indian commercial sandstone architecture representing global scale",
    };
  }
  return {
    src: "/images/performance-studio.jpg",
    alt: "Sculpted studio lighting podiums representing performance marketing and web engineering",
  };
}

export function getVisualForIndustry(slug: string): StudioVisual {
  if (slug.includes("saas") || slug.includes("fintech")) {
    return {
      src: "/images/ai-agents.jpg",
      alt: "Geometric obsidian glass nodes representing enterprise SaaS and FinTech growth",
    };
  }
  if (slug.includes("d2c") || slug.includes("retail")) {
    return {
      src: "/images/performance-studio.jpg",
      alt: "Minimalist luxury product studio podiums representing D2C commerce",
    };
  }
  if (slug.includes("real-estate")) {
    return {
      src: "/images/india-global.jpg",
      alt: "Contemporary architectural sandstone facade representing real estate and infrastructure",
    };
  }
  if (slug.includes("healthcare")) {
    return {
      src: "/images/geo-search.jpg",
      alt: "Precision optical glass lenses representing clarity and clinical trust",
    };
  }
  return {
    src: "/images/hero-studio.jpg",
    alt: "Sunlit ConnectKar strategy and creative direction workspace",
  };
}
