/*
 * Sampan Resort – Blog Page FAQ, the FAQ section of
 * ~/abit/Sampan/blog/dhaka-coxs-bazar-train-service-bn.html:
 *
 *   <section> > hN + intro + .accordion.mt-4#accordionExample > .card (bare answers)
 */
CLC.registry.defineTemplate("sampanresort-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
