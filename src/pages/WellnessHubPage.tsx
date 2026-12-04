import { useEffect, useState, useMemo, type ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Loader2, ArrowRight, Phone, MapPin, HelpCircle, ShoppingBag, BookOpen, Sparkles, CheckCircle2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { autoLinkProducts } from "@/lib/auto-link-products";
import { trackWhatsAppClick } from "@/lib/analytics";
import { generateProductAltText, generateBlogAltText } from "@/lib/image-seo";
import { fetchContentMedia, MediaMap, focalObjectPosition, heroOverlayClass } from "@/lib/content-media";
import { storageFittedSrcSet, storageSrcSet, SIZES_CARD, SIZES_CARD_WIDE } from "@/lib/image-url";
import ContentMediaBlock from "@/components/ContentMediaBlock";
import WellnessStorySwitcher from "@/components/WellnessStorySwitcher";
import { useInView } from "@/hooks/use-in-view";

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

const ScrollReveal = ({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const [ref, isInView] = useInView<HTMLDivElement>({ threshold: 0.08, rootMargin: "0px 0px -32px 0px", triggerOnce: true });
  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${isInView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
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
  const hasHeroVisual = Boolean(heroImage || heroVideo);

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
        <section className={hasHeroVisual ? "relative bg-background pb-8 md:pb-10 lg:py-12" : "relative overflow-hidden bg-gradient-to-br from-secondary via-secondary/90 to-primary/80 py-16 text-primary-foreground"}>
          <div className={`mx-auto grid grid-cols-1 items-center ${hasHeroVisual ? "max-w-7xl gap-0 lg:grid-cols-2 lg:gap-12 lg:px-8" : "container max-w-4xl px-4"}`}>
            {heroImage && (
              <figure className="relative order-1 w-full md:mx-auto md:max-w-[34rem] lg:order-2 lg:max-w-none">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted md:rounded-2xl lg:h-[min(74svh,42rem)] lg:aspect-auto lg:shadow-elegant">
                  <img
                    src={heroImage.media_url}
                    srcSet={storageSrcSet(heroImage.media_url, [480, 768, 1024, 1440])}
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    alt={heroImage.alt_text}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: focalObjectPosition(heroImage.focal_position) }}
                  />
                  {heroOverlayClass(heroImage.overlay_level) && (
                    <div aria-hidden="true" className={`absolute inset-0 ${heroOverlayClass(heroImage.overlay_level)}`} />
                  )}
                  {heroImage.caption && (
                    <figcaption className="absolute inset-x-3 bottom-3 rounded-md bg-background/90 px-3 py-2 text-sm text-foreground md:inset-x-4 md:bottom-4">
                      {heroImage.caption}
                    </figcaption>
                  )}
                </div>
              </figure>
            )}
            {heroVideo && (
              <ContentMediaBlock
                item={heroVideo}
                className="order-1 w-full md:mx-auto md:max-w-[34rem] lg:order-2 lg:max-w-none [&_figcaption]:text-muted-foreground [&_h2]:text-foreground [&_video]:aspect-[4/5] [&_video]:h-full [&_video]:object-cover"
                rounded="rounded-none md:rounded-2xl shadow-elegant"
              />
            )}
            <ScrollReveal className={hasHeroVisual ? "relative z-10 order-2 -mt-6 rounded-t-2xl border border-border/70 bg-card px-5 pb-2 pt-6 shadow-elegant sm:px-8 lg:order-1 lg:mx-0 lg:mt-0 lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:shadow-none" : "text-left"}>
              <div className="mb-4 inline-flex items-center gap-2 text-primary">
                <Sparkles className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wider">Wellness Hub</span>
              </div>
              <h1 className={`mb-4 text-3xl font-bold sm:text-4xl lg:text-5xl ${hasHeroVisual ? "text-foreground" : "text-primary-foreground"}`}>{hub.hero_title}</h1>
              <p className={`mb-8 max-w-2xl text-base sm:text-lg ${hasHeroVisual ? "text-muted-foreground" : "text-primary-foreground/90"}`}>{hub.hero_description}</p>
              <div className="flex flex-col justify-start gap-3 sm:flex-row sm:flex-wrap">
                <a href={`${WHATSAPP}?text=Hi, I'd like guidance on ${encodeURIComponent(hub.name)}.`} onClick={() => trackWhatsAppClick(hub.name, "wellness_hub")} target="_blank" rel="noopener noreferrer"
                   className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-bold text-accent-foreground transition-transform hover:scale-[1.02] sm:w-auto">
                  <Phone className="h-4 w-4" /> Free WhatsApp Consultation
                </a>
                {products.length > 0 ? (
                  <a href="#recommended-products" className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors sm:w-auto ${hasHeroVisual ? "border-border text-foreground hover:bg-muted" : "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"}`}>
                    <ShoppingBag className="h-4 w-4" /> View Recommended Products
                  </a>
                ) : (
                  <Link to="/products" className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 px-6 font-semibold transition-colors sm:w-auto ${hasHeroVisual ? "border-border text-foreground hover:bg-muted" : "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"}`}>
                    <ShoppingBag className="h-4 w-4" /> Shop All Products
                  </Link>
                )}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Recognition and desired outcome share one compact switcher. */}
        {media.recognition && media.desired_outcome ? (
          <section className="py-8 bg-background">
            <ScrollReveal className="container mx-auto px-4 max-w-5xl">
              <WellnessStorySwitcher
                key={`${media.recognition.media_url}-${media.desired_outcome.media_url}`}
                recognition={media.recognition}
                desiredOutcome={media.desired_outcome}
              />
            </ScrollReveal>
          </section>
        ) : (media.recognition || media.desired_outcome) && (
          <section className="py-12 bg-background">
            <ScrollReveal className="container mx-auto px-4 max-w-5xl grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-3">
                  {media.recognition?.heading || media.desired_outcome?.heading || "Wellness story"}
                </h2>
                {(media.recognition?.caption || media.desired_outcome?.caption) && (
                  <p className="text-muted-foreground">{media.recognition?.caption || media.desired_outcome?.caption}</p>
                )}
              </div>
              <ContentMediaBlock item={media.recognition || media.desired_outcome} className="w-full" showHeading={false} />
            </ScrollReveal>
          </section>
        )}

        {/* RECOMMENDED PRODUCTS — moved ABOVE educational content */}
        {products.length > 0 && (
          <section id="recommended-products" className="py-12 md:py-16 bg-muted/40 border-b border-border">
            <ScrollReveal className="container mx-auto px-4 max-w-6xl">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 mb-2 text-primary">
                  <Sparkles className="w-4 h-4" />
                  <span className="uppercase tracking-wider text-xs font-semibold">Recommended Products</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Best Supplements for {hub.name}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">Hand-picked formulas that may support your goals. Tap any product for full details and ingredients.</p>
              </div>
              {media.product_context && (
                <div className="mb-10 max-w-4xl mx-auto text-center">
                  {media.product_context.heading && <h3 className="text-xl font-bold mb-4">{media.product_context.heading}</h3>}
                  <ContentMediaBlock item={media.product_context} showHeading={false} />
                </div>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p, index) => {
                  const benefitText = p.benefit || stripHtml(p.description, 120);
                  const waMsg = encodeURIComponent(`Hi, I'd like to order ${p.name} (${hub.name}).\n\nPage: ${canonical}`);
                  return (
                    <ScrollReveal key={p.id} delay={Math.min(index * 70, 350)} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-elegant">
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
                    </ScrollReveal>
                  );
                })}
              </div>

              {/* Why these products */}
              <div className="mt-12 bg-card border border-border rounded-2xl p-6 md:p-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-primary" /> Why these products are recommended</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {products.map((p) => (
                    <div key={p.id} className="border-l-2 border-primary/40 pl-4">
                      <Link to={`/product/${p.slug}`} className="font-semibold text-foreground hover:text-primary transition-colors">{p.name}</Link>
                      {p.benefit && <p className="text-sm text-muted-foreground mt-1">{p.benefit}</p>}
                      <Link to={`/product/${p.slug}`} className="inline-flex items-center gap-1 text-xs text-primary font-medium mt-2 hover:underline">
                        Full ingredients & details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </section>
        )}

        {/* Intro / educational content — now BELOW products, with auto-linked product mentions */}
        {(linkedIntro || media.education) && (
          <section className="py-12 bg-background">
            {media.education ? (
              <ScrollReveal className="container mx-auto px-4 max-w-6xl grid lg:grid-cols-2 gap-10 items-start">
                {linkedIntro && <div className="order-2 prose dark:prose-invert lg:order-1" dangerouslySetInnerHTML={{ __html: linkedIntro }} />}
                <div className={`order-1 w-full lg:sticky lg:top-24 ${linkedIntro ? "lg:order-2" : ""}`}>
                  {media.education.heading && <h2 className="text-2xl font-bold mb-4">{media.education.heading}</h2>}
                  <ContentMediaBlock item={media.education} showHeading={false} />
                </div>
              </ScrollReveal>
            ) : (
              <ScrollReveal className="container mx-auto px-4 max-w-3xl prose dark:prose-invert" dangerouslySetInnerHTML={{ __html: linkedIntro }} />
            )}
          </section>
        )}

        {/* Articles */}
        {articles.length > 0 && (
          <section className="py-12 bg-muted/30">
            <ScrollReveal className="container mx-auto px-4 max-w-6xl">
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
            </ScrollReveal>
          </section>
        )}

        {/* City availability */}
        <section className="py-10 bg-background">
          <ScrollReveal className="container mx-auto px-4 max-w-3xl text-center">
            <h2 className="text-xl font-bold mb-4 flex items-center justify-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Available across Kenya</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {CITIES.map((c) => (
                <Link key={c} to={`/${c.toLowerCase()}`} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20">
                  {c}
                </Link>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* Trust */}
        {media.trust && (
          <section className="py-12 bg-background">
            <ScrollReveal className="container mx-auto px-4 max-w-4xl text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3">{media.trust.heading || "Real people, real support"}</h2>
              {media.trust.caption && <p className="text-muted-foreground mb-6">{media.trust.caption}</p>}
              <ContentMediaBlock item={{ ...media.trust, caption: null }} className="w-full" showHeading={false} />
            </ScrollReveal>
          </section>
        )}

        {/* FAQ */}
        {hub.faq?.length > 0 && (
          <section className="py-12 bg-muted/30">
            <ScrollReveal className="container mx-auto px-4 max-w-3xl">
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
            </ScrollReveal>
          </section>
        )}

        {/* Final CTA */}
        <section className="py-12 bg-gradient-to-br from-primary to-secondary text-white">
          <ScrollReveal className="container mx-auto px-4 max-w-3xl text-center">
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
          </ScrollReveal>
        </section>

        {/* Internal links */}
        <section className="py-10 border-t border-border bg-muted/30">
          <ScrollReveal className="container mx-auto px-4 max-w-4xl text-center">
            <h3 className="font-bold mb-4">Explore other wellness hubs</h3>
            <Link to="/wellness" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
              View all hubs <ArrowRight className="w-4 h-4" />
            </Link>
          </ScrollReveal>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default WellnessHubPage;
