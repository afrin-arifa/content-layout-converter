/*
 * Dr. Tarafder – Service Card (.treatment-box), from the card section the user
 * pasted on 2026-12-01 ("Ear, Nose, and Throat (ENT) treatments we provide";
 * docs/dr-tarafder-dom.md):
 *
 *   first heading, when deeper headings follow -> section.padding-top-bottom >
 *       .col-xl-10.mx-auto.text-center.mb-5 (h2.theme-heading + intro)
 *   every other heading                       -> one .treatment-box card
 *       a linked heading                         the link on the image, the title and
 *                                                a.bottom-icon (unlinked: none)
 *       "Image: slug | alt"                      the card image, else the title slug + title
 *       paragraphs                               div.content > p
 *   a button in the last card                 -> .text-center.mt-5 below the cards
 *
 * Same-level headings only: the card row alone (.row.justify-content-center).
 */
CLC.registry.defineTemplate("dr-tarafder", "service-card", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isButton: (block) => block.type === "paragraph" && Boolean(block.button),
  });

  if (!cards.length) {
    return "";
  }

  const items = cards.map((card) => {
    const link = (card.titleHtml || "").match(/<a\b[^>]*\bhref="([^"]*)"/i);

    return {
      title: card.title,
      titleHtml: utils.escapeText(card.title),
      href: link ? link[1] : "",
      image: h.pickImage(card.blocks, { slug: card.slug, alt: card.title }),
      paragraphs: h.withoutImages(card.blocks).filter((block) => block.type === "paragraph" && !block.button).map((block) => block.html),
    };
  });

  const options = {
    button: (block, indent) => h.linkButton(site.buttons.book, block, indent),
    phone: (indent) => h.phoneButton(site.buttons.phone, indent),
    tableClass: "table-responsive mt-5",
  };

  if (section) {
    return h.cardSection(site, { cls: "padding-top-bottom", section, intro: h.withoutImages(section.blocks), cards: items, after, options }).join("\n");
  }

  return [
    '<div class="row justify-content-center">',
    ...items.flatMap((card, n) => h.treatmentCard(site, card, h.cardColumn(n, items.length), "  ")),
    "</div>",
    ...(after.length ? ['<div class="text-center mt-5">', ...h.renderBlocks(after, "  ", { ...options, button: (block, indent) => h.linkButton({ ...site.buttons.book, className: "theme-btn" }, block, indent) }), "</div>"] : []),
  ].join("\n");
});
