/*
 * Dr. Tariq Akhtar Khan – Inner Page, from the Inner Page DOM pasted on
 * 2026-11-30 ("Tenesmus treatment in Bangladesh", docs/drtariq-dom.md).
 *
 *   first heading   -> article.common-sec hero: h1 (bold parts ->
 *                      span.secondary-color), text, a.main-btn (the phone
 *                      button when none) | .img-box > picture 690×450
 *   later headings  -> one section.common-sec each (every H1–H3 independent):
 *                      the image row (pasted image / "Image:" line, else
 *                      /images/{heading-slug}.webp; "Image left:" puts it left),
 *                      unless "Full width" or "Centered" (text + centred button)
 *     H4–H6                       stay inside the section above them
 *     "Subsections:" … "End subsections"  deeper headings stay in the section (class mt-2)
 *     "Services:" … "End services"        deeper headings -> .service-box cards
 *                                          (div.common-sec, h2.common-heading)
 *     "Columns: 2" / "Columns: lg-2"      the next ul.check-item's count-md-2 / count-lg-2
 *   FAQ heading + deeper question headings -> the FAQ section (.card accordion,
 *                      ##disclaimer-en## below it)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "inner-page", function (content, ctx) {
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

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const deeper = () => index + 1 < rest.length && rest[index + 1].level > section.level;
    const services = section.blocks.some(h.isServices);
    let open = services || section.blocks.some(h.isSubsections);
    const isEnd = services ? h.isEndServices : h.isEndSubsections;
    const items = [];
    let after = [];

    // Marked deeper headings up to their "End …" line; H4–H6 always stay.
    while (deeper() && (open || rest[index + 1].level >= 4)) {
      const item = { ...rest[(index += 1)], marked: open };
      const end = item.blocks.findIndex(isEnd);

      if (open && end >= 0) {
        after = item.blocks.slice(end + 1);
        item.blocks = item.blocks.slice(0, end);
        open = false;
      }

      items.push(item);

      if (!open && after.length && services) {
        break;
      }
    }

    if (services) {
      out.push(...h.servicesSection(site, section, items, after));
    } else {
      const last = items[items.length - 1];

      out.push(...h.contentSection(site, section, after.length && last ? [...items.slice(0, -1), { ...last, blocks: [...last.blocks, ...after] }] : items));
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
