/*
 * Website A – Blog FAQ (originally script/renderers/blog-faq.js).
 * Plain <section> with an accordion; no related-widgets placeholder.
 */
CLC.registry.defineTemplate("website-a", "blog-faq", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const faq = content.faq;
  const heading = utils.escapeText(faq.heading || "Frequently Asked Questions");
  const lines = [];

  lines.push("<section>");
  lines.push(`  <h2>${heading}</h2>`);

  if (faq.intro) {
    lines.push(...h.renderParagraph(faq.intro, "  ", site));
  }

  lines.push('  <div class="accordion mt-5">');

  faq.items.forEach((item, index) => {
    const answer = h.renderFaqAnswerParts(item.blocks, site).filter(Boolean).join("\n");

    lines.push('    <div class="faq-box">');
    lines.push(
      `      <h3 class="faq-title${index === 0 ? " open" : ""}">${utils.escapeText(item.question)}</h3>`,
    );
    lines.push(`      <div class="faq-body${index === 0 ? " active" : ""}">`);
    lines.push(utils.indentLines(answer, "        "));
    lines.push("      </div>");
    lines.push("    </div>");
  });

  lines.push("  </div>");
  lines.push("</section>");

  return lines.join("\n");
});
