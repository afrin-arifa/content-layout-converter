/*
 * Dr. Tarafder – Common Card (.common-box).
 * One card per heading: title, its paragraphs, then all its list items in
 * one ul.theme-list. No image.
 */
CLC.registry.defineTemplate("dr-tarafder", "common-card", function (content, ctx) {
  const { helpers: h, utils } = ctx;
  const lines = ['<div class="row justify-content-center">'];

  content.cards.forEach((card) => {
    const blocks = h.withoutImages(card.blocks);
    const paragraphs = blocks.filter((block) => block.type === "paragraph" && !block.button);
    const items = blocks.filter((block) => block.type === "list").flatMap((block) => block.items);

    lines.push(
      '  <div class="col-lg-4 col-md-6 mb-5 mb-lg-0">',
      '    <div class="common-box">',
      `      <div class="small-heading">${utils.escapeText(card.title)}</div>`,
      ...paragraphs.map((block) => `      <p>${block.html}</p>`),
    );

    if (items.length) {
      lines.push(...CLC.listTableRenderers.renderListBlock({ tag: "ul", items }, "      "));
    }

    lines.push("    </div>", "  </div>");
  });

  lines.push("</div>");

  return lines.join("\n");
});
