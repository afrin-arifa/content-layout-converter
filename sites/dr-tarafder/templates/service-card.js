/*
 * Dr. Tarafder – Service Card (.treatment-box).
 * One card per heading. Image: the card's "Image: slug | alt" line, else
 * the title slug with the title as alt. Paragraphs become the content.
 */
CLC.registry.defineTemplate("dr-tarafder", "service-card", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const base = site.images.basePath;
  const lines = ['<div class="row justify-content-center">'];

  content.cards.forEach((card) => {
    const image = h.pickImage(card.blocks, { slug: card.image, alt: card.title });
    const paragraphs = h.withoutImages(card.blocks).filter((block) => block.type === "paragraph" && !block.button);

    lines.push(
      '  <div class="col-xl-4 col-md-6 mb-5">',
      '    <div class="treatment-box">',
      '      <div class="treatment-img">',
      "        <picture>",
      `          <source media="(max-width:440px)" srcset="${base}${image.slug}-sm.webp" />`,
      `          <img src="${base}${image.slug}.webp" alt="${utils.escapeAttr(image.alt)}" width="515" height="355" loading="lazy" />`,
      "        </picture>",
      "      </div>",
      `      <div class="title">${utils.escapeText(card.title)}</div>`,
      `      <div class="content">${paragraphs.map((block) => `<p>${block.html}</p>`).join("")}</div>`,
      "    </div>",
      "  </div>",
    );
  });

  lines.push("</div>");

  return lines.join("\n");
});
