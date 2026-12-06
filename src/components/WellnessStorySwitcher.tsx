import { useState } from "react";
import { Button } from "@/components/ui/button";
import ContentMediaBlock from "@/components/ContentMediaBlock";
import ScrollReveal from "@/components/ScrollReveal";
import type { ContentMediaItem } from "@/lib/content-media";

interface Props {
  recognition: ContentMediaItem;
  desiredOutcome: ContentMediaItem;
  recognitionDescription?: string;
  desiredOutcomeDescription?: string;
}

const WellnessStorySwitcher = ({
  recognition,
  desiredOutcome,
  recognitionDescription,
  desiredOutcomeDescription,
}: Props) => {
  const [activeStory, setActiveStory] = useState<"recognition" | "desired_outcome">("recognition");
  const selected = activeStory === "recognition" ? recognition : desiredOutcome;
  const description = activeStory === "recognition" ? recognitionDescription : desiredOutcomeDescription;

  return (
    <section aria-label="Wellness story" className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid grid-cols-2 gap-2 border-b border-border p-3" role="group" aria-label="Choose a wellness story">
        <Button
          type="button"
          variant={activeStory === "recognition" ? "default" : "outline"}
          className="h-10 whitespace-normal px-2 text-xs sm:text-sm"
          aria-pressed={activeStory === "recognition"}
          onClick={() => setActiveStory("recognition")}
        >
          Where you are
        </Button>
        <Button
          type="button"
          variant={activeStory === "desired_outcome" ? "default" : "outline"}
          className="h-10 whitespace-normal px-2 text-xs sm:text-sm"
          aria-pressed={activeStory === "desired_outcome"}
          onClick={() => setActiveStory("desired_outcome")}
        >
          Where you want to be
        </Button>
      </div>

      <div className="relative overflow-hidden bg-secondary" aria-live="polite">
        <div className={`relative overflow-hidden bg-muted ${selected.slot_key === "desired_outcome" && selected.before_media_url ? "aspect-[4/3]" : "aspect-[16/9] md:aspect-[4/3]"}`}>
          {selected.slot_key === "desired_outcome" && selected.before_media_url ? (
            <ContentMediaBlock
              item={{ ...selected, caption: null }}
              className="absolute inset-0 h-full w-full"
              rounded="rounded-none"
              showHeading={false}
            />
          ) : selected.media_type === "image" ? (
            <img
              src={selected.media_url}
              alt={selected.alt_text}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <ContentMediaBlock
              item={{ ...selected, caption: null }}
              className="absolute inset-0 h-full w-full [&_video]:h-full [&_video]:object-cover [&_figcaption]:hidden"
              rounded="rounded-none"
              showHeading={false}
            />
          )}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-secondary/95 via-secondary/65 to-transparent" />
          <ScrollReveal className="absolute inset-x-0 bottom-0 z-10 p-4 text-secondary-foreground sm:p-6 md:p-8">
            <h2 className="mb-2 max-w-3xl text-xl font-bold sm:text-2xl md:text-3xl">
              {selected.heading || (activeStory === "recognition" ? "Does this sound familiar?" : "What better days can look like")}
            </h2>
            {(selected.caption || description) && (
              <p className="max-w-3xl text-sm leading-relaxed text-secondary-foreground/90 sm:text-base">{selected.caption || description}</p>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default WellnessStorySwitcher;