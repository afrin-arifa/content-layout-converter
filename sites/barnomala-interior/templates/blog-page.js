/*
 * Barnomala – Blog Page, from the supplied Barnomala Blog Page DOM
 * ("12 Types of commercial interior design in Bangladesh",
 * docs/barnomala-interior-dom.md).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5.mb-lg-0
 *       <article>  first heading (H1) + its blocks, featured picture, CTA
 *       <section>  one per heading (every H1–H6 independent, each with its
 *                  own image). A "Subsections:" line in a section puts the
 *                  following deeper headings in the same <section>, flat
 *                  (as the DOM's 12 types and planning factors); H4–H6
 *                  always join the current <section>
 *       <section>  FAQ heading + deeper question headings (.accordion.mt-5,
 *                  shared FAQ renderer), where the FAQ was pasted;
 *                  questions never become sections or get images
 *     .col-md-10.col-lg-4   sidebar, verbatim from the DOM
 *   ##related-widgets##     (after the wrapper)
 *
 * Content lines: "Subsections:", "Columns: 2", "Image: slug | alt",
 * "Note: …" (or a pasted blockquote), "Button: <link>",
 * "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("barnomala-interior", "blog-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.blog;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);

  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const col = "        ";
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  // The FAQ <section> stays where it was pasted (after the sections before it).
  const position = (section) => content.sections.indexOf(section);
  let faqDone = !faq;

  for (let index = 0; index < rest.length; index += 1) {
    const opener = rest[index];

    if (!faqDone && position(opener) > faq.index) {
      main.push(...h.faqSection(site, faq, col));
      faqDone = true;
    }

    const grouped = opener.blocks.some(h.isSubsectionsLine);
    const subs = [];

    // Deeper headings join this <section>: all of them after "Subsections:",
    // H4–H6 always (each keeps its own heading, content and image).
    while (index + 1 < rest.length && rest[index + 1].level > opener.level && (grouped || rest[index + 1].level >= 4)) {
      subs.push(rest[(index += 1)]);
    }

    main.push(...h.section(site, opener, subs, col));
  }

  if (!faqDone) {
    main.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog">',
    '  <div class="container">',
    '    <div class="row justify-content-center">',
    '      <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">',
    ...main,
    "      </div>",
    "",
    ...h.SIDEBAR,
    "    </div>",
    "  </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
