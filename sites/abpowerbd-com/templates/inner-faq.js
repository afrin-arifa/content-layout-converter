/*
 * AB Power – Inner Page FAQ, the FAQ section of
 * ~/abit/AB Power/service and solution/switchgear-installation.html:
 *
 *   section.common-sec > .container > .col-lg-11.text-center.mx-auto.mb-5 (h2.theme-heading + intro)
 *     + .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active] > p
 */
CLC.registry.defineTemplate("abpowerbd-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
