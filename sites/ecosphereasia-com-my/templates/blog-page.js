/*
 * Eco Sphere – Blog Page, from the Blog Page the user pasted on 2026-12-01
 * (docs/ecosphere-dom.md).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       first heading  -> article: h1, text, picture.d-block.mb-4 (pasted / "Image:" line,
 *                         else the H1's slug .jpg after the first paragraph), a.theme-btn.mt-4
 *       later headings -> one <section> each: hN, text, pictures, tables, notes, lists,
 *                         "Small heading: text", buttons
 *         "Subsections:" … "End subsections"  the headings that follow stay in the section
 *         a heading with a "CTA" line          div.sec-cta.mt-4 (default button: the phone)
 *       FAQ heading + deeper question headings -> FAQ section
 *     .col-lg-4.col-md-10 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "blog-page", function (content, ctx) {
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
    const subs = [];
    let after = [];

    if (section.blocks.some(h.isCta)) {
      body.push(...h.cta(site, section, col));
      continue;
    }

    if (section.blocks.some(h.isSubsections)) {
      while (index + 1 < rest.length) {
        const sub = { ...rest[(index += 1)] };
        const end = sub.blocks.findIndex(h.isEndSubsections);

        if (end >= 0) {
          after = sub.blocks.slice(end + 1);
          sub.blocks = sub.blocks.slice(0, end);
          subs.push(sub);
          break;
        }

        subs.push(sub);
      }
    }

    body.push(...h.section(site, section, subs, after, col));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  return h.externalLinks(
    [
      '<div class="padding-top-bottom-blog">',
      '    <div class="container">',
      '        <div class="row justify-content-center">',
      '            <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">',
      ...body,
      "            </div>",
      '            <div class="col-lg-4 col-md-10">',
      ...h.sidebar(site, sidebarLine, col),
      "            </div>",
      "        </div>",
      "    </div>",
      "</div>",
      site.placeholders.relatedWidgets,
    ].join("\n"),
  );
});
