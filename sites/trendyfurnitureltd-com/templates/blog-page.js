/*
 * Trendy Furniture – Blog Page, from the Blog Page DOM pasted on 2026-11-19
 * ("Top 10 furniture brands in Bangladesh", docs/trendy-furniture-dom.md).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-4.mb-lg-0
 *       <article>  first heading (h1) + its blocks (+ its image) + a.theme-btn.mt-3
 *       <section>  one per later heading (every H1–H6 independent), in order,
 *                  each with an image (pasted, sectionImages, else a fallback)
 *         H4–H6           stay in the <section> before them
 *         "Subsections:"  every deeper heading that follows stays too, up to
 *                         "End subsections" (or a heading of the same level)
 *         "Numbered:"     the same, as the DOM's numbered items (span.digit-style
 *                         1, 2, …; the first item's heading kept, later ones
 *                         div.medium-heading), up to "End numbered"
 *       <section>  FAQ heading + deeper question headings, where pasted
 *     sidebar, verbatim from the DOM
 *   ##related-widgets##
 *
 * Content lines: "Image: slug | alt", "Columns: 2" / "Columns: lg-2" /
 * "Columns: xl-2", "Button: <link>", "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "blog-page", function (content, ctx) {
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
  const page = h.newPage();
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, col, page)];

  for (let index = start + 1; index < sections.length; index += 1) {
    // The FAQ stays where it is in the content, as one component.
    if (faq && index === faq.index) {
      main.push(...h.faqSection(site, faq, col));
      index += faq.count - 1;
      continue;
    }

    const opener = sections[index];
    const subs = [];
    const numbered = new Map();
    let mode = opener.blocks.some(h.isNumberedLine) ? "numbered" : opener.blocks.some(h.isSubsectionsLine) ? "plain" : null;

    while (index + 1 < sections.length && !(faq && index + 1 === faq.index) && sections[index + 1].level > opener.level && (mode || sections[index + 1].level >= 4)) {
      const sub = sections[(index += 1)];

      subs.push(sub);

      if (mode === "numbered") {
        numbered.set(sub, true);
      }

      // "End numbered" / "End subsections": the next deeper heading starts its own section again.
      if (sub.blocks.some((block) => h.isEndNumbered(block) || h.isEndSubsections(block))) {
        mode = null;
      }
    }

    main.push(...h.section(site, opener, subs, numbered, col, page));
  }

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-lg-8 col-md-10 mb-4 mb-lg-0">',
    ...main,
    "            </div>",
    ...site.blogPage.sidebar.map((line) => `            ${line}`),
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
