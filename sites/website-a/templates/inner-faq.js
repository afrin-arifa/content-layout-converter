/*
 * Website A – Inner Page FAQ (originally script/renderers/faq.js).
 * First heading = FAQ title (+ its first paragraph as intro); every later
 * heading = one question. First item is open.
 */
CLC.registry.defineTemplate("website-a", "inner-faq", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const faq = content.faq;
  const heading = utils.escapeText(faq.heading || "Frequently Asked Questions");
  const lines = [];

  lines.push('<section class="padding-top-bottom">');
  lines.push('  <div class="container">');
  lines.push('    <div class="col-lg-11 text-center mx-auto mb-5">');
  lines.push(`      <h2 class="theme-heading">${heading}</h2>`);

  if (faq.intro) {
    lines.push(...h.renderParagraph(faq.intro, "      ", site));
  }

  lines.push("    </div>");
  lines.push('    <div class="accordion">');

  faq.items.forEach((item, index) => {
    const answer = h.renderFaqAnswerParts(item.blocks, site).join("\n");

    lines.push('      <div class="faq-box">');
    lines.push(
      `        <h3 class="faq-title${index === 0 ? " open" : ""}">${utils.escapeText(item.question)}</h3>`,
    );
    lines.push(`        <div class="faq-body${index === 0 ? " active" : ""}">`);
    lines.push(utils.indentLines(answer, "          "));
    lines.push("        </div>");
    lines.push("      </div>");
  });

  lines.push("    </div>");
  lines.push("  </div>");
  lines.push("</section>");
  lines.push(site.placeholders.relatedWidgets);

  return lines.join("\n");
});
