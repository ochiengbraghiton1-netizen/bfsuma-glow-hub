import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Loader2, ArrowRight, Phone, MapPin, HelpCircle, ShoppingBag, BookOpen, Sparkles, CheckCircle2, ClipboardList, Clock, ShieldCheck, ListChecks, Leaf } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { autoLinkProducts } from "@/lib/auto-link-products";
import { trackWhatsAppClick } from "@/lib/analytics";
import { generateProductAltText, generateBlogAltText } from "@/lib/image-seo";
import { fetchContentMedia, MediaMap, focalObjectPosition, heroOverlayClass, heroTextPanelClass, HERO_TEXT_SHADOW } from "@/lib/content-media";
import { storageFittedSrcSet, storageSrcSet, SIZES_CARD, SIZES_CARD_WIDE } from "@/lib/image-url";
import ContentMediaBlock from "@/components/ContentMediaBlock";
import WellnessStorySwitcher from "@/components/WellnessStorySwitcher";

interface Hub {
  id: string;
  slug: string;
  name: string;
  hero_title: string;
  hero_description: string;
  intro_html: string | null;
  meta_title: string | null;
  meta_description: string | null;
  faq: { q: string; a: string }[];
}
interface Product {
  id: string; name: string; slug: string;
  benefit: string | null; description: string | null;
  price: number; image_url: string | null;
}
interface Post { id: string; title: string; slug: string; excerpt: string | null; featured_image: string | null }

const SITE = "https://bfsumaroyal.com";
const WHATSAPP = "https://wa.me/254795454053";
const CITIES = ["Nairobi","Mombasa","Kisumu","Nakuru","Eldoret","Kakamega","Thika","Nyeri","Machakos","Kitale"];

interface HubFacts {
  timeframe: string;
  protocol: string[];
}

const HUB_FACTS: Record<string, HubFacts> = {
  "weight-management-metabolism": {
    timeframe: "Appetite and energy shifts in 1–2 weeks; steady, sustainable weight loss of 0.5–1 kg per week over 8–12 weeks.",
    protocol: [
      "Take Detoxilive daily and add more vegetables.",
      "Pair EZ-Xlim with balanced meals and a daily walk.",
      "Use Ganoderma Spore Oil or Reishi Coffee for stress.",
    ],
  },
  "joint-pain-mobility": {
    timeframe: "Many customers notice less stiffness in 3–4 weeks; clearer pain relief over 6–8 weeks of daily use.",
    protocol: [
      "Ease inflammation with ArthroXtra and gentle movement.",
      "Support cartilage with GluzoJoint and daily stretching.",
      "Protect bones with daily calcium and vitamin D3.",
    ],
  },
  "digestion-detox": {
    timeframe: "Initial digestive lightness in 7–14 days; sustainable shifts over 6–8 weeks.",
    protocol: [
      "Take Detoxilive once or twice daily for liver support.",
      "Add fibre, water and fermented foods at every meal.",
      "Replenish gut bacteria with daily probiotics or yoghurt.",
    ],
  },
  "womens-wellness-hormones": {
    timeframe: "First cycle changes often appear within 1–2 cycles; steadier mood and energy over 6–8 weeks.",
    protocol: [
      "Balance hormones and ease PMS with FemiVita.",
      "Protect bone strength with Femi Calcium D3 after 35.",
      "Lower stress with Ganoderma Spore Oil or Reishi Coffee.",
    ],
  },
  "energy-focus-fatigue": {
    timeframe: "Many people feel more energetic within 5–10 days; steadier focus over 4–6 weeks with better sleep and hydration.",
    protocol: [
      "Start with water, protein at breakfast and less sugar.",
      "Drink Reishi Coffee for clean focus without the crash.",
      "Use Vitamin C, Ganoderma Spore Oil or Yunzhi daily.",
    ],
  },
  "sleep-recovery": {
    timeframe: "Deeper sleep within 7–14 days; a fuller reset over 2–4 weeks with the evening routine.",
    protocol: [
      "Dim lights, stop screens and avoid heavy meals before bed.",
      "Take Ganoderma Spore Oil to calm the nervous system.",
      "Add calcium-rich foods or FemiVita if hormones disturb sleep.",
    ],
  },
  "immune-support-healthy-aging": {
    timeframe: "Fewer infections are often reported within 6–8 weeks of consistent use, better sleep and hydration.",
    protocol: [
      "Take Vitamin C Chewable daily for antioxidant support.",
      "Support immunity with Yunzhi or Ganoderma Spore Oil.",
      "Sleep 7–8 hours and move 30 minutes every day.",
    ],
  },
};

const getHubFacts = (slug: string): HubFacts =>
  HUB_FACTS[slug] || {
    timeframe: "Early changes are often noticed in 7–14 days; lasting shifts usually take 6–8 weeks of consistent use.",
    protocol: [
      "Choose the product that matches your main concern.",
      "Follow the label dose daily with food and water.",
      "Message us after two weeks to review and adjust.",
    ],
  };

const QUALITY_STANDARDS = ["GMP Certified", "Halal Certified", "ISO 22000", "KEBS Approved"];

type ProductStep = 1 | 2 | 3;
const STEP_ORDER: ProductStep[] = [1, 2, 3];
const STEP_META: Record<ProductStep, { label: string; className: string }> = {
  1: {
    label: "Step 1: Core Cleanse",
    className: "border-secondary/25 bg-secondary/10 text-secondary dark:bg-secondary/30 dark:text-primary",
  },
  2: {
    label: "Step 2: Active Treatment",
    className: "border-primary/25 bg-primary/10 text-primary",
  },
  3: {
    label: "Step 3: Daily Support",
    className: "border-accent/40 bg-accent/20 text-foreground",
  },
};

const getProductStep = (name: string, hubSlug: string): ProductStep => {
  const normalized = name.toLowerCase();
  if (/detoxilive|constirelax|liver|colon|cleanse|femicare|fibre|fiber/.test(normalized)) return 1;
  if (hubSlug === "sleep-recovery" && /ganoderma|spore oil/.test(normalized)) return 2;
  if (/(immune-support|energy-focus)/.test(hubSlug) && /ganoderma|yunzhi|quad.?reishi/.test(normalized)) return 2;
  if (/reishi coffee|arthro|gluzo|ez.?xlim|xlim|femivita|feminerg|cerebrain|sharp mind|nmn|x-power|prostate/.test(normalized)) return 2;
  if (/ganoderma|yunzhi|vitamin c|calcium|\bd3\b|zaminocal|collagen|omega|spore|multi|reishi|probio|femi.?biotic|veggie|greens/.test(normalized)) return 3;
  return 2;
};

// Strip HTML tags for short benefit snippet
const stripHtml = (html: string | null, max = 140): string => {
  if (!html) return "";
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max).trim() + "…" : text;
};

const WellnessHubPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [hub, setHub] = useState<Hub | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [media, setMedia] = useState<MediaMap>({});

  useEffect(() => {
    if (!slug) return;
    (async () => {
      setLoading(true);
      const { data: h } = await (supabase as any)
        .from("wellness_hubs")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();

      if (!h) { setNotFound(true); setLoading(false); return; }
      setHub(h as Hub);
      setMedia(await fetchContentMedia("wellness_hub", h.id));

      const { data: prodLinks } = await (supabase as any)
        .from("wellness_hub_products")
        .select("product_id,position")
        .eq("hub_id", h.id)
        .order("position");
      const pIds = (prodLinks || []).map((l: any) => l.product_id);
      if (pIds.length) {
        const { data: prods } = await supabase.from("products")
          .select("id,name,slug,benefit,description,price,image_url")
          .in("id", pIds).eq("is_active", true);
        const map = new Map((prods || []).map((p: any) => [p.id, p]));
        setProducts(pIds.map((id: string) => map.get(id)).filter(Boolean) as Product[]);
      } else {
        setProducts([]);
      }

      const { data: artLinks } = await (supabase as any)
        .from("wellness_hub_articles")
        .select("blog_post_id,position")
        .eq("hub_id", h.id)
        .order("position");
      const aIds = (artLinks || []).map((l: any) => l.blog_post_id);
      if (aIds.length) {
        const { data: posts } = await supabase.from("blog_posts")
          .select("id,title,slug,excerpt,featured_image")
          .in("id", aIds).eq("status", "published");
        const map = new Map((posts || []).map((p: any) => [p.id, p]));
        setArticles(aIds.map((id: string) => map.get(id)).filter(Boolean) as Post[]);
      } else {
        setArticles([]);
      }
      setLoading(false);
    })();
  }, [slug]);

  // Put products in protocol order and tag each step.
  const productsWithSteps = useMemo(
    () =>
      products
        .map((product, index) => ({ product, index, step: getProductStep(product.name, hub?.slug || "") }))
        .sort((a, b) => a.step - b.step || a.index - b.index),
    [products, hub?.slug],
  );

  // Auto-link product mentions inside intro_html
  const linkedIntro = useMemo(() => {
    if (!hub?.intro_html) return "";
    if (!products.length) return hub.intro_html;
    return autoLinkProducts(hub.intro_html, products.map(p => ({ name: p.name, slug: p.slug })));
  }, [hub?.intro_html, products]);

  if (loading) {
    return <div className="min-h-screen flex flex-col"><Header /><div className="flex-1 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div><Footer /></div>;
  }
  if (notFound || !hub) {
    return <div className="min-h-screen flex flex-col"><Header /><div className="flex-1 flex flex-col items-center justify-center p-6 text-center"><h2 className="text-2xl font-bold mb-2">Hub Not Found</h2><Link to="/wellness" className="text-primary underline">Browse all wellness hubs</Link></div><Footer /></div>;
  }

  const canonical = `${SITE}/wellness/${hub.slug}`;
  const title = hub.meta_title || `${hub.hero_title} | BF SUMA Royal`;
  const description = hub.meta_description || hub.hero_description;
  const hubFacts = getHubFacts(hub.slug);

  const faqLd = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: hub.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Wellness Hubs", item: `${SITE}/wellness` },
      { "@type": "ListItem", position: 3, name: hub.name, item: canonical },
    ],
  };
  const itemListLd = products.length ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Recommended Products for ${hub.name}`,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE}/product/${p.slug}`,
      name: p.name,
    })),
  } : null;

  const heroImage = media.hero?.media_type === "image" ? media.hero : null;
  const heroVideo = media.hero?.media_type === "video" ? media.hero : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        {itemListLd && <script type="application/ld+json">{JSON.stringify(itemListLd)}</script>}
      </Helmet>

      <Header />
      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-secondary/90 to-primary/80 text-white py-8 md:py-16">
          <div className={`relative z-10 container mx-auto px-4 text-left ${media.hero ? "max-w-6xl grid md:grid-cols-2 gap-8 lg:gap-10 items-center" : "max-w-4xl"}`}>
            <div className={heroImage ? `max-w-2xl text-left ${heroTextPanelClass(heroImage.overlay_level)}` : media.hero ? "max-w-2xl text-left" : "text-left"}>
              <div className="inline-flex items-center gap-2 mb-4 text-accent">
                <Sparkles className="w-5 h-5" />
                <span className="uppercase tracking-wider text-xs font-semibold">Wellness Hub</span>
              </div>
              <h1 className={`text-3xl md:text-5xl font-bold mb-2 md:mb-4 ${heroImage ? HERO_TEXT_SHADOW : ""}`}>{hub.hero_title}</h1>
              <p className={`text-base md:text-lg text-white/90 mb-4 md:mb-8 max-w-2xl ${heroImage ? HERO_TEXT_SHADOW : ""}`}>{hub.hero_description}</p>
              <aside aria-label="At a Glance key facts" className="mt-5 w-full max-w-2xl rounded-2xl border border-border/70 bg-card/95 p-4 text-left text-card-foreground shadow-elegant backdrop-blur-sm md:mt-8 md:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 md:mb-4">
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <ClipboardList className="h-5 w-5 text-primary" aria-hidden="true" />
                    At a Glance
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                    Herbal Safety
                  </span>
                </div>

                <dl className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-muted/50 p-3">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Expected timeframe
                    </dt>
                    <dd className="mt-1 text-sm leading-snug">{hubFacts.timeframe}</dd>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/50 p-3">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Herbal safety &amp; quality
                    </dt>
                    <dd className="mt-1 text-xs leading-snug sm:text-sm">
                      Natural herbal formulas, made to strict quality standards.
                      <span className="mt-1.5 flex flex-wrap gap-1">
                        {QUALITY_STANDARDS.map((standard) => (
                          <span key={standard} className="inline-flex rounded-full border border-primary/20 bg-background px-2 py-0.5 text-[10px] font-semibold text-foreground">
                            {standard}
                          </span>
                        ))}
                      </span>
                    </dd>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/50 p-3 sm:col-span-2">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <ListChecks className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      How the protocol works
                    </dt>
                    <dd className="mt-1.5">
                      <ol className="space-y-1 text-xs leading-snug sm:text-sm">
                        {hubFacts.protocol.map((step, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground sm:h-5 sm:w-5 sm:text-[11px]">
                              {index + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <a
                    href={`${WHATSAPP}?text=${encodeURIComponent(`Hi, I'd like a free consultation about ${hub.name}. What do you recommend for my situation?`)}`}
                    onClick={() => trackWhatsAppClick(hub.name, "wellness_hub_at_a_glance")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground transition-transform hover:scale-[1.02] sm:text-base"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" /> Free WhatsApp Consultation
                  </a>
                  {products.length > 0 ? (
                    <a href="#recommended-products" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:text-base">
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" /> View Recommended Products
                    </a>
                  ) : (
                    <Link to="/products" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:text-base">
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Shop All Products
                    </Link>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">
                  Free and confidential. Wellness guidance does not replace medical care.
                </p>
              </aside>
            </div>
            {heroImage && (
              <figure className="w-full md:justify-self-end">
                <div className="relative">
                <img
                  src={heroImage.media_url}
                  alt={heroImage.alt_text}
                  loading="eager"
                  decoding="async"
                  className="w-full aspect-[4/5] md:aspect-[4/5] max-h-[520px] object-cover rounded-3xl shadow-elegant"
                  style={{ objectPosition: focalObjectPosition(heroImage.focal_position) }}
                />
                {heroOverlayClass(heroImage.overlay_level) && (
                  <div aria-hidden="true" className={`absolute inset-0 rounded-3xl ${heroOverlayClass(heroImage.overlay_level)}`} />
                )}
                </div>
                {heroImage.caption && <figcaption className="mt-3 text-sm text-white/80">{heroImage.caption}</figcaption>}
              </figure>
            )}
            {heroVideo && (
              <ContentMediaBlock item={heroVideo} className="lg:justify-self-end w-full [&_h2]:text-white [&_figcaption]:text-white/80" rounded="rounded-3xl shadow-elegant" />
            )}
          </div>
        </section>

        {/* Recognition and desired outcome share one compact switcher. */}
        {media.recognition && media.desired_outcome ? (
          <section className="py-8 bg-background">
            <div className="container mx-auto px-4 max-w-5xl">
              <WellnessStorySwitcher
                key={`${media.recognition.media_url}-${media.desired_outcome.media_url}`}
                recognition={media.recognition}
                desiredOutcome={media.desired_outcome}
              />
            </div>
          </section>
        ) : (media.recognition || media.desired_outcome) && (
          <section className="py-12 bg-background">
            <div className="container mx-auto px-4 max-w-5xl grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-3">
                  {media.recognition?.heading || media.desired_outcome?.heading || "Wellness story"}
                </h2>
                {(media.recognition?.caption || media.desired_outcome?.caption) && (
                  <p className="text-muted-foreground">{media.recognition?.caption || media.desired_outcome?.caption}</p>
                )}
              </div>
              <ContentMediaBlock item={media.recognition || media.desired_outcome} className="w-full" showHeading={false} />
            </div>
          </section>
        )}

        {/* RECOMMENDED PRODUCTS — moved ABOVE educational content */}
        {products.length > 0 && (
          <section id="recommended-products" className="py-12 md:py-16 bg-muted/40 border-b border-border">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 mb-2 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <span className="uppercase tracking-wider text-xs font-semibold">Recommended Products</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Best Supplements for {hub.name}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">Hand-picked formulas that may support your goals. Tap any product for full details and ingredients.</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {STEP_ORDER.map((step) => (
                    <span key={step} className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${STEP_META[step].className}`}>
                      {STEP_META[step].label}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Steps show where each product fits. Buy only the step you need — no package required.</p>
              </div>
              {media.product_context && (
                <div className="mb-10 max-w-4xl mx-auto text-center">
                  {media.product_context.heading && <h3 className="text-xl font-bold mb-4">{media.product_context.heading}</h3>}
                  <ContentMediaBlock item={media.product_context} showHeading={false} />
                </div>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {productsWithSteps.map(({ product: p, step }) => {
                  const benefitText = p.benefit || stripHtml(p.description, 120);
                  const waMsg = encodeURIComponent(`Hi, I'd like to order ${p.name} (${hub.name}).\n\nPage: ${canonical}`);
                  return (
                    <div key={p.id} className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-elegant transition-all flex flex-col">
                      <Link to={`/product/${p.slug}`} className="block aspect-square overflow-hidden rounded-xl bg-muted/30 mx-2 mt-2">
                        {p.image_url ? (
                          <img src={p.image_url} srcSet={storageFittedSrcSet(p.image_url)} sizes={SIZES_CARD} width={400} height={400} alt={generateProductAltText(p.name)} className="w-full h-full object-contain p-1 rounded-xl transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.015]" loading="lazy" decoding="async" />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground rounded-xl">
                            <ShoppingBag className="w-12 h-12 opacity-40" />
                          </div>
                        )}
                      </Link>
                      <div className="p-5 flex-1 flex flex-col">
                        <span className={`mb-2 inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STEP_META[step].className}`}>
                          {STEP_META[step].label}
                        </span>
                        <Link to={`/product/${p.slug}`}>
                          <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{p.name}</h3>
                        </Link>
                        {benefitText && <p className="text-sm text-muted-foreground mb-3 line-clamp-3 flex-1">{benefitText}</p>}
                        <p className="font-bold text-primary mb-4">KSh {Number(p.price).toLocaleString()}</p>
                        <div className="flex gap-2 mt-auto">
                          <Link to={`/product/${p.slug}`} className="flex-1 inline-flex items-center justify-center gap-1 h-10 px-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                            View Product
                          </Link>
                          <a href={`${WHATSAPP}?text=${waMsg}`} onClick={() => trackWhatsAppClick(p.name, "wellness_hub_product")} target="_blank" rel="noopener noreferrer" aria-label={`Order ${p.name} on WhatsApp`}
                             className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-accent text-accent-foreground hover:scale-105 transition-transform">
                            <Phone className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Why these products */}
              <div className="mt-12 bg-card border border-border rounded-2xl p-6 md:p-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> Why these products are recommended</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {productsWithSteps.map(({ product: p, step }) => (
                    <div key={p.id} className="border-l-2 border-primary/40 pl-4">
                      <span className={`mb-1.5 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STEP_META[step].className}`}>
                        {STEP_META[step].label}
                      </span>
                      <Link to={`/product/${p.slug}`} className="block font-semibold text-foreground hover:text-primary transition-colors">{p.name}</Link>
                      {p.benefit && <p className="text-sm text-muted-foreground mt-1">{p.benefit}</p>}
                      <Link to={`/product/${p.slug}`} className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline">
                        Full ingredients & details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Intro / educational content — now BELOW products, with auto-linked product mentions */}
        {(linkedIntro || media.education) && (
          <section className="py-12 bg-background">
            {media.education ? (
              <div className="container mx-auto px-4 max-w-6xl grid lg:grid-cols-2 gap-10 items-start">
                {linkedIntro && <div className="order-2 prose dark:prose-invert lg:order-1" dangerouslySetInnerHTML={{ __html: linkedIntro }} />}
                <div className={`order-1 w-full lg:sticky lg:top-24 ${linkedIntro ? "lg:order-2" : ""}`}>
                  {media.education.heading && <h2 className="text-2xl font-bold mb-4">{media.education.heading}</h2>}
                  <ContentMediaBlock item={media.education} showHeading={false} />
                </div>
              </div>
            ) : (
              <div className="container mx-auto px-4 max-w-3xl prose dark:prose-invert" dangerouslySetInnerHTML={{ __html: linkedIntro }} />
            )}
          </section>
        )}

        {/* Articles */}
        {articles.length > 0 && (
          <section className="py-12 bg-muted/30">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="flex items-center justify-center gap-2 mb-2"><BookOpen className="w-5 h-5 text-primary" /><h2 className="text-2xl md:text-3xl font-bold text-center">Related Articles</h2></div>
              <p className="text-muted-foreground text-center mb-10">Deep-dive guides to help you make informed choices.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((a) => (
                  <Link key={a.id} to={`/blog/${a.slug}`} className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-elegant transition-all">
                    {a.featured_image && <img src={a.featured_image} srcSet={storageSrcSet(a.featured_image)} sizes={SIZES_CARD_WIDE} width={400} height={225} alt={generateBlogAltText(a.title)} className="w-full aspect-video object-cover group-hover:scale-105 transition-transform" loading="lazy" decoding="async" />}
                    <div className="p-5">
                      <h3 className="font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">{a.title}</h3>
                      {a.excerpt && <p className="text-sm text-muted-foreground line-clamp-3">{a.excerpt}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* City availability */}
        <section className="py-10 bg-background">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <h2 className="text-xl font-bold mb-4 flex items-center justify-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Available across Kenya</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {CITIES.map((c) => (
                <Link key={c} to={`/${c.toLowerCase()}`} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20">
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Trust */}
        {media.trust && (
          <section className="py-12 bg-background">
            <div className="container mx-auto px-4 max-w-4xl text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3">{media.trust.heading || "Real people, real support"}</h2>
              {media.trust.caption && <p className="text-muted-foreground mb-6">{media.trust.caption}</p>}
              <ContentMediaBlock item={{ ...media.trust, caption: null }} className="w-full" showHeading={false} />
            </div>
          </section>
        )}

        {/* FAQ */}
        {hub.faq?.length > 0 && (
          <section className="py-12 bg-muted/30">
            <div className="container mx-auto px-4 max-w-3xl">
              <div className="flex items-center justify-center gap-2 mb-6"><HelpCircle className="w-6 h-6 text-primary" /><h2 className="text-2xl md:text-3xl font-bold">Frequently Asked Questions</h2></div>
              <Accordion type="single" collapsible className="space-y-3">
                {hub.faq.map((f, i) => {
                  const linkedAnswer = products.length
                    ? autoLinkProducts(f.a, products.map(p => ({ name: p.name, slug: p.slug })))
                    : f.a;
                  return (
                    <AccordionItem key={i} value={`q-${i}`} className="bg-card border border-border rounded-xl px-5">
                      <AccordionTrigger className="text-left font-semibold py-4">{f.q}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4">
                        <div dangerouslySetInnerHTML={{ __html: linkedAnswer }} />
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </div>
          </section>
        )}

        {/* Final CTA */}
        <section className="py-12 bg-gradient-to-br from-primary to-secondary text-white">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            {media.closing && (
              <div className="mb-8 max-w-2xl mx-auto">
                {media.closing.heading && <h2 className="text-2xl font-bold mb-4">{media.closing.heading}</h2>}
                <ContentMediaBlock item={media.closing} className="[&_figcaption]:text-white/80" rounded="rounded-3xl" showHeading={false} />
              </div>
            )}
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Not sure which product is right for you?</h2>
            <p className="text-white/90 mb-6">Chat with our wellness team on WhatsApp, free, confidential, no pressure.</p>
            <a href={`${WHATSAPP}?text=Hi, I'd like guidance on ${encodeURIComponent(hub.name)}.`} onClick={() => trackWhatsAppClick(hub.name, "wellness_hub")} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-accent text-accent-foreground font-bold hover:scale-105 transition-transform">
              <Phone className="w-4 h-4" /> Free WhatsApp Consultation
            </a>
          </div>
        </section>

        {/* Internal links */}
        <section className="py-10 border-t border-border bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <h3 className="font-bold mb-4">Explore other wellness hubs</h3>
            <Link to="/wellness" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              View all hubs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default WellnessHubPage;
