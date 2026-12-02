/*
 * Section images: which sections get an image, and SEO image names (no markup here).
 *
 * The user chooses per section in the app (asked on 2026-12-01):
 *   - the first section always has an image;
 *   - card sections (a "Cards:" / "Steps:" / "Process:" … group, its heading and its
 *     cards), the FAQ and CTA boxes are never offered;
 *   - every other section has no image unless it is ticked.
 *
 * listSections(sections)   the sections the app lists: [{ index, key, title, level, kind, hasImage }]
 *                          kind "first" (always an image) or "normal" (a checkbox);
 *                          hasImage: the content already gives it one (a pasted image or
 *                          an Image: line), so its checkbox starts ticked
 * applyChoices(sections, keys, { off, firstOnly })
 *                          the sections with the choices applied (keys: the ticked
 *                          sections' `key`s):
 *     an image section without an image  -> an "Image: {seo name} | {title}" line,
 *                                           after its first paragraph
 *     a section without an image         -> its pasted images and Image: lines removed,
 *                                           plus the website's no-image line (`off`,
 *                                           e.g. "Full width") for websites that
 *                                           otherwise give every section an image
 *     keepSiteImages: an image section keeps the image the website picks itself (websites
 *     with a list of their real image files: config `sectionImageNames: "site"`) – only
 *     when hasSiteImage(section) says the website has a real picture for that heading;
 *     else it gets the SEO name too (a general fallback picture is unrelated to it)
 *     firstOnly: only the first section is handled (websites with no section-with-image
 *     layout); every other section is left as it is
 * seoSlug(title)           an SEO image name from a heading: its meaningful words, no
 *                          prepositions, articles, conjunctions, question words or
 *                          auxiliaries, at most 6 words:
 *                          "Why do LCA and product sustainability matter in Singapore?"
 *                          -> "lca-product-sustainability-singapore". "" for a heading
 *                          with no Latin words (Bangla): the website's own name is kept.
 *
 * The engine applies the choices only when the app passes them (generate's
 * `imageSections`); without them every website works as before.
 */
(function (CLC) {
  "use strict";

  const { cleanText, createInertContainer, escapeText } = CLC.utils;

  const FILLER = new Set(
    (
      "a an the and or but nor so yet of in on at to for from by with without within into onto upon over under about above below " +
      "between among through throughout during before after against across along around near off out up down via per than as like " +
      "vs versus is are was were be been being am do does did done doing have has had having can could will would shall should may " +
      "might must why what when where which who whom whose how that this these those there here it its i we you your yours our ours " +
      "their theirs my me us them they he she his her not no also just only very more most much many any some all each every other " +
      "such own same too etc matter matters need needs get gets know mean means happen happens"
    ).split(" "),
  );

  function seoSlug(title) {
    // A Bangla heading (no Latin words): an English name from its words (core/bangla-slug.js).
    if (!/[a-z]/i.test(String(title || "").replace(/##[^#]*##/g, " ")) && /[\u0980-\u09FF]/.test(String(title || "")) && CLC.banglaSlug) {
      return CLC.banglaSlug(title);
    }

    const words = String(title || "")
      .replace(/##[^#]*##/g, " ")
      .toLowerCase()
      .replace(/&/g, " ")
      .match(/[a-z0-9]+/g);

    return (words || []).filter((word) => !FILLER.has(word)).slice(0, 6).join("-");
  }

  const text = (block) => (block && block.type === "paragraph" ? cleanText(createInertContainer(block.html).textContent || "") : "");
  const isImageBlock = (block) => block.type === "image" || /^image(?:\s+(?:left|right))?\s*:/i.test(text(block));
  const lineWord = (block) => {
    const match = text(block).match(/^([a-z][a-z ]{1,30}?)\s*:?$/i);

    return match ? match[1].toLowerCase() : null;
  };

  /*
   * One kind per section: "intro" (text before the first heading), "first", "normal",
   * "group" (the heading of a card group: "Cards:" … "End cards", a card table), "card"
   * (its items), "sub" (a "Subsections:" item), "faq", "cta". `kinds.groups` (set on the
   * result): group heading index -> { word, end } (its line word, the index of its last card).
   */
  function kinds(sections) {
    const groups = new Map();
    const out = sections.map((section) => (section.isIntro ? "intro" : null));
    const faq = CLC.faqSections.findFaq(sections);

    if (faq) {
      for (let n = faq.index; n < faq.index + faq.count; n += 1) {
        out[n] = "faq";
      }
    }

    for (let index = 0; index < sections.length; index += 1) {
      if (out[index]) {
        continue;
      }

      const section = sections[index];

      if (section.blocks.some((block) => /^cta\b/i.test(text(block)))) {
        out[index] = "cta";
        continue;
      }

      // A group line ("Cards:", "Steps:" …) closed by "End …" in a later section.
      const word = section.blocks.map(lineWord).find((w) => w && !w.startsWith("end ") && sections.slice(index + 1).some((s) => s.blocks.some((b) => lineWord(b) === `end ${w}`)));

      if (word) {
        let end = index + 1;

        while (end < sections.length && !sections[end].blocks.some((b) => lineWord(b) === `end ${word}`)) {
          end += 1;
        }

        if (word !== "subsections") {
          out[index] = "group";
          groups.set(index, { word, end: Math.min(end, sections.length - 1) });
        }

        for (let n = index + 1; n <= end && n < sections.length; n += 1) {
          out[n] = word === "subsections" ? "sub" : "card";
        }
      }
    }

    const first = out.findIndex((kind) => kind === null);
    const result = out.map((kind, index) => kind || (index === first ? "first" : "normal"));

    result.groups = groups;

    return result;
  }

  const keyOf = (section, index) => `${index}|${section.title}`;

  /* The normal sections right after `index` that are deeper than it (its sub-headings). */
  function childIndexes(sections, all, index) {
    const out = [];

    for (let n = index + 1; n < sections.length && sections[n].level > sections[index].level && all[n] === "normal"; n += 1) {
      out.push(n);
    }

    return out;
  }

  const firstList = (section) => section.blocks.findIndex((block) => block.type === "list" && block.items && block.items.length);
  const listCount = (section) => {
    const at = firstList(section);

    return at < 0 ? 0 : section.blocks[at].items.length;
  };

  /*
   * One list item -> { title, html }: a leading bold part ("<b>Title:</b> text"), else
   * "Title: text" / "Title – text" (a short title before the separator), else the whole
   * item as a title-only card ("Oil and Gas").
   */
  function itemCard(item) {
    const temp = createInertContainer(item);
    const first = [...temp.childNodes].find((node) => cleanText(node.textContent || "") !== "");

    if (first && first.nodeType === 1 && /^(B|STRONG)$/.test(first.tagName)) {
      const title = cleanText(first.textContent).replace(/[:–—-]\s*$/, "").trim();

      first.remove();

      return { title, html: temp.innerHTML.replace(/^(?:\s|[:–—-])+/, "").trim() };
    }

    const plain = cleanText(temp.textContent);
    const split = plain.match(/^(.{2,80}?)\s*(?::|\s[–—-])\s+(.+)$/);

    return split ? { title: split[1].trim(), html: escapeText(split[2].trim()) } : { title: plain, html: "" };
  }

  /*
   * Cards written as plain paragraphs (no sub-headings, no list), in this order – the first
   * way that finds two or more cards wins:
   *   1. bold title lines: a paragraph that is all bold, at most 12 words (Google Docs titles)
   *   2. title lines: a short line (at most 12 words, no full stop / colon at its end)
   *      followed by a text paragraph
   *   3. "Title: text" / "Title – text" / "<b>Title</b> text" paragraphs (a card each)
   * Never a content line ("Cards:" …), a button or a line with a link. Each card takes the
   * text up to the next one. Returns { start, cards: [{ title, blocks }] } or null.
   */
  function textCards(section) {
    const blocks = section.blocks;
    const plain = (block) => block && block.type === "paragraph" && !block.button && text(block) !== "" && !createInertContainer(block.html || "").querySelector("a");
    const short = (t) => t.split(/\s+/).length <= 12 && !/[.!?:;,]$/.test(t) && !/^(full width|centered|cta|image( left| right)?|end [a-z ]+)$/i.test(t);
    const allBold = (block) => {
      const temp = createInertContainer(block.html || "");
      const bold = cleanText([...temp.querySelectorAll("b, strong")].filter((el) => !el.parentElement.closest("b, strong")).map((el) => el.textContent).join(" "));

      return bold !== "" && bold === text(block);
    };
    const detectors = [
      (block) => (plain(block) && allBold(block) && short(text(block)) ? { title: text(block), body: [] } : null),
      (block, index) => (plain(block) && short(text(block)) && plain(blocks[index + 1]) && !short(text(blocks[index + 1])) ? { title: text(block), body: [] } : null),
      (block) => {
        if (!plain(block)) {
          return null;
        }

        const card = itemCard(block.html);

        return card.html && card.title.split(/\s+/).length <= 12 ? { title: card.title, body: [paragraph(card.html)] } : null;
      },
    ];

    for (const detect of detectors) {
      const found = blocks.map((block, index) => ({ index, card: detect(block, index) })).filter((hit) => hit.card);

      if (found.length >= 2) {
        return {
          start: found[0].index,
          cards: found.map((hit, n) => ({
            title: hit.card.title,
            blocks: [...hit.card.body, ...blocks.slice(hit.index + 1, n + 1 < found.length ? found[n + 1].index : blocks.length)],
          })),
        };
      }
    }

    return null;
  }

  function listSections(sections) {
    const all = kinds(sections);

    return sections
      .map((section, index) => ({
        index,
        key: keyOf(section, index),
        title: section.title,
        level: section.level,
        kind: all[index],
        hasImage: section.blocks.some(isImageBlock),
        // A card design takes the section's first list (one card per item) when it has one,
        // else its sub-headings (`children`).
        listItems: listCount(section),
        children: all[index] === "normal" && !listCount(section) ? childIndexes(sections, all, index).map((n) => keyOf(sections[n], n)) : [],
        // Else cards written as paragraphs (bold / short title lines, "Title: text").
        textItems: all[index] === "normal" && !listCount(section) && !childIndexes(sections, all, index).length ? ((textCards(section) || {}).cards || []).length : 0,
        // A card group: its line word ("cards", "eco cards" …) and its cards' keys.
        ...(all[index] === "group"
          ? (() => {
              const g = all.groups.get(index);

              return { group: g.word, items: sections.slice(index + 1, g.end + 1).map((s, n) => keyOf(s, index + 1 + n)) };
            })()
          : {}),
      }))
      .filter((item) => ["first", "normal", "group", "card"].includes(item.kind));
  }

  const isPlainText = (block) => block.type === "paragraph" && !block.button && text(block) !== "" && !/^[a-z][a-z ]{0,30}:/i.test(text(block)) && !lineWord(block);

  const paragraph = (html) => ({ type: "paragraph", html, button: null, quote: false });

  /*
   * side: "left" / "right" / "" (the website's turn). format: how the website reads an
   * image with a side (the engine finds it per website, template-engine.js sideFormat):
   *   "combined"   "Image left: name | alt" / "Image right: name | alt"
   *   "bare"       "Image: name | alt" + an "Image left:" / "Image right:" line
   *   "left-only"  "Image left: name | alt" / "Image: name | alt" (right is its default)
   */
  function withImage(section, keepSiteImages, side = "", format = "bare", used = new Set()) {
    const keyword = side ? `Image ${side}` : "Image";
    const marked = (s) => (side && !s.blocks.some((block) => new RegExp(`^image ${side}\\s*:`, "i").test(text(block))) ? { ...s, blocks: [...s.blocks, paragraph(`${keyword}:`)] } : s);

    if (keepSiteImages || section.blocks.some(isImageBlock)) {
      return marked(section);
    }

    const base = seoSlug(section.title);

    if (!base) {
      return marked(section);
    }

    // A name already given on this page: -2, -3 … (two headings can read alike).
    let slug = base;

    for (let n = 2; used.has(slug); n += 1) {
      slug = `${base}-${n}`;
    }

    used.add(slug);

    const inLine = side && (format === "combined" || (format === "left-only" && side === "left"));
    const line = paragraph(`${inLine ? keyword : "Image"}: ${slug} | ${escapeText(section.title)}`);
    const after = section.blocks.findIndex(isPlainText);
    const blocks = [...section.blocks];

    blocks.splice(after < 0 ? blocks.length : after + 1, 0, line);

    // "bare": the side as its own line; "left-only" right: the default side, no line.
    return format === "bare" ? marked({ ...section, blocks }) : { ...section, blocks };
  }

  function withoutImage(section, off) {
    const blocks = section.blocks.filter((block) => !isImageBlock(block));
    const centered = blocks.some((block) => /^centered$/i.test(text(block)));

    if (off && !centered && !blocks.some((block) => text(block).toLowerCase() === off.toLowerCase())) {
      blocks.push({ type: "paragraph", html: escapeText(off), button: null, quote: false });
    }

    return { ...section, blocks };
  }

  const SIDES = { image: "", "image-left": "left", "image-right": "right" };

  /*
   * Per-section layouts: { [key]: value }, value one of
   *   "none"                         no image (the default for a normal section)
   *   "image" / "image-left" / "image-right"   an image (the website's side, or that side)
   *   a card layout id (options.groups: [{ id, open, close }])   the section's sub-headings
   *                                  become its cards: "{open}" in the section, "{close}"
   *                                  after its last sub-heading
   * The first section always has an image ("image-left" / "image-right" pick its side).
   */
  function applyLayouts(sections, layouts = {}, options = {}) {
    const all = kinds(sections);
    const groups = new Map((options.groups || []).map((group) => [group.id, group]));
    const out = sections.map((section) => ({ ...section, blocks: [...section.blocks] }));
    const inGroup = new Set();

    const fromLists = new Map(); // index -> [card sections made from its list]

    out.forEach((section, index) => {
      const group = all[index] === "normal" && !inGroup.has(index) && groups.get(layouts[keyOf(sections[index], index)]);

      // A single-section design (a CTA): its line in the section, which keeps its own content.
      if (group && group.single) {
        section.blocks.push(paragraph(escapeText(group.open)));
        inGroup.add(index);
        return;
      }

      if (group && listCount(section)) {
        const at = firstList(section);
        const level = Math.min(section.level + 1, 6);
        const after = section.blocks.slice(at + 1);
        const cards = section.blocks[at].items.map(itemCard).filter((card) => card.title).map((card, n, list) => ({
          tag: `h${level}`,
          level,
          title: card.title,
          titleHtml: escapeText(card.title),
          titleBoldHtml: escapeText(card.title),
          slug: CLC.utils.createImageSlug(card.title),
          isIntro: false,
          children: [],
          blocks: [...(card.html ? [paragraph(card.html)] : []), ...(n === list.length - 1 ? [paragraph(escapeText(group.close)), ...after] : [])],
        }));

        section.blocks = [...section.blocks.slice(0, at), paragraph(escapeText(group.open))];
        fromLists.set(index, cards);
        inGroup.add(index);
        return;
      }

      const children = group ? childIndexes(sections, all, index) : [];
      const written = group && !children.length ? textCards(section) : null;

      if (written) {
        // Cards written as paragraphs: each one a card with the text up to the next one;
        // buttons / content lines after the last card's text go below the cards.
        const level = Math.min(section.level + 1, 6);
        const cards = written.cards.map(({ title, blocks }) => {
          const titleHtml = escapeText(title);

          return { tag: `h${level}`, level, title, titleHtml, titleBoldHtml: titleHtml, slug: CLC.utils.createImageSlug(title), isIntro: false, children: [], blocks };
        });
        const last = cards[cards.length - 1];
        const cut = last.blocks.findIndex((block) => block.type !== "paragraph" || block.button || lineWord(block) || /^[a-z][a-z ]{0,30}:/i.test(text(block)));
        const keep = cut < 0 ? last.blocks.length : Math.max(cut, 1);

        last.blocks = [...last.blocks.slice(0, keep), paragraph(escapeText(group.close)), ...last.blocks.slice(keep)];
        section.blocks = [...section.blocks.slice(0, written.start), paragraph(escapeText(group.open))];
        fromLists.set(index, cards);
        inGroup.add(index);
        return;
      }

      if (!children.length) {
        return;
      }

      section.blocks.push(paragraph(escapeText(group.open)));
      // The close line before the buttons that end the last card (they go below the cards).
      const last = out[children[children.length - 1]];
      let at = last.blocks.length;

      while (at > 1 && last.blocks[at - 1].type === "paragraph" && (last.blocks[at - 1].button || /^(button|call)\b/i.test(text(last.blocks[at - 1])))) {
        at -= 1;
      }

      last.blocks.splice(at, 0, paragraph(escapeText(group.close)));
      inGroup.add(index);
      children.forEach((n) => inGroup.add(n));
    });

    // A card group switched to another design: its open / close lines are replaced.
    all.groups.forEach(({ word, end }, index) => {
      const target = groups.get(layouts[keyOf(sections[index], index)]);

      if (!target || target.single) {
        return;
      }

      const openWord = target.open.replace(/\s*:\s*$/, "").toLowerCase();

      if (openWord === word) {
        return;
      }

      out[index].blocks = out[index].blocks.map((block) => (lineWord(block) === word ? paragraph(escapeText(target.open)) : block));
      out[end].blocks = out[end].blocks.map((block) => (lineWord(block) === `end ${word}` ? paragraph(escapeText(target.close)) : block));
    });

    // The website's own picture only for a heading it has one for (else the SEO name).
    const keepFor = (section) => Boolean(options.keepSiteImages) && (!options.hasSiteImage || options.hasSiteImage(section));

    const usedNames = new Set();
    const placed = out.map((section, index) => {
      const value = layouts[keyOf(sections[index], index)];

      if (all[index] === "first") {
        return withImage(section, keepFor(section), SIDES[value] || "", options.sideFormat, usedNames);
      }

      if (all[index] !== "normal" || inGroup.has(index) || options.firstOnly) {
        return section;
      }

      return value in SIDES ? withImage(section, keepFor(section), SIDES[value], options.sideFormat, usedNames) : withoutImage(section, options.off);
    });

    return placed.flatMap((section, index) => [section, ...(fromLists.get(index) || [])]);
  }

  /* The ticked sections' keys -> applyLayouts (a ticked section: "image"; the rest: no image). */
  function applyChoices(sections, keys, options = {}) {
    const layouts = Object.fromEntries((keys || []).map((key) => [key, "image"]));

    return applyLayouts(sections, layouts, options);
  }

  CLC.sectionImages = { seoSlug, listSections, applyChoices, applyLayouts };
})((window.CLC = window.CLC || {}));
