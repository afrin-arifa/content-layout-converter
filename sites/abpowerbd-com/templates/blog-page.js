/*
 * AB Power – Blog Page, from ~/abit/AB Power/blog/solar-panel-price-bangla.html
 * (docs/abpower-dom.md).
 *
 *   div.common-sec-blog.bn > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5.mb-lg-0
 *       first heading  -> article: h1, text, picture.d-block.mb-5 (pasted / "Image:" line,
 *                         else the H1's slug .webp after the first paragraph), a.btn.common-btn.mt-3
 *       later headings -> one <section> each: hN, text, pictures, ul.checked, ol.checked.pl-4,
 *                         tables (table-striped), notes, buttons
 *         "Cards:" … "End cards"  deeper headings -> .solar-card (col-md-6; "Price:" -> p.price)
 *         "CTA: tagline | line"   div.cta.mb-4
 *       FAQ heading + deeper question headings -> FAQ section (.accordion.mt-4, h4 questions)
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("abpowerbd-com", "blog-page", function (content, ctx) {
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

    if (section.blocks.some(helpers.ctaLine)) {
      body.push(...h.cta(site, section, col));
      continue;
    }

    const cards = [];
    let after = [];

    if (section.blocks.some(helpers.isCards)) {
      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(helpers.isEndCards);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          cards.push(card);
          break;
        }

        cards.push(card);
      }
    }

    body.push(...h.section(site, section, cards, after, col));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="common-sec-blog bn">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">',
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
