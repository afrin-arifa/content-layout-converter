/*
 * CSRM – Blog Page (Bangla), from the supplied CSRM Blog Page DOM
 * (blog/international-standard-rod-bangla.html, docs/csrm-dom.md → Blog Page).
 *
 *   .padding-top-bottom-blog.bn > .custom-container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       <article>  first heading (h1.theme-heading) + its blocks + CTA
 *       <section>  one per later heading (every H1–H6 independent)
 *         "Steps:" … "End steps"  the deeper headings between become the
 *                                 .digit-style / .small-heading sequence
 *       <section>  FAQ heading + deeper question headings (.accordion.mt-5)
 *     .col-md-10.col-lg-4   sidebar, verbatim from the DOM
 *   ##related-widgets##     (after the wrapper)
 *
 * Content lines: "Image: slug | alt", "Columns: 2" / "Columns: lg-2",
 * "Note: …" (or a pasted blockquote), "Button: <link>",
 * "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("csrm-com-bd", "blog-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.blog;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);

  // Content before the first heading belongs to the article.
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const col = "                ";
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const marker = section.blocks.findIndex(h.isStepsMarker);

    if (marker < 0) {
      main.push(...h.section(site, section, col));
      continue;
    }

    // "Steps:" – the following deeper headings, up to "End steps".
    const steps = [];
    let after = [];

    while (index + 1 < rest.length && rest[index + 1].level > section.level) {
      const step = rest[(index += 1)];
      const end = step.blocks.findIndex(h.isEndSteps);

      if (end >= 0) {
        steps.push({ ...step, blocks: step.blocks.slice(0, end) });
        after = step.blocks.slice(end + 1);
        break;
      }

      steps.push(step);
    }

    main.push(...h.section(site, { ...section, blocks: section.blocks.slice(0, marker) }, col, steps, [...section.blocks.slice(marker + 1), ...after]));
  }

  if (faq) {
    main.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog bn">',
    '    <div class="custom-container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">',
    ...main,
    "            </div>",
    ...h.SIDEBAR,
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
