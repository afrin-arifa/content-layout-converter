/*
 * For a Place to Live – Blog Page, from ~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html
 * (docs/placetolive-dom.md).
 *
 *   div.area-padding-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8
 *       first heading  -> article: h1, text, picture.img-box.d-block.mb-3 (pasted / "Image:" line,
 *                         else the H1's slug .webp after the first paragraph), a.btn-default.mt-2
 *       later headings -> one <section> each: hN, text, pictures, tables, notes, buttons
 *         "Subsections:" … "End subsections"  the headings that follow stay in the section
 *                                             as h3.small-heading.mb-2
 *         "CTA"                               div.sec-cta.mt-3
 *       FAQ heading + deeper question headings -> FAQ section
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   Heading bold -> span.text-green. ##related-widgets##
 */
CLC.registry.defineTemplate("foraplacetolive-com", "blog-page", function (content, ctx) {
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
    if (section.blocks.some(helpers.isCta)) {
      body.push(...h.cta(site, section, col));
      continue;
    }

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

    body.push(...h.section(site, section, subs, after, col));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="area-padding-blog">',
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
  ].join("\n");
});
