/*
 * Concept Excellence – Blog Page, from the supplied Concept Excellence Blog
 * Page DOM (docs/concept-excellence-dom.md → Blog Page).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5
 *       <article>  first heading (H1) + its blocks, featured picture, CTA
 *       <section>  one per later heading (every H1–H6 independent)
 *       <section>  FAQ heading + deeper question headings (.accordion)
 *     .col-md-10.col-lg-4   sidebar, verbatim from the DOM
 *   ##related-widgets##     (after the wrapper)
 *
 * Content lines: "Image: slug | alt", "Columns: 2" (next list in two
 * columns), "Button: <link>", "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("conceptexcellence-com", "blog-page", function (content, ctx) {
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
  const lead = hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first;

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8 mb-5">',
    ...h.article(site, lead, col),
    ...rest.flatMap((section) => h.section(site, section, col)),
    ...(faq ? h.faqSection(site, faq, col) : []),
    "            </div>",
    ...h.SIDEBAR,
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
