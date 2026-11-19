/*
 * Dr. Tarafder – Blog Page (blog/sore-throat-causes-treatment-bangla.html).
 *
 *   .padding-top-bottom-blog.bn > .container > .row.justify-content-center
 *     article column (.col-md-10.col-lg-8.mb-5.mb-lg-0)
 *       <article>  first section: H1, first block, featured picture,
 *                  remaining blocks, phone CTA
 *       <section>  one per later heading – every H1–H6 starts its own
 *                  section ("independent" grouping, config `sectionGrouping`)
 *       <section>  FAQ: heading, intro, .accordion.mt-5
 *       <div>##disclaimer-bn##</div>
 *     sidebar column (.col-md-10.col-lg-4): profile, contact, Google
 *       review, case study
 *   ##related-widgets##   (outside the blog container)
 *
 * Content images: a paragraph "Image: slug | alt" becomes a lazy
 * <picture class="d-block mb-5">. The featured image uses the article's
 * "Image:" line, else the H1 slug.
 */
CLC.registry.defineTemplate("dr-tarafder", "blog-page", function (content, ctx) {
  const { site, helpers: h, utils } = ctx;
  const base = site.images.basePath;
  const faq = h.findFaq(content.sections);
  const [article, ...rest] = h.withoutFaq(content.sections, faq);
  const col = "                ";

  const blockOptions = {
    button: (block, indent) => h.linkButton(site.buttons.blogBook, block, indent),
    phone: (indent) => h.phoneButton(site.buttons.blogPhone, indent),
    image: (image, indent) =>
      h.picture(image, { base, width: 810, height: 300, lazy: true, className: "d-block mb-5" }, indent),
    tableClass: "table-responsive mt-5",
  };

  const lines = [
    '<div class="padding-top-bottom-blog bn">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">',
  ];

  /* ---- Article ---- */
  const featured = h.pickImage(article.blocks, { slug: article.slug, alt: article.title });
  const [firstBlock, ...otherBlocks] = h.withoutImages(article.blocks);

  lines.push(`${col}<article>`, h.renderTitle(article, `${col}    `));

  if (firstBlock) {
    lines.push(...h.renderBlocks([firstBlock], `${col}    `, blockOptions));
  }

  lines.push(...h.picture(featured, { base, width: 810, height: 300, lazy: false, className: "d-block mb-5" }, `${col}    `));
  lines.push(...h.renderBlocks(otherBlocks, `${col}    `, blockOptions));

  if (!h.hasButton(article.blocks)) {
    lines.push(...h.phoneButton(site.buttons.blogPhone, `${col}    `));
  }

  lines.push(`${col}</article>`);

  /* ---- Sections ---- */
  rest.forEach((section) => {
    lines.push(
      `${col}<section>`,
      h.renderTitle(section, `${col}    `),
      ...h.renderSectionBody(section, `${col}    `, blockOptions),
      `${col}</section>`,
    );
  });

  /* ---- FAQ (heading has no class in the source) ---- */
  if (faq) {
    lines.push(...h.blogFaqSection(faq, blockOptions, col));
  }

  lines.push(`${col}<div>${site.placeholders.disclaimer}</div>`);
  lines.push("            </div>");

  /* ---- Sidebar ---- */
  lines.push(
    '            <div class="col-md-10 col-lg-4">',
    '                <div class="sticky-sidebar">',
    '                    <div class="sidebar-widget">',
    '                        <div class="profile-area">',
    '                            <img src="/images/featured/dr-kamrul-hassan-tarafder-thumb.webp"',
    '                                alt="Dr. Kamrul Hassan Tarafder CTA image" width="100" height="100" />',
    '                            <div class="profile-content">',
    `                                <div class="small-heading">${utils.escapeText(article.title)}</div>`,
    "                            </div>",
    "                        </div>",
    "                        <p>আজই ##siteNamebn##-এর সাথে যোগাযোগ করুন।</p>",
    '                        <a href="tel:##phonecode##" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2"',
    '                                alt="Call for Appointment" width="18" height="18" />',
    "                            ##phone-bn##",
    "                        </a>",
    '                        <a href="/about-me/contact-us" class="main-btn" rel="nofollow">আমাদের সাথে যোগাযোগ করুন!</a>',
    '                        <a target="_blank" rel="noopener noreferrer" href="https://maps.app.goo.gl/6WoGJEcTPdqUcsrHA"',
    '                            class="d-flex sidebar-review justify-content-center">',
    '                            <img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />',
    '                            <div class="rating ml-5">',
    "                                <p><strong>গুগল রিভিউ</strong></p>",
    '                                <div class="d-flex align-items-center">',
    '                                    <p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>',
    '                                    <div class="review-star">',
    '                                        <img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78"',
    '                                            height="14" />',
    "                                        <span>##review-count-bn## রিভিউস</span>",
    "                                    </div>",
    "                                </div>",
    "                            </div>",
    "                        </a>",
    '                        <a href="/case-study" rel="nofollow">কেস স্টাডি</a>',
    "                    </div>",
    "                </div>",
    "            </div>",
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  );

  return lines.join("\n");
});
