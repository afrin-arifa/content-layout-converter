/*
 * Dr. Tariq Akhtar Khan – Blog Page, from the Blog Page DOM pasted on
 * 2026-11-30 ("Rectal pain: …", docs/drtariq-dom.md).
 *
 *   div.common-sec-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5.mb-lg-0
 *       first heading   -> article: h1, text, picture.d-block.mb-4 (pasted /
 *                          "Image:" line, else the H1's slug image), a.main-btn
 *       later headings  -> one <section> each (every H1–H6 independent):
 *                          heading (bold parts -> span.secondary-color), text,
 *                          pictures, ul.check-item ("Columns: 2" -> count-md-2),
 *                          table, blockquote.highlighted-note, buttons
 *         "Numbered:" … "End numbered"  the deeper headings that follow are
 *                          span.digit-style 01, 02 … + heading inside the section
 *       FAQ heading + deeper question headings -> FAQ section (.accordion > .card)
 *       div.container > ##disclaimer-en##
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "blog-page", function (content, ctx) {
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

    if (section.blocks.some(h.isNumbered)) {
      const subs = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const sub = { ...rest[(index += 1)] };
        const end = sub.blocks.findIndex(h.isEndNumbered);

        if (end >= 0) {
          after = sub.blocks.slice(end + 1);
          sub.blocks = sub.blocks.slice(0, end);
          subs.push(sub);
          break;
        }

        subs.push(sub);
      }

      body.push(...h.numberedSection(site, section, subs, after, col));
    } else {
      body.push(...h.section(site, section, col));
    }
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  body.push(`${col}<div class="container">${site.placeholders.disclaimer}</div>`);

  return [
    '<div class="common-sec-blog">',
    "  <div class=\"container\">",
    '    <div class="row justify-content-center">',
    '      <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">',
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
