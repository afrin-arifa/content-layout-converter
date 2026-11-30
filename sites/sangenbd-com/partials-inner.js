/*
 * Sangen – Inner Page pieces, copied from the Sangen Inner Page DOM pasted on
 * 2026-11-30 ("Study in Europe from Bangladesh", docs/sangen-dom.md,
 * tests/fixtures/sangen-inner-reference.js). The Blog Page pieces
 * (partials.js) are not changed here.
 *
 *   figure (banner)  + article.area-padding hero (h1, text, a.theme-btn.mt-2 | picture 690×450)
 *   section.area-padding[.common-bg]   backgrounds alternate (innerPage.backgrounds);
 *                                       the CTA, the review and the FAQ take a turn too
 *     image row (default): .row.align-items-center > text .col-lg-6[.order-lg-last].mb-5.mb-lg-0
 *                          + .col-lg-6 > picture 690×450 lazy ("Full width": no image)
 *     "Steps:"         .col-xl-11.text-center.mx-auto.mb-5 + .process-grid > .step-card
 *     "Destinations:"  .col-xl-11.mx-auto.text-center.mb-5 (eyebrow) + .row > .destination-card
 *     "Subjects:"      .col-lg-6 > .featured-column (text) + .subject-grid > .subject-item
 *     "Cards:"         .row.justify-content-center > .common-card (div.small-heading.mb-3)
 *     "Stories:"       section.student-stories-bg > .stories-heading + .row > .story-banner
 *   div.home-page-cta, ##inner-review## section, FAQ (.heading-theme > h2 + intro + .accordion)
 *
 * Lists and tables use the shared renderers (core/list-table-renderers.js):
 * ul/ol.theme-list (+ count-md-2 / count-lg-2 from a "Columns:" line) and
 * table.table.table-bordered.table-striped in div.dvTable.table-responsive.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, createInertContainer, titleHtml } = CLC.utils;
  const { keywordLine, imageFromBlock, isPhoneButton, callLabel, isNote, isLine, lowerText } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* Shared renderer defaults; only the thead class (none in the DOM) and the 4-space indent. */
  const LIST_TABLE_MARKUP = Object.freeze({ theadClass: "", unit: U });
  const TABLE_WRAPPER = "dvTable table-responsive";
  const SECTION_MEDIA = "(max-width:440px)";

  /* ---------- Content lines ---------- */

  /* Layout markers: the deeper headings after "<Word>:" up to "End <word>" are its items. */
  const LAYOUTS = ["steps", "destinations", "subjects", "cards", "stories"];
  const isMarker = (word) => isLine(word);
  const isEnd = (word) => isLine(`end ${word}`);
  const layoutOf = (section) => LAYOUTS.find((word) => section.blocks.some(isMarker(word))) || null;

  const isFullWidth = isLine("full width");
  const isReviewLine = (block) => block.type === "paragraph" && lowerText(block) === "##inner-review##";

  /* "Image: slug | alt" (image right) or "Image left: slug | alt" / an empty "Image left:". */
  function sectionImage(block) {
    const right = imageFromBlock(block);

    if (right) {
      return { ...right, left: false };
    }

    const left = imageFromBlock(block, "image left");

    return left ? { ...left, left: true } : null;
  }

  const isLeftFlag = (block) => {
    const image = sectionImage(block);

    return Boolean(image && image.left && !image.slug);
  };

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the next list). */
  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    if (!parts) {
      return null;
    }

    return /^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2";
  }

  /* "Banner: slug | alt | caption" (caption defaults to the alt text). */
  function bannerLine(block) {
    const parts = keywordLine(block, "banner");

    return parts && parts[0] ? { slug: createImageSlug(parts[0]), alt: parts[1] || parts[0], caption: parts[2] || parts[1] || parts[0] } : null;
  }

  /* "CTA: title | highlight | description" -> parts, else null. */
  function ctaLine(block) {
    const parts = keywordLine(block, "cta");

    return parts ? { title: parts[0] || "", highlight: parts[1] || "", description: parts.slice(2).join(" | ") } : null;
  }

  const eyebrowLine = (block) => {
    const parts = keywordLine(block, "eyebrow");

    return parts ? parts.join(" | ") : null;
  };

  const subheadingLine = (block) => {
    const parts = keywordLine(block, "subheading");

    return parts ? parts.join(" | ") : null;
  };

  /* "Video: <link or URL>" -> the URL, else null. */
  function videoLine(block) {
    if (!keywordLine(block, "video")) {
      return null;
    }

    const link = createInertContainer(block.html).querySelector("a[href]");

    return link ? link.getAttribute("href") : keywordLine(block, "video").join(" | ");
  }

  /* Lines the templates read; never written as paragraphs. */
  function isControlLine(block) {
    return (
      block.type === "paragraph" &&
      Boolean(
        sectionImage(block) ||
          isFullWidth(block) ||
          columnsClass(block) ||
          bannerLine(block) ||
          ctaLine(block) ||
          isReviewLine(block) ||
          eyebrowLine(block) != null ||
          videoLine(block) ||
          LAYOUTS.some((word) => isMarker(word)(block) || isEnd(word)(block)),
      )
    );
  }

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* The DOM keeps "<b>Note:</b>" inside the note; a plain "Note:" is bolded. */
  const noteHtml = (block) => (block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> "));

  /* ---------- Pieces ---------- */

  function heading(section, indent, className = "") {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /* The heading's link (a linked card / subject title), else null. */
  function titleLink(section) {
    const link = createInertContainer(titleHtml(section)).querySelector("a[href]");

    return link ? { href: link.getAttribute("href"), html: link.innerHTML.trim() } : null;
  }

  function withNumber(label, number) {
    const text = escapeText(label);

    return text.includes(number) ? text : `${text} ${number}`;
  }

  /*
   * a.theme-btn > span. Link: "Button: <link>" (its label / href, else the
   * config default); phone ("Call for details" / "Call: label"): tel:##phonecode##
   * with "label ##phone##".
   */
  function button(site, block, indent, className = "theme-btn mt-3", rel = true) {
    const b = site.innerPage.buttons;
    const relAttr = rel ? ' rel="nofollow"' : "";
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));

    if (phone) {
      const label = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;

      return `${indent}<a href="${b.phone.href}" class="${className}"${relAttr}><span>${withNumber(label, b.phone.number)}</span></a>`;
    }

    const label = (block && block.button && block.button.label) || b.link.label;
    const href = (block && block.button && block.button.href) || b.link.href;

    return `${indent}<a href="${escapeAttr(href)}" class="${className}"${relAttr}><span>${escapeText(label)}</span></a>`;
  }

  /* /images/{slug}.webp (+ -sm.webp) for an "Image:" line or a heading slug. */
  function slugImage(site, slug, alt) {
    const base = site.images.basePath;

    return { src: `${base}${slug}.webp`, srcset: `${base}${slug}-sm.webp`, media: "", alt, width: "", height: "", loading: "" };
  }

  /* The image a block stands for: a pasted image (kept as pasted) or an "Image:" line. */
  function blockImage(site, block) {
    if (block.type === "image") {
      return { ...block, left: false };
    }

    const line = sectionImage(block);

    return line && line.slug ? { ...slugImage(site, line.slug, line.alt), left: line.left } : null;
  }

  /*
   * <picture>: mobile <source> + <img>. A pasted image keeps its own src /
   * srcset / media / alt / width / height / loading; only what it lacks is
   * filled in (srcset = src with "-sm", the DOM's media, 690×450, alt).
   */
  function picture(image, { lazy = true, alt = "", width = 690, height = 450, media = SECTION_MEDIA } = {}, indent) {
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, (ext) => `-sm${ext}`);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || media)}" srcset="${escapeAttr(srcset)}">`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || width}" height="${image.height || height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists, tables, notes, buttons, sub-headings and images of one
   * section, in order. options.buttonClass: the buttons' class (hero: mt-2).
   */
  function renderBlocks(site, blocks, indent, { alt = "", buttonClass = "theme-btn mt-3" } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(image, { alt }, indent));
      } else if (block.type === "list") {
        const extra = prev && columnsClass(prev);
        const markup = extra ? { ...LIST_TABLE_MARKUP, ulClass: `theme-list ${extra}`, olClass: `theme-list ${extra}` } : LIST_TABLE_MARKUP;

        lines.push(...LT.renderListBlock(block, indent, markup));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, TABLE_WRAPPER, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${noteHtml(block)}`, `${indent}</blockquote>`);
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent, buttonClass));
      } else if (subheadingLine(block) != null) {
        lines.push(`${indent}<div class="small-heading">${escapeText(subheadingLine(block))}</div>`);
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /*
   * Card column classes from the DOM (2 per md row, 3 per lg row): every card
   * has mb-5 except the last; cards in the last md row get mb-md-0, cards in
   * the last lg row mb-lg-0.
   */
  function columnClass(base, index, count) {
    if (index === count - 1) {
      return base;
    }

    if (index >= count - (count % 2 || 2)) {
      return `${base} mb-5 mb-md-0`;
    }

    return index >= count - (count % 3 || 3) ? `${base} mb-5 mb-lg-0` : `${base} mb-5`;
  }

  /* ---------- Page parts ---------- */

  function wrap(className, body, tag = "section") {
    return [`<${tag} class="${className}">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];
  }

  const sectionClass = (site, n) => {
    const list = site.innerPage.backgrounds;
    const bg = list[n % list.length];

    return `area-padding${bg ? ` ${bg}` : ""}`;
  };

  /* figure > img (1920×250, alt = title) + figcaption: the "Banner:" line, else the H1. */
  function banner(site, line, section) {
    const b = line || { slug: section.slug, alt: section.title, caption: section.title };
    const alt = escapeAttr(b.alt);

    return [
      "<figure>",
      `${U}<img src="${site.images.bannerPath}${b.slug}.webp" alt="${alt}" title="${alt}" width="1920" height="250" />`,
      `${U}<figcaption>${escapeText(b.caption)}</figcaption>`,
      "</figure>",
    ];
  }

  /* Hero: its first image (pasted or "Image:" line), else the H1's slug image; a.theme-btn.mt-2. */
  function hero(site, section) {
    const index = section.blocks.findIndex((block) => blockImage(site, block));
    const image = index >= 0 ? blockImage(site, section.blocks[index]) : slugImage(site, section.slug, section.title);
    const blocks = section.blocks.filter((block, i) => i !== index);
    const lines = [
      ...banner(site, section.blocks.map(bannerLine).find(Boolean), section),
      '<article class="area-padding">',
      `${at(1)}<div class="container">`,
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-5 mb-lg-0">`,
      heading(section, at(4)),
      ...renderBlocks(site, blocks, at(4), { alt: section.title, buttonClass: "theme-btn mt-2" }),
    ];

    if (!blocks.some(isButtonBlock)) {
      lines.push(button(site, null, at(4), "theme-btn mt-2"));
    }

    lines.push(
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(image, { lazy: false, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      "</article>",
    );

    return lines;
  }

  /*
   * The image/text row: heading + blocks | the section's image (first pasted
   * image / "Image:" line, else the heading's slug image). Without a source
   * image the blocks from the first table on go below the row. `followed`:
   * more content (cards) follows inside the section (row gets mb-5).
   */
  function imageRow(site, section, blocks, followed = false) {
    const left = blocks.some(isLeftFlag);
    const index = blocks.findIndex((block) => blockImage(site, block));
    let image;
    let before;
    let after;

    if (index >= 0) {
      image = blockImage(site, blocks[index]);
      before = blocks.slice(0, index);
      after = blocks.slice(index + 1);
    } else {
      const split = blocks.findIndex((block) => block.type === "table");

      image = slugImage(site, section.slug, section.title);
      before = split >= 0 ? blocks.slice(0, split) : blocks;
      after = split >= 0 ? blocks.slice(split) : [];
    }

    return {
      row: [
        `${at(2)}<div class="row align-items-center${after.length || followed ? " mb-5" : ""}">`,
        `${at(3)}<div class="col-lg-6${left || image.left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
        heading(section, at(4)),
        ...renderBlocks(site, before, at(4), { alt: section.title }),
        `${at(3)}</div>`,
        `${at(3)}<div class="col-lg-6">`,
        ...picture(image, { alt: section.title }, at(4)),
        `${at(3)}</div>`,
        `${at(2)}</div>`,
      ],
      after,
    };
  }

  /* Heading + intro: full width ("Full width") or the image row. */
  function top(site, section, blocks, followed) {
    if (section.blocks.some(isFullWidth)) {
      return [heading(section, at(2)), ...renderBlocks(site, blocks, at(2), { alt: section.title })];
    }

    const { row, after } = imageRow(site, section, blocks, followed);

    return [...row, ...renderBlocks(site, after, at(2), { alt: section.title })];
  }

  /* A content section: the image row (default) or full width. */
  function contentSection(site, section, className) {
    return wrap(className, top(site, section, section.blocks, false));
  }

  /* "Cards:" – heading + intro (as any section), .row of .common-card, then the blocks after "End cards". */
  function cardsSection(site, section, cards, after, className) {
    return wrap(className, [
      ...top(site, section, section.blocks, true),
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => [
        `${at(3)}<div class="${columnClass("col-lg-4 col-md-6", n, cards.length)}">`,
        `${at(4)}<div class="common-card">`,
        `${at(5)}<div class="small-heading mb-3">${titleHtml(card)}</div>`,
        ...renderBlocks(site, card.blocks, at(5), { alt: card.title }),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after, at(2), { alt: section.title }),
    ]);
  }

  /* Centred header: [span.eyebrow-style] heading + intro. */
  function header(site, section, className, indent = at(2)) {
    const eyebrow = section.blocks.map(eyebrowLine).find((text) => text != null);

    return [
      `${indent}<div class="${className}">`,
      ...(eyebrow ? [`${indent}${U}<span class="eyebrow-style">${escapeText(eyebrow)}</span>`] : []),
      heading(section, `${indent}${U}`),
      ...renderBlocks(site, section.blocks, `${indent}${U}`, { alt: section.title }),
      `${indent}</div>`,
    ];
  }

  /* .step-card: .step-number "01" + .step-content > div.small-heading + text. */
  function stepCard(site, step, n, indent) {
    return [
      `${indent}<div class="step-card">`,
      `${indent}${U}<div class="step-number">${String(n + 1).padStart(2, "0")}</div>`,
      `${indent}${U}<div class="step-content">`,
      `${indent}${at(2)}<div class="small-heading">${titleHtml(step)}</div>`,
      ...renderBlocks(site, step.blocks, `${indent}${at(2)}`, { alt: step.title }),
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Steps:" – .col-xl-11.text-center.mx-auto.mb-5 header + .process-grid. Without a heading: the grid only. */
  function stepsSection(site, section, steps, after, className) {
    return wrap(className, [
      ...(section ? header(site, section, "col-xl-11 text-center mx-auto mb-5") : []),
      `${at(2)}<div class="process-grid">`,
      ...steps.flatMap((step, n) => stepCard(site, step, n, at(3))),
      `${at(2)}</div>`,
      ...renderBlocks(site, after, at(2)),
    ]);
  }

  /*
   * .destination-card: .destination-image > [a] > picture 545×330 + the flag
   * icon (a second pasted image, .services-icon 65×65) + .wave-img; .content >
   * div.small-heading > [a] title + text. Picture: the first pasted image /
   * "Image:" line, else /images/{title-slug}-thumb.webp.
   */
  function destinationCard(site, card, n, count, indent) {
    const d = site.innerPage.destinations;
    const images = card.blocks.filter((block) => blockImage(site, block));
    const image = images[0] ? blockImage(site, images[0]) : slugImage(site, `${card.slug}-thumb`, card.title);
    const icon = images[1] ? blockImage(site, images[1]) : null;
    const link = titleLink(card);
    const inner = link ? at(2) : U;
    const media = [
      ...picture(image, { alt: card.title, width: d.width, height: d.height, media: d.media }, `${indent}${at(2)}${inner}`),
      ...(icon
        ? [
            `${indent}${at(2)}${inner}<div class="services-icon">`,
            `${indent}${at(3)}${inner}<img src="${escapeAttr(icon.src)}" alt="${escapeAttr(icon.alt)}" width="${icon.width || 65}" height="${icon.height || 65}" loading="lazy">`,
            `${indent}${at(2)}${inner}</div>`,
          ]
        : []),
      `${indent}${at(2)}${inner}<div class="wave-img">`,
      `${indent}${at(3)}${inner}<img src="${d.wave.src}" alt="${d.wave.alt}" class="svg" width="${d.wave.width}" height="${d.wave.height}" loading="lazy">`,
      `${indent}${at(2)}${inner}</div>`,
    ];

    return [
      `${indent}<div class="${columnClass("col-lg-4 col-md-6", n, count)}">`,
      `${indent}${U}<div class="destination-card">`,
      `${indent}${at(2)}<div class="destination-image">`,
      ...(link ? [`${indent}${at(3)}<a href="${escapeAttr(link.href)}">`, ...media, `${indent}${at(3)}</a>`] : media),
      `${indent}${at(2)}</div>`,
      `${indent}${at(2)}<div class="content">`,
      `${indent}${at(3)}<div class="small-heading">`,
      `${indent}${at(4)}${link ? `<a href="${escapeAttr(link.href)}">${link.html}</a>` : titleHtml(card)}`,
      `${indent}${at(3)}</div>`,
      ...renderBlocks(site, card.blocks.filter((block) => !images.includes(block)), `${indent}${at(3)}`, { alt: card.title }),
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* Blocks after a card row: buttons in div.text-center.mt-4 > a.theme-btn (rel unless `rel` false), the rest as usual. */
  function belowCards(site, after, { rel = true } = {}) {
    const buttons = after.filter(isButtonBlock);
    const rest = after.filter((block) => !isButtonBlock(block));

    return [
      ...renderBlocks(site, rest, at(2)),
      ...(buttons.length
        ? [`${at(2)}<div class="text-center mt-4">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn", rel)), `${at(2)}</div>`]
        : []),
    ];
  }

  /* "Destinations:" – .col-xl-11.mx-auto.text-center.mb-5 header (eyebrow) + .row of .destination-card. */
  function destinationsSection(site, section, cards, after, className) {
    return wrap(className, [
      ...(section ? header(site, section, "col-xl-11 mx-auto text-center mb-5") : []),
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => destinationCard(site, card, n, cards.length, at(3))),
      `${at(2)}</div>`,
      ...belowCards(site, after),
    ]);
  }

  /* .subject-item (a when the title is a link, else div): icon (pasted image, else /images/icons/{slug}.svg), name, arrow. */
  function subjectItem(site, item, indent) {
    const link = titleLink(item);
    const pasted = item.blocks.find((block) => blockImage(site, block));
    const icon = pasted ? blockImage(site, pasted) : { src: `${site.images.basePath}icons/${item.slug}.svg`, alt: item.title };
    const tag = link ? "a" : "div";

    return [
      `${indent}<${tag} class="subject-item"${link ? ` href="${escapeAttr(link.href)}"` : ""}>`,
      `${indent}${U}<span class="subject-icon">`,
      `${indent}${at(2)}<img src="${escapeAttr(icon.src)}" alt="${escapeAttr(icon.alt || item.title)}" aria-hidden="true">`,
      `${indent}${U}</span>`,
      `${indent}${U}<span class="subject-name">${link ? link.html : titleHtml(item)}</span>`,
      `${indent}${U}<span class="subject-arrow" aria-hidden="true">→</span>`,
      `${indent}</${tag}>`,
    ];
  }

  /* "Subjects:" – .col-lg-6.mb-4.mb-lg-0 > .featured-column (heading + text) | .col-lg-6.subject-grid-column > .subject-grid. */
  function subjectsSection(site, section, items, after, className) {
    return wrap(className, [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-4 mb-lg-0">`,
      `${at(4)}<div class="featured-column">`,
      heading(section, at(5)),
      ...renderBlocks(site, [...section.blocks, ...after], at(5), { alt: section.title }),
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6 subject-grid-column">`,
      `${at(4)}<div class="subject-grid">`,
      ...items.flatMap((item) => subjectItem(site, item, at(5))),
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ]);
  }

  /* .story-banner: img.story-banner-bg 545×436 + title + a.story-play (the "Video:" link). */
  function storyBanner(site, story, n, count, indent) {
    const pasted = story.blocks.find((block) => blockImage(site, block));
    const image = pasted ? blockImage(site, pasted) : slugImage(site, story.slug, story.title);
    const video = story.blocks.map(videoLine).find(Boolean) || "#";
    const title = escapeAttr(story.title);

    return [
      `${indent}<div class="${columnClass("col-md-6 col-lg-4", n, count)}">`,
      `${indent}${U}<div class="story-banner">`,
      `${indent}${at(2)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || story.title)}" class="story-banner-bg" aria-hidden="true" width="545" height="436" loading="lazy">`,
      `${indent}${at(2)}<div class="story-banner-content">`,
      `${indent}${at(3)}<div class="small-heading">${titleHtml(story)}</div>`,
      `${indent}${at(2)}</div>`,
      `${indent}${at(2)}<a href="${escapeAttr(video)}" data-fancybox class="story-play" aria-label="Play ${title}">`,
      `${indent}${at(3)}<span></span>`,
      `${indent}${at(2)}</a>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Stories:" – section.student-stories-bg > .stories-heading.text-center + .row of .story-banner (+ button, no rel). */
  function storiesSection(site, section, stories, after) {
    return wrap("area-padding student-stories-bg", [
      ...header(site, section, "stories-heading text-center"),
      `${at(2)}<div class="row justify-content-center">`,
      ...stories.flatMap((story, n) => storyBanner(site, story, n, stories.length, at(3))),
      `${at(2)}</div>`,
      ...belowCards(site, after, { rel: false }),
    ]);
  }

  /* ##inner-review## in its own section. */
  function reviewSection(className) {
    return wrap(className, [`${at(2)}##inner-review##`]);
  }

  /* div.home-page-cta – from a "CTA:" line, else the config defaults. */
  function ctaSection(site, cta) {
    const d = site.innerPage.cta;
    const title = escapeText((cta && cta.title) || d.title);
    const highlight = escapeText((cta && cta.highlight) || d.highlight);
    const description = (cta && cta.description && escapeText(cta.description)) || d.description;

    return wrap("home-page-cta", [
      `${at(2)}<div class="cta-copy mb-4">`,
      `${at(3)}<div class="cta-title">`,
      `${at(4)}${title}<br> <span>${highlight}</span>`,
      `${at(3)}</div>`,
      `${at(3)}<p class="cta-description">`,
      `${at(4)}${description}`,
      `${at(3)}</p>`,
      `${at(2)}</div>`,
      `${at(2)}<div class="cta-button-wrap d-inline-flex align-items-center mt-4">`,
      ...d.buttons.map((b) => `${at(3)}<a href="${b.href}" class="theme-btn" rel="nofollow"><span>${b.label}</span></a>`),
      `${at(2)}</div>`,
    ], "div");
  }

  /* FAQ: .heading-theme > h2, the intro, .accordion > .faq-box[.bn-font] (first open). */
  function faqSection(site, faq, className, accordion) {
    return wrap(className, [
      `${at(2)}<div class="heading-theme">`,
      heading(faq.section, at(3)),
      `${at(2)}</div>`,
      ...renderBlocks(site, faq.section.blocks, at(2)),
      ...accordion(site, faq.items, at(2), { className: "accordion", bnFont: true, render: (s, blocks, indent) => renderBlocks(s, blocks, indent) }),
    ]);
  }

  CLC.registry.defineHelpers("sangenbd-com", {
    inner: {
      LIST_TABLE_MARKUP,
      TABLE_WRAPPER,
      LAYOUTS,
      isMarker,
      isEnd,
      layoutOf,
      ctaLine,
      isReviewLine,
      isButtonBlock,
      sectionClass,
      renderBlocks,
      hero,
      contentSection,
      cardsSection,
      stepsSection,
      destinationsSection,
      subjectsSection,
      storiesSection,
      reviewSection,
      ctaSection,
      faqSection,
    },
  });
})(window.CLC);
