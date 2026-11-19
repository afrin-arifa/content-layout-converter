/*
 * Zihan Tech – Blog Page pieces, from the supplied Zihan Tech Blog Page DOMs
 * (blog/what-is-aac-block-bn.html; English skeleton zihantech-blog.html;
 * docs/zihantech-dom.md). Classes, labels and the sidebar come from
 * config.js (blogPage).
 *
 *   .padding-top-bottom-blog[.bn] > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10
 *       <article>  h1 (no class), blocks, picture.d-block.mb-4, a.themeBtn
 *       <section>  one per later heading (hN, no class)
 *       <section>  FAQ: h2.text-center + .accordion-box > .accordion#accordionExample
 *                  > .card > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]
 *                    + #collapseN.collapse[.show] > .card-body
 *     .col-md-10.col-lg-4.mt-4.mt-lg-0  sidebar, verbatim from the DOM
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  /* "bn" for a Bangla page (its first heading is Bangla), else "en". */
  const languageOf = (title) => (BENGALI.test(String(title || "")) ? "bn" : "en");

  function listMarkup(site) {
    const l = site.blogPage.list;
    const t = site.blogPage.table;

    return { ulClass: l.ulClass, olClass: l.olClass, tableClass: t.tableClass, theadClass: t.theadClass, unit: UNIT };
  }

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the DOM's list modifiers); else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(lg-2|md-2|2)$/);

    return match ? (match[1] === "lg-2" ? "count-lg-2" : "count-md-2") : null;
  }

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isImage = (block) => block.type === "image" || (block.type === "paragraph" && Boolean(imageFromBlock(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || columnsClass(block));

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className = "") {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * a.themeBtn[rel=nofollow]: label + the DOM's icon.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel: + "label ##phone##" ("Call: label" or the configured label)
   * `kind` forces the default ("link" / "phone") when there is no block.
   */
  function button(site, lang, block, indent, kind) {
    const config = site.blogPage.buttons[lang];
    const phone = block ? isPhone(block) : kind === "phone";
    let label;
    let href;
    let icon;

    if (phone) {
      const p = config.phone;
      const given = block ? callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "") : "";
      const base = given || p.label;

      label = base.includes(p.number) ? base : `${base} ${p.number}`;
      href = p.href;
      icon = p.icon;
    } else {
      label = (block && block.button && block.button.label) || config.link.label;
      href = (block && block.button && block.button.href) || config.link.href;
      icon = config.link.icon;
    }

    return [`${indent}<a href="${escapeAttr(href)}" class="themeBtn" rel="nofollow">${escapeText(label)} <i class="${icon}"></i></a>`];
  }

  /* picture.d-block.mb-4 > source (mobile, no type) + img 850×350 – pasted values kept. */
  function picture(site, block, lazy, indent) {
    const p = site.blogPage.picture;
    const line = block.type === "image" ? null : imageFromBlock(block);
    const image = line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${p.className}">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* A phone link in the text gets the DOM's rel="nofollow" (paste cleanup drops it). */
  function phoneLinks(html) {
    return String(html).replace(/<a href="(tel:[^"]*)"(?![^>]*\brel=)/gi, '<a href="$1" rel="nofollow"');
  }

  /*
   * Paragraphs, pictures, lists, tables and buttons in order (pasted
   * images stay where they are). `lazy`: false for the article's pictures.
   */
  function renderBlocks(site, lang, blocks, indent, lazy = true) {
    const lines = [];
    const markup = listMarkup(site);

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (isImage(block)) {
        lines.push(...picture(site, block, lazy, indent));
      } else if (block.type === "list") {
        const modifier = prev && columnsClass(prev);

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(phoneLinks) }, indent, { ...markup, ulClass: modifier ? `${markup.ulClass} ${modifier}` : markup.ulClass }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, site.blogPage.table.wrapperClass, markup));
      } else if (isButton(block)) {
        lines.push(...button(site, lang, block, indent));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${phoneLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /*
   * A section's blocks with its image: a pasted one stays where it is; else
   * blogPage.sectionImages[heading key], else blogPage.defaultImages[kind],
   * after the first paragraph (at the top when there is none).
   */
  function withImage(site, item, kind) {
    if (item.blocks.some(isImage)) {
      return item.blocks;
    }

    const b = site.blogPage;
    const key = BENGALI.test(item.title) ? String(item.title).replace(/\s+/g, " ").trim() : CLC.utils.createImageSlug(String(item.title).replace(/##[^#\s]+##/g, " "));
    const image = (b.sectionImages || {})[key] || (b.defaultImages || {})[kind];

    if (!image) {
      return item.blocks;
    }

    const first = item.blocks.findIndex((block) => block.type === "paragraph" && !isButton(block) && !isControlLine(block));
    const at = first >= 0 ? first + 1 : 0;

    return [...item.blocks.slice(0, at), { type: "image", ...image }, ...item.blocks.slice(at)];
  }

  /* <article>: h1 + blocks (pictures not lazy); the DOM's button when none is given. */
  function article(site, lang, section, indent) {
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, lang, withImage(site, section, "article"), i(indent, 1), false)];

    if (!section.blocks.some(isButton)) {
      lines.push(...button(site, lang, null, i(indent, 1), site.blogPage.buttons[lang].article));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section> > hN (no class) + blocks. */
  function section(site, lang, item, indent) {
    return [`${indent}<section>`, heading(item, i(indent, 1)), ...renderBlocks(site, lang, withImage(site, item, "section"), i(indent, 1)), `${indent}</section>`];
  }

  /*
   * .card: .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]
   * + #collapseN.collapse[.show] > .card-body. A one-paragraph answer is
   * written straight into .card-body (as in the DOM); longer answers keep
   * their paragraphs / lists.
   */
  function faqCard(site, lang, item, n, open, indent) {
    const id = site.blogPage.faq.accordionId;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isControlLine(item.blocks[0]);
    const body = single ? [`${i(indent, 3)}${phoneLinks(item.blocks[0].html)}`] : renderBlocks(site, lang, item.blocks, i(indent, 3));

    return [
      `${indent}<div class="card">`,
      `${i(indent, 1)}<div class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<h3>`,
      `${i(indent, 3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse"`,
      `${i(indent, 4)}data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">${question}</button>`,
      `${i(indent, 2)}</h3>`,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region"`,
      `${i(indent, 2)}data-parent="#${id}">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...body,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * FAQ <section>: h2.text-center (+ intro) + .accordion-box > .accordion#accordionExample.
   * Pasted open questions stay open; otherwise the first is open (as in the DOM).
   */
  function faqSection(site, lang, faq, indent = "") {
    const f = site.blogPage.faq;
    const pastedOpen = faq.items.some((item) => item.open);

    return [
      `${indent}<section>`,
      heading(faq.section, i(indent, 1), f.headingClass),
      ...renderBlocks(site, lang, faq.section.blocks, i(indent, 1)),
      `${i(indent, 1)}<div class="accordion-box">`,
      `${i(indent, 2)}<div class="accordion" id="${f.accordionId}">`,
      ...faq.items.flatMap((item, n) => faqCard(site, lang, item, n + 1, pastedOpen ? Boolean(item.open) : n === 0, i(indent, 3))),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("zihantech-com-bd", {
    blog: {
      UNIT,
      languageOf,
      listMarkup,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
