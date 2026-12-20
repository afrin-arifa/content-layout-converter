/*
 * Card tables: a pasted table that is really a grid of cards (no markup here).
 *
 * Writers often lay cards out in a table (Google Docs, Word):
 *
 *   | [Ear diseases](/treatments/otology) Care for ear pain… | [Hearing loss](…) Assessment of… |
 *   | [Pediatric ENT](…) ENT care for children…              | [Thyroid](…) Assessment of…      |
 *
 * A data table looks different: a header row of short labels, short values
 * (prices, dates, yes / no) read along a row or down a column.
 *
 * cardsFromTable(block) says which one a TableBlock is. It is a card table when
 * it has at least two non-empty cells, no merged cells, and every non-empty
 * cell (the first row too) starts with a title – a link, bold text or a heading,
 * of at most 12 words – followed by a sentence. Then it returns one card per
 * non-empty cell, in reading order:
 *
 *   { title, titleHtml, href, html }
 *     title      the title text
 *     titleHtml  the title as inline HTML (escaped text)
 *     href       the title's link ("" without one); a link to the website's own
 *                domain (options.domain) is made relative: /treatments/otology
 *     html       the rest of the cell as inline HTML
 *
 * Anything else returns null and stays a table.
 *
 * expandSections(sections) turns such a table into "Cards:" … "End cards" content
 * (below); the engine applies it for the modes a website lists in its config
 * `cardTables` (e.g. ["inner-page"]): websites whose templates read those lines.
 */
(function (CLC) {
  "use strict";

  const { cleanText, createInertContainer, escapeText } = CLC.utils;

  // A cell's title: a link, bold text, or a heading (<h3>Title</h3> / <h3><b>Title</b></h3>).
  const TITLE_TAGS = new Set(["A", "B", "STRONG", "H1", "H2", "H3", "H4", "H5", "H6"]);

  /* First node with content (skips whitespace and empty elements such as "<b> </b>"). */
  function firstContent(container) {
    return [...container.childNodes].find((node) => cleanText(node.textContent || "") !== "");
  }

  function relative(href, domain, domainAliases = []) {
    if (!domain) {
      return href;
    }

    const hosts = [domain, ...domainAliases].filter(Boolean);

    for (const value of hosts) {
      const host = value.replace(/^www\./i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const match = href.match(new RegExp(`^https?://(?:www\\.)?${host}(/[^#]*)?(#.*)?$`, "i"));

      if (match) {
        return `${match[1] || "/"}${match[2] || ""}`;
      }
    }

    return href;
  }

  function cellCard(html, domain, domainAliases = []) {
    const container = createInertContainer(html);
    const first = firstContent(container);

    if (!first || first.nodeType !== 1 || !TITLE_TAGS.has(first.tagName)) {
      return null;
    }

    const title = cleanText(first.textContent);
    const link = first.tagName === "A" ? first : first.querySelector("a");

    if (!title || title.split(/\s+/).length > 12) {
      return null;
    }

    first.remove();
    container.querySelectorAll("b, strong").forEach((el) => {
      if (!cleanText(el.textContent)) {
        el.remove();
      }
    });

    const rest = container.innerHTML.replace(/^(?:\s|<br\s*\/?>|[:–—-])+/i, "").replace(/(?:\s|<br\s*\/?>)+$/i, "");

    if (cleanText(createInertContainer(rest).textContent).length < 15) {
      return null;
    }

    return {
      title,
      titleHtml: escapeText(title),
      href: link && link.getAttribute("href") ? relative(link.getAttribute("href"), domain, domainAliases) : "",
      html: rest,
    };
  }

  /* block: a TableBlock ({ rows, cells }); options: { domain }. Cards, or null for a data table. */
  function cardsFromTable(block, options = {}) {
    if (!block || block.type !== "table" || !block.rows || !block.rows.length) {
      return null;
    }

    if ((block.cells || []).some((row) => row.some((cell) => cell.colspan > 1 || cell.rowspan > 1))) {
      return null;
    }

    const filled = block.rows.flat().filter((html) => cleanText(createInertContainer(html).textContent) !== "");

    if (filled.length < 2) {
      return null;
    }

    const cards = filled.map((html) => cellCard(html, options.domain, options.domainAliases));

    return cards.every(Boolean) ? cards : null;
  }

  const marker = (text) => ({ type: "paragraph", html: text, button: null, quote: false });

  /*
   * Sections with a card table rewritten as the "Cards:" … "End cards" content a writer
   * would type, so each website draws the cards with its own Inner Page card markup:
   *
   *   H2 + intro + [card table] + after   ->   H2 + intro + "Cards:"
   *                                             H3 card title (its link kept) + its text   (per cell)
   *                                             … last card + "End cards" + after
   *
   * Only a section without nested children and with exactly one table, and only when
   * that table is a card table (cardsFromTable); every other section is returned as is.
   * options: { domain, open = "Cards:", close = "End cards" }.
   */
  function expandSections(sections, options = {}) {
    const open = options.open || "Cards:";
    const close = options.close || "End cards";

    return sections.flatMap((section) => {
      const tables = section.blocks.filter((block) => block.type === "table");

      if ((section.children && section.children.length) || tables.length !== 1) {
        return [section];
      }

      const at = section.blocks.indexOf(tables[0]);
      const cells = cardsFromTable(tables[0], options);

      if (!cells) {
        return [section];
      }

      const level = Math.min((section.level || 2) + 1, 6);
      const after = section.blocks.slice(at + 1);
      // The same section shape the normalizer gives a typed heading (core/content-normalizer.js).
      const cards = cells.map((cell, n) => {
        const titleHtml = cell.href ? `<a href="${cell.href.replace(/"/g, "&quot;")}">${cell.titleHtml}</a>` : cell.titleHtml;

        return {
          tag: `h${level}`,
          level,
          title: cell.title,
          titleHtml,
          titleBoldHtml: titleHtml,
          slug: CLC.utils.createImageSlug(cell.title),
          isIntro: false,
          children: [],
          blocks: [{ type: "paragraph", html: cell.html, button: null, quote: false }, ...(n === cells.length - 1 ? [marker(close), ...after] : [])],
        };
      });

      return [{ ...section, blocks: [...section.blocks.slice(0, at), marker(open)] }, ...cards];
    });
  }

  CLC.cardTables = { cardsFromTable, expandSections };
})((window.CLC = window.CLC || {}));
