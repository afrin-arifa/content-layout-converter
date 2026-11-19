/*
 * Website A – Blog Page (originally script/renderers/blog.js).
 * First section is an <article>, the rest <section>; each ends with a
 * 950x350 picture named after the title slug.
 */
CLC.registry.defineTemplate("website-a", "blog-page", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const base = site.images.basePath;
  const lines = [];

  lines.push('<div class="padding-top-bottom-blog">');
  lines.push('  <div class="container">');
  lines.push('    <div class="row justify-content-center">');
  lines.push('      <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">');

  content.sections.forEach((section, index) => {
    const wrapper = index === 0 ? "article" : "section";
    const imageName = section.slug;
    const alt = utils.escapeAttr(section.title);

    lines.push(`        <${wrapper}>`);
    lines.push(h.renderSectionTitle(section, "          "));
    lines.push(
      ...h.renderSectionBody(section, "          ", site, {
        tableWrapperClass: "table-responsive mt-4",
      }),
    );

    lines.push('          <picture class="d-block mb-5">');
    lines.push(
      `            <source media="(max-width: 440px)" srcset="${base}${imageName}-sm.webp" type="image/webp" />`,
    );

    if (index === 0) {
      lines.push(`          <img src="${base}${imageName}.webp" alt="${alt}" width="950" height="350" >`);
    } else {
      lines.push(`<img src="${base}${imageName}.webp" alt="${alt}" width="950" height="350" loading="lazy">`);
    }

    lines.push("          </picture>");
    lines.push(`        </${wrapper}>`);
  });

  lines.push("      </div>");
  lines.push("    </div>");
  lines.push("  </div>");
  lines.push("</div>");
  lines.push(site.placeholders.relatedWidgets);

  return lines.join("\n");
});
