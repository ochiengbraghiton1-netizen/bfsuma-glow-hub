# Project Architecture Rules

- Use fixed-ratio `storageFittedImageUrl`/`storageFittedSrcSet` variants for contained product and content frames, because width-only storage transforms can distort source aspect ratios.- Join Business visual stories use content_media with content_type='business', content_id='join-business' (fixed constant in use-business-media.ts), because it is a single page, not a per-item table.
- Use overflow-x: clip on the document, not hidden, because horizontal clipping must not create a scroll container that prevents sticky positioning.
- Measure the shop toolbar with ResizeObserver and derive the sidebar offset from its height plus the shared header height and a gap, because responsive and expanded category rows change its height.
- Render a single shared shop Filters/Sort row outside the sticky toolbar below md and inside it from md upward, because phone shoppers need more product space without duplicated control state.
- Use one shared wellness-story switcher for recognition and desired-outcome media, because phone visitors should compare both without scrolling through two full image sections.
- Drive homepage wellness discovery from active hubs and matching category fallbacks, using admin hero media and focal points, because visitors need current concerns with maintainable imagery.
- Use one shared ScrollReveal component for viewport-triggered reveals, because wellness, city, and category sections need consistent timing and reduced-motion behavior.
- Layer managed image headings and captions inside ContentMediaBlock, with matching photo-first page headers, because visual stories should feel consistent across wellness, city, and category pages.
- Use TipTap table extensions with responsive table overflow styles in rich-text content, because editorial tables must remain editable and usable on phones.
- Keep direct TipTap packages on the same exact release, because mixed versions can import APIs missing from the installed core.
