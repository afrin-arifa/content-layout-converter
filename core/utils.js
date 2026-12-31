/*
 * Shared, website-independent helpers.
 *
 * Everything lives on the single `window.CLC` namespace so the app does not
 * leak globals. Plain <script> files (no modules) keep the tool working when
 * index.html is opened straight from disk (file://).
 */
(function (CLC) {
  "use strict";

  /*
   * A separate, inert HTML document. Markup parsed into elements owned by
   * this document never loads images or runs inline event handlers
   * (e.g. <img src=x onerror=...>), unlike a detached <div> created from the
   * main `document`.
   */
  let inertDocument = null;

  function getInertDocument() {
    if (!inertDocument) {
      inertDocument = document.implementation.createHTMLDocument("");
    }

    return inertDocument;
  }

  function createInertContainer(html) {
    const container = getInertDocument().createElement("div");

    container.innerHTML = String(html || "");

    return container;
  }

  function cleanText(text) {
    return String(text || "")
      .replace(/ /g, " ")
      .replace(/​/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function sanitizeHref(href) {
    if (!href) {
      return "";
    }

    const value = String(href).trim();

    if (!value) {
      return "";
    }

    // Browsers ignore control characters and whitespace inside a URL scheme
    // ("java\tscript:"), so strip them before checking the scheme.
    const scheme = value.replace(/[\u0000- \u007f]/g, "");

    if (
      /^javascript:/i.test(scheme) ||
      /^vbscript:/i.test(scheme) ||
      /^data:/i.test(scheme)
    ) {
      return "";
    }

    return value;
  }

  const UNSAFE_ELEMENTS = "script,style,template,iframe,frame,object,embed,base,meta,link,form";
  const URL_ATTRIBUTES = ["href", "src", "action", "formaction", "xlink:href", "srcset", "background"];
  const GROUPED_NUMBER = /[\p{Nd}]{1,3}(?:[,.][\p{Nd}]{2,3})+/u;

  /*
   * Removes markup that could run script from an (inert) container, in
   * place: active elements, on* event-handler attributes, and javascript: /
   * vbscript: / data: URLs (via sanitizeHref). Everything else is kept.
   */
  function neutralizeUnsafe(root) {
    root.querySelectorAll(UNSAFE_ELEMENTS).forEach((el) => el.remove());

    root.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();

        if (name.startsWith("on")) {
          el.removeAttribute(attr.name);
        } else if (URL_ATTRIBUTES.includes(name) && sanitizeHref(attr.value) !== String(attr.value).trim()) {
          el.setAttribute(attr.name, "");
        }
      });
    });

    return root;
  }

  /* "<b>Plan</b> <strong>A</strong>" -> "Plan A": bold tags unwrapped, text and
   * other formatting (links, italics) kept. Used for table header cells,
   * which are bold already. */
  function unwrapBold(html) {
    const temp = createInertContainer(String(html || ""));

    temp.querySelectorAll("b, strong").forEach((el) => el.replaceWith(...el.childNodes));

    return temp.innerHTML;
  }

  /* HTML string -> same HTML with unsafe markup removed (see neutralizeUnsafe). */
  function stripUnsafeHtml(html) {
    return neutralizeUnsafe(createInertContainer(String(html || ""))).innerHTML;
  }

  /* "<p>a</p><p>b</p>" -> "a b": paragraph breaks become a space, so words
   * from separate paragraphs (in a list item or table cell) don't merge. */
  function unwrapParagraphs(html) {
    return String(html || "")
      .replace(/<\/p>\s*<p[^>]*>/gi, " ")
      .replace(/<p[^>]*>/gi, "")
      .replace(/<\/p>/gi, "");
  }

  function cleanInlineHtml(html) {
    const temp = createInertContainer(
      String(html || "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<p[^>]*>/gi, "")
        .replace(/<\/p>/gi, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/ /g, " ")
        .replace(/​/g, "")
        .trim(),
    );

    temp.querySelectorAll("a").forEach((anchor) => {
      anchor.querySelectorAll("b, strong").forEach((bold) => {
        bold.replaceWith(...bold.childNodes);
      });
    });

    temp.querySelectorAll("b, strong, i, em").forEach((el) => {
      if (!el.textContent.trim()) {
        el.remove();
      }
    });

    neutralizeUnsafe(temp);

    return temp.innerHTML.trim();
  }

  const INLINE_TAGS = new Set(["b", "strong", "i", "em", "u", "a", "sup", "sub"]);
  const DROP_TAGS = "script,style,template,iframe,object,embed,svg,math,img,video,audio,picture,source";

  /*
   * Inline-only HTML for headings: keeps b/strong/i/em/u/a/sup/sub, unwraps
   * every other element, removes embedded/active elements entirely, and drops
   * every attribute except a sanitized href on <a>. Parsed inertly.
   */
  function sanitizeInlineHtml(html) {
    const temp = createInertContainer(String(html || ""));

    temp.querySelectorAll(DROP_TAGS).forEach((el) => el.remove());

    [...temp.querySelectorAll("*")].reverse().forEach((el) => {
      const tag = el.tagName.toLowerCase();

      if (!INLINE_TAGS.has(tag)) {
        el.replaceWith(...el.childNodes);
        return;
      }

      [...el.attributes].forEach((attr) => {
        if (tag === "a" && attr.name === "href") {
          el.setAttribute("href", sanitizeHref(attr.value));
        } else {
          el.removeAttribute(attr.name);
        }
      });
    });

    return temp.innerHTML.trim();
  }

  /*
   * One bold clipboard element may cover an entire comma-separated list.
   * Split it into one <b> per item while keeping commas and conjunctions
   * between items as plain text:
   *   <b>Hajj registration, travel preparation, accommodation, transport, and pilgrim guidance</b>
   * -> <b>Hajj registration</b>, <b>travel preparation</b>, ...
   */
  function splitCombinedBoldLists(root) {
    [...root.querySelectorAll("b, strong")].reverse().forEach((bold) => {
      if (bold.querySelector("a,b,strong,i,em,u,sup,sub")) {
        return;
      }

      const text = cleanText(bold.textContent);

      // Commas inside prices, currency amounts and long numbers are punctuation,
      // not list separators.
      if (GROUPED_NUMBER.test(text)) {
        return;
      }

      const parts = text.split(/\s*,\s*/).map((part) => cleanText(part)).filter(Boolean);

      if (parts.length < 3) {
        return;
      }

      let conjunction = "";
      const final = parts[parts.length - 1].match(/^(and|or|and\/or)\s+(.+)$/i);
      const banglaFinal = parts[parts.length - 1].match(/^(এবং|ও)\s+(.+)$/);

      if (final) {
        conjunction = final[1];
        parts[parts.length - 1] = final[2];
      } else if (banglaFinal) {
        conjunction = banglaFinal[1];
        parts[parts.length - 1] = banglaFinal[2];
      }

      const doc = bold.ownerDocument;
      const fragment = doc.createDocumentFragment();

      parts.forEach((part, index) => {
        if (index > 0) {
          const conjunctionBefore = index === parts.length - 1 && conjunction ? `, ${conjunction} ` : ", ";

          fragment.append(doc.createTextNode(conjunctionBefore));
        }

        const item = doc.createElement("b");

        item.textContent = part;
        fragment.append(item);
      });

      bold.replaceWith(fragment);
    });
  }

  function splitCombinedBoldListHtml(html) {
    return String(html || "").replace(/<(b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)\s*>/gi, (whole, tag, inner) => {
      if (/<[^>]+>/.test(inner)) {
        return whole;
      }

      const text = cleanText(inner
        .replace(/&nbsp;|&#160;|&#xa0;/gi, " ")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">"));

      if (GROUPED_NUMBER.test(text)) {
        return whole;
      }

      const parts = text.split(/\s*,\s*/).map((part) => cleanText(part)).filter(Boolean);

      if (parts.length < 3) {
        return whole;
      }

      let conjunction = "";
      const final = parts[parts.length - 1].match(/^(and|or|and\/or)\s+(.+)$/i);
      const banglaFinal = parts[parts.length - 1].match(/^(এবং|ও)\s+(.+)$/);

      if (final) {
        conjunction = final[1];
        parts[parts.length - 1] = final[2];
      } else if (banglaFinal) {
        conjunction = banglaFinal[1];
        parts[parts.length - 1] = banglaFinal[2];
      }

      return parts.map((part, index) => {
        if (index === 0) {
          return `<b>${part}</b>`;
        }

        const separator = index === parts.length - 1 && conjunction ? `, ${conjunction} ` : ", ";

        return `${separator}<b>${part}</b>`;
      }).join("");
    });
  }

  function strongTags(html) {
    return String(html || "").replace(/<(\/?)b(?=[\s>])/gi, "<$1strong");
  }

  /*
   * "Design & Build" -> "design-and-build" (existing image filename rule). Bangla text gets
   * an English name (core/bangla-slug.js): "রান্নাঘরের খরচ" -> "kitchen-cost", so a Bangla
   * heading never gives an empty file name ("/images/.webp").
   */
  function createImageSlug(text) {
    const value = String(text || "");

    if (/[ঀ-৿]/.test(value) && CLC.banglaSlug) {
      const named = CLC.banglaSlug(value);

      if (named) {
        return named;
      }
    }

    return value
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /*
   * Escape plain text (e.g. heading text taken from textContent) for use
   * inside an element. "&" is intentionally left alone so existing output
   * such as "Design & Build" is unchanged; only characters that could open a
   * tag are escaped.
   */
  function escapeText(text) {
    return String(text == null ? "" : text)
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* Escape plain text for use inside a double-quoted attribute value. */
  function escapeAttr(text) {
    return escapeText(text).replace(/"/g, "&quot;");
  }

  /* Prefix every line of a (possibly multi-line) string. */
  function indentLines(text, indent) {
    return String(text)
      .split("\n")
      .map((line) => `${indent}${line}`)
      .join("\n");
  }

  /* Any Bengali (Bangla) character. */
  const BENGALI = /[ঀ-৿]/;

  /* A section's heading as inline HTML (escaped plain title when it has none). */
  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  /*
   * Image slug from a heading: "" for a Bangla heading (no usable slug), and
   * ##placeholders## are left out ("Visa ##city##" -> "visa").
   */
  function headingSlug(title) {
    return BENGALI.test(title) ? "" : createImageSlug(String(title).replace(/##[^#\s]+##/g, " "));
  }

  CLC.utils = {
    BENGALI,
    titleHtml,
    headingSlug,
    createInertContainer,
    cleanText,
    sanitizeHref,
    cleanInlineHtml,
    sanitizeInlineHtml,
    neutralizeUnsafe,
    stripUnsafeHtml,
    unwrapParagraphs,
    unwrapBold,
    splitCombinedBoldLists,
    splitCombinedBoldListHtml,
    strongTags,
    createImageSlug,
    escapeText,
    escapeAttr,
    indentLines,
  };
})((window.CLC = window.CLC || {}));
