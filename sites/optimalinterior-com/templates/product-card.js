/*
 * Optimal Interior – Product Card, from the product section of the supplied
 * Inner Page DOM ("Explore our range of artificial grass and turf styles",
 * docs/optimal-interior-dom.md):
 *
 *   section.common-sec > div.text-center (heading + intro)
 *     + .product-grid > .product-card
 *         > img.product-card__thumb (alt = title = the card title)
 *         + .product-card__body > p.product-card__title
 *     + what follows "End products" (a button: centred)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one product: its title, its picture (pasted image /
 *                          "Image:" line, else /images/<title-slug>.webp)
 *   "End products" or a button in the last card -> below the grid
 *
 * The markup is the Inner Page's "Products:" section (partials.js productSection).
 */
CLC.registry.defineTemplate("optimalinterior-com", "product-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndProducts,
    isMarker: h.isProductsMarker,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  if (section) {
    return h.productSection(site, section, cards, after).join("\n");
  }

  // No section heading: the product grid only.
  return [
    '<section class="common-sec">',
    '    <div class="product-grid">',
    ...cards.flatMap((item) => h.product(site, item, "        ")),
    "    </div>",
    ...h.renderBlocks(site, after, "    ", { buttons: "centred" }),
    "</section>",
  ].join("\n");
});
