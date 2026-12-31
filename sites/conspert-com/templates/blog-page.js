/*
 * Conspert – Blog Page, from the supplied "Piling cost in Bangladesh" DOM.
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10 > article + sections + FAQ
 *     .col-md-10.col-lg-4.mt-4.mt-lg-0   fixed sidebar
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("conspert-com", "blog-page", function (content, { site, helpers }) {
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
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  rest.forEach((section) => main.push(...h.contentSection(site, section, col)));

  if (faq) {
    main.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-lg-8 col-md-10">',
    ...main,
    '            </div>',
    ...h.SIDEBAR,
    '        </div>',
    '    </div>',
    '</div>',
    site.placeholders.relatedWidgets,
  ].join("\n");
});
