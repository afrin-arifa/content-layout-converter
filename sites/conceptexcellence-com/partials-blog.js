/*
 * Concept Excellence – Blog Page pieces, from the supplied Concept Excellence
 * Blog Page DOM ("How to hire skilled manpower for construction projects in
 * Jeddah", docs/concept-excellence-dom.md → Blog Page). The Inner Page pieces
 * (partials.js) are not used or changed here.
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5
 *       <article>  H1, blocks, picture.d-block.mb-3 850×350, a.primary-btn.mt-3
 *       <section>  one per later heading (every H1–H6 independent)
 *       <section>  FAQ: div.mb-5 (h2 + intro) + .accordion > .faq-box
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 *
 * Lists / tables go through the shared renderers:
 *   ul.checked[.count-md-2][.mb-4], ol.checked.mb-4,
 *   .table-responsive > table.table.table-bordered > thead.bg-light >
 *   th.align-middle > b (opt-in shared options thClass / headerBold).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿ]/;

  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "checked",
    olClass: "checked mb-4",
    tableClass: "table table-bordered",
    theadClass: "bg-light",
    wrapperClass: "table-responsive",
    thClass: "align-middle",
    headerBold: true,
    unit: UNIT,
  });

  /* Sidebar column, verbatim from the supplied DOM. */
  const SIDEBAR = [
    "            <div class=\"col-md-10 col-lg-4\">",
    "                <div class=\"sticky-sidebar\">",
    "                    <div class=\"sidebar-widget\">",
    "                        <div class=\"profile-area\">",
    "                            <picture>",
    "                                <source media=\"(max-width:440px)\"",
    "                                    srcset=\"/images/concept-excellence-thumb-blog-sm.webp\">",
    "                                <img src=\"/images/concept-excellence-thumb-blog.webp\" alt=\"##siteName##\" width=\"80\"",
    "                                    height=\"80\" />",
    "                            </picture>",
    "                            <div class=\"profile-content\">",
    "                                <div class=\"small-heading\">",
    "                                    Need Construction Manpower?",
    "                                </div>",
    "                            </div>",
    "                        </div>",
    "                        <p>",
    "                            Get skilled construction manpower for your project requirements in Jeddah and across Saudi",
    "                            Arabia.",
    "                        </p>",
    "                        <a href=\"tel:##phone-code##\" rel=\"nofollow\">",
    "                            <img src=\"/images/theme-icon/phone.svg\" class=\"mr-2\" alt=\"Call for Appointment\" width=\"18\"",
    "                                height=\"18\" />",
    "                            ##phone##",
    "                        </a>",
    "                        <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">Contact Us</a>",
    "                        <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/46YmDUDvgVUEzda56\"",
    "                            class=\"d-flex sidebar-review justify-content-center\">",
    "                            <img src=\"/images/theme-icon/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
    "                            <div class=\"rating ml-5\">",
    "                                <p><b>GOOGLE REVIEW</b></p>",
    "                                <div class=\"d-flex align-items-center\">",
    "                                    <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
    "                                    <div class=\"review-star\">",
    "                                        <img src=\"/images/theme-icon/review-star-small.svg\" alt=\"Review Star\" width=\"78\"",
    "                                            height=\"14\" />",
    "                                        <span>##review-count## reviews</span>",
    "                                    </div>",
    "                                </div>",
    "                            </div>",
    "                        </a>",
    "                        <a href=\"/manpower/construction\">Construction Manpower Services</a>",
    "                    </div>",
    "                </div>",
    "            </div>"
  ];

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();

  /* "Columns: 2" -> the next list is ul.checked.count-md-2. */
  const isColumnsLine = (block) => /^columns\s*:\s*2$/.test(lower(block));

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return (
      lower(block) === "call for details" ||
      callLabel(block) != null ||
      Boolean(block.button && /^tel:/i.test(block.button.href || ""))
    );
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || isColumnsLine(block));

  /* ---------- Pieces ---------- */

  function heading(section, indent) {
    const html = section.titleHtml != null ? section.titleHtml : escapeText(section.title);

    return `${indent}<${section.tag}>${html}</${section.tag}>`;
  }

  /*
   * a.primary-btn.mt-3 (rel="nofollow") with the DOM's icon span:
   *   link:  "Label <span><i class="fa-solid fa-envelope"></i></span>"
   *   phone: "Call Us: ##phone## <span><i class="fa-solid fa-phone-volume"></i></span>"
   */
  function button(site, block, indent) {
    const config = site.blogPage.buttons;

    if (!block || !isPhone(block)) {
      const b = config.link;
      const label = (block && block.button && block.button.label) || b.label;
      const href = (block && block.button && block.button.href) || b.href;

      return `${indent}<a href="${escapeAttr(href)}" class="primary-btn mt-3" rel="nofollow">${escapeText(label)} <span><i class="${b.icon}"></i></span></a>`;
    }

    const b = config.phone;
    const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");
    const label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;

    return `${indent}<a href="${b.href}" class="primary-btn mt-3" rel="nofollow">${escapeText(label)} <span><i class="${b.icon}"></i></span></a>`;
  }

  /* An image block, or an "Image: slug | alt" line -> { src, alt, … }. */
  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageFromBlock(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /*
   * picture.d-block.mb-3 > source (media, srcset, type="image/webp" for a
   * .webp source) + img 850×350. A pasted image keeps its own values.
   */
  function picture(image, lazy, indent) {
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const type = /\.webp$/i.test(srcset) ? ' type="image/webp"' : "";
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block mb-3">`,
      `${indent}${UNIT}<source media="${escapeAttr(image.media || "(max-width:440px)")}" srcset="${escapeAttr(srcset)}"${type} />`,
      `${indent}${UNIT}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 850}" height="${image.height || 350}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, pictures, lists, tables and buttons in order.
   *   ul: checked (+ count-md-2 after a "Columns: 2" line, + mb-4 before a button)
   *   ol: checked mb-4
   * `lazy`: images are lazy unless they keep their own loading value.
   */
  function renderBlocks(site, blocks, indent, lazy = true) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const next = blocks[index + 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(image, lazy, indent));
      } else if (block.type === "list") {
        const ulClass = ["checked", prev && isColumnsLine(prev) ? "count-md-2" : "", next && isButton(next) ? "mb-4" : ""].filter(Boolean).join(" ");

        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /*
   * <article>: H1 + its blocks. The featured picture is the first pasted
   * image / "Image:" line (not lazy, as in the DOM); without one,
   * /images/{h1-slug}.webp after the first two blocks. Without a button,
   * the DOM's "Discuss Your Requirement" button.
   */
  function article(site, section, indent) {
    let blocks = section.blocks;

    if (!blocks.some((block) => blockImage(site, block))) {
      const featured = { type: "image", src: `${site.images.basePath}${createImageSlug(section.title)}.webp`, alt: section.title };

      blocks = [...blocks.slice(0, 2), featured, ...blocks.slice(2)];
    }

    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, blocks, i(indent, 1), false)];

    if (!blocks.some(isButton)) {
      lines.push(button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  function section(site, item, indent) {
    return [`${indent}<section>`, heading(item, i(indent, 1)), ...renderBlocks(site, item.blocks, i(indent, 1)), `${indent}</section>`];
  }

  /* .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active] (first one open). */
  function faqBox(site, item, index, indent) {
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const lang = ARABIC.test(item.question) ? ' lang="ar"' : "";

    return [
      `${indent}<div class="faq-box"${lang}>`,
      `${i(indent, 1)}<h3 class="faq-title${index === 0 ? " open" : ""}">${question}</h3>`,
      `${i(indent, 1)}<div class="faq-body${index === 0 ? " active" : ""}">`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* <section> > div.mb-5 (FAQ heading + intro) + .accordion > .faq-box … */
  function faqSection(site, faq, indent = "") {
    return [
      `${indent}<section>`,
      `${i(indent, 1)}<div class="mb-5">`,
      heading(faq.section, i(indent, 2)),
      ...renderBlocks(site, faq.section.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="accordion">`,
      ...faq.items.flatMap((item, index) => faqBox(site, item, index, i(indent, 2))),
      `${i(indent, 1)}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("conceptexcellence-com", {
    blog: {
      LIST_TABLE_MARKUP,
      SIDEBAR,
      renderBlocks,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
