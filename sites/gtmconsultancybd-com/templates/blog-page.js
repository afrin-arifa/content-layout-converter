/*
 * GTM Consultancy – Blog Page, from the Blog Page DOM pasted on 2026-11-30
 * ("Latest company registration, tax, and VAT compliance updates in
 * Bangladesh", docs/gtm-dom.md).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       first heading  -> article: h1.theme-heading, text, picture.img-box.d-block.mt-4.mb-5
 *                         (pasted / "Image:" line, else the H1's slug .jpg), a.theme-btn.mt-4
 *       later headings -> one <section> each: hN.theme-heading, text, tables,
 *                         lists ("Columns: 2"), notes, pictures, buttons
 *         "Subsections:" … "End subsections"  the headings that follow (any level)
 *                                             stay in the section; H4–H6 always do
 *       FAQ heading + deeper question headings -> FAQ section (.accordion.mt-5)
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("gtmconsultancybd-com", "blog-page", function (content, ctx) {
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

  const col = "                ";
  const sidebarLine = content.sections.flatMap((s) => s.blocks).map(h.sidebarLine).find(Boolean);
  const body = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    let open = section.blocks.some(h.isSubsections);
    const subs = [];

    // "Subsections:" headings (any level) up to "End subsections"; deeper H4–H6 always stay.
    while (index + 1 < rest.length && (open || (rest[index + 1].level > section.level && rest[index + 1].level >= 4))) {
      const sub = rest[(index += 1)];

      subs.push(sub);

      if (sub.blocks.some(h.isEndSubsections)) {
        open = false;
      }
    }

    body.push(...h.section(site, section, subs, col));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">',
    ...body,
    "            </div>",
    '            <div class="col-md-10 col-lg-4">',
    ...h.sidebar(site, sidebarLine, col),
    "            </div>",
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
