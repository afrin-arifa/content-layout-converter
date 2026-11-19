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

  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
  };
})((window.CLC = window.CLC || {}));
