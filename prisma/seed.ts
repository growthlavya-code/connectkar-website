import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ConnectKar database...");

  // 1. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "ConnectKar",
      tagline: "Strategy. Creativity. Growth. Connected.",
      positioning: "Connecting brands with the right people, through the right strategy.",
      logoUrl: "",
      logoIsPlaceholder: true,
      primaryColor: "#111214",
      accentColor: "#D94326",
      contactEmail: "hello@connectkar.com",
      contactPhone: "+91 [UPDATE-IN-ADMIN]",
      whatsappNumber: "919999999999",
      registeredCity: "India — Remote & Hybrid Delivery Across Metro & Global Markets",
      serviceDeliverySummary:
        "ConnectKar partners with businesses across Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, Pune, and international markets through structured remote and hybrid delivery.",
      heroHeadline: "Strategy. Creativity. Growth. Connected.",
      heroSubheadline:
        "India-based marketing and creative services built for businesses that want to grow across markets.",
      heroPrimaryCta: "Book a Strategy Call",
      heroSecondaryCta: "View Our Work",
      conversionHeadline: "Let's Talk About Your Next Move.",
      allowAiSearchCrawlers: true,
      allowAiTrainingCrawlers: false,
      enableLlmsTxt: true,
      indexNowKey: process.env.INDEXNOW_KEY || "connectkar-indexnow-verification-key",
    },
  });

  // 2. Staff Users (RBAC)
  const adminHash = await bcrypt.hash("ConnectKar@2026", 10);
  const staffUsers = [
    { name: "ConnectKar Super Admin", email: "admin@connectkar.com", role: "SUPER_ADMIN" },
    { name: "SEO Lead", email: "seo@connectkar.com", role: "SEO_MANAGER" },
    { name: "Managing Editor", email: "editor@connectkar.com", role: "CONTENT_EDITOR" },
    { name: "Sales Director", email: "sales@connectkar.com", role: "SALES_MANAGER" },
  ];

  for (const u of staffUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        passwordHash: adminHash,
        role: u.role,
        active: true,
      },
    });
  }

  // 3. Service Categories (Core + AI Pillars A-J)
  const categoriesData = [
    {
      slug: "strategy-and-brand",
      name: "Strategy & Brand Architecture",
      pillar: "CORE",
      description: "Commercial positioning, brand identity systems, and market-entry strategy grounded in buyer research.",
      sortOrder: 1,
    },
    {
      slug: "search-and-ai-discoverability",
      name: "Search, SEO & AI Discoverability",
      pillar: "AI_SEARCH",
      description: "Technical SEO, Semantic & Entity SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO).",
      sortOrder: 2,
    },
    {
      slug: "performance-and-growth",
      name: "Performance & Revenue Marketing",
      pillar: "PERFORMANCE",
      description: "Full-funnel paid acquisition, conversion rate optimization, demand generation, and privacy-first attribution.",
      sortOrder: 3,
    },
    {
      slug: "ai-marketing-and-automation",
      name: "AI Marketing & Business Automation",
      pillar: "AI_AUTOMATION",
      description: "Applied AI marketing strategy, workflow automation, lead qualification agents, and CRM integrations with human oversight.",
      sortOrder: 4,
    },
    {
      slug: "creative-and-ai-production",
      name: "Creative, Social & AI Production Studio",
      pillar: "AI_CREATIVE",
      description: "Art-directed brand campaigns, social media ecosystems, commercial video, and human-governed AI production.",
      sortOrder: 5,
    },
    {
      slug: "web-and-martech",
      name: "Web Engineering & Martech",
      pillar: "MARTECH",
      description: "Conversion-engineered Next.js websites, e-commerce platforms, headless CMS, and server-side measurement systems.",
      sortOrder: 6,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const c of categoriesData) {
    const rec = await prisma.serviceCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, pillar: c.pillar, description: c.description, sortOrder: c.sortOrder },
      create: c,
    });
    categoryMap.set(c.slug, rec.id);
  }

  // 4. Dedicated Services
  const servicesData = [
    {
      slug: "digital-marketing",
      title: "Full-Funnel Digital Marketing",
      shortTitle: "Digital Marketing",
      categorySlug: "performance-and-growth",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 1,
      summary: "Integrated acquisition, organic search, content, and conversion systems built around commercial pipeline goals.",
      heroIntro: "Disconnected campaigns waste budget. ConnectKar aligns channel strategy, creative messaging, technical web performance, and attribution into one accountable acquisition system.",
      primaryKeyword: "digital marketing agency in India",
      seoTitle: "Digital Marketing Services in India | ConnectKar",
      metaDescription: "Strategic full-funnel digital marketing services from ConnectKar covering SEO, paid media, content systems, and conversion optimization for Indian and global businesses.",
      problems: [
        "Rising acquisition costs across Google and Meta without proportional pipeline growth.",
        "Siloed agencies running ads, SEO, and website updates with conflicting reporting.",
        "Traffic arriving on slow or generic landing pages that fail to convert qualified enquiries.",
      ],
      deliverables: [
        "90-day multi-channel acquisition roadmap aligned to commercial KPIs",
        "Search, social, and paid media architecture with unified UTM & conversion tracking",
        "Conversion-focused landing page recommendations and testing cadence",
        "Monthly executive reporting separating verified revenue metrics from channel estimates",
      ],
      process: [
        "Commercial & funnel diagnostic",
        "Audience, search-intent & competitor mapping",
        "Channel & creative system launch",
        "Weekly optimization & conversion testing",
        "Quarterly strategy calibration",
      ],
      differentiators: [
        "Strategy-first execution led by senior marketers rather than templated checklists.",
        "Transparent measurement built around qualified enquiries, not vanity impressions.",
        "Unified technical SEO, creative direction, and conversion engineering under one roof.",
      ],
      industries: ["B2B & SaaS", "D2C & Retail", "Healthcare", "Education", "Professional Services"],
      relatedSlugs: ["marketing-strategy", "search-engine-optimization", "performance-marketing"],
      faqs: [
        {
          question: "How quickly can a digital marketing engagement show measurable impact?",
          answer: "Paid acquisition and landing page improvements can produce testable lead data within the first 30 to 45 days. Organic search, authority building, and brand positioning compound over 3 to 9 months depending on market competitiveness.",
        },
        {
          question: "Does ConnectKar guarantee first-page Google rankings or fixed ROAS?",
          answer: "No. Search engines and ad auctions are dynamic external platforms. We commit to rigorous execution, transparent reporting, conversion testing, and clearly defined leading indicators rather than artificial guarantees.",
        },
      ],
    },
    {
      slug: "marketing-strategy",
      title: "Marketing & Go-to-Market Strategy",
      shortTitle: "Marketing Strategy",
      categorySlug: "strategy-and-brand",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 2,
      summary: "Commercial research, ICP definition, positioning architecture, and quarterly channel roadmaps before media spend scales.",
      heroIntro: "Execution without positioning accelerates the wrong message. We establish market clarity, buyer messaging, and capital-efficient channel priorities so every rupee or dollar works harder.",
      primaryKeyword: "marketing consultancy India",
      seoTitle: "Marketing Strategy & GTM Consultancy India | ConnectKar",
      metaDescription: "Research-backed marketing strategy, ICP positioning, and go-to-market planning by ConnectKar for Indian growth companies and international brands.",
      problems: [
        "Unclear differentiation in crowded Indian or international B2B and consumer categories.",
        "Budget spread thinly across too many channels with no clear attribution.",
        "Sales and marketing teams working from inconsistent messaging and buyer definitions.",
      ],
      deliverables: [
        "Buyer & ideal customer profile (ICP) research synthesis",
        "Competitive landscape and positioning white-space analysis",
        "Messaging matrix across website, sales decks, and paid channels",
        "Channel allocation plan and measurement framework",
      ],
      process: [
        "Stakeholder & sales-team interviews",
        "Category & search demand intelligence",
        "Positioning & narrative architecture",
        "Channel & budget model design",
        "Execution handover or ongoing retainer",
      ],
      differentiators: [
        "Grounded in real buyer objections and search behavior rather than abstract slide decks.",
        "Built to translate directly into website copy, ad creative, and CRM lead qualification.",
      ],
      industries: ["B2B & SaaS", "FinTech", "D2C & Retail", "Enterprise Services"],
      relatedSlugs: ["brand-strategy", "india-market-entry-marketing", "digital-marketing"],
      faqs: [
        {
          question: "Can we engage ConnectKar for strategy before committing to a monthly retainer?",
          answer: "Yes. Many clients begin with a focused 4-to-6-week strategy and diagnostic sprint that produces an executable roadmap your internal team or ConnectKar can deliver.",
        },
      ],
    },
    {
      slug: "brand-strategy",
      title: "Brand Strategy & Visual Identity Design",
      shortTitle: "Brand Strategy & Identity",
      categorySlug: "strategy-and-brand",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 3,
      summary: "Art-directed brand positioning, verbal identity, logo systems, typography, and digital design languages built for longevity.",
      heroIntro: "Credibility is decided in seconds. We craft cohesive brand identities and visual guidelines that help ambitious companies command pricing power across digital and physical touchpoints.",
      primaryKeyword: "branding agency in India",
      seoTitle: "Brand Strategy & Identity Design Agency India | ConnectKar",
      metaDescription: "Original brand strategy, visual identity design, logo systems, and brand guidelines engineered by ConnectKar for high-growth businesses.",
      problems: [
        "Outdated visual identity that undercuts enterprise sales conversations.",
        "Inconsistent social, deck, and website visuals across teams and vendors.",
        "Rebrands that look stylish in isolation but fail in digital product and conversion environments.",
      ],
      deliverables: [
        "Brand positioning, tone of voice, and messaging pillars",
        "Logo system, color architecture, typography scale, and grid rules",
        "Digital component styling and art direction guidelines",
        "Comprehensive brand manual for internal and external partners",
      ],
      process: [
        "Brand audit & category semiotic review",
        "Creative direction territories",
        "Identity system craft & real-world stress testing",
        "Design system & guidelines delivery",
      ],
      differentiators: [
        "Original art direction free from recycled agency templates.",
        "Engineered specifically to perform across web, mobile, video, and print.",
      ],
      industries: ["D2C & Retail", "B2B & SaaS", "Hospitality & Real Estate", "FinTech"],
      relatedSlugs: ["marketing-strategy", "website-design-nextjs", "creative-advertising"],
      faqs: [
        {
          question: "Do we receive full editable source files and usage guidelines?",
          answer: "Yes. Upon completion and sign-off, you receive production vector assets, typography specifications, digital tokens, and an editable brand guideline document.",
        },
      ],
    },
    {
      slug: "search-engine-optimization",
      title: "Search Engine Optimization (Technical, Local & Semantic SEO)",
      shortTitle: "SEO & Technical Search",
      categorySlug: "search-and-ai-discoverability",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 4,
      summary: "Technical site architecture, crawlability, semantic topic clusters, and local search execution built for compounding organic demand.",
      heroIntro: "Sustainable organic growth requires clean engineering, genuine subject-matter authority, and search-intent precision—not thin content farms or short-lived tactics.",
      primaryKeyword: "SEO agency India",
      seoTitle: "SEO & Technical Search Optimization Agency India | ConnectKar",
      metaDescription: "Technical SEO, semantic content architecture, and local search optimization services from ConnectKar to grow qualified organic enquiries.",
      problems: [
        "JavaScript-heavy or poorly structured websites losing crawl efficiency and indexation.",
        "Keyword cannibalization across overlapping service or city pages.",
        "Informational blog traffic that never converts into commercial enquiries.",
      ],
      deliverables: [
        "Complete technical SEO audit covering Core Web Vitals, crawl budget, canonicals, and schema",
        "Commercial & informational keyword cluster map with cannibalization controls",
        "On-page architecture, internal linking systems, and structured data implementation",
        "Search Console & organic conversion tracking dashboards",
      ],
      process: [
        "Technical & indexability diagnostic",
        "Search intent & entity architecture mapping",
        "Site engineering & template optimization",
        "Authority content publishing & digital PR",
        "Ongoing Search Console measurement",
      ],
      differentiators: [
        "Built by developers and strategists who implement fixes directly in Next.js and modern CMS platforms.",
        "Unified with AEO and GEO so pages perform in both classic search results and AI answers.",
      ],
      industries: ["B2B & SaaS", "Healthcare", "Education", "E-Commerce", "Professional Services"],
      relatedSlugs: ["ai-search-optimization", "website-design-nextjs", "digital-marketing"],
      faqs: [
        {
          question: "How is Technical SEO handled on Next.js or React websites?",
          answer: "We audit server-side rendering, metadata generation, XML sitemaps, canonical headers, structured data, image optimization, and Core Web Vitals (LCP, INP, CLS) directly in the codebase.",
        },
      ],
    },
    {
      slug: "ai-search-optimization",
      title: "AI Search Optimization (GEO, AEO & LLMO Hub)",
      shortTitle: "AI Search (GEO & AEO)",
      categorySlug: "search-and-ai-discoverability",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 5,
      summary: "Centralized Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), and Entity SEO for Google AI Overviews, ChatGPT, Perplexity, and Gemini.",
      heroIntro: "Buyers increasingly ask AI assistants to compare vendors, explain pricing, and shortlist agencies before clicking a single link. Our consolidated AI Search Optimization hub prepares your brand entities, structured content, and technical crawlability for generative discovery—without making unverified citation guarantees.",
      primaryKeyword: "GEO services India",
      seoTitle: "AI Search Optimization (GEO, AEO & LLMO) Services India | ConnectKar",
      metaDescription: "Improve brand discoverability across Google AI Overviews, ChatGPT, Gemini, and Perplexity with ConnectKar's Entity SEO, AEO, and GEO services.",
      problems: [
        "Competitors being cited in AI search summaries while your brand lacks clear entity signals.",
        "Unstructured marketing copy that fails to answer direct buyer questions cleanly.",
        "Misconfigured robots policies accidentally blocking legitimate search crawlers like OAI-SearchBot.",
      ],
      deliverables: [
        "Entity & Knowledge Graph consistency audit across website, schema, and public profiles",
        "AEO content architecture: question-led headings, concise factual answers, comparison tables, and FAQ schema",
        "Crawler governance policy separating search discovery bots from model training bots",
        "AI referral tracking setup and structured brand documentation (including optional llms.txt)",
      ],
      process: [
        "Entity & AI visibility baseline review",
        "Question-intent & comparison content architecture",
        "Server-rendered JSON-LD entity graph deployment",
        "Editorial authority publishing & citation review",
      ],
      differentiators: [
        "One unified hub covering GEO, AEO, and LLMO cleanly—no keyword-stuffed duplicate service pages.",
        "Honest methodology: we never claim guaranteed AI citations or secret ranking tricks.",
      ],
      industries: ["B2B & SaaS", "FinTech", "Enterprise Consulting", "D2C & Consumer Brands"],
      relatedSlugs: ["search-engine-optimization", "ai-marketing-strategy", "marketing-strategy"],
      faqs: [
        {
          question: "What is the difference between SEO, AEO, and GEO?",
          answer: "SEO focuses on visibility in traditional search engine results pages; AEO (Answer Engine Optimization) structures clear, concise answers for featured snippets, voice, and direct-answer interfaces; GEO (Generative Engine Optimization) strengthens entity clarity, authoritative evidence, and structured coverage so generative AI search systems can accurately understand and reference your brand.",
        },
        {
          question: "Is an llms.txt file required to appear in ChatGPT or Gemini?",
          answer: "No. llms.txt is an optional convenience file summarizing verified company information. Strong HTML structure, authoritative content, accurate JSON-LD, and crawlable pages remain the primary foundation.",
        },
      ],
    },
    {
      slug: "performance-marketing",
      title: "Performance Marketing & Paid Media (Google & Meta Ads)",
      shortTitle: "Performance Marketing",
      categorySlug: "performance-and-growth",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 6,
      summary: "Disciplined paid search, Meta advertising, demand capture, retargeting, and server-side conversion tracking engineered for CAC and ROAS clarity.",
      heroIntro: "Modern paid media performance is won through sharp creative testing, clean first-party conversion signals, and landing pages matched to buyer intent.",
      primaryKeyword: "performance marketing agency India",
      seoTitle: "Performance Marketing Agency India (Google & Meta Ads) | ConnectKar",
      metaDescription: "ROI-focused Google Ads, Meta Ads, retargeting, and Conversion Rate Optimization managed by ConnectKar for Indian and overseas businesses.",
      problems: [
        "Ad accounts optimizing for low-quality clicks or spam leads instead of sales-qualified opportunities.",
        "Broken browser tracking causing blind bidding decisions after privacy updates.",
        "Creative fatigue driving steadily higher cost per acquisition.",
      ],
      deliverables: [
        "Google Search, Performance Max, and Meta campaign architecture",
        "Structured creative testing roadmap (static, motion, and short-form video hooks)",
        "Server-side tracking, GA4, and Conversions API integration",
        "Landing page CRO hypotheses and weekly performance reviews",
      ],
      process: [
        "Account, tracking & unit-economics audit",
        "Campaign rebuild & conversion API verification",
        "Creative sprint & audience segmentation",
        "Bi-weekly bid, creative & funnel optimization",
      ],
      differentiators: [
        "CRM-connected reporting so campaigns optimize for qualified pipeline rather than raw form fills.",
        "Dedicated creative direction paired directly with media buyers.",
      ],
      industries: ["D2C & E-Commerce", "B2B & SaaS", "Real Estate", "Education", "Healthcare"],
      relatedSlugs: ["digital-marketing", "website-design-nextjs", "social-media-marketing"],
      faqs: [
        {
          question: "Do we own our Google Ads and Meta ad accounts?",
          answer: "Always. All ad accounts, pixels, analytics properties, and historical data remain 100% owned by your organization.",
        },
      ],
    },
    {
      slug: "social-media-marketing",
      title: "Social Media, Creator & Founder-Led Marketing",
      shortTitle: "Social Media & Creators",
      categorySlug: "creative-and-ai-production",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 7,
      summary: "Editorial social calendars, LinkedIn executive positioning, short-form video systems, social search optimization, and authentic creator collaborations.",
      heroIntro: "Social channels now function as both brand storefronts and search engines. We build disciplined editorial systems that earn real attention and support commercial trust.",
      primaryKeyword: "social media marketing agency India",
      seoTitle: "Social Media & Creator Marketing Agency India | ConnectKar",
      metaDescription: "Strategic social media management, LinkedIn executive branding, short-form video, and creator marketing by ConnectKar.",
      problems: [
        "Posting generic festival templates that dilute brand positioning.",
        "Zero alignment between social content, product launches, and lead generation.",
        "Founders and leadership teams lacking a sustainable LinkedIn thought-leadership workflow.",
      ],
      deliverables: [
        "Channel-specific content architecture for Instagram, LinkedIn, and YouTube",
        "Executive & founder-led content playbooks",
        "Short-form video production briefs and social search caption optimization",
        "Community listening and monthly content performance diagnostics",
      ],
      process: [
        "Audience & social search audit",
        "Content pillars & visual templates",
        "Monthly editorial production & approval",
        "Publishing, community management & iteration",
      ],
      differentiators: [
        "Editorial quality designed to build category authority—never fake engagement or bought followers.",
      ],
      industries: ["D2C & Consumer", "B2B & SaaS", "Hospitality", "Professional Services"],
      relatedSlugs: ["brand-strategy", "ai-creative-production", "performance-marketing"],
      faqs: [
        {
          question: "Do you handle both organic social media and paid social amplification?",
          answer: "Yes. Organic editorial builds trust and social proof while paid social accelerates high-performing creatives to target buyers.",
        },
      ],
    },
    {
      slug: "website-design-nextjs",
      title: "Website Design & Next.js Web Engineering",
      shortTitle: "Next.js Web Development",
      categorySlug: "web-and-martech",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 8,
      summary: "Art-directed corporate websites, high-converting landing systems, Shopify storefronts, and fast Next.js App Router platforms engineered for Core Web Vitals.",
      heroIntro: "Your website is your highest-leverage sales asset. We design and engineer fast, accessible, SEO-native Next.js platforms connected directly to your CRM and analytics stack.",
      primaryKeyword: "website development company India",
      seoTitle: "Website Design & Next.js Development Agency India | ConnectKar",
      metaDescription: "High-performance Next.js website development, conversion-focused UX design, headless CMS, and e-commerce engineering by ConnectKar.",
      problems: [
        "Bloated page-builder websites scoring poorly on mobile Core Web Vitals.",
        "Design agencies delivering visuals that developers cannot maintain cleanly.",
        "Marketing teams unable to edit SEO metadata, landing pages, or blogs without filing tickets.",
      ],
      deliverables: [
        "UX architecture, wireframes, and bespoke editorial UI design",
        "Server-rendered Next.js App Router & TypeScript codebase with Tailwind CSS",
        "Structured CMS, automatic XML sitemaps, JSON-LD, and WCAG 2.2 AA accessibility",
        "CRM lead form integration, analytics events, and Core Web Vitals verification",
      ],
      process: [
        "Information architecture & conversion mapping",
        "Design system & interactive prototyping",
        "Full-stack Next.js & CMS implementation",
        "Technical SEO, accessibility & performance QA",
      ],
      differentiators: [
        "Built from day one by combined UX, SEO, and engineering specialists.",
        "Sub-2.5s LCP architecture with zero unnecessary client-side JavaScript bloat.",
      ],
      industries: ["B2B & SaaS", "D2C & E-Commerce", "Enterprise", "Startups"],
      relatedSlugs: ["search-engine-optimization", "brand-strategy", "ai-agents-automation"],
      faqs: [
        {
          question: "Will our marketing team be able to edit pages, blogs, and SEO settings independently?",
          answer: "Yes. Every platform we build includes an intuitive role-based CMS with editable metadata, redirects, sitemaps, and content approval workflows.",
        },
      ],
    },
    {
      slug: "india-market-entry-marketing",
      title: "India Market Entry Marketing for International Brands",
      shortTitle: "India Market Entry",
      categorySlug: "strategy-and-brand",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 9,
      summary: "Strategic localization, Indian consumer positioning, digital acquisition, and regional campaign execution for overseas companies launching or scaling in India.",
      heroIntro: "India is not a single homogeneous market. ConnectKar helps foreign companies translate global brand equity into culturally resonant positioning, metro-tier digital campaigns, and practical lead acquisition across India.",
      primaryKeyword: "marketing agency for India market entry",
      seoTitle: "India Market Entry Marketing Agency for Foreign Brands | ConnectKar",
      metaDescription: "Launch and scale your international brand in India with ConnectKar's India consumer strategy, brand localization, and digital acquisition services.",
      problems: [
        "Global messaging and pricing cues failing to convert Indian B2B or consumer buyers.",
        "Misallocating ad budgets across Tier 1 metros versus emerging Tier 2 cities.",
        "Navigating Indian digital channels including WhatsApp commerce, local search, and regional preferences without an on-ground partner.",
      ],
      deliverables: [
        "Indian category & digital demand research brief",
        "Brand localization and value-proposition adaptation for Indian audiences",
        "Metro-focused digital launch strategy (Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, Pune)",
        "Paid acquisition, SEO, WhatsApp lead workflows, and transparent INR/USD reporting",
      ],
      process: [
        "Market readiness & category demand mapping",
        "Localization & messaging adaptation",
        "Pilot launch in priority metro cities",
        "Performance review & multi-region scaling",
      ],
      differentiators: [
        "Direct executive communication across US, UK, UAE, EU, and APAC time zones.",
        "Honest scope: we clearly distinguish our confirmed digital capabilities from third-party offline or regulatory partners.",
      ],
      industries: ["Global SaaS", "Consumer & Lifestyle Brands", "EdTech", "B2B Industrial & Services"],
      relatedSlugs: ["marketing-strategy", "digital-marketing", "ai-search-optimization"],
      faqs: [
        {
          question: "How can a foreign company test demand in India before opening a local office?",
          answer: "A structured digital pilot—combining localized landing pages, search and paid social validation across 2 to 3 priority metros like Mumbai and Bengaluru, and WhatsApp/email lead qualification—provides real market signal before heavy fixed commitments.",
        },
        {
          question: "How does ConnectKar coordinate across international time zones?",
          answer: "We maintain overlapping working windows with UK, Europe, UAE, Singapore, Australia, and US East/West Coast teams, backed by shared project workspaces and structured weekly reviews.",
        },
      ],
    },
    {
      slug: "ai-marketing-strategy",
      title: "AI Marketing Strategy & Readiness Consulting",
      shortTitle: "AI Marketing Strategy",
      categorySlug: "ai-marketing-and-automation",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 10,
      summary: "Practical AI adoption roadmaps for marketing teams—covering audience research, campaign intelligence, content governance, and AI readiness audits.",
      heroIntro: "AI creates competitive advantage only when anchored to clean data, clear brand guardrails, and measurable business workflows. We help leadership teams move past hype into safe, ROI-positive marketing automation.",
      primaryKeyword: "AI marketing agency India",
      seoTitle: "AI Marketing Strategy & Consulting Agency India | ConnectKar",
      metaDescription: "Technology-enabled AI marketing strategy, readiness audits, competitor intelligence, and governed automation consulting by ConnectKar.",
      problems: [
        "Teams using ad-hoc AI prompts that produce generic, off-brand content.",
        "Uncertainty around privacy, copyright, disclosure, and human editorial controls.",
        "Disconnected martech stacks unable to leverage first-party customer data.",
      ],
      deliverables: [
        "Marketing AI Readiness Audit across workflows, data hygiene, and compliance",
        "Prioritized 90-day AI use-case roadmap ranked by impact and operational risk",
        "Brand voice & human-in-the-loop editorial governance guidelines",
        "Pilot implementation and team enablement workshops",
      ],
      process: [
        "Workflow & data readiness assessment",
        "Governance & brand safety policy design",
        "High-ROI pilot deployment",
        "Measurement & team handover",
      ],
      differentiators: [
        "Human strategy and creative direction always remain accountable—AI accelerates research and iteration without replacing judgment.",
      ],
      industries: ["B2B & SaaS", "D2C Brands", "Enterprise Marketing Teams", "Agencies"],
      relatedSlugs: ["ai-agents-automation", "ai-search-optimization", "ai-creative-production"],
      faqs: [
        {
          question: "Will AI-generated marketing content hurt our SEO or brand trust?",
          answer: "Publishing unedited, low-value automated content harms both brand trust and search visibility. Our framework uses AI strictly as a research and drafting accelerator governed by human subject-matter review and factual verification.",
        },
      ],
    },
    {
      slug: "ai-creative-production",
      title: "AI Creative & Commercial Production Studio",
      shortTitle: "AI Creative Studio",
      categorySlug: "creative-and-ai-production",
      capabilityStatus: "PILOT",
      featured: false,
      sortOrder: 11,
      summary: "Art-directed campaign visuals, product visualization, storyboarding, motion concepts, and multilingual localization—governed by human art directors and clear disclosure.",
      heroIntro: "Modern campaigns demand rapid creative iteration across formats and regions. Our hybrid studio pairs commercial art direction with next-generation generative production workflows while upholding strict brand consistency, likeness permissions, and transparent synthetic disclosure.",
      primaryKeyword: "AI video production company India",
      seoTitle: "AI Creative & Commercial Production Studio India | ConnectKar",
      metaDescription: "Art-directed AI campaign visuals, product visualization, storyboarding, and multilingual creative localization with human oversight by ConnectKar.",
      problems: [
        "Slow, high-cost creative cycles limiting ad creative testing velocity.",
        "Inconsistent AI visuals that break brand palette, typography, or product fidelity.",
        "Unvetted tools creating licensing or likeness compliance risks.",
      ],
      deliverables: [
        "Campaign concepting, storyboarding, and visual direction systems",
        "Product visualization and multi-format ad creative variations",
        "Multilingual creative localization and voiceover workflows (with authorized rights)",
        "Human art-director QA and synthetic media disclosure compliance",
      ],
      process: [
        "Creative brief & brand asset lock",
        "Concept boards & rights verification",
        "Hybrid AI + human post-production",
        "Multi-channel delivery & creative testing",
      ],
      differentiators: [
        "Clearly labeled Pilot/Managed Studio offering with mandatory human art-direction sign-off and rights clearance.",
      ],
      industries: ["D2C & E-Commerce", "Fashion & Lifestyle", "Consumer Electronics", "Global Campaigns"],
      relatedSlugs: ["brand-strategy", "performance-marketing", "social-media-marketing"],
      faqs: [
        {
          question: "How do you handle copyright, likeness permissions, and synthetic disclosure?",
          answer: "We obtain explicit authorization before using any person's likeness, voice, or third-party assets, use commercial-license workflows, and clearly disclose synthetic creative elements whenever required or appropriate.",
        },
      ],
    },
    {
      slug: "ai-agents-automation",
      title: "AI Agents, Chatbots & Marketing Automation",
      shortTitle: "AI Agents & Automation",
      categorySlug: "ai-marketing-and-automation",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 12,
      summary: "Custom lead-qualification assistants, WhatsApp Business workflows, CRM automation, RAG knowledge assistants, and automated reporting with strict human guardrails.",
      heroIntro: "Speed-to-lead and operational consistency decide deals. We engineer practical AI workflows and CRM automations using authorized APIs (OpenAI, Claude, Gemini, n8n, HubSpot, Zoho, WhatsApp Business Platform) with human approval gates on consequential actions.",
      primaryKeyword: "AI automation agency India",
      seoTitle: "AI Agent Development & Marketing Automation India | ConnectKar",
      metaDescription: "Build governed AI lead qualification agents, WhatsApp Business automation, CRM workflows, and RAG assistants with ConnectKar.",
      problems: [
        "Website and WhatsApp enquiries waiting hours or days for a structured response.",
        "Sales teams manually copying lead data between forms, spreadsheets, and CRMs.",
        "Fragmented customer documentation slowing down pre-sales and support teams.",
      ],
      deliverables: [
        "Website & WhatsApp lead qualification flows with human handoff",
        "CRM automation (HubSpot, Zoho, or custom PostgreSQL CRM) & follow-up alerts",
        "RAG-based internal knowledge base assistants with access controls",
        "Monitoring, prompt-injection safeguards, privacy logging, and cost controls",
      ],
      process: [
        "Process & integration architecture audit",
        "Guardrail, permission & approval-gate specification",
        "Sandbox build & adversarial QA testing",
        "Production rollout & usage monitoring",
      ],
      differentiators: [
        "Security-first design: no unverified autonomous actions, full audit logs, and zero unauthorized API scraping.",
      ],
      industries: ["B2B Services", "SaaS", "Real Estate", "Education", "Healthcare Clinics"],
      relatedSlugs: ["ai-marketing-strategy", "website-design-nextjs", "performance-marketing"],
      faqs: [
        {
          question: "How do you prevent AI agents from inventing pricing or making unauthorized commitments?",
          answer: "Every agent is grounded strictly in your approved knowledge base, configured with explicit refusal boundaries, and routed to human approval before sending commercial quotes or binding commitments.",
        },
      ],
    },
  ];

  for (const s of servicesData) {
    const categoryId = categoryMap.get(s.categorySlug)!;
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        shortTitle: s.shortTitle,
        categoryId,
        capabilityStatus: s.capabilityStatus,
        summary: s.summary,
        heroIntro: s.heroIntro,
        problemsJson: JSON.stringify(s.problems),
        deliverablesJson: JSON.stringify(s.deliverables),
        processJson: JSON.stringify(s.process),
        differentiatorsJson: JSON.stringify(s.differentiators),
        industriesJson: JSON.stringify(s.industries),
        faqsJson: JSON.stringify(s.faqs),
        relatedSlugsJson: JSON.stringify(s.relatedSlugs),
        featured: s.featured,
        published: true,
        seoTitle: s.seoTitle,
        metaDescription: s.metaDescription,
        primaryKeyword: s.primaryKeyword,
        sortOrder: s.sortOrder,
      },
      create: {
        slug: s.slug,
        title: s.title,
        shortTitle: s.shortTitle,
        categoryId,
        capabilityStatus: s.capabilityStatus,
        summary: s.summary,
        heroIntro: s.heroIntro,
        problemsJson: JSON.stringify(s.problems),
        deliverablesJson: JSON.stringify(s.deliverables),
        processJson: JSON.stringify(s.process),
        differentiatorsJson: JSON.stringify(s.differentiators),
        industriesJson: JSON.stringify(s.industries),
        faqsJson: JSON.stringify(s.faqs),
        relatedSlugsJson: JSON.stringify(s.relatedSlugs),
        featured: s.featured,
        published: true,
        seoTitle: s.seoTitle,
        metaDescription: s.metaDescription,
        primaryKeyword: s.primaryKeyword,
        sortOrder: s.sortOrder,
      },
    });
  }

  // 5. Priority Tier 1 Metro City Locations (Strictly Honest Remote/Hybrid Delivery — Zero Fake Addresses)
  const locationsData = [
    {
      slug: "mumbai",
      city: "Mumbai",
      state: "Maharashtra",
      tier: "TIER_1",
      serviceModel: "HYBRID",
      officeAddress: null,
      headline: "Strategic Marketing, Branding & Digital Growth for Mumbai Businesses",
      intro: "Serving Mumbai enterprises, financial services, D2C consumer brands, and growth-stage companies through dedicated remote and scheduled hybrid collaboration.",
      primaryKeyword: "digital marketing agency Mumbai",
      seoTitle: "Digital Marketing & Branding Services for Mumbai Businesses | ConnectKar",
      metaDescription: "ConnectKar serves Mumbai companies with strategic branding, SEO, performance marketing, AI search optimization, and Next.js web engineering.",
      challenges: [
        "High paid-media CPMs and fierce competition across Mumbai's finance, real estate, and lifestyle categories.",
        "Standing out with refined brand art direction rather than crowded promotional templates.",
        "Aligning multi-stakeholder enterprise leadership around measurable digital pipeline.",
      ],
      industries: ["BFSI & FinTech", "D2C & Luxury Retail", "Real Estate & Architecture", "Media & Entertainment", "B2B Enterprises"],
      localConsiderations: [
        "High mobile-first commercial search density across South Mumbai, BKC, Lower Parel, Andheri, Powai, and Navi Mumbai.",
        "Strong buyer expectations for visual polish, fast mobile load times, and credible brand positioning.",
      ],
      services: ["digital-marketing", "brand-strategy", "performance-marketing", "search-engine-optimization", "ai-search-optimization"],
      faqs: [
        {
          question: "How does ConnectKar work with clients in Mumbai?",
          answer: "ConnectKar serves Mumbai clients through structured remote sprints with optional scheduled in-person strategy sessions as needed—ensuring senior specialist access without unnecessary overhead.",
        },
      ],
      sortOrder: 1,
    },
    {
      slug: "bengaluru",
      city: "Bengaluru",
      state: "Karnataka",
      tier: "TIER_1",
      serviceModel: "REMOTE",
      officeAddress: null,
      headline: "B2B, SaaS & AI-Ready Marketing Partner for Bengaluru Companies",
      intro: "Built for Bengaluru's technology founders, SaaS revenue teams, and D2C disruptors seeking sharp positioning, technical SEO, AI discoverability, and conversion engineering.",
      primaryKeyword: "digital marketing agency Bengaluru",
      seoTitle: "Digital Marketing, SaaS & AI Growth Agency for Bengaluru | ConnectKar",
      metaDescription: "ConnectKar partners with Bengaluru startups, SaaS platforms, and enterprises on B2B demand generation, GEO/AEO, Next.js web builds, and AI marketing automation.",
      challenges: [
        "Translating deep technical product capabilities into clear commercial positioning for global and Indian buyers.",
        "Competing for organic and AI search visibility against well-funded international SaaS incumbents.",
        "Connecting website journeys directly to CRM qualification and sales velocity.",
      ],
      industries: ["B2B SaaS & AI", "FinTech", "DeepTech & Enterprise Software", "D2C Consumer Tech"],
      localConsiderations: [
        "Bengaluru teams frequently sell simultaneously to Indian enterprises and US/UK/APAC markets, requiring dual-market SEO and messaging.",
        "High engineering bar: websites must meet strict Core Web Vitals, clean code, and modern analytics standards.",
      ],
      services: ["ai-search-optimization", "marketing-strategy", "website-design-nextjs", "ai-agents-automation", "performance-marketing"],
      faqs: [
        {
          question: "Does ConnectKar serve both Bangalore/Bengaluru domestic and export SaaS businesses?",
          answer: "Yes. We design websites, SEO architectures, and paid campaigns that serve both Indian enterprise buyers and overseas US/UK/EU markets cleanly.",
        },
      ],
      sortOrder: 2,
    },
    {
      slug: "chennai",
      city: "Chennai",
      state: "Tamil Nadu",
      tier: "TIER_1",
      serviceModel: "REMOTE",
      officeAddress: null,
      headline: "Marketing, Brand & Digital Acquisition for Chennai Businesses",
      intro: "Partnering with Chennai's SaaS leaders, manufacturing exporters, educational institutions, and healthcare networks to build credible digital growth engines.",
      primaryKeyword: "digital marketing agency Chennai",
      seoTitle: "Digital Marketing & B2B Growth Services for Chennai | ConnectKar",
      metaDescription: "ConnectKar provides SEO, branding, B2B lead generation, social media, and Next.js development for businesses across Chennai.",
      challenges: [
        "Modernizing established B2B, industrial, and institutional brands for digital-first buyer evaluation.",
        "Generating qualified regional and national enquiries across education, healthcare, and enterprise SaaS.",
      ],
      industries: ["B2B SaaS", "Manufacturing & Automotive", "Healthcare & Hospitals", "Higher Education", "IT Services"],
      localConsiderations: [
        "Strong value placed on substance, commercial reliability, and verifiable results over flashy agency hype.",
        "Growing demand for bilingual/regional campaign adaptation alongside global English B2B communication.",
      ],
      services: ["digital-marketing", "search-engine-optimization", "brand-strategy", "social-media-marketing", "website-design-nextjs"],
      faqs: [
        {
          question: "Can ConnectKar support Chennai-based B2B and educational institutions remotely?",
          answer: "Yes. We run dedicated remote account pods with weekly milestone reviews, shared dashboards, and structured content approval workflows tailored for Chennai organizations.",
        },
      ],
      sortOrder: 3,
    },
    {
      slug: "delhi-ncr",
      city: "Delhi NCR",
      state: "Delhi / Haryana / Uttar Pradesh",
      tier: "TIER_1",
      serviceModel: "REMOTE",
      officeAddress: null,
      headline: "Full-Funnel Digital Marketing & Brand Strategy for Delhi NCR",
      intro: "Serving high-growth D2C brands, corporate groups, and B2B enterprises across New Delhi, Gurugram, and Noida through accountable remote delivery.",
      primaryKeyword: "digital marketing agency Delhi NCR",
      seoTitle: "Digital Marketing & Brand Services for Delhi NCR | ConnectKar",
      metaDescription: "Strategic digital marketing, performance ads, SEO, and AI automation services delivered by ConnectKar for Delhi, Gurugram, and Noida businesses.",
      challenges: [
        "Cutting through intense paid-ad competition across Gurugram and Noida startup ecosystems.",
        "Building long-term organic authority to reduce dependence on paid acquisition.",
      ],
      industries: ["D2C & E-Commerce", "Enterprise Consulting", "Real Estate", "EdTech", "Hospitality"],
      localConsiderations: [
        "Large enterprise headquarters in Gurugram and Noida paired with high-volume consumer demand across NCR.",
      ],
      services: ["performance-marketing", "digital-marketing", "brand-strategy", "ai-marketing-strategy"],
      faqs: [],
      sortOrder: 4,
    },
    {
      slug: "hyderabad",
      city: "Hyderabad",
      state: "Telangana",
      tier: "TIER_1",
      serviceModel: "REMOTE",
      officeAddress: null,
      headline: "Digital Growth & AI Search Optimization for Hyderabad Enterprises",
      intro: "Supporting Hyderabad's technology, pharma, healthcare, and infrastructure businesses with modern web engineering, SEO, and B2B lead generation.",
      primaryKeyword: "digital marketing agency Hyderabad",
      seoTitle: "Digital Marketing & SEO Services for Hyderabad | ConnectKar",
      metaDescription: "ConnectKar serves Hyderabad technology, healthcare, and enterprise businesses with SEO, AI search optimization, and conversion-led websites.",
      challenges: [
        "Communicating specialized life-sciences, enterprise tech, and B2B capabilities clearly to global buyers.",
      ],
      industries: ["Pharma & Life Sciences", "IT & Enterprise SaaS", "Healthcare", "Real Estate"],
      localConsiderations: [
        "Rapidly scaling enterprise corridors around HITEC City and Financial District driving B2B digital modernization.",
      ],
      services: ["search-engine-optimization", "ai-search-optimization", "website-design-nextjs", "digital-marketing"],
      faqs: [],
      sortOrder: 5,
    },
    {
      slug: "pune",
      city: "Pune",
      state: "Maharashtra",
      tier: "TIER_1",
      serviceModel: "REMOTE",
      officeAddress: null,
      headline: "Strategic Marketing & Web Engineering for Pune Businesses",
      intro: "Helping Pune's SaaS companies, industrial manufacturers, and education brands sharpen positioning and generate consistent digital enquiries.",
      primaryKeyword: "digital marketing agency Pune",
      seoTitle: "Digital Marketing & Branding Services for Pune | ConnectKar",
      metaDescription: "Strategic SEO, branding, B2B lead generation, and Next.js websites delivered by ConnectKar for Pune companies.",
      challenges: [
        "Scaling beyond referrals into predictable inbound digital pipelines.",
      ],
      industries: ["IT & SaaS", "Manufacturing & Engineering", "Education", "Automotive"],
      localConsiderations: [
        "Strong concentration of engineering-led B2B firms seeking credible global digital presence.",
      ],
      services: ["digital-marketing", "search-engine-optimization", "website-design-nextjs", "marketing-strategy"],
      faqs: [],
      sortOrder: 6,
    },
  ];

  for (const loc of locationsData) {
    await prisma.location.upsert({
      where: { slug: loc.slug },
      update: {
        city: loc.city,
        state: loc.state,
        tier: loc.tier,
        serviceModel: loc.serviceModel,
        officeAddress: loc.officeAddress,
        headline: loc.headline,
        intro: loc.intro,
        challengesJson: JSON.stringify(loc.challenges),
        industriesJson: JSON.stringify(loc.industries),
        localConsiderationsJson: JSON.stringify(loc.localConsiderations),
        servicesJson: JSON.stringify(loc.services),
        faqsJson: JSON.stringify(loc.faqs),
        seoTitle: loc.seoTitle,
        metaDescription: loc.metaDescription,
        primaryKeyword: loc.primaryKeyword,
        sortOrder: loc.sortOrder,
      },
      create: {
        slug: loc.slug,
        city: loc.city,
        state: loc.state,
        tier: loc.tier,
        serviceModel: loc.serviceModel,
        officeAddress: loc.officeAddress,
        headline: loc.headline,
        intro: loc.intro,
        challengesJson: JSON.stringify(loc.challenges),
        industriesJson: JSON.stringify(loc.industries),
        localConsiderationsJson: JSON.stringify(loc.localConsiderations),
        servicesJson: JSON.stringify(loc.services),
        faqsJson: JSON.stringify(loc.faqs),
        seoTitle: loc.seoTitle,
        metaDescription: loc.metaDescription,
        primaryKeyword: loc.primaryKeyword,
        sortOrder: loc.sortOrder,
      },
    });
  }

  // 6. International Markets
  const intlData = [
    {
      slug: "usa",
      country: "United States",
      region: "North America",
      currency: "USD",
      timezoneOverlap: "3–4 hours daily live overlap with US Eastern Time (morning EST / evening IST), plus structured async workflows for Central & Pacific teams.",
      deliveryModel: "Dedicated remote India-based strategy, design, SEO, and engineering pod integrated into your Slack, Notion/Linear, and CRM.",
      headline: "India-Based Marketing, SEO & AI Growth Partner for US Businesses",
      intro: "Senior strategic thinking, editorial design craft, technical SEO, and Next.js engineering delivered from India—built for US startups, B2B companies, and agencies seeking high-output execution without compromising brand standards.",
      primaryKeyword: "Indian marketing agency for US companies",
      seoTitle: "Indian Marketing & AI Growth Agency for US Companies | ConnectKar",
      metaDescription: "Partner with ConnectKar from India for US-standard digital marketing, technical SEO, GEO/AEO, Next.js web development, and AI workflow automation.",
      valueProps: [
        "US-market native editorial standards without generic offshore templates.",
        "Overlap meeting windows in US Eastern mornings plus overnight production velocity.",
        "Transparent USD monthly retainers or fixed-scope project sprints.",
      ],
      services: ["digital-marketing", "ai-search-optimization", "website-design-nextjs", "ai-agents-automation", "india-market-entry-marketing"],
      workflow: [
        "Discovery call in EST/PST-friendly slot",
        "Written scope, deliverables & KPI alignment",
        "Shared Slack/Workspace cadence with weekly video Looms & live check-ins",
        "Direct ownership of all ad accounts, repositories, and analytics",
      ],
      faqs: [
        {
          question: "How do you ensure copy and brand design match US buyer expectations?",
          answer: "Every US engagement undergoes editorial review tailored to American English conventions, category benchmarks, and direct buyer clarity.",
        },
      ],
      sortOrder: 1,
    },
    {
      slug: "uk",
      country: "United Kingdom",
      region: "Europe",
      currency: "GBP",
      timezoneOverlap: "4–5 hours daily live overlap with London (GMT/BST), enabling real-time collaboration across the core UK workday.",
      deliveryModel: "Remote specialist delivery pod supporting UK direct brands, B2B firms, and agency white-label overflow where agreed.",
      headline: "Strategic Digital Marketing & Web Partner in India for UK Businesses",
      intro: "High-craft branding, SEO, performance media, and Next.js development delivered with generous UK time-zone overlap and clear GDPR-aware data practices.",
      primaryKeyword: "digital marketing agency India for UK businesses",
      seoTitle: "Digital Marketing Agency in India for UK Businesses | ConnectKar",
      metaDescription: "ConnectKar helps UK companies scale SEO, AI search visibility, performance ads, and web development through a dedicated India-based agency team.",
      valueProps: [
        "Half-day live overlap with London working hours.",
        "Consent-first analytics and privacy-respecting lead capture workflows.",
        "British English editorial adaptation and transparent GBP/USD billing.",
      ],
      services: ["search-engine-optimization", "ai-search-optimization", "performance-marketing", "website-design-nextjs"],
      workflow: ["UK-hours discovery session", "Scope & compliance alignment", "Weekly sprint demos", "Monthly commercial reporting"],
      faqs: [],
      sortOrder: 2,
    },
    {
      slug: "uae",
      country: "United Arab Emirates",
      region: "Middle East",
      currency: "AED",
      timezoneOverlap: "Full workday alignment (IST is just 1.5 hours ahead of GST/Dubai), enabling seamless same-day collaboration.",
      deliveryModel: "Near-real-time remote marketing, creative, performance, and AI automation partner for Dubai, Abu Dhabi, and GCC businesses.",
      headline: "Digital Marketing, Branding & AI Automation for UAE Businesses",
      intro: "With virtually identical business hours to Dubai and Abu Dhabi, ConnectKar serves UAE enterprises, real estate, hospitality, and consumer brands with premium creative direction and performance acquisition.",
      primaryKeyword: "digital marketing outsourcing India for UAE businesses",
      seoTitle: "Digital Marketing & AI Agency India for UAE Businesses | ConnectKar",
      metaDescription: "Same-day time-zone collaboration for Dubai and Abu Dhabi companies seeking branding, performance marketing, SEO, and WhatsApp AI automation.",
      valueProps: [
        "Only 1.5 hours time difference with Dubai & Abu Dhabi.",
        "Deep expertise in WhatsApp Business lead flows and high-trust luxury/enterprise visual positioning.",
        "Cross-border reach for UAE brands targeting Indian diaspora or expanding into India.",
      ],
      services: ["brand-strategy", "performance-marketing", "ai-agents-automation", "digital-marketing", "india-market-entry-marketing"],
      workflow: ["Same-day GST/IST onboarding", "Bilingual/English channel planning", "Weekly creative & lead reviews"],
      faqs: [],
      sortOrder: 3,
    },
    {
      slug: "canada",
      country: "Canada",
      region: "North America",
      currency: "CAD",
      timezoneOverlap: "Daily morning overlap with Toronto/Montreal (EST) and structured async delivery for Vancouver (PST).",
      deliveryModel: "Dedicated remote marketing, SEO, and web engineering support for Canadian SMBs, SaaS, and agencies.",
      headline: "Outsourced Digital Marketing & SEO Partner for Canadian Businesses",
      intro: "Cost-effective, senior-led SEO, performance marketing, and Next.js engineering built for Canadian growth companies.",
      primaryKeyword: "outsource digital marketing to India",
      seoTitle: "India Marketing & SEO Partner for Canadian Businesses | ConnectKar",
      metaDescription: "Scale organic search, paid acquisition, and web platforms for Canadian companies with ConnectKar's India-based agency team.",
      valueProps: ["Structured morning EST live check-ins", "Full ownership of code and ad accounts", "Transparent milestone reporting"],
      services: ["digital-marketing", "search-engine-optimization", "website-design-nextjs", "ai-agents-automation"],
      workflow: ["Discovery call", "90-day roadmap", "Weekly sprint reporting"],
      faqs: [],
      sortOrder: 4,
    },
    {
      slug: "australia",
      country: "Australia",
      region: "APAC",
      currency: "AUD",
      timezoneOverlap: "3.5–5.5 hours daily overlap with Sydney and Melbourne (AEST/AEDT), ideal for live morning/afternoon reviews.",
      deliveryModel: "Remote growth marketing, SEO, creative production, and automation team serving Australian brands and agencies.",
      headline: "Digital Growth, SEO & Creative Partner for Australian Companies",
      intro: "Strong workday overlap with Sydney, Melbourne, and Brisbane makes ConnectKar an agile extension of Australian marketing teams.",
      primaryKeyword: "hire digital marketing agency in India",
      seoTitle: "India Digital Marketing & Web Agency for Australia | ConnectKar",
      metaDescription: "Partner with ConnectKar from India for Australian SEO, performance marketing, creative production, and Next.js engineering.",
      valueProps: ["Daily live overlap with Sydney & Melbourne", "Australian English editorial consistency", "Scalable sprint capacity"],
      services: ["search-engine-optimization", "performance-marketing", "website-design-nextjs", "ai-search-optimization"],
      workflow: ["AEST discovery session", "Sprint planning", "Bi-weekly review"],
      faqs: [],
      sortOrder: 5,
    },
    {
      slug: "singapore",
      country: "Singapore",
      region: "APAC",
      currency: "SGD",
      timezoneOverlap: "6+ hours daily workday overlap (SGT is 2.5 hours ahead of IST), enabling real-time regional execution.",
      deliveryModel: "Strategic marketing, AI search optimization, and India market-entry partner for Singapore HQs expanding across APAC & India.",
      headline: "APAC & India Growth Marketing Partner for Singapore Companies",
      intro: "Serving Singapore-headquartered B2B firms, FinTechs, and regional brands scaling digital acquisition across APAC and entering the Indian market.",
      primaryKeyword: "Indian marketing agency for international businesses",
      seoTitle: "Marketing & India Market-Entry Partner for Singapore | ConnectKar",
      metaDescription: "ConnectKar helps Singapore businesses execute regional SEO, AI search optimization, and India market-entry marketing.",
      valueProps: ["Near-full workday overlap with Singapore", "Dual expertise in regional B2B SaaS and India market entry"],
      services: ["india-market-entry-marketing", "ai-search-optimization", "marketing-strategy", "website-design-nextjs"],
      workflow: ["Regional discovery", "Market & channel plan", "Weekly executive sync"],
      faqs: [],
      sortOrder: 6,
    },
  ];

  for (const m of intlData) {
    await prisma.internationalMarket.upsert({
      where: { slug: m.slug },
      update: {
        country: m.country,
        region: m.region,
        currency: m.currency,
        timezoneOverlap: m.timezoneOverlap,
        deliveryModel: m.deliveryModel,
        headline: m.headline,
        intro: m.intro,
        valuePropsJson: JSON.stringify(m.valueProps),
        servicesJson: JSON.stringify(m.services),
        workflowJson: JSON.stringify(m.workflow),
        faqsJson: JSON.stringify(m.faqs),
        seoTitle: m.seoTitle,
        metaDescription: m.metaDescription,
        primaryKeyword: m.primaryKeyword,
        sortOrder: m.sortOrder,
      },
      create: {
        slug: m.slug,
        country: m.country,
        region: m.region,
        currency: m.currency,
        timezoneOverlap: m.timezoneOverlap,
        deliveryModel: m.deliveryModel,
        headline: m.headline,
        intro: m.intro,
        valuePropsJson: JSON.stringify(m.valueProps),
        servicesJson: JSON.stringify(m.services),
        workflowJson: JSON.stringify(m.workflow),
        faqsJson: JSON.stringify(m.faqs),
        seoTitle: m.seoTitle,
        metaDescription: m.metaDescription,
        primaryKeyword: m.primaryKeyword,
        sortOrder: m.sortOrder,
      },
    });
  }

  // 7. Industries
  const industriesData = [
    {
      slug: "b2b-saas",
      name: "B2B & SaaS",
      headline: "Demand Generation, Positioning & AI Search for B2B & SaaS",
      intro: "Long sales cycles require sharp category positioning, authoritative technical content, and CRM-connected demand capture.",
      challenges: ["High CPCs on bottom-funnel SaaS keywords", "Complex multi-stakeholder buying committees", "Low organic visibility in AI vendor shortlists"],
      solutions: ["Entity & AI Search Optimization (GEO/AEO)", "Conversion-engineered Next.js marketing sites", "ABM & LinkedIn thought-leadership funnels"],
      services: ["marketing-strategy", "ai-search-optimization", "website-design-nextjs", "performance-marketing"],
      seoTitle: "B2B & SaaS Marketing Agency India | ConnectKar",
      metaDescription: "Pipeline-focused B2B and SaaS marketing, technical SEO, GEO, and web engineering by ConnectKar.",
      sortOrder: 1,
    },
    {
      slug: "d2c-retail",
      name: "D2C & E-Commerce",
      headline: "Brand Storytelling, Paid Media & Conversion Systems for D2C",
      intro: "Sustainable D2C growth balances distinctive brand identity with disciplined creative testing, retention flows, and fast storefronts.",
      challenges: ["Rising CAC across Meta and shopping auctions", "High cart abandonment and weak repeat purchase rates"],
      solutions: ["Performance creative sprints & art direction", "Server-side CAPI tracking & CRO", "WhatsApp and email lifecycle retention"],
      services: ["brand-strategy", "performance-marketing", "social-media-marketing", "ai-creative-production"],
      seoTitle: "D2C & E-Commerce Growth Marketing Agency India | ConnectKar",
      metaDescription: "Scale D2C brand equity and customer acquisition with ConnectKar's performance marketing, branding, and conversion engineering.",
      sortOrder: 2,
    },
    {
      slug: "fintech",
      name: "FinTech & Financial Services",
      headline: "Trust-First Brand & Acquisition Systems for FinTech",
      intro: "Financial buyers scrutinize credibility. We pair compliant, plain-spoken messaging with authoritative organic search and clean product storytelling.",
      challenges: ["Strict regulatory and advertising policy boundaries", "Building trust quickly with retail and institutional decision-makers"],
      solutions: ["E-E-A-T compliant content hubs", "Editorial design systems & authority PR", "Consent-first lead qualification"],
      services: ["brand-strategy", "search-engine-optimization", "ai-search-optimization", "marketing-strategy"],
      seoTitle: "FinTech Marketing & SEO Agency India | ConnectKar",
      metaDescription: "Trust-centered branding, E-E-A-T SEO, and compliant acquisition marketing for FinTech brands by ConnectKar.",
      sortOrder: 3,
    },
    {
      slug: "healthcare",
      name: "Healthcare & Life Sciences",
      headline: "Patient-Centric Digital Presence & Local Search for Healthcare",
      intro: "Accurate medical communication, local search visibility, and frictionless appointment booking built around patient trust.",
      challenges: ["High YMYL (Your Money Your Life) search quality requirements", "Fragmented local discovery across multi-clinic networks"],
      solutions: ["Doctor-reviewed E-E-A-T content architecture", "Local SEO & WhatsApp appointment workflows", "Accessible WCAG-compliant web experiences"],
      services: ["search-engine-optimization", "website-design-nextjs", "ai-agents-automation", "digital-marketing"],
      seoTitle: "Healthcare Digital Marketing & Local SEO India | ConnectKar",
      metaDescription: "E-E-A-T healthcare marketing, local SEO, and patient booking automation by ConnectKar.",
      sortOrder: 4,
    },
    {
      slug: "education",
      name: "Education & EdTech",
      headline: "Enrolment Funnels & Brand Authority for Education",
      intro: "Connecting universities, training institutes, and EdTech platforms with high-intent learners and parents across India and overseas.",
      challenges: ["Seasonal admission peaks requiring agile lead qualification", "Differentiating outcomes in crowded course categories"],
      solutions: ["Full-funnel search & social enrolment campaigns", "CRM-connected counsellor lead routing", "Program-specific SEO & FAQ hubs"],
      services: ["digital-marketing", "performance-marketing", "ai-agents-automation", "social-media-marketing"],
      seoTitle: "Education & EdTech Marketing Agency India | ConnectKar",
      metaDescription: "Full-funnel student acquisition, SEO, and CRM lead workflows for education and EdTech brands by ConnectKar.",
      sortOrder: 5,
    },
    {
      slug: "real-estate-infrastructure",
      name: "Real Estate & Infrastructure",
      headline: "High-Intent Lead Generation & Brand Craft for Real Estate",
      intro: "Elevated architectural storytelling paired with precision geo-targeted acquisition and automated site-visit qualification.",
      challenges: ["High volume of unqualified inquiries wasting sales-team hours", "Generic brochure websites failing to convey project stature"],
      solutions: ["Editorial project showcases & fast mobile landing pages", "WhatsApp & CRM lead pre-qualification", "High-intent search & Meta retargeting"],
      services: ["brand-strategy", "performance-marketing", "website-design-nextjs", "ai-agents-automation"],
      seoTitle: "Real Estate Digital Marketing & Branding India | ConnectKar",
      metaDescription: "Editorial branding, high-intent lead generation, and CRM qualification for real estate developers by ConnectKar.",
      sortOrder: 6,
    },
  ];

  for (const ind of industriesData) {
    await prisma.industry.upsert({
      where: { slug: ind.slug },
      update: {
        name: ind.name,
        headline: ind.headline,
        intro: ind.intro,
        challengesJson: JSON.stringify(ind.challenges),
        solutionsJson: JSON.stringify(ind.solutions),
        servicesJson: JSON.stringify(ind.services),
        seoTitle: ind.seoTitle,
        metaDescription: ind.metaDescription,
        sortOrder: ind.sortOrder,
      },
      create: {
        slug: ind.slug,
        name: ind.name,
        headline: ind.headline,
        intro: ind.intro,
        challengesJson: JSON.stringify(ind.challenges),
        solutionsJson: JSON.stringify(ind.solutions),
        servicesJson: JSON.stringify(ind.services),
        seoTitle: ind.seoTitle,
        metaDescription: ind.metaDescription,
        sortOrder: ind.sortOrder,
      },
    });
  }

  // 8. Sample Case Studies (Explicitly Marked as Editorial Templates Pending Verified Client Approval)
  const caseStudiesData = [
    {
      slug: "b2b-saas-brand-and-search-architecture",
      title: "Repositioning & Technical Search Architecture for a Multi-Market B2B Platform",
      clientName: "Sample Case Study Template — Replace in Admin",
      clientConfidential: true,
      industry: "B2B & SaaS",
      market: "Bengaluru & United States",
      coverImage: "/images/brand-identity.jpg",
      coverImageAlt: "Tactile brand identity stationery and positioning manual on travertine stone",
      challenge:
        "Demonstrates ConnectKar's editorial case study layout: outlining how a fragmented product narrative and unindexed JavaScript marketing pages restrict organic enterprise discovery across India and North America.",
      strategy:
        "Consolidate messaging around buyer pain points, rebuild the web platform on server-rendered Next.js with structured JSON-LD entities, and align content clusters to commercial search intent.",
      execution:
        "Delivered complete verbal and visual identity guidelines, modular landing templates, AEO/GEO question hubs, and CRM-connected demo attribution.",
      deliverables: [
        "Brand Positioning & Visual System",
        "Next.js App Router Website",
        "Technical SEO & JSON-LD Graph",
        "CRM Lead Attribution Setup",
      ],
      metrics: [
        { label: "Status", value: "Template — Insert Verified Client Metrics in Admin" },
        { label: "Delivery Model", value: "Remote Multi-Market Pod" },
      ],
      isVerifiedMetrics: false,
      isSamplePlaceholder: true,
      featured: true,
      seoTitle: "B2B SaaS Brand & Search Architecture Case Study Template | ConnectKar",
      metaDescription: "Editorial case study framework illustrating ConnectKar's approach to B2B brand positioning, technical SEO, and Next.js engineering.",
      serviceSlugs: ["brand-strategy", "search-engine-optimization", "website-design-nextjs"],
    },
    {
      slug: "d2c-creative-production-and-acquisition-system",
      title: "Integrated Creative Direction & Performance Funnel for a Modern Consumer Brand",
      clientName: "Sample Case Study Template — Replace in Admin",
      clientConfidential: true,
      industry: "D2C & E-Commerce",
      market: "Mumbai & Tier-1 India",
      coverImage: "/images/ai-studio.jpg",
      coverImageAlt: "Commercial film camera and minimalist lighting setup in creative studio",
      challenge:
        "Illustrates how consumer brands overcome creative fatigue and unreliable browser attribution across high-competition metro markets.",
      strategy:
        "Pair commercial studio art direction with disciplined ad-angle testing, server-side Conversions API tracking, and dedicated high-speed landing pages.",
      execution:
        "Produced campaign visual kits, structured Meta and Google Shopping funnels, and consent-based WhatsApp retention journeys.",
      deliverables: [
        "Campaign Art Direction & Visual Kit",
        "Google & Meta Performance Funnel",
        "Server-Side CAPI Measurement",
        "Landing Page CRO Framework",
      ],
      metrics: [
        { label: "Status", value: "Template — Insert Verified Client Metrics in Admin" },
        { label: "Market Scope", value: "Mumbai, Bengaluru, Delhi NCR" },
      ],
      isVerifiedMetrics: false,
      isSamplePlaceholder: true,
      featured: true,
      seoTitle: "D2C Creative & Performance Funnel Case Study Template | ConnectKar",
      metaDescription: "Editorial case study layout demonstrating ConnectKar's combined creative studio and performance marketing methodology.",
      serviceSlugs: ["performance-marketing", "ai-creative-production", "social-media-marketing"],
    },
    {
      slug: "india-market-entry-localization-blueprint",
      title: "India Market-Entry Positioning & Digital Launch for an International Brand",
      clientName: "Sample Case Study Template — Replace in Admin",
      clientConfidential: true,
      industry: "Global Enterprise / Market Entry",
      market: "UK / UAE to India",
      coverImage: "/images/india-global.jpg",
      coverImageAlt: "Contemporary warm sandstone commercial architecture in India at golden hour",
      challenge:
        "Outlines how overseas brands bridge cultural, pricing, and channel differences when launching into Mumbai, Bengaluru, and Chennai.",
      strategy:
        "Run a metro-focused digital validation sprint pairing localized messaging, regional search optimization, and automated lead qualification before committing to heavy fixed infrastructure.",
      execution:
        "Built localized India landing experiences, structured commercial keyword clusters, and deployed CRM + WhatsApp lead routing with live overseas stakeholder dashboards.",
      deliverables: [
        "India Consumer & Demand Brief",
        "Localized Brand Messaging",
        "Metro Digital Launch Campaigns",
        "WhatsApp & CRM Qualification Flow",
      ],
      metrics: [
        { label: "Status", value: "Template — Insert Verified Client Metrics in Admin" },
        { label: "Collaboration", value: "Cross-Time-Zone Executive Delivery" },
      ],
      isVerifiedMetrics: false,
      isSamplePlaceholder: true,
      featured: true,
      seoTitle: "India Market Entry Digital Launch Case Study Template | ConnectKar",
      metaDescription: "Editorial case study framework demonstrating ConnectKar's India market-entry marketing methodology for foreign companies.",
      serviceSlugs: ["india-market-entry-marketing", "marketing-strategy", "ai-agents-automation"],
    },
  ];

  for (const cs of caseStudiesData) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: {},
      create: {
        slug: cs.slug,
        title: cs.title,
        clientName: cs.clientName,
        clientConfidential: cs.clientConfidential,
        industry: cs.industry,
        market: cs.market,
        coverImage: cs.coverImage,
        coverImageAlt: cs.coverImageAlt,
        challenge: cs.challenge,
        strategy: cs.strategy,
        execution: cs.execution,
        deliverablesJson: JSON.stringify(cs.deliverables),
        metricsJson: JSON.stringify(cs.metrics),
        isVerifiedMetrics: cs.isVerifiedMetrics,
        isSamplePlaceholder: cs.isSamplePlaceholder,
        featured: cs.featured,
        published: true,
        seoTitle: cs.seoTitle,
        metaDescription: cs.metaDescription,
        serviceSlugsJson: JSON.stringify(cs.serviceSlugs),
      },
    });
  }

  // 9. Placeholder Testimonials (Strictly unapproved until verified by ConnectKar)
  const existingTestCount = await prisma.testimonial.count();
  if (existingTestCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          quote: "[PLACEHOLDER — PENDING VERIFIED CLIENT QUOTE] Replace this record in Admin > Work & Testimonials with an approved client endorsement before publication.",
          authorName: "Pending Client Approval",
          authorRole: "Leadership Role",
          company: "Verified Client Organization",
          market: "Mumbai, India",
          approved: false,
          isPlaceholder: true,
          sortOrder: 1,
        },
      ],
    });
  }

  // 10. Authors & Original AEO/GEO Editorial Articles
  const author1 = await prisma.author.upsert({
    where: { slug: "connectkar-strategy-desk" },
    update: {},
    create: {
      slug: "connectkar-strategy-desk",
      name: "ConnectKar Strategy Desk",
      role: "Marketing Strategy & Technical SEO Editorial Team",
      bio: "ConnectKar's senior strategy, technical SEO, and AI search practitioners publishing practical playbooks for Indian and international growth leaders. Update with named founder/author profiles in Admin > Authors.",
      expertiseJson: JSON.stringify(["Technical SEO", "AEO & GEO", "India Market Entry", "B2B Growth Strategy"]),
    },
  });

  const blogPostsData = [
    {
      slug: "difference-between-seo-aeo-and-geo",
      title: "What Is the Difference Between SEO, AEO, and GEO? A Practical Guide for Growth Leaders",
      excerpt:
        "A clear breakdown of Search Engine Optimization (SEO), Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO)—and how businesses should align their content without chasing hype.",
      category: "AI Search & SEO",
      tags: ["SEO", "AEO", "GEO", "AI Search", "Entity SEO"],
      coverImage: "/images/hero-studio.jpg",
      coverImageAlt: "Sunlit strategy studio table with editorial layout proofs and brand color swatches",
      primaryKeyword: "difference between SEO AEO and GEO",
      seoTitle: "SEO vs AEO vs GEO: Key Differences Explained | ConnectKar",
      metaDescription: "Understand the practical differences between SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) and how to structure your website for all three.",
      relatedServices: ["ai-search-optimization", "search-engine-optimization"],
      faqs: [
        {
          question: "Does GEO replace traditional SEO?",
          answer: "No. Traditional technical SEO—crawlability, fast server-rendered HTML, clean canonicals, and authoritative content—remains the underlying foundation that both classic search engines and AI search crawlers rely on.",
        },
        {
          question: "Can any agency guarantee citations inside ChatGPT or Google AI Overviews?",
          answer: "No. Generative systems synthesize answers probabilistically from live retrieval and model weights. Agencies can maximize eligibility through clarity, entity consistency, and verifiable expertise, not guarantee fixed placements.",
        },
      ],
      references: [
        { label: "Google Search Central — AI Features and Your Website", url: "https://developers.google.com/search/docs/appearance/ai-features" },
        { label: "Schema.org Structured Data Vocabulary", url: "https://schema.org/" },
      ],
      contentHtml: `<p>Search behavior has expanded from ten blue links to direct answers and conversational AI synthesis across Google AI Overviews, ChatGPT Search, Perplexity, and Gemini. For marketing leaders, understanding where <strong>SEO</strong>, <strong>AEO</strong>, and <strong>GEO</strong> overlap—and where they differ—prevents wasted budget on duplicate tactics.</p>
<h2>Quick Comparison: SEO vs. AEO vs. GEO</h2>
<table><thead><tr><th>Discipline</th><th>Primary Goal</th><th>Key Signals</th></tr></thead><tbody><tr><td><strong>SEO</strong> (Search Engine Optimization)</td><td>Earn organic visibility and clicks in search engine result pages (Google, Bing).</td><td>Technical crawlability, Core Web Vitals, search-intent relevance, internal linking, authority.</td></tr><tr><td><strong>AEO</strong> (Answer Engine Optimization)</td><td>Provide direct, concise answers for featured snippets, voice search, and instant Q&amp;A results.</td><td>Natural-language question headings, succinct 40–60 word definitions, comparison tables, FAQ schema.</td></tr><tr><td><strong>GEO</strong> (Generative Engine Optimization)</td><td>Make your brand and expertise easy for AI search systems to retrieve, understand, and cite accurately.</td><td>Entity consistency, original evidence, named authors, transparent dates, clean crawler access.</td></tr></tbody></table>
<h2>Why You Should Treat Them as One Connected System</h2>
<p>Creating separate, thin pages to chase "GEO" and "LLMO" keywords independently causes keyword cannibalization and weakens topical authority. Instead, modern websites should maintain a single technical foundation:</p>
<ul><li><strong>Server-rendered primary content:</strong> Ensure every important heading, table, and commercial fact exists in initial HTML without requiring client-side execution or login.</li><li><strong>Consistent entity graph:</strong> Connect your <code>Organization</code>, <code>Service</code>, <code>Author</code>, and <code>Article</code> JSON-LD schemas with stable identifiers.</li><li><strong>Verifiable editorial substance:</strong> Publish original frameworks, real delivery workflows, and honest scope limits rather than generic AI-spun summaries.</li></ul>
<h2>Practical Next Steps for Marketing Teams</h2>
<p>Audit your core commercial pages first: do they answer buyer questions directly, specify who you serve, and load cleanly on mobile? Next, review your <code>robots.txt</code> policy to make deliberate choices about search discovery crawlers versus model training crawlers.</p>`,
    },
    {
      slug: "how-foreign-companies-market-in-india",
      title: "How a Foreign Company Can Market Its Products Effectively in India",
      excerpt:
        "A pragmatic India market-entry marketing framework covering metro prioritization, messaging localization, digital channel mix, and remote demand validation.",
      category: "India Market Entry",
      tags: ["India Market Entry", "International Marketing", "Localization", "Strategy"],
      coverImage: "/images/india-global.jpg",
      coverImageAlt: "Contemporary Indian sandstone commercial building representing global business connectivity",
      primaryKeyword: "how to market a foreign brand in India",
      seoTitle: "How Foreign Companies Can Market Effectively in India | ConnectKar",
      metaDescription: "Learn how international brands localize positioning, prioritize Indian metro markets, and validate demand digitally before scaling across India.",
      relatedServices: ["india-market-entry-marketing", "marketing-strategy"],
      faqs: [
        {
          question: "Which Indian cities should an international brand target first?",
          answer: "Most B2B SaaS and premium consumer brands begin with focused digital pilots in Mumbai, Bengaluru, Delhi NCR, and Chennai before expanding into Hyderabad, Pune, and high-growth Tier 2 markets.",
        },
      ],
      references: [],
      contentHtml: `<p>India offers immense commercial scale, yet many international brands underperform during launch because they treat the country as a uniform market or import Western ad messaging verbatim.</p>
<h2>1. Prioritize Metro Clusters Before National Spend</h2>
<p>Consumer behavior, enterprise budgets, and media costs vary dramatically between Mumbai, Bengaluru, Chennai, Delhi NCR, and Tier 2 cities. Starting with 2 to 3 metro clusters aligned to your category lets you gather reliable CAC and conversion signal without diluting spend.</p>
<h2>2. Adapt Value Propositions—Not Just Currency</h2>
<p>Indian B2B and consumer buyers evaluate ROI, reliability, and after-sales support closely. Effective localization clarifies total value, local implementation support, and practical proof points rather than relying solely on global brand heritage.</p>
<h2>3. Align Channels to Local Buying Habits</h2>
<ul><li><strong>Search &amp; AI discovery:</strong> Indian buyers extensively compare vendors via Google Search and AI assistants before engaging sales.</li><li><strong>WhatsApp &amp; conversational speed:</strong> In many Indian B2B and high-ticket consumer categories, fast WhatsApp Business qualification dramatically improves enquiry-to-meeting conversion compared to email-only forms.</li><li><strong>LinkedIn &amp; founder credibility:</strong> Critical for B2B enterprises in Bengaluru, Mumbai, and Chennai.</li></ul>
<h2>4. Validate Through a 90-Day Digital Pilot</h2>
<p>Before signing long-term offline distribution commitments, run localized landing pages, targeted search and social campaigns, and structured lead qualification with an India-based marketing partner who provides transparent reporting in your time zone.</p>`,
    },
    {
      slug: "how-to-choose-a-digital-marketing-agency-in-india",
      title: "How to Choose a Digital Marketing Agency in India: A Buyer's Evaluation Checklist",
      excerpt:
        "The concrete criteria—account ownership, technical capability, reporting honesty, and strategic fit—that separate dependable agency partners from generic vendors.",
      category: "Marketing Strategy",
      tags: ["Agency Selection", "Digital Marketing India", "CRO", "SEO"],
      coverImage: "/images/brand-identity.jpg",
      coverImageAlt: "Minimalist brand guidelines book and strategy cards arranged on stone table",
      primaryKeyword: "how to choose a digital marketing agency",
      seoTitle: "How to Choose a Digital Marketing Agency in India | ConnectKar",
      metaDescription: "Evaluate Indian digital marketing agencies objectively across strategy, technical SEO, ad account ownership, reporting integrity, and team seniority.",
      relatedServices: ["digital-marketing", "marketing-strategy"],
      faqs: [
        {
          question: "What is the biggest red flag when evaluating a marketing agency?",
          answer: "Guaranteed #1 Google rankings, refusal to grant full admin ownership of your ad accounts and analytics, or presenting unverifiable vanity metrics without linking to qualified enquiries.",
        },
      ],
      references: [],
      contentHtml: `<p>Selecting a marketing agency in India can feel overwhelming—hundreds of vendors make identical promises around growth, rankings, and viral reach. A structured evaluation protects your budget and timeline.</p>
<h2>1. Demand Full Asset and Account Ownership</h2>
<p>Your business must retain direct administrative ownership of your Google Analytics 4, Search Console, Google Ads, Meta Business Manager, domain DNS, and website codebase from day one.</p>
<h2>2. Distinguish Strategy from Task Execution</h2>
<p>Ask prospective agencies how they diagnose buyer objections, landing page friction, and CRM lead quality before recommending ad budgets or content calendars.</p>
<h2>3. Inspect Technical Depth</h2>
<p>Modern marketing depends on clean engineering: server-side tracking, Core Web Vitals, schema markup, and proper redirect hygiene. Ask who will actually implement technical recommendations.</p>
<h2>4. Look for Honest Boundaries</h2>
<p>Credible partners tell you what they can deliver in-house, what requires client input, and why no legitimate agency can guarantee fixed organic rankings or AI search citations.</p>`,
    },
    {
      slug: "should-you-outsource-marketing-to-an-indian-agency",
      title: "Should You Outsource Marketing to an Indian Agency? Delivery, Quality & Governance Guide",
      excerpt:
        "An objective look at when partnering with an India-based marketing and creative agency works well for US, UK, UAE, and APAC companies—and how to structure governance.",
      category: "International Growth",
      tags: ["Outsourcing", "Global Delivery", "Remote Marketing Team", "India"],
      coverImage: "/images/ai-studio.jpg",
      coverImageAlt: "Precision studio production setup reflecting modern agency craft",
      primaryKeyword: "should I outsource marketing to an Indian agency",
      seoTitle: "Should You Outsource Marketing to an Indian Agency? | ConnectKar",
      metaDescription: "Explore the real advantages, trade-offs, time-zone workflows, and quality governance required to successfully partner with a marketing agency in India.",
      relatedServices: ["digital-marketing", "website-design-nextjs", "ai-agents-automation"],
      faqs: [],
      references: [],
      contentHtml: `<p>International companies across the US, UK, UAE, Australia, and Singapore increasingly partner with specialized Indian marketing agencies—not merely for cost efficiency, but for multidisciplinary speed across SEO, web engineering, creative production, and marketing automation.</p>
<h2>When an India-Based Partner Makes Strong Sense</h2>
<ul><li>You need senior multidisciplinary execution (strategy, UX, Next.js, technical SEO, paid media) faster than local hiring allows.</li><li>You want structured sprint velocity where deliverables progress overnight relative to US or European hours.</li><li>You are planning future expansion into India or APAC markets.</li></ul>
<h2>How to Ensure High Quality and Brand Alignment</h2>
<p>Successful cross-border engagements rely on written briefs, explicit editorial voice guides, overlapping weekly review slots, and direct visibility into project boards and CRM metrics. Avoid ultra-low-cost volume vendors; select a partner whose own brand craft, technical speed, and clarity reflect the standard you expect for your customers.</p>`,
    },
  ];

  for (const post of blogPostsData) {
    const plain = post.contentHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const words = plain.split(/\s+/).filter(Boolean).length;
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        contentHtml: post.contentHtml,
        category: post.category,
        tagsJson: JSON.stringify(post.tags),
        coverImage: post.coverImage,
        coverImageAlt: post.coverImageAlt,
        authorId: author1.id,
        status: "PUBLISHED",
        featured: true,
        wordCount: words,
        readingTime: Math.max(1, Math.ceil(words / 220)),
        faqsJson: JSON.stringify(post.faqs),
        relatedServicesJson: JSON.stringify(post.relatedServices),
        referencesJson: JSON.stringify(post.references),
        seoTitle: post.seoTitle,
        metaDescription: post.metaDescription,
        primaryKeyword: post.primaryKeyword,
        publishedAt: new Date("2026-12-10T09:00:00Z"),
        contentUpdatedAt: new Date("2026-12-18T09:00:00Z"),
      },
    });
  }

  // 11. Emerging Marketing Glossary
  const glossaryData = [
    {
      slug: "generative-engine-optimization-geo",
      term: "Generative Engine Optimization (GEO)",
      category: "AI Search",
      shortDefinition: "The practice of structuring brand entities, authoritative content, and technical signals so generative AI search systems can accurately understand and reference your organization.",
      explanation: "Unlike keyword-density tactics, GEO focuses on factual clarity, verifiable expertise, consistent entity metadata across the web, clean server-rendered HTML, and well-structured answers to complex buyer questions across Google AI Overviews, ChatGPT Search, Perplexity, and Gemini.",
      businessApplications: [
        "Improving brand discoverability during AI-assisted vendor shortlisting.",
        "Ensuring AI assistants describe your services, markets, and differentiators accurately.",
      ],
      examples: ["Structuring a comprehensive service specification with clear deliverables, scope boundaries, and linked Organization/Service JSON-LD."],
      relatedServices: ["ai-search-optimization", "search-engine-optimization"],
    },
    {
      slug: "answer-engine-optimization-aeo",
      term: "Answer Engine Optimization (AEO)",
      category: "AI Search",
      shortDefinition: "Optimizing content structure to deliver direct, concise, accurate answers for question-based searches, featured snippets, and voice assistants.",
      explanation: "AEO prioritizes natural-language question headings, succinct summary answers right below headings, comparison tables, and structured FAQPage markup so search and answer interfaces can extract accurate responses without ambiguity.",
      businessApplications: ["Capturing high-intent buyer questions such as agency evaluation criteria and service comparisons."],
      examples: ["Adding concise 50-word factual definitions and decision tables to core service guides."],
      relatedServices: ["ai-search-optimization", "search-engine-optimization"],
    },
    {
      slug: "large-language-model-optimization-llmo",
      term: "Large Language Model Optimization (LLMO)",
      category: "AI Search",
      shortDefinition: "Aligning digital brand documentation, entity consistency, and crawlable content so LLM-powered retrieval tools accurately represent a business.",
      explanation: "LLMO overlaps closely with GEO and Entity SEO. Rather than chasing separate pages, organizations should treat LLMO as part of a unified AI Search Optimization discipline backed by authoritative first-party content.",
      businessApplications: ["Reducing brand hallucination when prospects query AI tools about your company."],
      examples: ["Maintaining consistent positioning, verified service lists, and optional llms.txt summaries."],
      relatedServices: ["ai-search-optimization"],
    },
    {
      slug: "agentic-ai",
      term: "Agentic AI",
      category: "AI Automation",
      shortDefinition: "AI systems capable of planning multi-step tasks, calling authorized tools or APIs, and executing workflows within human-defined guardrails.",
      explanation: "In marketing operations, agentic workflows can qualify inbound leads, enrich CRM records, draft briefs, or flag anomalies—while requiring explicit human approval before sending external commercial commitments.",
      businessApplications: ["Automated lead triage, appointment scheduling, and cross-system CRM updates."],
      examples: ["An inbound website assistant qualifying project scope and logging a structured draft into the agency CRM."],
      relatedServices: ["ai-agents-automation", "ai-marketing-strategy"],
    },
    {
      slug: "entity-seo",
      term: "Entity SEO",
      category: "Search Architecture",
      shortDefinition: "Optimizing around clearly defined people, organizations, services, and concepts—and the relationships between them—rather than isolated keyword strings.",
      explanation: "Search engines and AI systems map the web as a knowledge graph of entities. Consistent naming, structured JSON-LD `@id` references, author profiles, and topical depth help systems disambiguate your brand.",
      businessApplications: ["Strengthening brand authority across national and international search markets."],
      examples: ["Linking Organization, Service, Author, and Article structured data through persistent canonical IDs."],
      relatedServices: ["search-engine-optimization", "ai-search-optimization"],
    },
    {
      slug: "semantic-seo",
      term: "Semantic SEO",
      category: "Search Architecture",
      shortDefinition: "Covering a subject comprehensively—addressing related concepts, buyer intent, and follow-up questions—rather than repeating exact-match keywords.",
      explanation: "Semantic SEO aligns site architecture with how buyers actually research problems, connecting pillar pages, supporting guides, glossary definitions, and service specifications.",
      businessApplications: ["Building topical authority across commercial service clusters without keyword cannibalization."],
      examples: ["Connecting a core Performance Marketing page to guides on CAPI tracking, CRO, and unit economics."],
      relatedServices: ["search-engine-optimization"],
    },
    {
      slug: "zero-click-search",
      term: "Zero-Click Search",
      category: "AI Search",
      shortDefinition: "Search queries resolved directly on the results page through AI summaries, knowledge panels, or featured snippets without a click to a website.",
      explanation: "While zero-click behavior reduces simple informational clicks, brand impressions and accurate citations inside those answers influence high-intent branded searches and vendor shortlists.",
      businessApplications: ["Measuring branded search lift and AI referrals alongside traditional organic sessions."],
      examples: ["Buyers reading a comparison summary in Google AI Overviews and then searching directly for a cited agency."],
      relatedServices: ["ai-search-optimization", "marketing-strategy"],
    },
    {
      slug: "first-party-data",
      term: "First-Party Data",
      category: "Measurement",
      shortDefinition: "Information a business collects directly from its own audience, website interactions, and CRM with transparent user consent.",
      explanation: "As third-party cookies lose reliability, clean first-party data paired with server-side conversion APIs powers accurate attribution and compliant personalization.",
      businessApplications: ["Improving paid ad bidding accuracy via CRM-verified conversion feedback."],
      examples: ["Sending hashed, consent-approved qualified lead events from CRM to Meta CAPI or Google Enhanced Conversions."],
      relatedServices: ["performance-marketing", "ai-agents-automation"],
    },
    {
      slug: "dark-social",
      term: "Dark Social",
      category: "Measurement",
      shortDefinition: "Private sharing and peer recommendations across WhatsApp, Slack, LinkedIn DMs, and email that standard web analytics often misattribute as 'Direct' traffic.",
      explanation: "In Indian and global B2B buying, major vendor recommendations happen in private founder groups and WhatsApp chats. Combining self-reported 'How did you hear about us?' fields with analytics exposes this hidden demand.",
      businessApplications: ["Capturing true attribution for founder-led content, podcasts, and editorial guides."],
      examples: ["Adding an optional discovery-source field on consultation forms alongside automated UTM capture."],
      relatedServices: ["social-media-marketing", "marketing-strategy"],
    },
    {
      slug: "marketing-mix-modeling",
      term: "Marketing Mix Modeling (MMM)",
      category: "Measurement",
      shortDefinition: "A statistical measurement approach that estimates the incremental impact of different marketing channels and external factors on revenue without relying on user-level cookies.",
      explanation: "MMM complements last-click and platform-reported attribution by helping leadership distinguish genuinely incremental spend from channels claiming credit for existing demand.",
      businessApplications: ["Guiding quarterly budget reallocation across brand, search, and paid social."],
      examples: ["Evaluating combined organic, paid search, and brand campaign lift across Indian metro markets."],
      relatedServices: ["performance-marketing", "marketing-strategy"],
    },
  ];

  for (const g of glossaryData) {
    await prisma.glossaryTerm.upsert({
      where: { slug: g.slug },
      update: {},
      create: {
        slug: g.slug,
        term: g.term,
        category: g.category,
        shortDefinition: g.shortDefinition,
        explanation: g.explanation,
        businessApplicationsJson: JSON.stringify(g.businessApplications),
        examplesJson: JSON.stringify(g.examples),
        relatedServicesJson: JSON.stringify(g.relatedServices),
        published: true,
        seoTitle: `${g.term} — Marketing Glossary | ConnectKar`,
        metaDescription: g.shortDefinition,
      },
    });
  }

  // 12. Global AEO FAQs
  const globalFaqs = [
    {
      question: "How much does digital marketing cost in India?",
      answer:
        "Digital marketing budgets in India vary significantly based on channel scope, competition, and market targets. Focused single-channel SEO or social retainers for SMBs typically differ from multi-channel national or international growth engagements. Use ConnectKar's interactive Budget Estimator for an indicative range, or request a tailored proposal aligned to your actual goals.",
      category: "Pricing & Scope",
      featured: true,
      sortOrder: 1,
    },
    {
      question: "Which cities in India does ConnectKar serve?",
      answer:
        "ConnectKar serves businesses across India—including priority markets Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, and Pune—as well as international clients in the US, UK, UAE, Canada, Australia, and Singapore via structured remote and hybrid delivery.",
      category: "Markets & Delivery",
      featured: true,
      sortOrder: 2,
    },
    {
      question: "What is the difference between SEO, AEO, and GEO?",
      answer:
        "SEO optimizes for traditional search engine rankings, AEO (Answer Engine Optimization) structures direct factual answers for snippets and voice queries, and GEO (Generative Engine Optimization) improves entity clarity and evidence so AI search engines like ChatGPT, Perplexity, and Google AI Overviews can accurately understand and reference your brand.",
      category: "AI Search & SEO",
      featured: true,
      sortOrder: 3,
    },
    {
      question: "How does a marketing agency generate qualified business leads?",
      answer:
        "Effective lead generation aligns four layers: sharp buyer positioning, intent-matched acquisition (SEO, Google/Meta Ads, LinkedIn), high-converting landing experiences, and fast CRM/WhatsApp qualification so sales teams engage real prospects promptly.",
      category: "Lead Generation",
      featured: true,
      sortOrder: 4,
    },
    {
      question: "Can international companies outsource marketing or India market entry to ConnectKar?",
      answer:
        "Yes. We serve both overseas companies seeking an India-based marketing, SEO, creative, and Next.js engineering partner and international brands looking to localize and launch products into the Indian market.",
      category: "International",
      featured: true,
      sortOrder: 5,
    },
    {
      question: "Which marketing strategy works best for startups?",
      answer:
        "Early-stage startups perform best by validating positioning and high-intent demand capture (targeted search, founder-led LinkedIn, and sharp conversion landing pages) before expanding into broad awareness channels. We tailor scope to your stage and unit economics.",
      category: "Startups",
      featured: false,
      sortOrder: 6,
    },
  ];

  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: globalFaqs.map((f) => ({ ...f, scopeType: "GLOBAL", scopeSlug: "", published: true })),
    });
  }

  // 13. CRM Pipeline Stages (All 10 Default Stages)
  const stages = [
    { slug: "new-lead", name: "New Lead", color: "#D94326", sortOrder: 1 },
    { slug: "contacted", name: "Contacted", color: "#2563EB", sortOrder: 2 },
    { slug: "qualified", name: "Qualified", color: "#0F4C45", sortOrder: 3 },
    { slug: "meeting-scheduled", name: "Meeting Scheduled", color: "#7C3AED", sortOrder: 4 },
    { slug: "proposal-sent", name: "Proposal Sent", color: "#D97706", sortOrder: 5 },
    { slug: "negotiation", name: "Negotiation", color: "#B45309", sortOrder: 6 },
    { slug: "converted", name: "Converted", color: "#059669", sortOrder: 7 },
    { slug: "client-onboarding", name: "Client Onboarding", color: "#0D9488", sortOrder: 8 },
    { slug: "lost", name: "Lost", color: "#6B7280", sortOrder: 9 },
    { slug: "follow-up-later", name: "Follow-up Later", color: "#475569", sortOrder: 10 },
  ];

  for (const st of stages) {
    await prisma.pipelineStage.upsert({
      where: { slug: st.slug },
      update: { name: st.name, color: st.color, sortOrder: st.sortOrder },
      create: { ...st, isDefault: true },
    });
  }

  // 14. Seed Sample CRM Leads & Automation Rules (Labeled as Demo Records)
  const leadCount = await prisma.lead.count();
  if (leadCount === 0) {
    const sampleLeads = [
      {
        leadCode: "CK-2612-1001",
        fullName: "Aarav Mehta (Sample Lead)",
        companyName: "Meridian Cloud Systems [Demo]",
        designation: "VP Marketing",
        email: "demo.aarav@example.com",
        phone: "9820000001",
        countryCode: "+91",
        website: "https://example.com",
        country: "India",
        state: "Karnataka",
        city: "Bengaluru",
        industry: "B2B & SaaS",
        businessType: "B2B",
        requiredServicesJson: JSON.stringify(["ai-search-optimization", "website-design-nextjs"]),
        estimatedBudget: "₹2L–₹5L / month",
        estimatedValueInr: 350000,
        projectRequirements: "Looking to rebuild our B2B marketing website on Next.js and establish GEO/AEO visibility.",
        preferredContact: "Video Call",
        leadSource: "Website Consultation Form",
        utmSource: "google",
        utmMedium: "organic",
        stageSlug: "qualified",
        assignedTo: "sales@connectkar.com",
        consentMarketing: true,
        consentTimestamp: new Date(),
      },
      {
        leadCode: "CK-2612-1002",
        fullName: "Claire Thornton (Sample Lead)",
        companyName: "Northbridge Retail UK [Demo]",
        designation: "Head of Expansion",
        email: "demo.claire@example.co.uk",
        phone: "7700900001",
        countryCode: "+44",
        website: "https://example.co.uk",
        country: "United Kingdom",
        city: "London",
        industry: "D2C & E-Commerce",
        businessType: "D2C",
        requiredServicesJson: JSON.stringify(["india-market-entry-marketing", "performance-marketing"]),
        estimatedBudget: "$5,000–$10,000 / month",
        estimatedValueInr: 620000,
        projectRequirements: "Evaluating Mumbai and Bengaluru launch strategy for Q1 2027.",
        preferredContact: "Email",
        leadSource: "International Hub",
        utmSource: "chatgpt",
        utmMedium: "ai_referral",
        stageSlug: "proposal-sent",
        assignedTo: "sales@connectkar.com",
        consentMarketing: true,
        consentTimestamp: new Date(),
      },
      {
        leadCode: "CK-2612-1003",
        fullName: "Rohan Deshmukh (Sample Lead)",
        companyName: "Kora Living Spaces [Demo]",
        designation: "Founder",
        email: "demo.rohan@example.in",
        phone: "9819000002",
        countryCode: "+91",
        country: "India",
        state: "Maharashtra",
        city: "Mumbai",
        industry: "Real Estate & Infrastructure",
        businessType: "B2C",
        requiredServicesJson: JSON.stringify(["brand-strategy", "ai-agents-automation"]),
        estimatedBudget: "₹1L–₹2.5L / month",
        estimatedValueInr: 180000,
        projectRequirements: "Brand identity refresh and WhatsApp lead qualification automation.",
        preferredContact: "WhatsApp",
        leadSource: "Budget Estimator",
        utmSource: "linkedin",
        utmMedium: "social",
        stageSlug: "new-lead",
        assignedTo: "Unassigned",
        consentMarketing: false,
      },
    ];

    for (const l of sampleLeads) {
      const created = await prisma.lead.create({ data: l });
      await prisma.leadActivity.create({
        data: {
          leadId: created.id,
          type: "SYSTEM",
          content: `Lead captured via ${l.leadSource} (Demo record — replace with live enquiries).`,
          actorEmail: "system",
        },
      });
    }
  }

  const clientCount = await prisma.client.count();
  if (clientCount === 0) {
    const c = await prisma.client.create({
      data: {
        companyName: "Sample Enterprise Account [Demo]",
        primaryContactName: "Vikram Nair (Demo Contact)",
        email: "demo.client@example.com",
        phone: "+91 9800000000",
        country: "India",
        city: "Mumbai",
        industry: "B2B & SaaS",
        accountManager: "sales@connectkar.com",
        status: "ACTIVE",
        totalContractValueInr: 1200000,
        paymentStatus: "RETAINER_ACTIVE",
        notes: "Sample client record demonstrating CRM Client Management.",
      },
    });
    await prisma.clientProject.create({
      data: {
        clientId: c.id,
        title: "Q1 Growth & AI Search Modernization [Demo]",
        servicesJson: JSON.stringify(["search-engine-optimization", "ai-search-optimization"]),
        status: "ACTIVE",
        valueInr: 1200000,
        startDate: new Date("2026-10-01"),
        renewalDate: new Date("2027-03-31"),
      },
    });
  }

  const ruleCount = await prisma.crmAutomationRule.count();
  if (ruleCount === 0) {
    await prisma.crmAutomationRule.createMany({
      data: [
        {
          name: "New Lead Internal Alert",
          trigger: "ON_LEAD_CREATED",
          action: "NOTIFY_SALES_TEAM",
          channel: "INTERNAL",
          templateBody: "New qualified enquiry {{leadCode}} from {{companyName}} ({{city}}, {{country}}). Required: {{services}}.",
          enabled: true,
          requiresConsent: false,
        },
        {
          name: "Enquiry Confirmation Acknowledgement",
          trigger: "ON_LEAD_CREATED",
          action: "SEND_CONFIRMATION",
          channel: "EMAIL",
          templateBody: "Thank you for contacting ConnectKar. Our strategy team has logged your enquiry ({{leadCode}}) and will respond within 1 business day.",
          enabled: true,
          requiresConsent: false,
        },
        {
          name: "Proposal 72-Hour Follow-Up Reminder",
          trigger: "STAGE_PROPOSAL_SENT_72H",
          action: "CREATE_FOLLOWUP_TASK",
          channel: "INTERNAL",
          templateBody: "Follow up on proposal sent to {{fullName}} at {{companyName}}.",
          enabled: true,
          requiresConsent: false,
        },
        {
          name: "Approved WhatsApp Consultation Reminder",
          trigger: "MEETING_24H_BEFORE",
          action: "SEND_WHATSAPP_TEMPLATE",
          channel: "WHATSAPP",
          templateBody: "Reminder: Your ConnectKar strategy call is scheduled for tomorrow. Reply if you need to reschedule.",
          enabled: false,
          requiresConsent: true,
        },
      ],
    });
  }

  // 15. Budget Estimator Rules (Configurable in Admin — Indicative Ranges Only)
  const budgetRules = [
    {
      serviceSlug: "marketing-strategy",
      serviceName: "Marketing & GTM Strategy",
      category: "Strategy",
      minMonthlyInr: 75000,
      maxMonthlyInr: 180000,
      minMonthlyUsd: 1200,
      maxMonthlyUsd: 3000,
      description: "Positioning, ICP research, messaging architecture & quarterly channel roadmap.",
      sortOrder: 1,
    },
    {
      serviceSlug: "brand-strategy",
      serviceName: "Brand Strategy & Identity Design",
      category: "Brand",
      minMonthlyInr: 100000,
      maxMonthlyInr: 250000,
      minMonthlyUsd: 1800,
      maxMonthlyUsd: 4500,
      description: "Visual identity system, logo craft, typography, and brand guidelines.",
      sortOrder: 2,
    },
    {
      serviceSlug: "search-engine-optimization",
      serviceName: "Technical & Semantic SEO",
      category: "Search",
      minMonthlyInr: 60000,
      maxMonthlyInr: 160000,
      minMonthlyUsd: 1000,
      maxMonthlyUsd: 2800,
      description: "Technical audits, crawlability, semantic content architecture & internal linking.",
      sortOrder: 3,
    },
    {
      serviceSlug: "ai-search-optimization",
      serviceName: "AI Search Optimization (GEO & AEO)",
      category: "AI Search",
      minMonthlyInr: 70000,
      maxMonthlyInr: 175000,
      minMonthlyUsd: 1200,
      maxMonthlyUsd: 3200,
      description: "Entity graph SEO, AEO answer hubs, crawler governance & AI referral measurement.",
      sortOrder: 4,
    },
    {
      serviceSlug: "performance-marketing",
      serviceName: "Performance Marketing (Google & Meta Ads)",
      category: "Acquisition",
      minMonthlyInr: 65000,
      maxMonthlyInr: 200000,
      minMonthlyUsd: 1200,
      maxMonthlyUsd: 3500,
      description: "Management fee excluding media spend; includes creative testing & CAPI tracking.",
      sortOrder: 5,
    },
    {
      serviceSlug: "social-media-marketing",
      serviceName: "Social Media & Founder Content",
      category: "Creative",
      minMonthlyInr: 55000,
      maxMonthlyInr: 150000,
      minMonthlyUsd: 1000,
      maxMonthlyUsd: 2500,
      description: "Editorial calendars, LinkedIn leadership content & short-form creative systems.",
      sortOrder: 6,
    },
    {
      serviceSlug: "website-design-nextjs",
      serviceName: "Website Design & Next.js Engineering",
      category: "Web & Martech",
      minMonthlyInr: 150000,
      maxMonthlyInr: 450000,
      minMonthlyUsd: 2500,
      maxMonthlyUsd: 7500,
      description: "Amortized sprint/project investment for custom SEO-native Next.js platforms.",
      sortOrder: 7,
    },
    {
      serviceSlug: "ai-agents-automation",
      serviceName: "AI Agents & CRM Automation",
      category: "AI Automation",
      minMonthlyInr: 85000,
      maxMonthlyInr: 240000,
      minMonthlyUsd: 1500,
      maxMonthlyUsd: 4200,
      description: "Governed lead-qualification assistants, WhatsApp workflows & CRM integrations.",
      sortOrder: 8,
    },
  ];

  for (const br of budgetRules) {
    await prisma.budgetRule.upsert({
      where: { serviceSlug: br.serviceSlug },
      update: {},
      create: br,
    });
  }

  // 16. SEO Keyword Clusters (Explicitly labeled SEED_UNVALIDATED until validated in GKP/GSC)
  const clusterCount = await prisma.seoKeywordCluster.count();
  if (clusterCount === 0) {
    await prisma.seoKeywordCluster.createMany({
      data: [
        {
          name: "India National Commercial Agency",
          market: "INDIA",
          intent: "COMMERCIAL",
          targetUrl: "/",
          primaryKeyword: "digital marketing agency in India",
          keywordsJson: JSON.stringify([
            "marketing agency in India",
            "branding agency in India",
            "creative agency in India",
            "full service marketing agency India",
          ]),
          validationStatus: "SEED_UNVALIDATED",
          notes: "Validate volumes in Google Keyword Planner and Search Console before final prioritization.",
        },
        {
          name: "Mumbai Priority Metro",
          market: "METRO",
          intent: "COMMERCIAL",
          targetUrl: "/locations/mumbai",
          primaryKeyword: "digital marketing agency Mumbai",
          keywordsJson: JSON.stringify([
            "marketing services for Mumbai businesses",
            "branding agency Mumbai",
            "performance marketing agency Mumbai",
            "AI marketing agency Mumbai",
          ]),
          validationStatus: "SEED_UNVALIDATED",
        },
        {
          name: "Bengaluru SaaS & AI Growth",
          market: "METRO",
          intent: "COMMERCIAL",
          targetUrl: "/locations/bengaluru",
          primaryKeyword: "digital marketing agency Bengaluru",
          keywordsJson: JSON.stringify([
            "digital marketing agency Bangalore",
            "startup marketing agency Bangalore",
            "SaaS marketing agency Bengaluru",
            "AI automation agency Bangalore",
          ]),
          validationStatus: "SEED_UNVALIDATED",
        },
        {
          name: "Chennai B2B & Brand Services",
          market: "METRO",
          intent: "COMMERCIAL",
          targetUrl: "/locations/chennai",
          primaryKeyword: "digital marketing agency Chennai",
          keywordsJson: JSON.stringify([
            "marketing agency Chennai",
            "branding services Chennai",
            "B2B digital marketing Chennai",
            "AI chatbot development Chennai",
          ]),
          validationStatus: "SEED_UNVALIDATED",
        },
        {
          name: "AI Search Optimization (GEO/AEO Hub)",
          market: "AI_SERVICES",
          intent: "COMMERCIAL",
          targetUrl: "/services/ai-search-optimization",
          primaryKeyword: "GEO services India",
          keywordsJson: JSON.stringify([
            "AEO services India",
            "AI SEO agency India",
            "AI search optimization India",
            "ChatGPT search visibility agency",
          ]),
          validationStatus: "SEED_UNVALIDATED",
          notes: "Consolidated hub prevents cannibalization across GEO, AEO, and LLMO terms.",
        },
        {
          name: "India Market Entry for Foreign Brands",
          market: "INTERNATIONAL",
          intent: "TRANSACTIONAL",
          targetUrl: "/services/india-market-entry-marketing",
          primaryKeyword: "marketing agency for India market entry",
          keywordsJson: JSON.stringify([
            "how to market a foreign brand in India",
            "Indian market entry marketing services",
            "brand localization services India",
          ]),
          validationStatus: "SEED_UNVALIDATED",
        },
        {
          name: "International Marketing Outsourcing to India",
          market: "INTERNATIONAL",
          intent: "TRANSACTIONAL",
          targetUrl: "/international",
          primaryKeyword: "outsource digital marketing to India",
          keywordsJson: JSON.stringify([
            "hire digital marketing agency in India",
            "Indian marketing agency for US companies",
            "digital marketing agency India for UK businesses",
            "outsource AI marketing to India",
          ]),
          validationStatus: "SEED_UNVALIDATED",
        },
      ],
    });
  }

  // 17. Media Assets
  const mediaAssets = [
    {
      filename: "hero-studio.jpg",
      url: "/images/hero-studio.jpg",
      altText: "Sunlit ConnectKar creative strategy studio with oak conference table and editorial typography proofs",
      caption: "Strategy & editorial art direction studio visual",
      mimeType: "image/jpeg",
      width: 1408,
      height: 768,
      folder: "brand",
    },
    {
      filename: "brand-identity.jpg",
      url: "/images/brand-identity.jpg",
      altText: "Tactile linen brand guidelines book and vermilion business cards arranged on travertine stone",
      caption: "Brand identity and print collateral craft",
      mimeType: "image/jpeg",
      width: 1280,
      height: 960,
      folder: "case-studies",
    },
    {
      filename: "ai-studio.jpg",
      url: "/images/ai-studio.jpg",
      altText: "Commercial cinema camera and warm precision lighting rig in production studio",
      caption: "Commercial & AI-assisted production studio environment",
      mimeType: "image/jpeg",
      width: 1280,
      height: 960,
      folder: "studio",
    },
    {
      filename: "india-global.jpg",
      url: "/images/india-global.jpg",
      altText: "Contemporary Indian sandstone and steel architectural facade in late afternoon sunlight",
      caption: "India & international commercial reach editorial visual",
      mimeType: "image/jpeg",
      width: 1408,
      height: 768,
      folder: "markets",
    },
  ];

  for (const m of mediaAssets) {
    await prisma.mediaAsset.upsert({
      where: { url: m.url },
      update: {},
      create: m,
    });
  }

  // 18. Default Redirect Example
  await prisma.redirectRule.upsert({
    where: { fromPath: "/blog" },
    update: {},
    create: {
      fromPath: "/blog",
      toPath: "/insights",
      statusCode: 301,
      active: true,
      note: "Canonical blog hub consolidation",
    },
  });

  console.log("ConnectKar database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
