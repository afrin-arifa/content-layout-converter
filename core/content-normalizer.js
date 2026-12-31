/*
 * Content normalizer.
 *
 * Converts grouped sections into a plain-data model that website templates
 * render. Templates never touch DOM nodes; everything they need is here.
 *
 * Normalized content (what every template receives as `content`):
 *
 *   {
 *     sections:   [Section],          // grouped as the mode requires
 *     paragraphs: [ParagraphBlock],   // every paragraph, document order
 *     lists:      [ListBlock],        // every list, document order
 *     tables:     [TableBlock],       // every table, document order
 *     faq:        { heading, intro, items: [{ question, blocks }] },
 *     cards:      [Card],
 *   }
 *
 *   Section        { tag, level, title, titleHtml, slug, isIntro, blocks, children: [Section],
 *                    faq?: { open, bangla } (a pasted .faq-title question) }
 *                  (title: plain text; titleHtml: the heading's inline HTML,
 *                   sanitized to i/em/u/a/sup/sub – no b/strong; titleBoldHtml:
 *                   the same with b/strong kept)
 *   ParagraphBlock { type: "paragraph", html, button: null | { label, href }, quote }
 *                  (quote: true when the paragraph was inside a <blockquote>)
 *                  (label/href are "" when not given; templates apply the
 *                   website's defaults)
 *   ListBlock      { type: "list", tag: "ul" | "ol", items: [html] }
 *   TableBlock     { type: "table", rows: [[cellHtml]],
 *                    cells: [[{ html, header, colspan, rowspan }]] }  (same grid)
 *   ImageBlock     { type: "image", src, srcset, media, alt, width, height, loading }
 *                  (only with the parser option keepImages; values sanitized,
 *                   "" when the pasted image did not have them)
 *   Card          { type, title, slug, image, description, blocks }
 */
(function (CLC) {
  "use strict";

  const {
    cleanText,
    sanitizeHref,
    createImageSlug,
    createInertContainer,
    sanitizeInlineHtml,
    escapeText,
    stripUnsafeHtml,
    unwrapParagraphs,
    unwrapBold,
  } = CLC.utils;

  /*
   * A paragraph that reads "Button: ..." or "Call for details" is a button.
   * The label/href extraction rule is the original one from renderParagraph.
   */
  function detectButton(html) {
    const temp = createInertContainer(html);
    const text = cleanText(temp.textContent || "");
    const lower = text.toLowerCase();

    // "Button:" – also Bangla "বাটন:" / "বাটনঃ" (Bangla visarga as the colon).
    if (!/^(button|বাটন)\s*[:ঃ]/.test(lower) && lower !== "call for details") {
      return null;
    }

    const link = temp.querySelector("a[href]");

    if (link) {
      return {
        label: cleanText(link.textContent),
        href: sanitizeHref(link.getAttribute("href")),
      };
    }

    return {
      label: text.replace(/^(button|বাটন)\s*[:ঃ]\s*/i, "").trim(),
      href: "",
    };
  }

  /*
   * Cell content as the original table renderer produced it (inner HTML,
   * <p> tags removed, whitespace collapsed), with two fixes: paragraph
   * breaks become a space instead of merging words, and unsafe markup
   * (event handlers, javascript: links) is removed.
   */
  function normalizeCellHtml(cell) {
    return cleanText(stripUnsafeHtml(unwrapParagraphs(cell.innerHTML)));
  }

  function spanValue(cell, name) {
    const value = Number.parseInt(cell.getAttribute(name), 10);

    return Number.isFinite(value) && value > 1 ? Math.min(value, 1000) : 1;
  }

  function tableCellNodes(tableNode) {
    return [...tableNode.querySelectorAll("tr")].map((row) => [...row.querySelectorAll("th,td")]);
  }

  function normalizeTableRows(tableNode) {
    return tableCellNodes(tableNode).map((row) => row.map(normalizeCellHtml));
  }

  /* Same grid as `rows`, with each cell's colspan / rowspan (1 when absent). */
  function normalizeTableCells(tableNode) {
    return tableCellNodes(tableNode).map((row) =>
      row.map((cell) => ({
        html: normalizeCellHtml(cell),
        header: cell.tagName.toLowerCase() === "th",
        colspan: spanValue(cell, "colspan"),
        rowspan: spanValue(cell, "rowspan"),
      })),
    );
  }

  function normalizeBlock(item) {
    if (item.type === "p") {
      return {
        type: "paragraph",
        html: item.html,
        button: detectButton(item.html),
        quote: Boolean(item.quote),
        ...(item.quoteLang ? { quoteLang: item.quoteLang } : {}),
      };
    }

    if (item.type === "list") {
      return item.numbering ? { type: "list", tag: item.tag, items: [...item.items], numbering: { ...item.numbering } } : { type: "list", tag: item.tag, items: [...item.items] };
    }

    if (item.type === "table") {
      return { type: "table", rows: normalizeTableRows(item.node), cells: normalizeTableCells(item.node) };
    }

    // Only produced with the parser option `keepImages` (see core/parser.js).
    if (item.type === "image") {
      const { src, srcset, media, sourceType, alt, width, height, loading } = item;

      return { type: "image", src, srcset, media, sourceType: sourceType || "", alt, width, height, loading };
    }

    return null;
  }

  function normalizeSection(section) {
    return {
      tag: section.tag,
      level: section.level,
      title: section.title,
      // Headings are bold already: <b>/<strong> are unwrapped (text kept).
      titleHtml: section.titleHtml ? unwrapBold(sanitizeInlineHtml(section.titleHtml)) : escapeText(section.title),
      // The same with <b> kept, for a website that styles bold heading parts (e.g. a highlight span).
      titleBoldHtml: section.titleHtml ? sanitizeInlineHtml(section.titleHtml) : escapeText(section.title),
      slug: createImageSlug(section.title),
      isIntro: Boolean(section.isIntro),
      blocks: section.content.map(normalizeBlock).filter(Boolean),
      children: (section.children || []).map(normalizeSection),
      // A pasted FAQ question (core/parser.js); absent otherwise.
      ...(section.faq ? { faq: { open: Boolean(section.faq.open), bangla: Boolean(section.faq.bangla) } } : {}),
    };
  }

  /* All blocks of a section and its descendants, in document order. */
  function collectBlocks(section) {
    return [
      ...section.blocks,
      ...section.children.flatMap((child) => collectBlocks(child)),
    ];
  }

  function buildFaq(sections) {
    const first = sections[0];

    return {
      heading: first ? first.title : null,
      intro: first
        ? first.blocks.find((block) => block.type === "paragraph") || null
        : null,
      items: sections.slice(1).map((section) => ({
        question: section.title,
        blocks: collectBlocks(section),
      })),
    };
  }

  function buildCards(sections, cardType) {
    return sections.map((section) => {
      const blocks = collectBlocks(section);
      const firstParagraph = blocks.find((block) => block.type === "paragraph");

      return {
        type: cardType || "card",
        title: section.title,
        slug: section.slug,
        image: section.slug,
        description: firstParagraph ? firstParagraph.html : "",
        blocks,
      };
    });
  }

  /*
   * groupedSections: output of CLC.sectionGrouper.groupSections.
   * options.cardType: the active card mode id (only used for `cards`).
   */
  function normalizeContent(groupedSections, options = {}) {
    const sections = groupedSections.map(normalizeSection);
    const allBlocks = sections.flatMap(collectBlocks);

    return {
      sections,
      paragraphs: allBlocks.filter((block) => block.type === "paragraph"),
      lists: allBlocks.filter((block) => block.type === "list"),
      tables: allBlocks.filter((block) => block.type === "table"),
      faq: buildFaq(sections),
      cards: buildCards(sections, options.cardType),
    };
  }

  CLC.normalizer = {
    normalizeContent,
    collectBlocks,
    detectButton,
  };
})((window.CLC = window.CLC || {}));
