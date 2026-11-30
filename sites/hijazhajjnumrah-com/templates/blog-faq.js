/*
 * Hijaz Hajj Umrah – Blog Page FAQ, the FAQ section of
 * ~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html:
 *
 *   <section> > hN.small-heading + intro + .accordion-box.mt-5 > .accordion#accordionExample > .card
 */
CLC.registry.defineTemplate("hijazhajjnumrah-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
