/*
 * Card output types: splits grouped sections into a card section (no markup).
 *
 * Shared by every website whose Card template reuses the card markup of its
 * Inner Page. The content is written the way the Inner Page's card part is,
 * without the "Cards:" / "Steps:" line:
 *
 *   content before the first heading + the first heading, when every later
 *     heading is deeper  -> the section heading and its introduction
 *   every other heading  -> one card (title + its blocks), in order
 *   "End cards" / "End steps" (options.isEnd) in the last card, else a
 *     button in it        -> that block and the rest go below the cards
 *
 * Same-level headings only: no section heading, every heading is a card.
 * A pasted "Cards:" / "Steps:" line (options.isMarker) is dropped, so a
 * section copied from Inner Page input works unchanged.
 */
(function (CLC) {
  "use strict";

  /*
   * sections: content.sections (flat grouping).
   * options: { isEnd(block), isMarker(block), isButton(block) }
   * Returns { section | null, cards: [Section], after: [Block] }.
   */
  function splitCards(sections, options = {}) {
    const isEnd = options.isEnd || (() => false);
    const isMarker = options.isMarker || (() => false);
    const isButton = options.isButton || ((block) => block.type === "paragraph" && Boolean(block.button));
    const intro = sections.length && sections[0].isIntro ? sections[0] : null;
    const headed = intro ? sections.slice(1) : sections;

    if (!headed.length) {
      return { section: null, cards: [], after: [] };
    }

    const [first, ...others] = headed;
    const hasSection = others.length > 0 && others.every((card) => card.level > first.level);
    const keep = (blocks) => blocks.filter((block) => !isMarker(block));
    const section = hasSection ? { ...first, blocks: keep([...(intro ? intro.blocks : []), ...first.blocks]) } : null;
    const cards = (hasSection ? others : headed).map((card) => ({ ...card, blocks: keep(card.blocks) }));
    let after = [];

    if (cards.length) {
      const last = cards[cards.length - 1];
      const end = last.blocks.findIndex(isEnd);
      const cut = end >= 0 ? end : last.blocks.findIndex(isButton);

      if (cut >= 0) {
        after = last.blocks.slice(end >= 0 ? cut + 1 : cut);
        last.blocks = last.blocks.slice(0, cut);
      }
    }

    return { section, cards, after };
  }

  const MARK = "⁣card-section-heading⁣";

  /*
   * A Card output type rendered with the website's Inner Page card markup.
   * render(section, cards, after) -> lines (the Inner Page's card section).
   * Without a section heading the section is rendered with a stand-in heading
   * whose line is then dropped, with its wrapper when the wrapper held only it.
   * options: as splitCards, plus render. Returns "" without cards.
   */
  function renderFromInner(sections, options) {
    const { section, cards, after } = splitCards(sections, options);

    if (!cards.length) {
      return "";
    }

    if (section) {
      return options.render(section, cards, after).join("\n");
    }

    const stand = { tag: "h2", level: Math.max(1, cards[0].level - 1), title: MARK, titleHtml: MARK, slug: "", blocks: [] };
    const lines = options.render(stand, cards, after);
    const at = lines.findIndex((line) => line.includes(MARK));

    if (at >= 0) {
      const open = /^\s*<div\b[^>]*>\s*$/.test(lines[at - 1] || "") && /^\s*<\/div>\s*$/.test(lines[at + 1] || "");

      lines.splice(open ? at - 1 : at, open ? 3 : 1);
    }

    return lines.join("\n");
  }

  CLC.cardSections = { splitCards, renderFromInner };
})((window.CLC = window.CLC || {}));
