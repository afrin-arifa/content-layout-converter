/*
 * Barnomala – Inner Page, from the supplied Barnomala Inner Page DOM
 * ("Home interior design services in Dhaka, Bangladesh",
 * docs/barnomala-interior-dom.md → Inner Page).
 *
 *   first heading   -> article.padding-top-bottom hero (h1.large-heading,
 *                      blocks | .inner-img > dot shape + picture)
 *   later headings  -> one section each (every H1–H6 independent), in order,
 *                      backgrounds alternating over every section, the first
 *                      plain one bg-light (cards / steps / highlights / projects
 *                      keep their own classes); a section's image (pasted,
 *                      "Image:" / "Image left:" / "Image right:" line or config
 *                      innerPage.sectionImages) on the left or right, or full
 *                      width with a "Full width" line
 *     "Cards:" … "End cards"        .service-card section (card titles stay in their card)
 *     "Steps:" … "End steps"        .steps-sec section (two-digit numbers)
 *     "Highlights:" … "End highlights"  .process-bg section (.process-block boxes)
 *     "Projects:" … "End projects"  .recent-work-sec video boxes
 *     "Columns: 2" / "Columns: lg-2"  ul.theme-list.count-md-2 / .count-lg-2
 *     "Spacing: mt-N" before a button  its margin class
 *   FAQ heading + deeper question headings -> the Bootstrap accordion
 *                      section, in its own position; questions never sections
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("barnomala-interior", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq } = CLC.faqSections;
  const sections = content.sections;
  const faq = findFaq(sections);

  const hasIntro = sections.length > 0 && sections[0].isIntro;
  const start = hasIntro ? 1 : 0;
  const first = sections[start];

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first)];
  const markers = [
    ["cards", h.isCardsMarker, h.isEndCards],
    ["steps", h.isStepsMarker, h.isEndSteps],
    ["highlights", h.isHighlightsMarker, h.isEndHighlights],
    ["projects", h.isProjectsMarker, h.isEndProjects],
  ];
  let count = 0;
  // The first plain section (content / FAQ) is bg-light; the backgrounds alternate from there.
  let firstPlain = null;
  const plainIndex = () => count - (firstPlain = firstPlain == null ? count : firstPlain);

  for (let index = start + 1; index < sections.length; index += 1) {
    // The FAQ stays where it is in the content.
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq, h.sectionClass(site, plainIndex())));
      index += faq.count - 1;
      count += 1;
      continue;
    }

    const section = sections[index];
    const found = markers.find(([, isMarker]) => section.blocks.some(isMarker));

    if (!found) {
      out.push(...h.contentSection(site, section, plainIndex()));
      count += 1;
      continue;
    }

    // The following deeper headings, up to the end line.
    const [kind, , isEnd] = found;
    const items = [];
    let after = [];

    while (index + 1 < sections.length && sections[index + 1].level > section.level) {
      const item = sections[(index += 1)];
      const end = item.blocks.findIndex(isEnd);

      if (end >= 0) {
        items.push({ ...item, blocks: item.blocks.slice(0, end) });
        after = item.blocks.slice(end + 1);
        break;
      }

      items.push(item);
    }

    out.push(...h.componentSection(site, section, kind, items, after, count));
    count += 1;
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
