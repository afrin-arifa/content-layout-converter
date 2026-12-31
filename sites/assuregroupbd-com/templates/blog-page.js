/*
 * Assure Group Blog Page: .area-padding-blog.bn wrapper, article, content
 * sections, Bootstrap FAQ, sidebar, and related widgets from the supplied DOM.
 */
CLC.registry.defineTemplate("assuregroupbd-com", "blog-page", (content, { site, helpers }) => {
  const h = helpers.blog;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const [article, ...rest] = all;

  if (!article) {
    return "";
  }

  const indent = "        ";
  const state = { tableIndex: 0 };
  const main = h.article(site, article, indent, state);
  let faqDone = !faq;
  const position = (section) => content.sections.indexOf(section);

  for (let index = 0; index < rest.length; index += 1) {
    const opener = rest[index];

    if (!faqDone && position(opener) > faq.index) {
      main.push(...h.faqSection(site, faq, indent, state));
      faqDone = true;
    }

    const grouped = opener.blocks.some(h.isSubsectionsLine);
    const subs = [];
    let ended = false;

    while (!ended && index + 1 < rest.length && rest[index + 1].level > opener.level &&
           (grouped || rest[index + 1].level >= 4)) {
      const sub = rest[(index += 1)];

      subs.push(sub);
      ended = sub.blocks.some(h.isEndSubsectionsLine);
    }

    main.push(...h.section(site, opener, subs, indent, state));
  }

  if (!faqDone) {
    main.push(...h.faqSection(site, faq, indent, state));
  }

  return [
    '<div class="area-padding-blog bn">',
    '  <div class="container">',
    '    <div class="row justify-content-center">',
    '      <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">',
    ...main,
    "      </div>",
    "",
    ...h.SIDEBAR,
    "    </div>",
    "  </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
