/*
 * N Biswas Group – Blog Page, from ~/abit/N Biswas Group/blog/upvc-roof-sheet-price.html
 * (docs/nbiswas-dom.md).
 *
 *   div.common-sec-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5.mb-lg-0
 *       first heading  -> article: h1.common-heading, text, picture.d-block.mb-4 (pasted /
 *                         "Image:" line, else the H1's slug .jpg after the first paragraph),
 *                         a.btn.common-btn.mt-3 (default: Talk to a Consultant: ##phone##)
 *       later headings -> one <section> each: hN.common-heading, text, lists ("Columns: lg-2"),
 *                         tables (.table-responsive.mt-4, thead.bg-color), pictures, buttons
 *         "Cards:" … "End cards"  deeper headings -> .types-card row (col-sm-6)
 *         "CTA"                   div.cta.pattern-bg (heading -> .large-heading, phone link)
 *       FAQ heading + deeper question headings -> section with #accordionExample.accordion
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("nbiswasgroup-com", "blog-page", function (content, ctx) {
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
    '<div class="common-sec-blog">',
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
