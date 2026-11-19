/*
 * Barnomala – service card: the supplied .service-card section (.text-center.link-style.mb-4 heading + intro, .row of .service-card, CTA div.text-center.mt-5).
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one item, in order, any number
 *   a button after the last item's text (or after an end line) -> the CTA
 *
 * The markup is the Inner Page's component section (partials-inner.js).
 */
CLC.registry.defineTemplate("barnomala-interior", "service-card", function (content, { site, helpers }) {
  const h = helpers.inner;
  const all = content.sections.filter((s) => !s.isIntro);

  if (!all.length) {
    return "";
  }

  const [first, ...others] = all;
  const isSection = others.length > 0 && others.every((s) => s.level > first.level);
  const section = isSection ? first : { tag: "h2", level: 1, title: "", titleHtml: "", blocks: [] };
  const items = (isSection ? others : all).map((s) => ({ ...s }));
  let after = [];
  const last = items[items.length - 1];
  const end = last.blocks.findIndex((b) => h.isEndCards(b) || h.isButton(b));

  if (end >= 0) {
    after = last.blocks.slice(h.isEndCards(last.blocks[end]) ? end + 1 : end);
    last.blocks = last.blocks.slice(0, end);
  }

  return h.componentSection(site, section, "cards", items, after, 1).join("\n");
});
