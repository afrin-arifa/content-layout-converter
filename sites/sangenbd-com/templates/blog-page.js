/*
 * Sangen – Blog Page (Bangla), from the supplied Sangen blog DOM.
 *
 *   <figure> banner + <figcaption>
 *   .area-padding-blog.bn > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8
 *       <article>  H1, first block, featured picture, other blocks, CTA
 *       <section>  one per later heading (every H1–H6 is independent)
 *       <section>  FAQ (if any): h2 + intro + .accordion.mt-5 > .faq-box
 *     .col-md-10.col-lg-4   sidebar, verbatim from the DOM
 *   ##related-widgets##     (outside the wrapper)
 *
 * Content lines: "Banner: slug | caption", "Image: slug | alt",
 * "Note: text" (or a pasted blockquote), "Button: <link>",
 * "Call for details" / "Call: label" (phone CTA).
 */
CLC.registry.defineTemplate("sangenbd-com", "blog-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { pickImage, withoutImages } = CLC.conventions;
  const faq = CLC.faqSections.findFaq(content.sections);
  const [article, ...rest] = CLC.faqSections.withoutFaq(content.sections, faq);
  const col = "                ";
  const inner = `${col}    `;

  const featured = pickImage(article.blocks, { slug: article.slug, alt: article.title });
  const bannerImage = pickImage(article.blocks, { slug: featured.slug, alt: article.title }, "banner");
  const [firstBlock, ...otherBlocks] = withoutImages(withoutImages(article.blocks), "banner");

  const lines = [
    ...h.banner(site, bannerImage),
    '<div class="area-padding-blog bn">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8">',
    `${col}<article>`,
    h.heading(article, inner),
  ];

  if (firstBlock) {
    lines.push(...h.renderBlocks(site, [firstBlock], inner));
  }

  lines.push(...h.picture(site, featured, false, inner));
  lines.push(...h.renderBlocks(site, otherBlocks, inner));

  if (!article.blocks.some(h.isButtonBlock)) {
    lines.push(...h.linkButton(site, null, inner));
  }

  lines.push(`${col}</article>`);

  rest.forEach((section) => {
    lines.push(`${col}<section>`, h.heading(section, inner), ...h.renderBlocks(site, section.blocks, inner), `${col}</section>`);
  });

  // A FAQ heading followed by deeper question headings -> the Blog FAQ section.
  if (faq) {
    lines.push(...h.blogFaqSection(site, faq, col));
  }

  lines.push("            </div>", ...h.SIDEBAR, "        </div>", "    </div>", "</div>", site.placeholders.relatedWidgets);

  return lines.join("\n");
});
