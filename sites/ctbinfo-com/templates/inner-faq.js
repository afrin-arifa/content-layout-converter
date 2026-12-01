/*
 * CTB Fashion – Inner Page FAQ, the FAQ section of ~/abit/ctbinfo/product/office-bags.html:
 *
 *   section.padding-top-bottom.faq-sec > .container > hN + intro
 *     + .accordion > .faq-box[lang=bn] > h3.faq-title[.open] + .faq-body[.active] > p
 */
CLC.registry.defineTemplate("ctbinfo-com", "inner-faq", (content, { site, helpers }) =>
  helpers.nofollow(helpers.inner.innerFaq(site, CLC.faqSections.faqFromSections(content.sections)).join("\n")),
);
