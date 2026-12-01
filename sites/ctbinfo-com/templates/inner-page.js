/*
 * CTB Fashion – Inner Page, from the product page ~/abit/ctbinfo/product/office-bags.html
 * (docs/ctbinfo-dom.md).
 *
 *   section.padding-top-bottom[.bg-solid] > .container, bg-solid on every second section:
 *   first heading  -> hero: picture (pasted / "Image:" line, else the H1's slug .jpg) |
 *                     h1, p.product-desc, ul.theme-list.mt-4, a.main-btn > span
 *   later headings -> one section each: hN, text, ul.theme-list (mt-3 right after the
 *                     heading, else mt-4), div.mt-4 > a.main-btn
 *     "Cards:" … "End cards"      deeper headings -> .bag-card columns (col-lg-3 col-md-6)
 *     "Grid:" … "End grid"        deeper headings -> .row.mt-2 > .col-lg-6
 *     "Process:" … "End process"  deeper headings -> .row.g-4.mt-2 > .col-lg-3.col-md-6
 *     "Split"                     hN + text left, the deeper headings right (.col-lg-6 each)
 *   FAQ heading + deeper question headings -> section.faq-sec (.faq-box, lang="bn" on Bangla)
 *   ##product-modal## ##related-widgets##
 */
CLC.registry.defineTemplate("ctbinfo-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let count = 1;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const kind = h.groupOf(section);
    const solid = count % 2 === 1;

    if (kind) {
      const group = h.collectGroup(kind, rest, index, section.level);

      index = group.index;
      out.push(...h.groupSection(site, kind, section, group.items, group.after, solid));
    } else {
      out.push(...h.contentSection(site, section, solid));
    }

    count += 1;
  }

  if (faq) {
    out.push(...h.innerFaq(site, faq));
  }

  out.push(site.placeholders.productModal, site.placeholders.relatedWidgets);

  return helpers.nofollow(out.join("\n"));
});
