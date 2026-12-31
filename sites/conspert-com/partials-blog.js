/*
 * Conspert – Blog Page pieces, from the supplied "Piling cost in Bangladesh" DOM.
 *
 *   article + one section per later heading
 *   FAQ section: .mb-3 heading/intro + .accordion-box > .accordion
 *   fixed sidebar from the supplied Blog Page DOM
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, BENGALI } = CLC.utils;
  const { imageLine, isButton, isNote } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const U = "    ";
  const i = (indent, n) => indent + U.repeat(n);

  const SIDEBAR = [
    '            <div class="col-md-10 col-lg-4 mt-4 mt-lg-0">',
    '                <div class="sticky-sidebar">',
    '                    <div class="sidebar-widget">',
    '                        <div class="profile-area">',
    '                            <img src="/images/conspert-thumb-blog.webp" alt="##siteName##" width="80" height="80" />',
    '                            <div class="profile-content">',
    '                                <div class="small-heading">Need piling construction?</div>',
    '                            </div>',
    '                        </div>',
    '                        <p>Contact ##siteName## for reliable piling and foundation construction support.</p>',
    '                        <a href="tel:##phonecode##" rel="nofollow"><img src="/images/icons/phone.svg" class="mb-2 mr-2"',
    '                                alt="Call for Appointment" width="18" height="18" />',
    '                            ##phone##',
    '                        </a>',
    '                        <a href="/about-us/contact-us" rel="nofollow">Contact Us</a>',
    '                        <a target="_blank" rel="noopener noreferrer" href="https://maps.app.goo.gl/yhhhtde4iX4NsH1N8"',
    '                            class="d-flex sidebar-review justify-content-center">',
    '                            <img src="/images/icons/google-logo.svg" alt="Google Logo" width="58" height="59" />',
    '                            <div class="rating ml-5">',
    '                                <p><strong>GOOGLE REVIEW</strong></p>',
    '                                <div class="d-flex align-items-center">',
    '                                    <p class="h2 font-weight-bold mr-3">##review-avg##</p>',
    '                                    <div class="review-star">',
    '                                        <img src="/images/icons/review-star-small.svg" alt="Review Star" width="78"',
    '                                            height="14" />',
    '                                        <span>##review-count## Reviews</span>',
    '                                    </div>',
    '                                </div>',
    '                            </div>',
    '                        </a>',
    '                        <a href="/construction-management">Popular Piling Constructor</a>',
    '                    </div>',
    '                </div>',
    '            </div>',
  ];

  function imageFor(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageLine(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  function picture(site, image, indent, lazy) {
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");
    const type = /\.webp$/i.test(srcset) ? ' type="image/webp"' : "";
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block my-4">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || site.blogPage.picture.media)}" srcset="${escapeAttr(srcset)}"${type} />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || site.blogPage.picture.width}" height="${image.height || site.blogPage.picture.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  function button(site, block, indent) {
    const defaults = site.blogPage.buttons.link;
    const label = (block && block.button && block.button.label) || defaults.label;
    const href = (block && block.button && block.button.href) || defaults.href;

    return `${indent}<a href="${escapeAttr(href)}" class="primary-btn mt-4" rel="nofollow">${escapeText(label)} <span><i class="${defaults.icon}"></i></span></a>`;
  }

  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  function renderBlocks(site, blocks, indent, lazy = true) {
    const lines = [];

    blocks.forEach((block) => {
      const image = imageFor(site, block);

      if (image) {
        lines.push(...picture(site, image, indent, lazy));
      } else if (block.type === "list") {
        lines.push(...R.renderListBlock(block, indent, { ulClass: "checked", olClass: "checked", unit: U }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "thead-bg", thClass: "align-middle", unit: U }));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else if (block.type === "paragraph") {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  function heading(section, indent) {
    return `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;
  }

  function article(site, section, indent) {
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, section.blocks, i(indent, 1), false)];

    if (!section.blocks.some(isButton)) {
      lines.push(button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  function contentSection(site, section, indent) {
    return [
      `${indent}<section>`,
      heading(section, i(indent, 1)),
      ...renderBlocks(site, section.blocks, i(indent, 1)),
      `${indent}</section>`,
    ];
  }

  function faqSection(site, faq, indent) {
    return [
      `${indent}<section>`,
      `${i(indent, 1)}<div class="mb-3">`,
      heading(faq.section, i(indent, 2)),
      ...renderBlocks(site, faq.section.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="accordion-box">`,
      `${i(indent, 2)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const n = index + 1;
        const open = index === 0;
        const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
        const answer = item.blocks.length === 1 && item.blocks[0].type === "paragraph"
          ? [`${i(indent, 5)}${item.blocks[0].html}`]
          : renderBlocks(site, item.blocks, i(indent, 5));

        return [
          `${i(indent, 3)}<div class="card${BENGALI.test(item.question) ? " bn-font" : ""}">`,
          `${i(indent, 4)}<div class="card-header" id="faq-${n}">`,
          `${i(indent, 5)}<h3>`,
          `${i(indent, 6)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}">`,
          `${i(indent, 7)}${question}`,
          `${i(indent, 6)}</button>`,
          `${i(indent, 5)}</h3>`,
          `${i(indent, 4)}</div>`,
          `${i(indent, 4)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region" data-parent="#accordionExample">`,
          `${i(indent, 5)}<div class="card-body">`,
          ...answer,
          `${i(indent, 5)}</div>`,
          `${i(indent, 4)}</div>`,
          `${i(indent, 3)}</div>`,
        ];
      }),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("conspert-com", {
    blog: { SIDEBAR, article, contentSection, faqSection },
  });
})(window.CLC);
