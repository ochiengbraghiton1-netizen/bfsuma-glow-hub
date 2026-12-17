import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trackWhatsAppClick } from "@/lib/analytics";
import jointHealthImage from "@/assets/categories/joint-health.jpg";
import energyImage from "@/assets/categories/energy-vitality.jpg";
import menHealthImage from "@/assets/categories/mens-health.jpg";
import womenHealthImage from "@/assets/categories/womens-health.jpg";
import circulationImage from "@/assets/categories/cardiovascular-health.jpg";
import wellnessImage from "@/assets/wellness-hero.webp";
import { focalObjectPosition } from "@/lib/content-media";

type Audience = "Men" | "Women";
type AudienceOption = "All" | Audience;
type Concern =
  | "Weight & Metabolism"
  | "Joints & Mobility"
  | "Digestion & Gut"
  | "Energy & Fatigue"
  | "Immunity"
  | "Sleep & Recovery";

interface HubRow {
  id: string;
  slug: string;
  name: string;
  hero_title: string;
  hero_description: string;
}

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
}

interface HeroMedia {
  content_id: string;
  media_url: string;
  alt_text: string | null;
  focal_position: string | null;
}

interface ConcernCard {
  key: string;
  href: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  focalPosition: string;
  audiences: Audience[];
  concerns: Concern[];
  cta: string;
}

const EXTRA_CONCERNS = [
  {
    categorySlug: "men-s-health-vitality",
    title: "Men's Vitality & Prostate Care",
    description: "Explore wellness products for men's vitality and everyday care.",
    audiences: ["Men"] as Audience[],
    concerns: ["Energy & Fatigue"] as Concern[],
    fallbackImage: menHealthImage,
    hubPattern: /\bmen('?s)?\b|prostat|vitality/i,
  },
  {
    categorySlug: "women-s-health-supplements",
    title: "Skin Radiance & Natural Glow",
    description: "Find products and guidance for a healthy-looking glow and everyday skin care.",
    audiences: ["Women"] as Audience[],
    concerns: [] as Concern[],
    fallbackImage: womenHealthImage,
    hubPattern: /skin|radiance|natural-glow/i,
  },
  {
    categorySlug: "heart-health-supplements",
    title: "Brain Clarity & Circulation",
    description: "Explore wellness products for focus and everyday vitality.",
    audiences: ["Men", "Women"] as Audience[],
    concerns: ["Energy & Fatigue"] as Concern[],
    fallbackImage: circulationImage,
    hubPattern: /brain|memory|circulation/i,
  },
];

const AUDIENCE_OPTIONS: { value: AudienceOption; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Men", label: "For Men" },
  { value: "Women", label: "For Women" },
];

const CONCERN_OPTIONS: Concern[] = [
  "Weight & Metabolism",
  "Joints & Mobility",
  "Digestion & Gut",
  "Energy & Fatigue",
  "Immunity",
  "Sleep & Recovery",
];

const isMenTopic = (topic: string) => /\bmen('?s)?\b|prostate/i.test(topic) && !/\bwomen/i.test(topic);

const fallbackForHub = (slug: string, name: string) => {
  const topic = `${slug} ${name}`.toLowerCase();
  if (/joint|mobility|arthro/.test(topic)) return jointHealthImage;
  if (/energy|fatigue|vitality|focus/.test(topic)) return energyImage;
  if (isMenTopic(topic)) return menHealthImage;
  if (/women|hormon|femi|skin/.test(topic)) return womenHealthImage;
  if (/brain|memory|circulation|cardiovascular/.test(topic)) return circulationImage;
  return wellnessImage;
};

const audiencesForHub = (slug: string, name: string): Audience[] => {
  const topic = `${slug} ${name}`.toLowerCase();
  if (isMenTopic(topic)) return ["Men"];
  if (/women|hormon|femi|skin/.test(topic)) return ["Women"];
  return ["Men", "Women"];
};

const audiencePriority = (card: ConcernCard, audience: Audience): number => {
  const title = card.title.toLowerCase();
  if (audience === "Men") {
    return /\bmen('?s)?\b|prostat|vitality/.test(title) ? 0 : 1;
  }
  if (/women|hormon/.test(title)) return 0;
  if (/weight|metabol/.test(title)) return 1;
  return 2;
};

const concernsForHub = (slug: string, name: string): Concern[] => {
  const topic = `${slug} ${name}`.toLowerCase();
  const concerns: Concern[] = [];
  if (/weight|metabol|slim|\bfat\b/.test(topic)) concerns.push("Weight & Metabolism");
  if (/joint|mobility|arthro/.test(topic)) concerns.push("Joints & Mobility");
  if (/digest|detox|gut|bloat|stomach/.test(topic)) concerns.push("Digestion & Gut");
  if (/energy|fatigue|vitality|focus|brain|memory|circulation/.test(topic)) concerns.push("Energy & Fatigue");
  if (/immun|aging|cellular/.test(topic)) concerns.push("Immunity");
  if (/sleep|recovery/.test(topic)) concerns.push("Sleep & Recovery");
  return concerns;
};

const getHeroMedia = async (contentType: string, contentIds: string[]) => {
  if (!contentIds.length) return {} as Record<string, HeroMedia>;
  const { data } = await (supabase as any)
    .from("content_media")
    .select("content_id,media_url,alt_text,focal_position")
    .eq("content_type", contentType)
    .eq("slot_key", "hero")
    .in("content_id", contentIds);
  return Object.fromEntries(((data || []) as HeroMedia[]).map((item) => [item.content_id, item]));
};

const ShopByHealthGoal = () => {
  const [cards, setCards] = useState<ConcernCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudience, setSelectedAudience] = useState<AudienceOption>("All");
  const [selectedConcern, setSelectedConcern] = useState<Concern | null>(null);
  const [isDealt, setIsDealt] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const firstStateRef = useRef<Map<string, { cx: number; cy: number; scale: number; opacity: number }>>(new Map());

  useEffect(() => {
    let active = true;

    const loadCards = async () => {
      try {
        const [hubResponse, categoryResponse] = await Promise.all([
          supabase
            .from("wellness_hubs")
            .select("id,slug,name,hero_title,hero_description")
            .eq("is_active", true)
            .order("display_order"),
          supabase
            .from("categories")
            .select("id,slug,name,image_url")
            .eq("is_active", true)
            .order("display_order"),
        ]);

        const hubs = (hubResponse.data || []) as HubRow[];
        const categories = (categoryResponse.data || []) as CategoryRow[];
        const supplementalCategories = EXTRA_CONCERNS.flatMap((concern) => {
          if (hubs.some((hub) => concern.hubPattern.test(`${hub.slug} ${hub.name} ${hub.hero_title}`))) return [];
          const category = categories.find((item) => item.slug === concern.categorySlug);
          return category ? [{ concern, category }] : [];
        });

        const [hubMedia, categoryMedia] = await Promise.all([
          getHeroMedia("wellness_hub", hubs.map((hub) => hub.id)),
          getHeroMedia("category", supplementalCategories.map(({ category }) => category.id)),
        ]);

        if (!active) return;

        const hubCards: ConcernCard[] = hubs.map((hub) => {
          const media = hubMedia[hub.id];
          return {
            key: `hub-${hub.id}`,
            href: `/wellness/${hub.slug}`,
            title: hub.name || hub.hero_title,
            description: hub.hero_description,
            imageUrl: media?.media_url || fallbackForHub(hub.slug, hub.name),
            imageAlt: media?.alt_text || `${hub.name} wellness photography`,
            focalPosition: focalObjectPosition(media?.focal_position),
            audiences: audiencesForHub(hub.slug, hub.name),
            concerns: concernsForHub(hub.slug, hub.name),
            cta: "Explore this wellness guide",
          };
        });

        const extraCards: ConcernCard[] = supplementalCategories.map(({ concern, category }) => {
          const media = categoryMedia[category.id];
          return {
            key: `category-${category.id}`,
            href: `/category/${category.slug}`,
            title: concern.title,
            description: concern.description,
            imageUrl: media?.media_url || category.image_url || concern.fallbackImage,
            imageAlt: media?.alt_text || `${concern.title} wellness photography`,
            focalPosition: focalObjectPosition(media?.focal_position),
            audiences: concern.audiences,
            concerns: concern.concerns,
            cta: "Explore this category",
          };
        });

        setCards([...hubCards, ...extraCards]);
      } catch {
        if (active) setCards([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCards();
    return () => {
      active = false;
    };
  }, []);

  const visibleCards = useMemo(() => {
    const filtered = cards.filter(
      (card) =>
        (selectedAudience === "All" || card.audiences.includes(selectedAudience)) &&
        (!selectedConcern || card.concerns.includes(selectedConcern)),
    );
    if (selectedAudience === "All") return filtered;
    return [...filtered].sort(
      (a, b) => audiencePriority(a, selectedAudience) - audiencePriority(b, selectedAudience),
    );
  }, [cards, selectedAudience, selectedConcern]);

  const hasActiveFilter = selectedAudience !== "All" || selectedConcern !== null;

  const dealCards = useCallback(() => {
    if (isDealt) return;
    if (window.matchMedia("(min-width: 768px)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      firstStateRef.current = new Map();
      setIsDealt(true);
      return;
    }
    const first = new Map<string, { cx: number; cy: number; scale: number; opacity: number }>();
    visibleCards.forEach((card, i) => {
      const el = cardRefs.current.get(card.key);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const depth = Math.floor(i / 2);
      first.set(card.key, {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        scale: depth === 0 ? 1 : depth === 1 ? 0.96 : depth === 2 ? 0.92 : 0.9,
        opacity: depth === 0 ? 1 : depth === 1 ? 0.8 : depth === 2 ? 0.5 : 0,
      });
    });
    firstStateRef.current = first;
    setIsDealt(true);
  }, [isDealt, visibleCards]);

  useEffect(() => {
    if (isDealt || loading || visibleCards.length === 0) return;
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dealCards();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            dealCards();
          }
        });
      },
      { threshold: [0.1, 0.35, 0.6] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [dealCards, isDealt, loading, visibleCards.length]);

  useLayoutEffect(() => {
    if (!isDealt) return;
    const first = firstStateRef.current;
    if (first.size === 0) return;
    firstStateRef.current = new Map();
    const animations: Animation[] = [];
    visibleCards.forEach((card, i) => {
      const prev = first.get(card.key);
      const el = cardRefs.current.get(card.key);
      if (!prev || !el) return;
      const rect = el.getBoundingClientRect();
      const dx = prev.cx - (rect.left + rect.width / 2);
      const dy = prev.cy - (rect.top + rect.height / 2);
      const animation = el.animate(
        [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${prev.scale})`,
            opacity: prev.opacity,
          },
          { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
        ],
        {
          duration: 500,
          delay: Math.min(i * 60, 450),
          easing: "ease-out",
          fill: "backwards",
        },
      );
      animations.push(animation);
    });
    return () => {
      animations.forEach((animation) => animation.cancel());
    };
  }, [isDealt, visibleCards]);

  const selectAudience = (audience: AudienceOption) => {
    dealCards();
    setSelectedAudience(audience);
  };

  const selectConcern = (concern: Concern) => {
    dealCards();
    setSelectedConcern(selectedConcern === concern ? null : concern);
  };

  const clearFilters = () => {
    dealCards();
    setSelectedAudience("All");
    setSelectedConcern(null);
  };

  return (
    <section id="health-goals" className="bg-muted/30 py-12 md:py-16">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-7 text-center md:mb-9">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-accent">Shop by Health Goal</p>
          <h2 className="mb-3 text-2xl font-bold md:text-4xl">What's bothering you today?</h2>
          <p className="mx-auto max-w-2xl text-sm text-muted-foreground md:text-base">
            Choose an area to explore clear product information and practical wellness guidance.
          </p>
        </div>

        <div className="mb-6 space-y-4">
          <div>
            <p id="goal-audience-label" className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              For You
            </p>
            <div role="group" aria-labelledby="goal-audience-label" className="flex flex-wrap justify-center gap-2">
              {AUDIENCE_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant={selectedAudience === option.value ? "secondary" : "outline"}
                  className="min-h-11 rounded-full px-4 transition-colors duration-200 motion-reduce:transition-none"
                  aria-pressed={selectedAudience === option.value}
                  onClick={() => selectAudience(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p id="goal-concern-label" className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              By Concern
            </p>
            <div role="group" aria-labelledby="goal-concern-label" className="flex flex-wrap justify-center gap-2">
              {CONCERN_OPTIONS.map((concern) => {
                const active = selectedConcern === concern;
                return (
                  <Button
                    key={concern}
                    type="button"
                    variant={active ? "secondary" : "outline"}
                    className="min-h-11 rounded-full px-4 transition-colors duration-200 motion-reduce:transition-none"
                    aria-pressed={active}
                    onClick={() => selectConcern(concern)}
                  >
                    {concern}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" aria-label="Loading wellness topics" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="aspect-[4/3] min-h-40 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : visibleCards.length > 0 ? (
          <>
            <div ref={containerRef} className="relative">
              <div
                className={`grid grid-cols-2 gap-3 transition-all duration-500 md:grid-cols-3 md:gap-5 ${
                  !isDealt ? "max-h-[22rem] overflow-hidden md:max-h-none md:overflow-visible" : ""
                }`}
              >
                {visibleCards.map((card, i) => {
                  const col = i % 2;
                  const depth = Math.floor(i / 2);
                  const stackClasses = !isDealt
                    ? depth === 0
                      ? "translate-y-0 scale-100 opacity-100"
                      : depth === 1
                        ? "translate-y-2 scale-[0.96] opacity-80 pointer-events-none"
                        : depth === 2
                          ? "translate-y-4 scale-[0.92] opacity-50 pointer-events-none"
                          : "translate-y-4 scale-90 opacity-0 pointer-events-none"
                    : "translate-y-0 scale-100 opacity-100 pointer-events-auto";
                  const stackPosition = !isDealt
                    ? `${col === 0 ? "col-start-1" : "col-start-2"} row-start-1`
                    : "";
                  return (
                    <Link
                      key={card.key}
                      ref={(el) => {
                        if (el) cardRefs.current.set(card.key, el);
                        else cardRefs.current.delete(card.key);
                      }}
                      to={card.href}
                      aria-label={`${card.title}. ${card.cta}`}
                      className={`group relative isolate block aspect-[3/4] min-h-40 overflow-hidden rounded-lg border border-border bg-muted ${!isDealt ? "transition-all duration-500 ease-out" : ""} motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:aspect-[4/3] md:col-auto md:row-auto md:translate-y-0 md:scale-100 md:opacity-100 md:pointer-events-auto ${stackPosition} ${stackClasses}`}
                      style={{
                        zIndex: !isDealt ? 10 - depth : undefined,
                      }}
                    >
                      <img
                        src={card.imageUrl}
                        alt={card.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        style={{ objectPosition: card.focalPosition }}
                      />
                      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-foreground/90 via-foreground/45 to-transparent" aria-hidden="true" />
                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                        <div className="flex items-end gap-2">
                          <h3 className="min-w-0 flex-1 line-clamp-3 text-sm font-bold text-background sm:line-clamp-2 sm:text-lg">{card.title}</h3>
                          <span className="mb-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-sm sm:hidden" aria-hidden="true">
                            <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-1 hidden line-clamp-2 text-xs text-background/85 sm:block">{card.description}</p>
                        <span className="mt-2 hidden items-center gap-1 text-xs font-semibold text-background sm:inline-flex sm:text-sm">
                          {card.cta}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
              {!isDealt && (
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/60 to-transparent md:hidden"
                  aria-hidden="true"
                />
              )}
            </div>
            {!isDealt && (
              <div className="mt-4 text-center md:hidden">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full px-5 py-2 font-semibold shadow-sm hover:bg-accent hover:text-accent-foreground"
                  onClick={dealCards}
                >
                  Deal & view all {visibleCards.length} concerns ↓
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="py-8 text-center text-sm text-muted-foreground">
            {hasActiveFilter ? (
              <>
                <p>No wellness areas match these filters.</p>
                <Button type="button" variant="outline" className="mt-3 min-h-11 rounded-full px-4" onClick={clearFilters}>
                  Show all wellness areas
                </Button>
              </>
            ) : (
              <>
                <p>No wellness areas are available right now.</p>
                <Link to="/wellness" className="mt-2 inline-flex items-center gap-1 font-semibold text-primary">
                  Browse wellness guides <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        )}

        <div className="mt-8 rounded-lg border border-primary/20 bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 p-6 text-center md:mt-12 md:p-10">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h3 className="mb-2 text-xl font-bold md:text-2xl">Not sure where to start?</h3>
          <p className="mx-auto mb-6 max-w-xl text-muted-foreground">
            Tell our wellness team about your concern on WhatsApp. We'll help you find the right information, with no pressure.
          </p>
          <a
            href="https://wa.me/254795454053?text=Hi%2C%20I%27m%20not%20sure%20which%20supplement%20fits%20me.%20Can%20you%20help%3F"
            onClick={() => trackWhatsAppClick(undefined, "shop_by_goal")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-bold text-accent-foreground transition-transform hover:scale-105"
          >
            Talk to a Wellness Expert
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ShopByHealthGoal;