/*
 * GTM Consultancy – Inner Page, from the Inner Page DOM pasted on 2026-11-30
 * ("Professional business advisory services in Bangladesh", docs/gtm-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero: h1.theme-heading, text,
 *                      a.theme-btn.mt-4 | picture (.jpg, image right)
 *   later headings  -> one section each (every H1–H6 independent); backgrounds in
 *                      turn: digital-sec, plain, bg-offer, plain:
 *     default        the image row; its image (pasted / "Image:" line, else
 *                    /images/{heading-slug}.webp) left, right, left … in turn
 *     "Full width"   heading + text + button, no image
 *     "Centered"     .col-lg-11.text-center.mx-auto box
 *     "Cards:" … "End cards"            deeper headings -> .service-card row
 *     "Process:" … "End process"        deeper headings -> .service-card.process (1, 2, …)
 *     "Industries:" … "End industries"  deeper headings -> .industries-box
 *     "CTA" / "CTA: line | highlight"   div.cta-sec (no background turn)
 *     "Columns: 2" / "Columns: lg-2"    the next list's count-md-2 / count-lg-2
 *   FAQ heading + deeper question headings -> FAQ section (plain; Bangla boxes lang="bn")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("gtmconsultancybd-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const backgrounds = site.innerPage.backgrounds;
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let turn = 0;
  let rows = 0;
  const next = () => backgrounds[turn++ % backgrounds.length];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.ctaLine)) {
      out.push(...h.ctaSection(site, section));
      continue;
    }

    const layout = h.layoutOf(section);

    if (layout) {
      const isEnd = h.isEnd(layout);
      const items = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const item = { ...rest[(index += 1)] };
        const end = item.blocks.findIndex(isEnd);

        if (end >= 0) {
          after = item.blocks.slice(end + 1);
          item.blocks = item.blocks.slice(0, end);
          items.push(item);
          break;
        }

        items.push(item);
      }

      out.push(...h.gridSection(site, layout, section, items, after, next()));
      continue;
    }

    out.push(...h.contentSection(site, section, next(), rows % 2 === 0));

    if (!section.blocks.some((block) => h.isFullWidth(block) || h.isCentered(block))) {
      rows += 1;
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
