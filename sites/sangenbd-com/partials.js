/*
 * Sangen partials: markup pieces copied from the supplied Sangen Bangla blog
 * DOM (docs/sangen-dom.md). Content conventions come from
 * core/content-conventions.js; nothing here is shared with other websites.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, indentLines, BENGALI } = CLC.utils;
  const { imageFromBlock, isPhoneButton, isNote, callLabel } = CLC.conventions;

  /* Sidebar column, verbatim from the supplied DOM (lines 708–746). */
  const SIDEBAR = [
    "            <div class=\"col-md-10 col-lg-4\">",
    "                <div class=\"sticky-sidebar\">",
    "                    <div class=\"review-widget text-center\">",
    "                        <a class=\"slider-btn d-block\" href=\"/about-us/student-registration-form\">বিদেশে পড়তে যেতে",
    "                            চান?</a>",
    "                        <div class=\"d-flex align-items-center border-bottom\">",
    "                            <div>",
    "                                <img src=\"/images/monirul-hoque-sm.webp\" alt=\"আপনার কনসালটেন্ট মনিরুল হক\" width=\"70\"",
    "                                    height=\"70\" loading=\"lazy\" />",
    "                            </div>",
    "                            <div class=\"review-content\">",
    "                                <div class=\"small-heading\">কোনো প্রশ্ন আছে?</div>",
    "                                <p>সঠিক ডকুমেন্ট প্রস্তুত থেকে আবেদন পর্যন্ত আমাদের বিশেষজ্ঞ টিম আপনার পাশে থাকবে।</p>",
    "                            </div>",
    "                        </div>",
    "                        <a class=\"d-block my-3\" href=\"tel:##phone##\" rel=\"nofollow\">কল করুন: ##phone-bn##</a>",
    "                        <a class=\"slider-btn d-block mb-3\" href=\"/about-us/contact-us\" rel=\"nofollow\">যোগাযোগ করুন</a>",
    "                        <a target=\"_blank\" rel=\"noopener noreferrer\"",
    "                            href=\"https://www.google.com/maps/place/SANGEN+Edu+Ltd/@23.7530688,90.3747866,1003m/data=!3m1!1e3!4m8!3m7!1s0x3755b8c80db34077:0x93d63ec7070befb0!8m2!3d23.7530688!4d90.3773615!9m1!1b1!16s%2Fg%2F11g9nfhx2x?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D\"",
    "                            class=\"d-flex border justify-content-center\">",
    "                            <img src=\"/images/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\"",
    "                                loading=\"lazy\" />",
    "                            <div class=\"rating ml-4\">",
    "                                <p><b>গুগল রিভিউ</b></p>",
    "                                <div class=\"d-flex align-items-center\">",
    "                                    <p class=\"h2 font-weight-bold mr-3\">##review-avg-bn##</p>",
    "                                    <div class=\"review-star\">",
    "                                        <img src=\"/images/review-star-small.svg\" alt=\"Review Star\" width=\"78\"",
    "                                            height=\"14\" loading=\"lazy\" />",
    "                                        <span>##review-count-bn## রিভিউ</span>",
    "                                    </div>",
    "                                </div>",
    "                            </div>",
    "                        </a>",
    "                        <a class=\"slider-btn d-block mt-3\" href=\"/about-us/students-success-stories\">শিক্ষার্থীদের",
    "                            সাফল্যের গল্প!</a>",
    "                    </div>",
    "                </div>",
    "            </div>"
  ];

  const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

  /* 1 -> "০১" (two digits, Bengali numerals), as in .digit-style. */
  function bengaliNumber(n) {
    return String(n).padStart(2, "0").replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)]);
  }

  /* ---------- Content conventions ---------- */

  /* "Banner: slug | caption" -> { slug, alt } (alt = caption). */
  function bannerFromBlock(block) {
    return imageFromBlock(block, "banner");
  }

  function noteHtml(block) {
    return block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "");
  }

  function isConventionLine(block) {
    return Boolean(imageFromBlock(block) || bannerFromBlock(block));
  }

  /* ---------- Pieces ---------- */

  function heading(section, indent) {
    return `${indent}<${section.tag}>${section.titleHtml != null ? section.titleHtml : escapeText(section.title)}</${section.tag}>`;
  }

  /* <a href="..." rel="nofollow" class="slider-btn mt-2">label</a> */
  function linkButton(site, block, indent) {
    const b = site.buttons.link;
    const label = (block && block.button && block.button.label) || b.label;
    const href = (block && block.button && block.button.href) || b.href;

    return [`${indent}<a href="${escapeAttr(href)}" rel="nofollow" class="${b.className}">${escapeText(label)}</a>`];
  }

  /* <a href="tel:##phone##" rel="nofollow" class="slider-btn mt-2">label ##phone-bn##</a> */
  function phoneButton(site, label, indent) {
    const b = site.buttons.phone;
    const text = escapeText(label || b.label);
    const withNumber = text.includes(b.number) ? text : `${text} ${b.number}`;

    return [`${indent}<a href="${b.href}" rel="nofollow" class="${b.className}">${withNumber}</a>`];
  }

  /* picture.image-box.d-block.mb-4 – featured (eager) or content (lazy). */
  function picture(site, { slug, alt }, lazy, indent) {
    const base = site.images.basePath;

    return [
      `${indent}<picture class="image-box d-block mb-4">`,
      `${indent}    <source media="(max-width: 440px)" srcset="${base}${slug}-sm.webp"`,
      `${indent}        type="image/webp" />`,
      `${indent}    <img src="${base}${slug}.webp"`,
      `${indent}        alt="${escapeAttr(alt)}" width="910" height="350"${lazy ? ' loading="lazy"' : ""} />`,
      `${indent}</picture>`,
    ];
  }

  function banner(site, { slug, alt }) {
    return [
      "<figure>",
      `    <img src="${site.images.bannerPath}${slug}.webp" alt="${escapeAttr(alt)}" width="1920"`,
      '        height="250" />',
      `    <figcaption>${escapeText(alt)}</figcaption>`,
      "</figure>",
    ];
  }

  /*
   * Lists and tables: the shared renderers (core/list-table-renderers.js)
   * with the markup this website already writes – ul.ul-style-dark, a plain
   * <ol> (the DOM has no ordered list), table.table.table-bordered with a
   * plain <thead>, 4-space indent.
   */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "ul-style-dark",
    olClass: "",
    tableClass: "table table-bordered",
    theadClass: "",
    unit: "    ",
  });

  function list(block, indent) {
    return CLC.listTableRenderers.renderListBlock(block, indent, LIST_TABLE_MARKUP);
  }

  function table(block, indent) {
    return CLC.listTableRenderers.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP);
  }

  /* <blockquote class="highlighted-note"> with one <p> per note paragraph. */
  function note(blocks, indent) {
    return [
      `${indent}<blockquote class="highlighted-note">`,
      ...blocks.map((block) => `${indent}    <p>${noteHtml(block)}</p>`),
      `${indent}</blockquote>`,
    ];
  }

  /*
   * Blocks of one section, in order. Consecutive note paragraphs share one
   * blockquote. "Image:" lines become lazy pictures; "Banner:" lines are
   * consumed by the template.
   */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    for (let i = 0; i < blocks.length; i += 1) {
      const block = blocks[i];

      if (block.type === "list") {
        lines.push(...list(block, indent));
      } else if (block.type === "table") {
        lines.push(...table(block, indent));
      } else if (bannerFromBlock(block)) {
        continue;
      } else if (imageFromBlock(block)) {
        lines.push(...picture(site, imageFromBlock(block), true, indent));
      } else if (isNote(block)) {
        const group = [block];

        while (i + 1 < blocks.length && isNote(blocks[i + 1])) {
          group.push(blocks[(i += 1)]);
        }

        lines.push(...note(group, indent));
      } else if (block.button) {
        lines.push(...(isPhoneButton(block) ? phoneButton(site, null, indent) : linkButton(site, block, indent)));
      } else if (callLabel(block) != null) {
        lines.push(...phoneButton(site, callLabel(block), indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    }

    return lines;
  }

  /* ---------- FAQ (faq-box accordion, from the supplied Sangen DOM) ---------- */

  /*
   * .accordion > .faq-box > h3.faq-title + .faq-body; the first is open/active.
   * bnFont: on an English page (new-index.html) a Bangla question's box is
   * "faq-box bn-font"; inside the Bangla blog (.bn) it is plain "faq-box".
   * render: how answer blocks are written (default: this file's renderBlocks).
   */
  function accordion(site, items, indent, { className = "accordion", bnFont = false, render = renderBlocks } = {}) {
    const lines = [`${indent}<div class="${className}">`];

    items.forEach((item, index) => {
      const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
      const box = bnFont && BENGALI.test(item.question) ? "faq-box bn-font" : "faq-box";

      lines.push(
        `${indent}    <div class="${box}">`,
        `${indent}        <h3 class="faq-title${index === 0 ? " open" : ""}">${question}</h3>`,
        `${indent}        <div class="faq-body${index === 0 ? " active" : ""}">`,
        ...render(site, item.blocks, `${indent}            `),
        `${indent}        </div>`,
        `${indent}    </div>`,
      );
    });

    lines.push(`${indent}</div>`);

    return lines;
  }

  const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
  const word = (n) => WORDS[n] || String(n + 1);

  /*
   * The Blog Page FAQ of every real Sangen blog (~/abit/Sangen/blog, 2026-10 to 2026-12):
   * the Bootstrap card accordion –
   *   .accordion.mt-5#accordionExample > .card > .card-header#headingOne > h3 >
   *   button.btn.btn-link[.collapsed] + #collapseOne.collapse[.show][role=region] > .card-body
   * (ids with number words; the first open; one paragraph written as bare text).
   */
  function cardAccordion(site, items, indent) {
    const at = (n) => `${indent}${"    ".repeat(n)}`;
    const lines = [`${indent}<div class="accordion mt-5" id="accordionExample">`];

    items.forEach((item, index) => {
      const open = index === 0;
      const id = word(index);
      const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
      const [only] = item.blocks;
      const plain = item.blocks.length === 1 && only.type === "paragraph" && !only.button && !only.quote;

      lines.push(
        `${at(1)}<div class="card">`,
        `${at(2)}<div class="card-header" id="heading${id}">`,
        `${at(3)}<h3>`,
        `${at(4)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="${open}" aria-controls="collapse${id}">`,
        `${at(5)}${question}`,
        `${at(4)}</button>`,
        `${at(3)}</h3>`,
        `${at(2)}</div>`,
        `${at(2)}<div id="collapse${id}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="heading${id}" data-parent="#accordionExample">`,
        `${at(3)}<div class="card-body">`,
        ...(plain ? [`${at(4)}${only.html}`] : renderBlocks(site, item.blocks, at(4))),
        `${at(3)}</div>`,
        `${at(2)}</div>`,
        `${at(1)}</div>`,
      );
    });

    lines.push(`${indent}</div>`);

    return lines;
  }

  /* Blog FAQ, as in the Sangen blogs: <section> + h2 + intro + the card accordion. */
  function blogFaqSection(site, faq, indent = "") {
    const inner = `${indent}    `;

    return [
      `${indent}<section>`,
      heading(faq.section, inner),
      ...renderBlocks(site, faq.section.blocks, inner),
      ...cardAccordion(site, faq.items, inner),
      `${indent}</section>`,
    ];
  }

  function isButtonBlock(block) {
    return Boolean(block.button) || callLabel(block) != null;
  }

  CLC.registry.defineHelpers("sangenbd-com", {
    SIDEBAR,
    bengaliNumber,
    bannerFromBlock,
    isConventionLine,
    isButtonBlock,
    heading,
    linkButton,
    phoneButton,
    picture,
    banner,
    LIST_TABLE_MARKUP,
    list,
    table,
    accordion,
    blogFaqSection,
    renderBlocks,
    indentLines,
  });
})(window.CLC);
