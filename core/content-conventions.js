/*
 * Content conventions: paragraphs written in a special form that website
 * templates may read. Website-independent; contains no markup.
 *
 *   "Image: slug | alt text"   -> an image (imageFromBlock)
 *   "<Keyword>: a | b | ..."   -> generic keyword line (keywordLine)
 *
 * The parser and normalizer don't interpret these lines (Website A shows
 * them as normal paragraphs); only templates that support a convention use it.
 */
(function (CLC) {
  "use strict";

  const { cleanText, createImageSlug, createInertContainer } = CLC.utils;

  function blockText(block) {
    return block && block.type === "paragraph" ? cleanText(createInertContainer(block.html).textContent || "") : "";
  }

  /*
   * "Keyword: a | b" -> ["a", "b"] (trimmed parts), or null when the
   * paragraph doesn't start with that keyword.
   */
  function keywordLine(block, keyword) {
    const text = blockText(block);
    const match = text.match(new RegExp(`^${keyword}\\s*:\\s*(.*)$`, "i"));

    return match ? match[1].split("|").map((part) => part.trim()) : null;
  }

  /*
   * A paragraph "Image: slug | alt text" names an image.
   *   "Image: ear-pain-guide | কানের ব্যথা"  -> slug "ear-pain-guide", alt "কানের ব্যথা"
   *   "Image: Ear Pain Guide"               -> slug "ear-pain-guide", alt "Ear Pain Guide"
   * The slug always goes through createImageSlug, so it can't break out of
   * the src attribute. Returns null for any other block.
   */
  function imageFromBlock(block, keyword = "image") {
    const parts = keywordLine(block, keyword);

    if (!parts) {
      return null;
    }

    const [first, ...rest] = parts;

    return { slug: createImageSlug(first), alt: rest.length ? rest.join(" | ") : first };
  }

  /* The first "Image:" block of a list of blocks, else the fallback. */
  function pickImage(blocks, fallback, keyword = "image") {
    for (const block of blocks) {
      const image = imageFromBlock(block, keyword);

      if (image) {
        return image;
      }
    }

    return fallback;
  }

  function withoutImages(blocks, keyword = "image") {
    return blocks.filter((block) => !imageFromBlock(block, keyword));
  }

  function hasButton(blocks) {
    return blocks.some((block) => block.type === "paragraph" && block.button);
  }

  /* "Call for details" (a button paragraph that is the phone CTA). */
  function isPhoneButton(block) {
    return blockText(block).toLowerCase() === "call for details";
  }

  /* ---------- Shared content-line tests used by website partials ---------- */

  /* A paragraph's plain text, lowercased ("" for any other block). */
  const lowerText = (block) => blockText(block).toLowerCase();

  /* "Call: label" -> "label" (a phone button with that label); else null. */
  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  /*
   * The phone CTA: "Call for details", a "Call: label" line, a "Button:"
   * paragraph whose link is tel:, or a "Button: Call …" line with no link
   * ("Button: Call for Service"). (isPhoneButton only matches the first.)
   */
  function isPhone(block) {
    return (
      lowerText(block) === "call for details" ||
      callLabel(block) != null ||
      Boolean(block.button && /^tel:/i.test(block.button.href || "")) ||
      Boolean(block.button && !block.button.href && /^call\b/i.test(block.button.label || ""))
    );
  }

  /* A paragraph rendered as a button (link or phone). */
  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));

  /* A quote (pasted <blockquote>) or a paragraph starting "Note:". */
  const isNote = (block) => block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));

  /* A pasted image or an "Image:" line. */
  const isImage = (block) => block.type === "image" || (block.type === "paragraph" && Boolean(imageFromBlock(block)));

  /*
   * "Full width" / "No image": a section without an image (the line the app adds for a
   * section left unticked, core/section-images.js; websites that otherwise give every
   * section an image read it).
   */
  const isNoImageLine = (block) => /^(?:full width|no image)$/.test(lowerText(block));

  /* A "Columns: 2" line. */
  const isColumnsLine = (block) => /^columns\s*:\s*2$/.test(lowerText(block));

  /* isLine("cards") -> a test for a paragraph that reads "Cards" or "Cards:" (word is lowercase). */
  const isLine = (word) => (block) => block.type === "paragraph" && new RegExp(`^${word}\\s*:?$`).test(lowerText(block));

  /* "Image: slug | alt" (image right) or "Image left: slug | alt" -> { slug, alt, left }; else null. */
  function imageLine(block) {
    const right = imageFromBlock(block);

    if (right) {
      return { ...right, left: false };
    }

    const left = imageFromBlock(block, "image left");

    return left ? { ...left, left: true } : null;
  }

  const escapeRe =(text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /*
   * A paragraph starting "Note:" / "Important:" (the given labels, any case)
   * -> { label: "Note:" (as written), html: the rest (inline HTML kept) },
   * else null. The label may be pasted bold: "<b>Note:</b> …", "<strong>Note</strong>: …".
   */
  function noteFromBlock(block, labels = ["Note", "Important"]) {
    if (!block || block.type !== "paragraph" || block.button) {
      return null;
    }

    const words = labels.map(escapeRe).join("|");
    const text = blockText(block).match(new RegExp(`^(${words})\\s*:\\s*\\S`, "i"));

    if (!text) {
      return null;
    }

    const lead = new RegExp(`^\\s*(?:<(b|strong)>\\s*)?(?:${words})\\s*:?\\s*(?:</(?:b|strong)>)?\\s*:?\\s*`, "i");
    const match = block.html.match(lead);

    return { label: `${text[1]}:`, html: match ? block.html.slice(match[0].length) : block.html };
  }

  CLC.conventions = {
    blockText,
    noteFromBlock,
    keywordLine,
    imageFromBlock,
    pickImage,
    withoutImages,
    hasButton,
    isPhoneButton,
    lowerText,
    callLabel,
    isPhone,
    isButton,
    isNote,
    isImage,
    isColumnsLine,
    isNoImageLine,
    isLine,
    imageLine,
  };
})((window.CLC = window.CLC || {}));
