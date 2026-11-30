/*
 * For a Place to Live – Blog Page FAQ, the FAQ section of
 * ~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html:
 *
 *   <section> > .container > h2.section-heading + intro + .row.mt-4 > … > .accordion#accordionExample > .card
 */
CLC.registry.defineTemplate("foraplacetolive-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
