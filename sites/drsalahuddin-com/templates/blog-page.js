/*
 * Dr. Salahuddin – Blog Page, from the Blog Page DOM pasted on 2026-11-30
 * ("Neonatal jaundice in newborns", docs/salahuddin-dom.md).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8
 *       first heading  -> article: h1 (bold parts -> span.secondary-color), text,
 *                         picture (pasted / "Image:" line, else the H1's slug .jpg),
 *                         a.main-btn.white.d-inline-block (phone "Consult with Doctor" when none)
 *       later headings -> one <section> each: heading, text, ul.check-item / ol.pl-4
 *                         ("Columns: 2"), pictures, notes, buttons
 *         "Cards:" … "End cards"  the deeper headings -> .simple-card row
 *         "CTA"                   the section is div.cta-section (heading -> .cta-heading)
 *       FAQ heading + deeper question headings -> FAQ section (.card accordion)
 *       div > ##disclaimer-en##
 *     .col-md-10.col-lg-4 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drsalahuddin-com", "blog-page", function (content, ctx) {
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

    if (section.blocks.some(h.isCta)) {
      body.push(...h.ctaSection(site, section, col));
      continue;
    }

    const cards = [];
    let after = [];

    if (section.blocks.some(h.isCards)) {
      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(h.isEndCards);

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

  body.push(`${col}<div>`, `${col}    ${site.placeholders.disclaimer}</div>`);

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8">',
    ...body,
    "            </div>",
    '            <div class="col-md-10 col-lg-4">',
    ...h.sidebar(site, sidebarLine, col, CLC.utils.BENGALI.test(first.title || "")),
    "            </div>",
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
