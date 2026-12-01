/*
 * Eco Sphere (ecosphereasia.com) – Inner Page, from the Inner Page the user pasted on 2026-12-01
 * (docs/ecosphereasia-com-dom.md).
 *
 *   first heading  -> article hero: h1 above the row; text, a.theme-btn.mt-4 (default: the
 *                     phone "Request ESG Consultation") | picture (.jpg, image right)
 *   later headings -> one section each (every H1–H6 independent):
 *     a pasted image / "Image:" line   the image row on bg-color; image left, right … in turn
 *                                      ("Image left:" / "Image right:" choose)
 *     no image                         plain: heading + text, lists ("Columns: 2"), button
 *     "Cards:" … "End cards"           deeper headings -> the services slider (.swiper-slide >
 *                                      .single-service-box; "Image:" / "Icon:" per card)
 *     "CTA" / "Wide CTA"               div.cta-sec / section.cta-sec; the next section mt-4
 *                                      after a div.cta-sec
 *   FAQ heading + deeper question headings -> FAQ section (bg-color)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("ecosphereasia-com", "inner-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let rows = 0;
  let afterCta = false;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const cta = section.blocks.map(h.ctaLine).find(Boolean);

    if (cta) {
      out.push(...h.ctaSection(site, section));
      afterCta = !cta.wide;
      continue;
    }

    if (section.blocks.some(h.isCards)) {
      const items = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const item = { ...rest[(index += 1)] };
        const end = item.blocks.findIndex(h.isEndCards);

        if (end >= 0) {
          after = item.blocks.slice(end + 1);
          item.blocks = item.blocks.slice(0, end);
          items.push(item);
          break;
        }

        items.push(item);
      }

      out.push(...h.servicesSection(site, section, items, after));
    } else {
      out.push(...h.contentSection(site, section, { left: rows % 2 === 0, afterCta }));

      if (h.hasImage(site, section.blocks)) {
        rows += 1;
      }
    }

    afterCta = false;
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
