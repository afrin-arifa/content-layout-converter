/*
 * Website A – No Image (originally buildNoImage in script/renderers-common.js).
 * Output lines are separated by a blank line, exactly as before.
 */
CLC.registry.defineTemplate("website-a", "no-image", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const lines = [];

  content.sections.forEach((section) => {
    lines.push('<section class="padding-top-bottom">');
    lines.push('  <div class="container">');
    lines.push('      <div class="col-lg-10 text-center mx-auto">');
    lines.push(h.renderSectionTitle(section, "        "));
    lines.push(...h.renderSectionBody(section, "        ", site));
    lines.push("      </div>");
    lines.push("  </div>");
    lines.push("</section>");
  });

  return lines.join("\n\n");
});
