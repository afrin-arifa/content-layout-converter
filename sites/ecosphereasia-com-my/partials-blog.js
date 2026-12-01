/*
 * Eco Sphere – Blog Page pieces, copied from the Blog Page the user pasted on 2026-12-01
 * (Malaysia NSRF sustainability reporting guide; docs/ecosphere-dom.md):
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0: article + sections + CTA + FAQ section
 *     .col-lg-4.col-md-10 > .sticky-sidebar
 *   headings: hN (no class); "Small heading: text" -> div.small-heading
 *   article: h1, text, picture.d-block.mb-4 (typed mobile source, .webp source, .jpg 903×400, eager),
 *     a.theme-btn.mt-4 > span
 *   section: hN, text, picture.d-block.mb-4 (lazy), .table-responsive > table.table.table-bordered
 *     (thead.bg-light, th.align-middle > b), blockquote.highlighted-note, ul/ol.theme-list,
 *     sub-headings ("Subsections:"), button
 *   CTA: div.sec-cta.mt-4 > .box-cta > div.cta-heading + p + a.theme-btn.mt-4
 *   FAQ: section > .mb-5 (h2 + intro) + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 *   External links in text: rel="nofollow" target="_blank".
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, createImageSlug } = CLC.utils;
  const { imageFromBlock, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");
  const isCta = isLine("cta");

  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  function smallHeading(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "small heading") : null;

    return parts ? parts.join(" | ") : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isSubsections(block) || isEndSubsections(block) || isCta(block) || sidebarLine(block) || columnsClass(block));

  /* rel="nofollow" target="_blank" on external text links that have neither (as the source has them). */
  const externalLinks = (html) => html.replace(/<a href="(https?:\/\/[^"]*)"(?![^>]*\b(?:rel|target)=)/g, '<a href="$1" rel="nofollow" target="_blank"');

  /* ---------- Pieces ---------- */

  const heading = (section, indent) => `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn.mt-4[rel=nofollow] > span: a link, or the phone "label: ##phone##". */
  function button(site, block, indent, fallbackPhone = false) {
    let href;
    let label;

    if ((block && isPhone(block) && !(block.button && block.button.href && !/^tel:/i.test(block.button.href))) || (!block && fallbackPhone)) {
      const b = site.buttons.phone;
      const given = (block && (callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : ""))) || site.blogPage.ctaPhoneLabel;

      href = b.href;
      label = `${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${b.number}`;
    } else {
      href = escapeAttr((block && block.button && block.button.href) || site.buttons.link.href);
      label = escapeText((block && block.button && block.button.label) || site.buttons.link.label);
    }

    return [`${indent}<a href="${href}" class="theme-btn mt-4" rel="nofollow">`, `${indent}${U}<span>${label}</span>`, `${indent}</a>`];
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageFromBlock(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /* picture.d-block.mb-4: typed mobile source; the article's lead picture adds a .webp source and is eager. */
  function picture(site, image, lead, alt, indent) {
    const size = site.blogPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture class="d-block mb-4">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables, notes, small headings, buttons in order. */
  function renderBlocks(site, blocks, indent, alt, lead = -1) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);
      const small = smallHeading(block);

      if (image) {
        lines.push(...picture(site, image, index === lead, alt, indent));
      } else if (block.type === "list") {
        const cls = ["theme-list", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "bg-light", thClass: "align-middle", headerBold: true, unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (small != null) {
        lines.push(`${indent}<div class="small-heading">${escapeText(small)}</div>`);
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ");

        lines.push(`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${html}`, `${indent}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Blog parts ---------- */

  /* article: h1, text, picture (first image; else the H1's slug .jpg after the first paragraph), button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    const slug = createImageSlug(section.title);
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0 && slug) {
      const first = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

      index = first < 0 ? blocks.length : first + 1;
      blocks.splice(index, 0, { type: "image", src: `${site.images.basePath}${slug}.jpg`, alt: section.title });
    }

    return [
      `${indent}<article>`,
      heading(section, inner),
      ...renderBlocks(site, blocks, inner, section.title, index),
      ...(section.blocks.some(isButton) ? [] : button(site, null, inner)),
      `${indent}</article>`,
    ];
  }

  /* section: hN + blocks; "Subsections:" headings stay in it; then the rest. */
  function section(site, item, subs, after, indent) {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, item.blocks, inner, item.title),
      ...subs.flatMap((sub) => [heading(sub, inner), ...renderBlocks(site, sub.blocks, inner, sub.title)]),
      ...renderBlocks(site, after, inner, item.title),
      `${indent}</section>`,
    ];
  }

  /* div.sec-cta.mt-4 > .box-cta > div.cta-heading + text + button (default: the phone "Call Now"). */
  function cta(site, item, indent) {
    const i = (n) => `${indent}${at(n)}`;
    const texts = item.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const buttons = item.blocks.filter(isButton);

    return [
      `${indent}<div class="sec-cta mt-4">`,
      `${i(1)}<div class="box-cta">`,
      `${i(2)}<div class="cta-heading">${titleHtml(item)}</div>`,
      ...texts.map((block) => `${i(2)}<p>${block.html}</p>`),
      ...(buttons.length ? buttons.flatMap((block) => button(site, block, i(2))) : button(site, null, i(2), true)),
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ: section > .mb-5 (hN + intro) + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]. */
  function faqSection(site, faq, indent = "") {
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<section>`,
      `${i(1)}<div class="mb-5">`,
      heading(faq.section, i(2)),
      ...renderBlocks(site, faq.section.blocks, i(2), ""),
      `${i(1)}</div>`,
      `${i(1)}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${i(2)}<div class="faq-box">`,
        `${i(3)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${i(3)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, i(4), ""),
        `${i(3)}</div>`,
        `${i(2)}</div>`,
      ]),
      `${i(1)}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: logo circle, title, text, phone, Contact Us. */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<div class="circle">`,
      `${i(4)}<img src="${s.image.src}" alt="${s.image.alt}" />`,
      `${i(4)}<div class="ball-wrap">`,
      `${i(5)}<span class="ball"></span>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="${site.buttons.phone.href}" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}${site.buttons.phone.number}`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">Contact Us</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("ecosphereasia-com-my", {
    blog: { isSubsections, isEndSubsections, isCta, sidebarLine, externalLinks, article, section, cta, faqSection, sidebar },
  });
})(window.CLC);
