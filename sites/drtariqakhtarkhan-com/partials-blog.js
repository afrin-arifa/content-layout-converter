/*
 * Dr. Tariq Akhtar Khan – Blog Page pieces, copied from the Blog Page DOM
 * pasted on 2026-11-30 (docs/drtariq-dom.md, tests/fixtures/drtariq-blog-reference.js).
 *
 *   div.common-sec-blog > .container > .row.justify-content-center
 *     > .col-md-10.col-lg-8.mb-5.mb-lg-0
 *         article (h1, text, picture.d-block.mb-4, div.mt-4 > a.main-btn)
 *         section × n (heading, blocks; "Numbered:" sub-headings with span.digit-style)
 *         FAQ section (div.mb-4 > h2 + intro, .accordion#accordionExample > .card[.bn-font])
 *         div.container > ##disclaimer-en##
 *     + .col-md-10.col-lg-4 > .sticky-sidebar
 *   ##related-widgets##
 *
 * Headings: a bold part of a pasted heading is the DOM's
 * span.secondary-color (a heading that is bold throughout has none).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createInertContainer, BENGALI } = CLC.utils;
  const { keywordLine, callLabel, isPhoneButton, isNote, isLine, imageFromBlock } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "  ";
  const at = (n) => U.repeat(n);

  /* ul / ol.check-item (+ count-md-2 after "Columns: 2"; the DOM has no <ol>), the DOM's table. */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "check-item",
    olClass: "check-item",
    tableClass: "table table-bordered",
    theadClass: "bg-primary text-white",
    wrapperClass: "table-responsive",
    unit: U,
  });

  /* ---------- Content lines ---------- */

  const isNumbered = isLine("numbered");
  const isEndNumbered = isLine("end numbered");
  const isColumns = (block) => Boolean(keywordLine(block, "columns"));

  /* "Sidebar: title | text" -> { title, text }, else null. */
  function sidebarLine(block) {
    const parts = keywordLine(block, "sidebar");

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isNumbered(block) || isEndNumbered(block) || isColumns(block) || sidebarLine(block) || imageFromBlock(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  /* Heading with its bold parts as span.secondary-color (none when the whole heading is bold). */
  function heading(section, indent) {
    const temp = createInertContainer(section.titleBoldHtml != null ? section.titleBoldHtml : escapeText(section.title));
    const bold = [...temp.querySelectorAll("b, strong")];
    const boldText = bold.map((el) => el.textContent).join("").replace(/\s+/g, "");
    const whole = boldText === temp.textContent.replace(/\s+/g, "");

    bold.forEach((el) => {
      if (whole) {
        el.replaceWith(...el.childNodes);
      } else {
        const span = el.ownerDocument.createElement("span");

        span.className = "secondary-color";
        span.append(...el.childNodes);
        el.replaceWith(span);
      }
    });

    return `${indent}<${section.tag}>${temp.innerHTML}</${section.tag}>`;
  }

  /*
   * div.mt-4 > a.main-btn[rel=nofollow] label + arrow img. Link: "Button: <link>"
   * (else the config default); phone ("Call: label" / "Call for details" / a
   * tel: link): tel:##phone## with "label: ##phone##".
   */
  function button(site, block, indent, b = site.blogPage.buttons) {
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));
    let href;
    let label;

    if (phone) {
      const given = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;
      const text = escapeText(given.replace(/\s*##phone##\s*$/, "").replace(/\s*:\s*$/, ""));

      href = b.phone.href;
      label = `${text}: ${b.phone.number}`;
    } else {
      href = escapeAttr((block && block.button && block.button.href) || b.link.href);
      label = escapeText((block && block.button && block.button.label) || b.link.label);
    }

    return [`${indent}<div class="mt-4">`, ...buttonLink(href, label, `${indent}${U}`, b.arrow), `${indent}</div>`];
  }

  /* a.main-btn[rel=nofollow] label + the arrow img.ml-3. */
  function buttonLink(href, label, indent, arrow) {
    return [
      `${indent}<a href="${href}" class="main-btn" rel="nofollow">${label}`,
      `${indent}${U}<img src="${arrow.src}" alt="${arrow.alt}" class="ml-3" width="${arrow.width}" height="${arrow.height}" />`,
      `${indent}</a>`,
    ];
  }

  /* /images/{slug}.webp for an "Image: slug | alt" line or a heading slug. */
  function slugImage(site, slug, alt) {
    return { src: `${site.images.basePath}${slug}.webp`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  /* picture.d-block.mb-4: mobile source (-sm) + img 930×402; a pasted picture keeps its own values. */
  function picture(site, image, { lazy, alt }, indent) {
    const p = site.blogPage.picture;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, (ext) => `-sm${ext}`);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block mb-4">`,
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* blockquote.highlighted-note.mt-4: "<b>Note:</b> text" (a pasted blockquote keeps its own text). */
  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note mt-4">`, `${indent}${U}${html}`, `${indent}</blockquote>`];
  }

  /* Paragraphs, lists, tables, pictures, notes and buttons, in order. */
  function renderBlocks(site, blocks, indent, { alt = "", lazy = true } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, { lazy, alt }, indent));
      } else if (block.type === "list") {
        const markup = prev && isColumns(prev) ? { ...LIST_TABLE_MARKUP, ulClass: "check-item count-md-2", olClass: "check-item count-md-2" } : LIST_TABLE_MARKUP;

        lines.push(...LT.renderListBlock(block, indent, markup));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, LIST_TABLE_MARKUP.wrapperClass, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButtonBlock(block)) {
        lines.push(...button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* article: h1, blocks; its picture (first pasted image / "Image:" line, else the H1's slug image, eager); a button. */
  function article(site, section, indent) {
    const index = section.blocks.findIndex((block) => blockImage(site, block));
    const blocks = index >= 0 ? section.blocks : [...section.blocks];
    const lines = [`${indent}<article>`, heading(section, `${indent}${U}`)];

    if (index < 0) {
      // No picture given: the H1's slug image after the first two paragraphs (as in the DOM).
      const after = Math.min(2, blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block)).length);
      let seen = 0;
      const at2 = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block) && ++seen > after);

      blocks.splice(at2 < 0 ? blocks.length : at2, 0, { type: "image", ...slugImage(site, section.slug, section.title) });
    }

    lines.push(...renderBlocks(site, blocks, `${indent}${U}`, { alt: section.title, lazy: false }));

    if (!blocks.some(isButtonBlock)) {
      lines.push(...button(site, null, `${indent}${U}`));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* section: heading + blocks. */
  function section(site, item, indent) {
    return [`${indent}<section>`, heading(item, `${indent}${U}`), ...renderBlocks(site, item.blocks, `${indent}${U}`, { alt: item.title }), `${indent}</section>`];
  }

  /*
   * "Numbered:" section: heading + intro, then each deeper heading as
   * span.digit-style "01" (+ mt-3 after a note) + the heading + its blocks,
   * then the blocks after "End numbered".
   */
  function numberedSection(site, item, subs, after, indent) {
    const inner = `${indent}${U}`;
    const lines = [`${indent}<section>`, heading(item, inner), ...renderBlocks(site, item.blocks, inner, { alt: item.title })];

    subs.forEach((sub, n) => {
      const last = lines[lines.length - 1].trim();

      lines.push(`${inner}<span class="digit-style${last === "</blockquote>" ? " mt-3" : ""}">${String(n + 1).padStart(2, "0")}</span>`);
      lines.push(heading(sub, inner), ...renderBlocks(site, sub.blocks, inner, { alt: sub.title }));
    });

    lines.push(...renderBlocks(site, after, inner), `${indent}</section>`);

    return lines;
  }

  const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
  const word = (n) => WORDS[n] || String(n + 1);

  /* One .card: .card-header#headingN > div.mb-0.headingN > h3 > button + #collapseN.collapse[.show] > .card-body. */
  /* A one-paragraph answer (written as bare text in the Blog Page's .card-body). */
  const singleAnswer = (item) =>
    item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isControlLine(item.blocks[0]) && !isButtonBlock(item.blocks[0]) && !isNote(item.blocks[0]);

  /* body(item, indent): the .card-body lines; default: bare text for one paragraph, else the blocks. */
  function faqCard(site, item, n, indent, body = null) {
    const id = word(n);
    const open = n === 0;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const inner = `${indent}${at(3)}`;
    const lines = body ? body(item, inner) : singleAnswer(item) ? [`${inner}${item.blocks[0].html}`] : renderBlocks(site, item.blocks, inner);
    const bangla = item.bangla || BENGALI.test(item.question);

    return [
      `${indent}<div class="card${bangla ? " bn-font" : ""}">`,
      `${indent}${U}<div class="card-header" id="heading${id}">`,
      `${indent}${at(2)}<div class="mb-0 heading${id}">`,
      `${indent}${at(3)}<h3>`,
      `${indent}${at(4)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="${open}" aria-controls="collapse${id}">`,
      `${indent}${at(5)}${question}`,
      `${indent}${at(4)}</button>`,
      `${indent}${at(3)}</h3>`,
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      "",
      `${indent}${U}<div id="collapse${id}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="heading${id}" data-parent="#accordionExample">`,
      `${indent}${at(2)}<div class="card-body">`,
      ...lines,
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ section: div.mb-4 (h2 + intro) + .accordion#accordionExample. */
  function faqSection(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      `${inner}<div class="mb-4">`,
      heading(faq.section, `${inner}${U}`),
      ...renderBlocks(site, faq.section.blocks, `${inner}${U}`),
      `${inner}</div>`,
      `${inner}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => [...(n ? [""] : []), ...faqCard(site, item, n, `${inner}${U}`)]),
      `${inner}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: profile, text, phone, contact button, Google review, case study. */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const title = escapeText((line && line.title) || s.title);
    const text = (line && line.text && escapeText(line.text)) || escapeText(s.text);
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="100" height="100" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${title}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${text}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow">`,
      `${i(3)}<img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">Contact Us</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><b>GOOGLE REVIEW</b></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count## reviews</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/case-study">Case Study</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("drtariqakhtarkhan-com", {
    // Shared with the Inner Page (partials-inner.js).
    shared: { heading, button, buttonLink, isButtonBlock, isNote, note, blockImage, slugImage, faqCard },
    blog: {
      LIST_TABLE_MARKUP,
      isNumbered,
      isEndNumbered,
      sidebarLine,
      article,
      section,
      numberedSection,
      faqSection,
      sidebar,
    },
  });
})(window.CLC);
