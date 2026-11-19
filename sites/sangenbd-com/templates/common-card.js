/*
 * Sangen – Common Card, from the supplied Sangen blog DOM.
 *
 *   .row.justify-content-center
 *     .col-lg-6.mb-5 (the last card: .col-lg-6, as in the DOM)
 *       .common-card > span.digit-style.mb-4 + <h3> + <p>…
 *
 * Numbering: a number written at the start of the heading ("০৩ Title",
 * "3. Title") is kept as written; otherwise ০১, ০২, … is generated.
 */
CLC.registry.defineTemplate("sangenbd-com", "common-card", function (content, ctx) {
  const { helpers: h, utils } = ctx;
  const { withoutImages } = CLC.conventions;
  const NUMBERED = /^\s*([0-9০-৯]{1,3})[.)।:\-–]?\s+(.+)$/;
  const lines = ['<div class="row justify-content-center">'];

  content.cards.forEach((card, index) => {
    const match = card.title.match(NUMBERED);
    const number = match ? match[1] : h.bengaliNumber(index + 1);
    const title = utils.escapeText(match ? match[2] : card.title);
    const paragraphs = withoutImages(card.blocks).filter((block) => block.type === "paragraph" && !block.button);
    const last = index === content.cards.length - 1;

    lines.push(
      `    <div class="col-lg-6${last ? "" : " mb-5"}">`,
      '        <div class="common-card">',
      `            <span class="digit-style mb-4">${number}</span>`,
      `            <h3>${title}</h3>`,
      ...paragraphs.map((block) => `            <p>${block.html}</p>`),
      "        </div>",
      "    </div>",
    );
  });

  lines.push("</div>");

  return lines.join("\n");
});
