/*
 * Dr. Tarafder – Process Card (.steps-box, numbered 01, 02, ...).
 * Mode id is "process-card"; this website has no Step Card.
 */
CLC.registry.defineTemplate("dr-tarafder", "process-card", function (content, ctx) {
  const { helpers: h, utils } = ctx;
  const lines = ['<div class="row mt-4">'];

  content.cards.forEach((card, index) => {
    const paragraphs = h.withoutImages(card.blocks).filter((block) => block.type === "paragraph" && !block.button);

    lines.push(
      '  <div class="col-md-6 col-lg-4 mb-5">',
      '    <div class="steps-box">',
      `      <div class="steps-number">${String(index + 1).padStart(2, "0")}</div>`,
      `      <div class="small-heading">${utils.escapeText(card.title)}</div>`,
      ...paragraphs.map((block) => `      <p>${block.html}</p>`),
      "    </div>",
      "  </div>",
    );
  });

  lines.push("</div>");

  return lines.join("\n");
});
