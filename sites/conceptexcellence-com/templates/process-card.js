/*
 * Concept Excellence – Process Card, from the process section of the
 * supplied Inner Page DOM ("Our apartment buying assistance process",
 * docs/concept-excellence-dom.md):
 *
 *   section.padding-top-bottom > .container > heading + intro
 *     + ul.process-list > li > span "01" + div > div (step title) + p
 *     + what follows "End steps" (button, note)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one step: its title, its text as the description
 *   no section heading  -> every heading is a step (the list only)
 *   no step headings    -> a list in the section is the process list
 *                          ("<b>Title</b> text" / "Title: text" items, as
 *                          after the Inner Page's "Process:" line)
 *   inline "Step N" entries in one pasted list item -> separate process steps
 *   "End steps" or a button in the last step -> below the list
 *
 * The markup is the Inner Page's "Process:" list (partials.js processList).
 */
CLC.registry.defineTemplate("conceptexcellence-com", "process-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const isLine = CLC.conventions.isLine;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: isLine("end steps"),
    isMarker: (block) => isLine("process")(block) || isLine("steps")(block),
    isButton: CLC.conventions.isButton,
  });
  const marker = { type: "paragraph", html: "Process:", button: null, quote: false };
  const asItem = (step) => {
    const text = step.blocks.filter((block) => block.type === "paragraph").map((block) => block.html).join(" ");

    return `<b>${step.titleHtml}</b>${text ? ` ${text}` : ""}`;
  };
  const listAt = (blocks) => blocks.findIndex((block) => block.type === "list");
  const phoneLink = (block) => {
    if (block.type !== "paragraph" || block.button) {
      return block;
    }

    const container = CLC.utils.createInertContainer(block.html);
    const link = container.querySelector(":scope > a[href]");

    if (!link || !/^tel:/i.test(link.getAttribute("href") || "") || CLC.utils.cleanText(container.textContent) !== CLC.utils.cleanText(link.textContent)) {
      return block;
    }

    return { ...block, button: { label: CLC.utils.cleanText(link.textContent), href: link.getAttribute("href") } };
  };

  if (content.sections.length === 1) {
    const source = content.sections[0];
    const at = listAt(source.blocks);
    const numbered = at >= 0 ? h.splitNumberedProcess(source.blocks[at]) : null;

    if (numbered) {
      const section = source.isIntro
        ? {
          tag: "h2",
          level: 2,
          title: numbered.title,
          titleHtml: numbered.titleHtml,
          titleBoldHtml: numbered.titleHtml,
          slug: CLC.utils.createImageSlug(numbered.title),
          isIntro: false,
          children: [],
        }
        : source;
      const intro = numbered.intro ? [{ type: "paragraph", html: numbered.intro, button: null, quote: false }] : [];
      const blocks = [
        ...source.blocks.slice(0, at),
        ...intro,
        marker,
        numbered.list,
        ...source.blocks.slice(at + 1).map(phoneLink),
      ];

      return h.contentSection(site, { ...section, blocks }, 1).join("\n");
    }
  }

  // One heading with a list (Inner Page input): that list is the process list.
  const own = section || (cards.length === 1 ? { ...cards[0], blocks: [...cards[0].blocks, ...after] } : null);

  if (own && (!section || !cards.length) && listAt(own.blocks) >= 0) {
    const at = listAt(own.blocks);

    return h.contentSection(site, { ...own, blocks: [...own.blocks.slice(0, at), marker, ...own.blocks.slice(at)] }, 1).join("\n");
  }

  if (!cards.length) {
    return "";
  }

  const list = { type: "list", tag: "ul", items: cards.map(asItem) };

  if (section) {
    return h.contentSection(site, { ...section, blocks: [...section.blocks, marker, list, ...after] }, 1).join("\n");
  }

  // No section heading: every heading is a step; the list only.
  return [
    '<section class="padding-top-bottom">',
    "    <div class=\"container\">",
    ...h.processList(list, "        "),
    ...h.renderBlocks(site, after, "        "),
    "    </div>",
    "</section>",
  ].join("\n");
});
