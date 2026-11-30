/*
 * Dr. Siraj – Blog Page, from the Blog Page DOM pasted on 2026-11-30
 * ("Laser tattoo removal in Bangladesh", docs/drsiraj-dom.md).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-4.mb-lg-0
 *       first heading  -> article: .border-line > h1.theme-heading, text,
 *                         picture.d-block.mb-4 (pasted / "Image:" line, else the
 *                         H1's slug .jpg), a.theme-btn (phone "Book Appointment" when none)
 *       later headings -> one <section> each: H2 in .border-line (h2.theme-heading),
 *                         H3 plain; text, pictures (d-block mb-5; none as the last
 *                         block), ul.theme-list ("Columns: 2" / "Columns: lg-2";
 *                         mb-4 before a picture), the table, buttons
 *         H4–H6 / "Subsections:" … "End subsections"  -> div.small-heading inside the section
 *       FAQ heading + deeper question headings -> FAQ section (.faq-box accordion)
 *       div > ##disclaimer-en##
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drsirajbd-com", "blog-page", function (content, ctx) {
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
  const sidebarLine = content.sections.flatMap((s) => s.blocks).map(h.sidebarLine).find(Boolean);
  const body = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    let open = section.blocks.some(h.isSubsections);
    const subs = [];

    // "Subsections:" deeper headings up to "End subsections"; H4–H6 always stay.
    while (index + 1 < rest.length && rest[index + 1].level > section.level && (open || rest[index + 1].level >= 4)) {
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

  body.push(`${col}<div>${site.placeholders.disclaimer}</div>`);

  return [
    '<div class="padding-top-bottom-blog">',
    '  <div class="container">',
    '    <div class="row justify-content-center">',
    '      <div class="col-lg-8 col-md-10 mb-4 mb-lg-0">',
    ...body,
    "      </div>",
    '      <div class="col-md-10 col-lg-4">',
    ...h.sidebar(site, sidebarLine, col),
    "      </div>",
    "    </div>",
    "  </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
