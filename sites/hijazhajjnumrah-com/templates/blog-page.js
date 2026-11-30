/*
 * Hijaz Hajj Umrah – Blog Page, from
 * ~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html (docs/hijaz-dom.md).
 *
 *   div.padding-top-bottom-blog.bn > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       first heading  -> article: h1, text, picture.d-block.mb-5 (pasted / "Image:" line,
 *                         else the H1's slug .jpg after the first paragraph), div.theme-btn.mt-3 > a
 *       later headings -> one <section> each: hN, text, pictures, tables, lists, notes, buttons
 *         "Numbered:" … "End numbered"  deeper headings stay in the section, each after
 *                                       span.digit-style.mt-3 (১., ২. … for a Bangla heading)
 *       FAQ heading + deeper question headings -> FAQ section
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("hijazhajjnumrah-com", "blog-page", function (content, ctx) {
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
    const numbered = [];
    let after = [];

    if (section.blocks.some(helpers.isNumbered)) {
      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const sub = { ...rest[(index += 1)] };
        const end = sub.blocks.findIndex(helpers.isEndNumbered);

        if (end >= 0) {
          after = sub.blocks.slice(end + 1);
          sub.blocks = sub.blocks.slice(0, end);
          numbered.push(sub);
          break;
        }

        numbered.push(sub);
      }
    }

    body.push(...h.section(site, section, numbered, after, col));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog bn">',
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
