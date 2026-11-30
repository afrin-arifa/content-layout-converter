/*
 * AB Power – Blog Page FAQ, the FAQ section of ~/abit/AB Power/blog/solar-panel-price-bangla.html:
 *
 *   <section> > hN.common-heading.text-center + .accordion.mt-4#accordionExample > .card (h4 questions)
 */
CLC.registry.defineTemplate("abpowerbd-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
