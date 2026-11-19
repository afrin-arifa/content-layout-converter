/*
 * Sangen – Inner Page, from the supplied Sangen Inner Page DOM
 * (study-abroad/china/anhui-normal-university.html, docs/sangen-dom.md).
 *
 *   first heading      -> <article class="area-padding"> hero: two columns,
 *                         H1 + intro + CTA | <picture> 690×540
 *   later headings     -> one <section class="area-padding"> each
 *                         (every H1–H6 is independent). EVERY section has
 *                         the image/text row; its image is the first pasted
 *                         <picture>/<img> (kept as pasted), else the first
 *                         "Image:" line, else /images/{heading-slug}.webp.
 *     "Image: slug | alt"       names the image (image right)
 *     "Image left: slug | alt"  same, image left (order-lg-last); an empty
 *                               "Image left:" only moves the image left
 *     "Cards:" / "Cards: 3"     the following deeper headings become
 *                               .common-card columns (2 or 3 per row) up to
 *                               an "End cards" line; a button after it is
 *                               the centred CTA below the row
 *     "Note: …"                 blockquote.highlighted-note.mt-4
 *   "CTA: a | b | text" -> <div class="home-page-cta"> (else config defaults)
 *   FAQ heading + deeper question headings -> FAQ section (accordion mt-4)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("sangenbd-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  let cta = null;

  // The "CTA:" line can sit in any section; it is taken out of that section.
  const sections = withoutFaq(content.sections, faq).map((section) => {
    const blocks = section.blocks.filter((block) => {
      const line = h.ctaLine(block);

      if (line && !cta) {
        cta = line;
      }

      return !line;
    });

    return { ...section, blocks };
  });

  const [first, ...rest] = sections;
  const out = [...h.hero(site, first)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const marker = section.blocks.find((block) => h.cardColumns(block) != null);

    if (marker) {
      // Cards: the following deeper headings, up to an "End cards" line (or
      // the next heading at the section's own level or higher).
      const cards = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = rest[(index += 1)];
        const end = card.blocks.findIndex(h.isEndCards);

        if (end >= 0) {
          cards.push({ ...card, blocks: card.blocks.slice(0, end) });
          after = card.blocks.slice(end + 1);
          break;
        }

        cards.push(card);
      }

      out.push(...h.cardSection(site, section, h.cardColumns(marker), cards, after));
    } else {
      out.push(...h.contentSection(site, section));
    }
  }

  out.push(...h.ctaSection(site, cta));

  if (faq) {
    out.push(...h.faqSection(site, faq, helpers.accordion));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
