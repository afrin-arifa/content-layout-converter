/*
 * Step runs: process steps written as plain lines, without headings (no markup here).
 *
 * Writers often paste a process section with no heading tags at all:
 *
 *   Our restaurant interior design process        <- the section heading (a plain line)
 *   We start by understanding your concept…       <- its intro
 *   Step 01.                                      <- a step number line …
 *   Initial discussion                            <- … its title (or on the same line: "Step 01. Initial discussion")
 *   We discuss the restaurant type, …             <- its text
 *   Step 02.
 *   …
 *
 * expandSections(sections, { open, close }) turns every such run (two or more
 * "Step N" lines in one section) into the site's process card lines: the
 * section keeps what comes before the first step + `open`, and each step
 * becomes a deeper heading (its title) with its text; `close` goes after the
 * last step's text, followed by any buttons / lines after it. The step numbers
 * are dropped (the process card designs number nothing or count on their own).
 *
 * The run's heading, when it was pasted as a plain line: the last short line
 * (no full stop at its end) before the first step with only its intro between.
 * In text before any heading it becomes that section's heading (h2); after
 * another section's text it starts a section of its own (that section's level,
 * at least h2), so the run does not end up inside the section before it.
 *
 * Anything without a run is left as it is.
 */
(function (CLC) {
  "use strict";

  const STEP = /^step\s*[-–#]?\s*0*(\d{1,2})\s*[.:)\-–]?\s*(.*)$/i;
  const marker = (text) => ({ type: "paragraph", html: text, button: null, quote: false });
  const textOf = (block) => CLC.utils.cleanText(CLC.utils.createInertContainer(block.html || "").textContent || "");
  const isParagraph = (block) => block.type === "paragraph" && !block.button && !block.quote;
  const stepOf = (block) => (isParagraph(block) ? textOf(block).match(STEP) : null);
  // A content line ("Full width", "Image left", "Cards:" …), never a heading.
  const isControl = (block) => {
    const text = textOf(block);

    return /:\s*$/.test(text) || (CLC.conventions && CLC.conventions.isControlLine ? CLC.conventions.isControlLine(block) : false) || /^(full width|image (left|right)|cta|end [a-z ]+)$/i.test(text);
  };
  const isTitleLine = (text) => text !== "" && text.split(/\s+/).length <= 12 && !/[.!?]$/.test(text);

  function heading(level, text, html) {
    return {
      tag: `h${level}`,
      level,
      title: text,
      titleHtml: html,
      titleBoldHtml: html,
      slug: CLC.utils.createImageSlug(text),
      isIntro: false,
      children: [],
    };
  }

  /* One section -> [section] or [section + open, step cards…]. */
  function expandSection(section, options) {
    const blocks = section.blocks || [];
    const starts = blocks.map((block, index) => (stepOf(block) ? index : -1)).filter((index) => index >= 0);

    if (starts.length < 2) {
      return [section];
    }

    let own = section;
    let before = blocks.slice(0, starts[0]);
    let kept = null;
    // The run's own heading line: the last short line before the first step with only
    // plain text (its intro) between them.
    let t = before.length - 1;

    while (t >= 0 && isParagraph(before[t]) && !isTitleLine(textOf(before[t]))) {
      t -= 1;
    }

    const line = t >= 0 && isParagraph(before[t]) && !isControl(before[t]) ? before[t] : null;

    if (section.isIntro || !section.title) {
      // No heading: the short first line becomes it.
      if (!line || t !== 0) {
        return [section];
      }

      own = { ...section, ...heading(2, textOf(line), line.html) };
      before = before.slice(1);
    } else if (line && t > 0) {
      // Pasted without a heading after another section's text: a section of its own.
      kept = { ...section, blocks: before.slice(0, t) };
      own = { ...heading(Math.max(section.level || 2, 2), textOf(line), line.html), blocks: [] };
      before = before.slice(t + 1);
    }

    const level = Math.min((own.level || 2) + 1, 6);
    const cards = starts.map((start, n) => {
      const end = n + 1 < starts.length ? starts[n + 1] : blocks.length;
      const inline = stepOf(blocks[start])[2].trim();
      let body = blocks.slice(start + 1, end);
      let title = inline;
      let titleHtml = CLC.utils.escapeText(inline);

      if (!title && body[0] && isParagraph(body[0])) {
        title = textOf(body[0]);
        titleHtml = body[0].html;
        body = body.slice(1);
      }

      return { ...heading(level, title || `Step ${n + 1}`, titleHtml || `Step ${n + 1}`), blocks: body };
    });

    // The last step keeps its text; buttons / content lines after it go below the cards.
    const last = cards[cards.length - 1];
    const cut = last.blocks.findIndex((block) => !isParagraph(block) || /^[a-z][a-z ]{0,30}:/i.test(textOf(block)));
    const at = cut < 0 ? last.blocks.length : Math.max(cut, 1);

    last.blocks = [...last.blocks.slice(0, at), marker(options.close), ...last.blocks.slice(at)];

    return [...(kept ? [kept] : []), { ...own, blocks: [...before, marker(options.open)] }, ...cards];
  }

  function expandSections(sections, options) {
    if (!options || !options.open || !options.close) {
      return sections;
    }

    return sections.flatMap((section) => expandSection(section, options));
  }

  CLC.stepRuns = { expandSections };
})((window.CLC = window.CLC || {}));
