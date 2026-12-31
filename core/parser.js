/*
 * Website-independent content parser.
 *
 * Walks the pasted content in document order and produces "raw sections":
 * every heading (H1–H6) opens a new section. Nothing is filtered here; the
 * section grouper decides what to keep and how to nest, so FAQ parsing
 * (every heading = one question) and hierarchical page layouts can share the
 * same parse.
 *
 * Behaviour carried over unchanged from the original parser:
 *  - content before the first heading goes into an "Introduction" (h2) section;
 *  - a paragraph or list item whose text already appeared is skipped
 *    (unless the website opts out for a mode: `parsing.keepRepeatedText`);
 *  - a repeated heading is flagged `isDuplicate`;
 *  - table cell text joins the "already seen" set, so a <p> inside a cell is
 *    not repeated as a paragraph;
 *  - images inside list items are removed.
 *
 * List items: several <p> inside one <li> are joined with a space (v1 joined
 * them with nothing, merging words), and those <p> are not extracted again
 * as separate paragraphs.
 *
 * Images (opt-in per website + mode, config `parsing.keepImages`): every
 * <picture> / <img> becomes an image block { type: "image", src, srcset,
 * media, alt, width, height, loading } in the section where it appears, in
 * document order (an image inside a heading, paragraph or list item follows
 * that element; an image inside a table cell stays in the table). Without
 * the option images are handled exactly as before: not extracted, and an
 * <img> inside a paragraph keeps no attributes (what the paste handler used
 * to leave).
 *
 * Each heading section also carries `titleHtml` (the heading's inline HTML)
 * for templates that keep heading formatting; `title` stays plain text.
 *
 * Option keepBareBlockquotes (opt-in per website + mode): a <blockquote>
 * holding text directly (no <p>, e.g. an Arabic verse copied from a page)
 * becomes a quote paragraph; without the option it is skipped, as before.
 *
 * Pasted FAQ accordions (data-faq-* markers set by core/paste-sanitizer.js
 * from .faq-title / .faq-body): a marked question starts a section flagged
 * `faq: { open, bangla }` – a FAQ question, never an independent section
 * (core/faq-sections.js); a question that is not a heading (e.g. a
 * div.faq-title) is taken as one level below the heading before it; a
 * heading inside a pasted answer stays part of that answer as a paragraph.
 * Content without markers is parsed exactly as before.
 */
(function (CLC) {
  "use strict";

  const { cleanText, cleanInlineHtml, unwrapParagraphs } = CLC.utils;

  const NODE_SELECTOR = "h1,h2,h3,h4,h5,h6,p,ul,ol,table,picture,img,[data-faq-question],blockquote";

  const { sanitizeHref } = CLC.utils;

  /* First URL of a srcset ("a.webp 1x, b.webp 2x" -> "a.webp"), sanitized. */
  function firstSrcsetUrl(srcset) {
    const first = String(srcset || "").split(",")[0].trim().split(/\s+/)[0] || "";

    return sanitizeHref(first);
  }

  /* <picture> or a standalone <img> -> image block (null without a usable src). */
  function imageBlock(node, options = {}) {
    const img = node.tagName.toLowerCase() === "img" ? node : node.querySelector("img");

    if (!img) {
      return null;
    }

    const src = sanitizeHref(img.getAttribute("src"));

    if (!src) {
      return null;
    }

    const source = node.tagName.toLowerCase() === "picture" ? node.querySelector("source[srcset]") : null;
    const digits = (name) => (/^\d{1,5}$/.test(String(img.getAttribute(name) || "").trim()) ? img.getAttribute(name).trim() : "");
    const loading = String(img.getAttribute("loading") || "").trim().toLowerCase();
    const sourceType = source ? String(source.getAttribute("type") || "").trim() : "";

    return {
      type: "image",
      src,
      srcset: source ? firstSrcsetUrl(source.getAttribute("srcset")) : "",
      media: source && /^[\w\s():.,-]{1,200}$/.test(source.getAttribute("media") || "") ? source.getAttribute("media") : "",
      sourceType: /^image\/[\w.+-]{1,40}$/.test(sourceType) ? sourceType : "",
      alt: options.preserveImageAlt ? String(img.getAttribute("alt") || "") : cleanText(img.getAttribute("alt") || ""),
      width: digits("width"),
      height: digits("height"),
      loading: loading === "lazy" || loading === "eager" ? loading : "",
    };
  }

  /* v1 output for an <img> inside a paragraph: no attributes. */
  function bareImages(html) {
    return html.replace(/<img\b[^>]*>/gi, "<img>");
  }

  function parseRawSections(container, options = {}) {
    const sections = [];
    // options.keepRepeatedText: keep a paragraph / list item even if its text
    // already appeared (opt-in per website + mode, config `parsing`). Default:
    // v1 behaviour. Content inside a table cell is always part of the table
    // and never extracted again (see the guard at the top of the loop).
    const isNew = (text) => options.keepRepeatedText || !allPreviousContent.has(text);

    let current = null;
    // The last list node and its block, to merge directly adjacent lists.
    let lastList = null;
    const allPreviousContent = new Set();
    const seenHeadings = new Set();

    // Level of the last heading that is not a FAQ question (for non-heading questions).
    let headingLevel = 2;

    container.querySelectorAll(NODE_SELECTOR).forEach((node) => {
      const tag = node.tagName.toLowerCase();
      const isHeading = /^h[1-6]$/.test(tag);

      // Everything inside a table cell (paragraphs, lists, headings, images,
      // quotes, a nested table) is part of that table: the table block keeps
      // it, so it is not extracted a second time below the table.
      if (node.parentElement && node.parentElement.closest("td, th")) {
        return;
      }

      // A <blockquote> is read only with the option keepBareBlockquotes, and
      // only when it holds text directly (no <p>): that text becomes one
      // quote paragraph. Its <p> children are read as before (flagged quote).
      if (tag === "blockquote") {
        const html = options.keepBareBlockquotes && !node.querySelector("p, ul, ol, table, h1, h2, h3, h4, h5, h6") ? cleanInlineHtml(node.innerHTML) : "";
        const textOnly = cleanText(node.textContent);

        if (html && current && isNew(textOnly)) {
          const lang = String(node.getAttribute("lang") || "").trim();
          current.content.push({ type: "p", html, quote: true, ...(lang ? { quoteLang: lang } : {}) });
          allPreviousContent.add(textOnly);
        }

        return;
      }
      const faqQuestion = node.hasAttribute("data-faq-question");

      // Content inside a pasted FAQ question is part of its title.
      if (!faqQuestion && node.parentElement && node.parentElement.closest("[data-faq-question]")) {
        return;
      }

      // A heading inside a pasted FAQ answer stays in that answer.
      if (isHeading && !faqQuestion && node.closest("[data-faq-answer]")) {
        const html = cleanInlineHtml(node.innerHTML);
        const textOnly = cleanText(node.textContent);

        if (current && html && isNew(textOnly)) {
          current.content.push({ type: "p", html });
          allPreviousContent.add(textOnly);
        }

        return;
      }

      if (isHeading || faqQuestion) {
        if (current) {
          sections.push(current);
        }

        const headingTitle = cleanText(node.textContent);
        const level = isHeading ? Number(tag.charAt(1)) : Math.min(headingLevel + 1, 6);

        current = {
          tag: isHeading ? tag : `h${level}`,
          level,
          title: headingTitle,
          titleHtml: cleanInlineHtml(node.innerHTML),
          content: [],
          isDuplicate: seenHeadings.has(headingTitle),
          isIntro: false,
        };

        if (faqQuestion) {
          current.faq = { open: node.hasAttribute("data-faq-open"), bangla: node.hasAttribute("data-faq-bangla") };
        } else {
          headingLevel = level;
        }

        seenHeadings.add(headingTitle);

        return;
      }

      if (!current) {
        current = {
          tag: "h2",
          level: 2,
          title: "Introduction",
          content: [],
          isDuplicate: false,
          isIntro: true,
        };
      }

      // A <p> inside a list item is part of that item, not a paragraph.
      if (tag === "p" && node.parentElement && node.parentElement.closest("li")) {
        return;
      }

      if (tag === "picture" || tag === "img") {
        // Images: extracted only with the option; an <img> inside a <picture>
        // is part of it, and an image inside a table cell stays in the table.
        if (!options.keepImages || (tag === "img" && node.closest("picture")) || node.closest("td, th")) {
          return;
        }

        const block = imageBlock(node, options);

        if (block) {
          if (!current) {
            current = { tag: "h2", level: 2, title: "Introduction", content: [], isDuplicate: false, isIntro: true };
          }

          current.content.push(block);
        }

        return;
      }

      if (tag === "p") {
        // With keepImages the paragraph's images become their own blocks.
        const innerHtml = options.keepImages ? node.innerHTML.replace(/<img\b[^>]*>/gi, "") : node.innerHTML;
        const cleanedHtml = options.keepImages ? cleanInlineHtml(innerHtml) : bareImages(cleanInlineHtml(innerHtml));
        const textOnly = cleanText(node.textContent);

        if (cleanedHtml && isNew(textOnly)) {
          // A paragraph inside a pasted <blockquote> is flagged, so templates
          // with a note/quote component can use it (others ignore the flag).
          const closestQuote = node.closest("blockquote");
          const lang = closestQuote ? String(closestQuote.getAttribute("lang") || "").trim() : "";
          current.content.push(closestQuote ? { type: "p", html: cleanedHtml, quote: true, ...(lang ? { quoteLang: lang } : {}) } : { type: "p", html: cleanedHtml });

          allPreviousContent.add(textOnly);
        }
      }

      // A list nested inside a list item is part of that item's HTML (kept
      // there, nested); it is not extracted again as a list of its own.
      if ((tag === "ul" || tag === "ol") && options.skipNestedLists && node.parentElement && node.parentElement.closest("li")) {
        return;
      }

      if (tag === "ul" || tag === "ol") {
        const items = [];

        node.querySelectorAll(":scope > li").forEach((li) => {
          let item = li.innerHTML;
          const breaks = [];

          item = item.replace(/<img[^>]*>/gi, "");
          item = unwrapParagraphs(item);

          if (options.keepListBreaks) {
            item = item.replace(/<br\s*\/?>/gi, () => {
              const marker = `__CLC_LIST_BREAK_${breaks.length}__`;

              breaks.push(marker);

              return marker;
            });
          }

          item = cleanInlineHtml(item);

          breaks.forEach((marker) => {
            item = item.replace(marker, "<br>");
          });

          const textOnly = cleanText(li.textContent);

          if (textOnly && isNew(textOnly)) {
            items.push(item);

            allPreviousContent.add(textOnly);
          }
        });

        const previous = current.content[current.content.length - 1];
        const liCount = node.querySelectorAll(":scope > li").length;

        if (options.mergeAdjacentLists !== false && lastList && previous === lastList.block && continuesList(lastList.node, node, lastList)) {
          // Consecutive lists of the same tag, class and attributes (e.g. one
          // <li> per <ul>/<ol>, as some editors paste) are one list: items
          // appended in order, the first list's attributes kept.
          previous.items.push(...items);
          lastList.node = node;
          lastList.next += liCount;
        } else if (items.length) {
          const block = { type: "list", tag, items };

          // <ol> numbering (start / type / reversed) is kept on the block.
          if (tag === "ol" && options.keepListNumbering !== false) {
            const numbering = {};

            NUMBERING.forEach((name) => {
              if (node.hasAttribute(name)) {
                numbering[name] = name === "reversed" ? "" : node.getAttribute(name).trim();
              }
            });

            if (numbering.start != null && startOf(node) == null) {
              delete numbering.start;
            }

            if (numbering.type != null && !/^[1aAiI]$/.test(numbering.type)) {
              delete numbering.type;
            }

            if (Object.keys(numbering).length) {
              block.numbering = numbering;
            }
          }

          current.content.push(block);
          lastList = { node, block, next: (startOf(node) || 1) + liCount };
        }
      }

      if (tag === "table") {
        node.querySelectorAll("td, th").forEach((cell) => {
          const cellText = cleanText(cell.textContent);

          if (cellText) {
            allPreviousContent.add(cellText);
          }
        });

        node.querySelectorAll("h3, h4, h5, h6").forEach((heading) => {
          const headingText = cleanText(heading.textContent);

          if (headingText) {
            seenHeadings.add(headingText);
          }
        });

        current.content.push({ type: "table", node: node.cloneNode(true) });
      }
    });

    if (current) {
      sections.push(current);
    }

    return sections;
  }

  /* <ol> numbering attributes kept on the list block (only these reach the output). */
  const NUMBERING = ["start", "type", "reversed"];

  /* Attributes as a comparable map; class as a sorted token list, `start` left out. */
  function listAttributes(el) {
    const map = {};

    [...el.attributes].forEach((attr) => {
      if (attr.name === "class") {
        map.class = attr.value.trim().split(/\s+/).filter(Boolean).sort().join(" ");
      } else if (attr.name !== "start") {
        map[attr.name] = attr.value.trim();
      }
    });

    return JSON.stringify(Object.keys(map).sort().map((key) => [key, map[key]]));
  }

  /* The number the first item of an <ol> gets (its `start`, else 1); null if not a whole number. */
  function startOf(el) {
    if (!el.hasAttribute("start")) {
      return 1;
    }

    const value = el.getAttribute("start").trim();

    return /^-?\d{1,6}$/.test(value) ? Number(value) : null;
  }

  /* Content-free node between lists: whitespace, a comment, <br>, or an empty <p> / <div> / <span>. */
  function isInsignificant(n) {
    if (n.nodeType === 8) {
      return true;
    }

    if (n.nodeType === 3) {
      return !n.textContent.replace(/\u00a0/g, " ").trim();
    }

    if (n.nodeType !== 1) {
      return false;
    }

    if (n.tagName === "BR") {
      return true;
    }

    return /^(P|DIV|SPAN)$/.test(n.tagName) && !n.textContent.replace(/\u00a0/g, " ").trim() && !n.querySelector("img, picture, table, ul, ol, hr, iframe, video");
  }

  /*
   * The outermost plain wrapper (<div>, <p>, <span>) whose only content is
   * this list, e.g. <div><ul>…</ul></div> as some editors paste each list.
   */
  function listBox(list) {
    let box = list;

    while (box.parentElement && /^(DIV|P|SPAN)$/.test(box.parentElement.tagName) && [...box.parentElement.childNodes].every((n) => n === box || isInsignificant(n))) {
      box = box.parentElement;
    }

    return box;
  }

  /*
   * `next` directly continues the list run that ends with `prev`:
   *   - the same tag (the tag decides UL / OL, never the class);
   *   - the same class and the same other attributes (id, type, style,
   *     data-*, aria-* …); conflicting attributes keep the lists separate;
   *   - next to each other: only whitespace, comments, <br> or empty
   *     paragraphs / divs between them (also when each list sits alone in
   *     its own wrapper <div>), and neither nested in the other;
   *   - <ol> only: neither is `reversed`, and a `start` on `next` must be
   *     exactly the number the run continues with (`run.next`), so the
   *     merged numbering is the intended one.
   * Anything between (a paragraph, heading, image, text) keeps them separate.
   */
  function continuesList(prev, next, run) {
    if (prev.tagName !== next.tagName || listAttributes(prev) !== listAttributes(next)) {
      return false;
    }

    if (prev.contains(next) || next.contains(prev) || prev.closest("li") || next.closest("li")) {
      return false;
    }

    const [from, to] = [listBox(prev), listBox(next)];

    if (from.parentNode !== to.parentNode) {
      return false;
    }

    let n = from.nextSibling;

    while (n && n !== to && isInsignificant(n)) {
      n = n.nextSibling;
    }

    if (n !== to) {
      return false;
    }

    if (next.tagName === "OL") {
      if (prev.hasAttribute("reversed") || next.hasAttribute("reversed")) {
        return false;
      }

      if (next.hasAttribute("start") && startOf(next) !== run.next) {
        return false;
      }
    }

    return true;
  }

  /*
   * Parse the editor's content. `html` is the editor's innerHTML and `text`
   * its innerText (used for the plain-text fallback, exactly as before: if no
   * section was found but there is text, each non-empty line becomes a
   * paragraph).
   */
  function parseContent(html, text, options = {}) {
    const container = CLC.utils.createInertContainer(html);

    let rawSections = parseRawSections(container, options);

    if (!hasRenderableSection(rawSections) && container.textContent.trim()) {
      const lines = String(text || "")
        .split(/\n+/)
        .map((line) => cleanText(line))
        .filter(Boolean);

      if (lines.length) {
        const fallback = CLC.utils.createInertContainer(
          lines.map((line) => `<p>${line}</p>`).join(""),
        );

        rawSections = parseRawSections(fallback, options);
      }
    }

    return rawSections;
  }

  /* Same test the original code used: a non-duplicate section with content. */
  function hasRenderableSection(rawSections) {
    return rawSections.some((s) => !s.isDuplicate && s.content.length > 0);
  }

  CLC.parser = {
    parseRawSections,
    parseContent,
    hasRenderableSection,
  };
})((window.CLC = window.CLC || {}));
