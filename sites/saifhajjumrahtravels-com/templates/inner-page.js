/*
 * Saif Hajj Umrah – Inner Page, from the Inner Page DOM pasted on 2026-11-18
 * ("Hajj Pre-Registration from Bangladesh", docs/saif-hajj-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero (h1 + blocks | picture)
 *   later headings  -> one section each (every H1–H6 independent), in order,
 *                      every one with an image (pasted, "Image:" line,
 *                      innerPage.sectionImages, else innerPage.fallbackImages)
 *                      in the DOM's row; background / image side in turn from
 *                      innerPage.sectionStyles
 *     "Image left:" / "Image right:"   the image side of that section
 *     "Split:" … "Next column" … "End split"   two columns of content
 *     "Steps:"   the deeper headings that follow become the ul.process-list
 *                steps; "End steps" in the last one starts the blocks after it
 *     "Note: …"  <p><b>Note:</b> …</p>
 *   FAQ heading + deeper question headings -> the FAQ section (.accordion > .card)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("saifhajjumrahtravels-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const sections = content.sections;
  const faq = CLC.faqSections.findFaq(sections);
  const hasIntro = sections.length > 0 && sections[0].isIntro;
  const start = hasIntro ? 1 : 0;
  const first = sections[start];

  if (!first) {
    return "";
  }

  // The images used on this page, so a fallback image is never repeated.
  const page = h.newPage();
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, page)];
  let n = 0;

  for (let index = start + 1; index < sections.length; index += 1) {
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq, h.sectionClass(h.styleAt(site, n))));
      n += 1;
      index += faq.count - 1;
      continue;
    }

    const section = sections[index];
    const marker = section.blocks.findIndex(h.isStepsMarker);
    const steps = [];
    let after = [];
    let own = section;

    if (marker >= 0) {
      // "Steps:" – the deeper headings that follow, up to "End steps".
      own = { ...section, blocks: section.blocks.slice(0, marker) };
      after = section.blocks.slice(marker + 1);

      while (index + 1 < sections.length && sections[index + 1].level > section.level && !(faq && index + 1 === faq.index)) {
        const step = { ...sections[(index += 1)] };
        const end = step.blocks.findIndex(h.isEndSteps);

        if (end >= 0) {
          after = [...after, ...step.blocks.slice(end + 1)];
          step.blocks = step.blocks.slice(0, end);
          steps.push(step);
          break;
        }

        steps.push(step);
      }
    }

    out.push(...h.contentSection(site, own, n, page, steps, after));
    n += 1;
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
