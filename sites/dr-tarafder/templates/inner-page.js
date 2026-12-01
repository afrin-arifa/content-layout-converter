/*
 * Dr. Tarafder – Inner Page (inr.html).
 *
 *   section 1        -> hero <article> (heading, body, button, picture)
 *   later sections   -> alternate <section class="padding-top-bottom bg-blue">
 *                       and <section class="padding-top-bottom">; a section whose table
 *                       is a grid of cards (core/card-tables.js) -> the treatment-card
 *                       section (header, .row of .treatment-box, .text-center.mt-5)
 *   ##cta-sec##
 *   FAQ heading      -> <section class="padding-top-bottom bg-blue"> accordion
 *   ##related-widgets##
 *
 * Grouping is "independent" (config `sectionGrouping`): every heading H1–H6
 * starts its own section, keeping its tag and inline formatting; an H3 is
 * never placed inside the H2 above it. The FAQ is the first later heading
 * titled FAQ / প্রশ্ন / জিজ্ঞাসা followed by deeper headings (the
 * questions); it is always placed last, as in the source.
 */
CLC.registry.defineTemplate("dr-tarafder", "inner-page", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const base = site.images.basePath;
  const faq = h.findFaq(content.sections);
  const [hero, ...rest] = h.withoutFaq(content.sections, faq);

  const blockOptions = {
    button: (block, indent) => h.linkButton(site.buttons.book, block, indent),
    phone: (indent) => h.phoneButton(site.buttons.phone, indent),
    tableClass: "table-responsive mt-5",
  };

  const out = [];

  /* ---- Hero ---- */
  const heroImage = h.pickImage(hero.blocks, { slug: hero.slug, alt: hero.title });
  const heroBody = { ...hero, blocks: h.withoutImages(hero.blocks) };
  const heroLines = [
    '<article class="padding-top-bottom">',
    '  <div class="container">',
    '    <div class="row align-items-center">',
    '      <div class="col-lg-6 mb-5 mb-lg-0">',
    h.renderTitle(hero, "        "),
    ...h.renderSectionBody(heroBody, "        ", blockOptions),
  ];

  if (!h.hasButton(CLC.normalizer.collectBlocks(hero))) {
    heroLines.push(...h.linkButton(site.buttons.book, null, "        "));
  }

  heroLines.push(
    "      </div>",
    '      <div class="col-lg-6">',
    "        <picture>",
    `          <source media="(max-width: 440px)" srcset="${base}${heroImage.slug}-sm.webp" type="image/webp" />`,
    `          <source srcset="${base}${heroImage.slug}.webp" type="image/webp" />`,
    `          <img src="${base}${heroImage.slug}.jpg" alt="${utils.escapeAttr(heroImage.alt)}" width="690" height="450" />`,
    "        </picture>",
    "      </div>",
    "    </div>",
    "  </div>",
    "</article>",
  );
  out.push(heroLines.join("\n"));

  /* ---- Content sections: blue first, then alternating ---- */
  rest.forEach((section, index) => {
    const cls = index % 2 === 0 ? "padding-top-bottom bg-blue" : "padding-top-bottom";
    // A table that is really a grid of cards (every cell a title + a sentence) -> the
    // treatment-card section; a data table stays a table.
    const cardTable = !section.children.length && h.cardTableParts(site, section.blocks);

    if (cardTable) {
      out.push(h.cardSection(site, { cls, section, ...cardTable, options: blockOptions }).join("\n"));
      return;
    }

    out.push(
      [
        `<section class="${cls}">`,
        '  <div class="container">',
        h.renderTitle(section, "    "),
        ...h.renderSectionBody(section, "    ", blockOptions),
        "  </div>",
        "</section>",
      ].join("\n"),
    );
  });

  out.push(site.placeholders.ctaSection);

  /* ---- FAQ ---- */
  if (faq) {
    out.push(h.innerFaqSection(faq, blockOptions).join("\n"));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
