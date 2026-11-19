/*
 * Website A – shared Left/Right Image layout
 * (originally buildImageLayout in script/renderers-common.js).
 *
 * textFirst = true  -> text column gets order-lg-last -> image on the LEFT.
 * Images are named section-1, section-2, ... ; the first one keeps the
 * original webp <source> + .jpg <img> fallback.
 * Output lines are separated by a blank line, exactly as before.
 */
(function (CLC) {
  "use strict";

  function buildImageLayout(content, ctx, textFirst) {
    const { site, helpers: h, utils } = ctx;
    const base = site.images.basePath;
    const lines = [];

    content.sections.forEach((section, index) => {
      const imageName = `section-${index + 1}`;
      const alt = utils.escapeAttr(section.title);

      const hasButtonParagraph = CLC.normalizer.collectBlocks(section).some((block) => {
        if (block.type !== "paragraph") {
          return false;
        }

        const text = block.html.trim().toLowerCase();

        return text.startsWith("button:") || text === "call for details";
      });

      lines.push('<section class="padding-top-bottom">');
      lines.push('  <div class="container">');
      lines.push('    <div class="row align-items-center">');
      lines.push(`      <div class="col-lg-6 mb-5 mb-lg-0${textFirst ? " order-lg-last" : ""}">`);
      lines.push(h.renderSectionTitle(section, "        "));
      lines.push(...h.renderSectionBody(section, "        ", site));

      if (index === 0 && !hasButtonParagraph) {
        lines.push(h.defaultButtonLine(site, "        "));
      }

      lines.push("      </div>");
      lines.push('      <div class="col-lg-6">');
      lines.push("        <picture>");
      lines.push(`          <source media="(max-width: 440px)" srcset="${base}${imageName}-sm.webp">`);

      if (index === 0) {
        lines.push(`          <source srcset="${base}${imageName}.webp" type="image/webp">`);
        lines.push(`          <img src="${base}${imageName}.jpg" alt="${alt}" width="690" height="450" >`);
      } else {
        lines.push(`          <img src="${base}${imageName}.webp" alt="${alt}" width="690" height="450" loading="lazy">`);
      }

      lines.push("        </picture>");
      lines.push("      </div>");
      lines.push("    </div>");
      lines.push("  </div>");
      lines.push("</section>");
    });

    return lines.join("\n\n");
  }

  CLC.registry.defineHelpers("website-a", { buildImageLayout });
})(window.CLC);
