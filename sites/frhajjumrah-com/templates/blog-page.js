/*
 * FR Hajj Umrah – Blog Page, from the supplied Blog Page DOM
 * ("জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত", docs/frhajjumrah-dom.md → Blog Page).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       <article>  first heading (H1) + its blocks, featured picture, button
 *       <section>  one per top-level heading (every H1–H6 independent), each
 *                  with its own image. A "Subsections:" line in a section puts
 *                  the following deeper headings in the same <section>, flat
 *                  (h*.small-heading, each with its own content); H4–H6 always
 *                  join the current <section>
 *       <section>  FAQ heading + deeper question headings (shared FAQ renderer),
 *                  where the FAQ was pasted; questions never become sections
 *     .col-md-10.col-lg-4   sidebar, verbatim from the DOM (blogPage.sidebar)
 *   ##related-widgets##     (after the wrapper)
 *
 * Content lines: "Subsections:", "Columns: 2", "Image: slug | alt",
 * a pasted blockquote, "Button: <link>", "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("frhajjumrah-com", "blog-page", function (content, ctx) {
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

  const col = h.UNIT.repeat(4);
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];
  // The FAQ <section> stays where it was pasted.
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
    // H4–H6 always (each keeps its own heading and content).
    while (index + 1 < rest.length && rest[index + 1].level > opener.level && (grouped || rest[index + 1].level >= 4)) {
      subs.push(rest[(index += 1)]);
    }

    main.push(...h.section(site, opener, subs, col));
  }

  if (!faqDone) {
    main.push(...h.faqSection(site, faq, col));
  }

  const u = h.UNIT;

  return [
    '<div class="padding-top-bottom-blog">',
    `${u}<div class="container">`,
    `${u.repeat(2)}<div class="row justify-content-center">`,
    `${u.repeat(3)}<div class="col-lg-8 col-md-10 mb-5 mb-lg-0">`,
    ...main,
    `${u.repeat(3)}</div>`,
    ...site.blogPage.sidebar.map((line) => `${u.repeat(3)}${line}`),
    `${u.repeat(2)}</div>`,
    `${u}</div>`,
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
