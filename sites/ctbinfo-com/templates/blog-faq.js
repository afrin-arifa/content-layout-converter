/*
 * CTB Fashion – Blog Page FAQ, the FAQ section of ~/abit/ctbinfo/blog/wholesale-bag-price-bangla.html:
 *
 *   <section> > hN.theme-heading + intro + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("ctbinfo-com", "blog-faq", (content, { site, helpers }) =>
  helpers.nofollow(helpers.blog.blogFaq(site, CLC.faqSections.faqFromSections(content.sections)).join("\n")),
);
