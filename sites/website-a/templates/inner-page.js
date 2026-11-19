/*
 * Website A – Inner Page (originally script/renderers/inner.js).
 *
 * One <article>/<section> per root section, text and image alternating
 * sides. Image filenames come from the section title slug.
 * Hierarchical: nested sub-headings stay in the parent's text column.
 */
CLC.registry.defineTemplate("website-a", "inner-page", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const base = site.images.basePath;

  return content.sections
    .map((section, index) => {
      const imageName = section.slug;
      const imgRight = index % 2 === 0;
      const containerTag = index === 0 ? "article" : "section";
      const alt = utils.escapeAttr(section.title);
      const lines = [];

      lines.push(`<${containerTag} class="padding-top-bottom">`);
      lines.push('  <div class="container">');
      lines.push('    <div class="row align-items-center">');
      lines.push(`      <div class="col-lg-6${imgRight ? "" : " order-lg-last"} mb-5 mb-lg-0">`);

      lines.push(h.renderSectionTitle(section, "        "));
      lines.push(...h.renderSectionBody(section, "        ", site));

      const hasButton = CLC.normalizer
        .collectBlocks(section)
        .some((block) => block.html && block.html.toLowerCase().includes("button:"));

      if (index === 0 && !hasButton) {
        lines.push(h.defaultButtonLine(site, "        "));
      }

      lines.push("      </div>");
      lines.push('      <div class="col-lg-6">');
      lines.push("        <picture>");
      lines.push(`          <source media="(max-width: 440px)" srcset="${base}${imageName}-sm.webp">`);

      if (index === 0) {
        lines.push(`          <img src="${base}${imageName}.webp" alt="${alt}" width="690" height="450" >`);
      } else {
        lines.push(`<img src="${base}${imageName}.webp" alt="${alt}" width="690" height="450" loading="lazy">`);
      }

      lines.push("        </picture>");
      lines.push("      </div>");
      lines.push("    </div>");
      lines.push("  </div>");
      lines.push(`</${containerTag}>`);

      return lines.join("\n");
    })
    .join("\n\n");
});
