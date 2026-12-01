/*
 * CTB Fashion – Blog Page, from ~/abit/ctbinfo/blog/wholesale-bag-price-bangla.html
 * (docs/ctbinfo-dom.md).
 *
 *   div.padding-top-bottom-blog.bn > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8
 *       first heading  -> article: h1, text, picture.d-block.mb-4 (pasted / "Image:" line,
 *                         else the H1's slug .jpg after the first paragraph), a.main-btn > span
 *       later headings -> one <section> each: hN, text, .table-responsive > table, notes
 *                         (blockquote.highlighted-note), ul.theme-list ("Columns: lg-2"), buttons
 *         "Subsections:" … "End subsections"  the headings that follow stay in the section
 *       FAQ heading + deeper question headings -> FAQ section (h2.theme-heading, .faq-box)
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("ctbinfo-com", "blog-page", function (content, ctx) {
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
  const sidebarLine = content.sections.flatMap((s) => s.blocks).map(helpers.sidebarLine).find(Boolean);
  const body = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const subs = [];
    let after = [];

    if (section.blocks.some(helpers.isSubsections)) {
      while (index + 1 < rest.length) {
        const sub = { ...rest[(index += 1)] };
        const end = sub.blocks.findIndex(helpers.isEndSubsections);

        if (end >= 0) {
          after = sub.blocks.slice(end + 1);
          sub.blocks = sub.blocks.slice(0, end);
          subs.push(sub);
          break;
        }

        subs.push(sub);
      }
    }

    body.push(...h.blogSection(site, section, subs, after, col));
  }

  if (faq) {
    body.push(...h.blogFaq(site, faq, col));
  }

  return helpers.nofollow(
    [
      '<div class="padding-top-bottom-blog bn">',
      '    <div class="container">',
      '        <div class="row justify-content-center">',
      '            <div class="col-md-10 col-lg-8">',
      ...body,
      "            </div>",
      '            <div class="col-md-10 col-lg-4">',
      ...h.sidebar(site, sidebarLine, col),
      "            </div>",
      "        </div>",
      "    </div>",
      "</div>",
      site.placeholders.relatedWidgets,
    ].join("\n"),
  );
});
