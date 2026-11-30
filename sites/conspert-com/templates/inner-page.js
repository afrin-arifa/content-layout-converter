/*
 * Conspert – Inner Page, from ~/abit/Conspert/service/house-renovation.html
 * (docs/conspert-dom.md).
 *
 *   first heading  -> article.padding-top-bottom hero: h1, text, a.primary-btn.mt-4
 *                     (default "Book a Site Inspection") | picture (.jpg, image right)
 *   later H1–H3    -> section.padding-top-bottom each; backgrounds in turn: bg-blue, plain, …
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn
 *                                      ("Image left:" / "Image right:" choose)
 *     no image                         heading + text, lists, table, note, button
 *     H4–H6 that follow                plain h4 + content, flat in the same section
 *     "Cards:" … "End cards"           deeper headings -> .service-card (3 per lg row)
 *     "Process:" … "End process"       deeper headings -> ul.process-list.mt-5 steps
 *     "CTA" / "CTA: tagline"           div.cta-sec (takes a background turn)
 *   FAQ heading + deeper question headings -> FAQ section (next background)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("conspert-com", "inner-page", function (content, ctx) {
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
  let turn = 0;
  let rows = 0;

  /* Deeper headings up to the one holding `isEnd`; returns { items, after }. */
  function collect(index, section, isEnd) {
    const items = [];
    let after = [];
    let at = index;

    while (at + 1 < rest.length && rest[at + 1].level > section.level) {
      const item = { ...rest[(at += 1)] };
      const end = item.blocks.findIndex(isEnd);

      if (end >= 0) {
        after = item.blocks.slice(end + 1);
        item.blocks = item.blocks.slice(0, end);
        items.push(item);
        break;
      }

      items.push(item);
    }

    return { items, after, index: at };
  }

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.ctaLine)) {
      out.push(...h.ctaSection(site, section));
      turn += 1;
      continue;
    }

    if (section.blocks.some(h.isCards)) {
      const found = collect(index, section, h.isEndCards);

      index = found.index;
      out.push(...h.cardsSection(site, section, found.items, found.after, turn));
      turn += 1;
      continue;
    }

    let steps = null;
    let after = [];
    const marker = section.blocks.findIndex(h.isProcess);
    let own = section;

    if (marker >= 0) {
      const found = collect(index, section, h.isEndProcess);

      index = found.index;
      steps = found.items;
      after = [...section.blocks.slice(marker + 1), ...found.after];
      own = { ...section, blocks: section.blocks.slice(0, marker) };
    }

    const subs = [];

    while (!steps && section.level <= 3 && index + 1 < rest.length && rest[index + 1].level >= 4) {
      subs.push(rest[(index += 1)]);
    }

    const image = h.findImage(site, own.blocks);

    out.push(...h.contentSection(site, own, turn, { left: rows % 2 === 0, subs, steps, after }));
    turn += 1;

    if (image) {
      rows += 1;
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, turn));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
