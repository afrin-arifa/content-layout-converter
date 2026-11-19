/*
 * Saif Hajj Umrah – Blog Page, from the Blog Page DOM pasted on 2026-11-18
 * ("How to check Hajj registration in Bangladesh", docs/saif-hajj-dom.md).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5
 *       <article>  first heading (h1) + its blocks (+ its image) + a.main-btn.mt-4
 *       <section>  one per later heading (every H1–H6 independent), in order,
 *                  each with an image (pasted, sectionImages, else the DOM's)
 *         "Subsections:"  the deeper headings that follow stay in this <section>
 *                         (H4–H6 always do), each with its own content, up to
 *                         "End subsections" (or a heading of the same level)
 *         "CTA:"          the .sec-cta > .box-cta call box instead of a section
 *       <section>  FAQ heading + deeper question headings, where pasted
 *     sidebar, verbatim from the DOM
 *   ##related-widgets##
 *
 * Content lines: "Image: slug | alt", "Columns: 2" / "Columns: lg-2",
 * "Note: …" (or a pasted blockquote), "Button: <link>", "Call for details" /
 * "Call: label".
 */
CLC.registry.defineTemplate("saifhajjumrahtravels-com", "blog-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.blog;
  const sections = content.sections;
  const faq = CLC.faqSections.findFaq(sections);
  const hasIntro = sections.length > 0 && sections[0].isIntro;
  const start = hasIntro ? 1 : 0;
  const first = sections[start];

  if (!first) {
    return "";
  }

  const col = "                ";
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, col)];

  for (let index = start + 1; index < sections.length; index += 1) {
    // The FAQ stays where it is in the content, as one component.
    if (faq && index === faq.index) {
      main.push(...h.faqSection(site, faq, col));
      index += faq.count - 1;
      continue;
    }

    const opener = sections[index];

    if (opener.blocks.some(h.isCtaMarker)) {
      main.push(...h.ctaBox(site, opener, col));
      continue;
    }

    // Deeper headings join this <section>: all of them after "Subsections:", H4–H6 always.
    const grouped = opener.blocks.some(h.isSubsectionsLine);
    const subs = [];

    let open = grouped;

    while (index + 1 < sections.length && !(faq && index + 1 === faq.index) && sections[index + 1].level > opener.level && (open || sections[index + 1].level >= 4)) {
      const sub = sections[(index += 1)];

      subs.push(sub);

      // "End subsections": the next deeper heading starts its own section again.
      if (sub.blocks.some(h.isEndSubsections)) {
        open = false;
      }
    }

    main.push(...h.section(site, opener, subs, col));
  }

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8 mb-5">',
    ...main,
    "            </div>",
    ...site.blogPage.sidebar.map((line) => `            ${line}`),
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
