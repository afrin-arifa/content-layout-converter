/*
 * Clean pasted clipboard HTML before it enters the editor.
 *
 * Same rules as the original paste handler: remove scripts/styles/embeds,
 * turn bold/italic spans into <b>/<i>, unwrap other spans, convert
 * strong/em to b/i and drop every attribute except a sanitized href and a
 * numeric colspan / rowspan on table cells.
 *
 * Images keep what identifies them (otherwise a pasted image is lost at
 * paste time): <img> src (sanitized), alt, numeric width / height and
 * loading="lazy|eager"; <source> srcset (sanitized), media and an image/*
 * type. Event handlers and every other attribute are still dropped.
 * Parsing happens in an inert document, so clipboard markup such as
 * <img src=x onerror=...> cannot run while it is being cleaned.
 *
 * FAQ accordions copied from a page (FAQ_SELECTORS, e.g.
 * .faq-box > .faq-title + .faq-body) keep what the FAQ needs as data-faq-*
 * markers, since every class is dropped: the question element
 * (data-faq-question; on its heading when the title is in / around one), its
 * initial open state (.faq-title.open / .faq-body.active -> data-faq-open),
 * a Bangla box (.faq-box.bn-font or .faq-box[lang="bn"] -> data-faq-bangla) and the answer
 * (data-faq-answer). The parser turns them into FAQ questions that are never
 * independent sections (core/parser.js). Content without these classes is
 * cleaned exactly as before.
 */
(function (CLC) {
  "use strict";

  const { sanitizeHref, createInertContainer } = CLC.utils;

  function replaceTag(el, tagName) {
    const replacement = el.ownerDocument.createElement(tagName);

    replacement.innerHTML = el.innerHTML;
    el.replaceWith(replacement);
  }

  /* Image attributes kept on <img> / <source>; returns the safe value or null. */
  function imageAttribute(el, name, value) {
    const tag = el.tagName.toLowerCase();
    const v = String(value).trim();

    if (tag === "img") {
      if (name === "src") {
        return sanitizeHref(v) || null;
      }

      if (name === "alt") {
        return value;
      }

      if (name === "width" || name === "height") {
        return /^\d{1,5}$/.test(v) ? v : null;
      }

      if (name === "loading") {
        return /^(lazy|eager)$/i.test(v) ? v.toLowerCase() : null;
      }
    }

    if (tag === "source") {
      if (name === "srcset") {
        return v.split(",").every((candidate) => sanitizeHref(candidate.trim()) === candidate.trim()) ? v : null;
      }

      if (name === "media") {
        return /^[\w\s():.,-]{1,200}$/.test(v) ? v : null;
      }

      if (name === "type") {
        return /^image\/[\w.+-]{1,40}$/i.test(v) ? v : null;
      }
    }

    return null;
  }

  /* Pasted FAQ accordion structure (site-independent: the class names the FAQ DOMs use). */
  const FAQ_SELECTORS = {
    box: ".faq-box",
    question: ".faq-title",
    answer: ".faq-body",
    open: ".open",
    active: ".active",
    bangla: '.bn-font, [lang="bn"]',
  };

  const FAQ_MARKERS = new Set(["data-faq-question", "data-faq-open", "data-faq-bangla", "data-faq-answer"]);
  const HEADINGS = "h1,h2,h3,h4,h5,h6";

  /* Puts the data-faq-* markers on a pasted FAQ (before the classes are dropped). */
  function markFaq(root, sel = FAQ_SELECTORS) {
    root.querySelectorAll(sel.question).forEach((title) => {
      // The marker goes on the heading when the title is in one or holds one.
      const target = title.closest(HEADINGS) || title.querySelector(HEADINGS) || title;
      const box = title.closest(sel.box);
      const answer = box ? box.querySelector(sel.answer) : title.nextElementSibling && title.nextElementSibling.matches(sel.answer) ? title.nextElementSibling : null;

      target.setAttribute("data-faq-question", "");

      if (title.matches(sel.open) || (answer && answer.matches(sel.active))) {
        target.setAttribute("data-faq-open", "");
      }

      if (box && box.matches(sel.bangla)) {
        target.setAttribute("data-faq-bangla", "");
      }
    });

    root.querySelectorAll(sel.answer).forEach((answer) => answer.setAttribute("data-faq-answer", ""));
  }

  function sanitizePastedHtml(rawHtml) {
    const html = String(rawHtml || "")
      .replace(/&nbsp;/gi, " ")
      .replace(/ /g, " ")
      .replace(/​/g, "");

    const temp = createInertContainer(html);

    temp
      .querySelectorAll("script,style,meta,link,iframe,object,embed")
      .forEach((el) => el.remove());

    temp.querySelectorAll("span,font").forEach((el) => {
      const style = (el.getAttribute("style") || "").toLowerCase();

      if (/font-weight\s*:\s*(bold|[6-9]00)/i.test(style)) {
        replaceTag(el, "b");
        return;
      }

      if (/font-style\s*:\s*italic/i.test(style)) {
        replaceTag(el, "i");
        return;
      }

      el.replaceWith(...el.childNodes);
    });

    markFaq(temp);

    temp.querySelectorAll("strong").forEach((el) => replaceTag(el, "b"));
    temp.querySelectorAll("em").forEach((el) => replaceTag(el, "i"));

    temp.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (attr.name === "href") {
          el.setAttribute("href", sanitizeHref(attr.value));
        } else if (
          (attr.name === "colspan" || attr.name === "rowspan") &&
          /^(td|th)$/i.test(el.tagName) &&
          /^\d{1,4}$/.test(attr.value.trim())
        ) {
          // Merged table cells keep their span (digits only).
        } else if (
          /^ol$/i.test(el.tagName) &&
          ((attr.name === "start" && /^-?\d{1,6}$/.test(attr.value.trim())) ||
            (attr.name === "type" && /^[1aAiI]$/.test(attr.value.trim())) ||
            attr.name === "reversed")
        ) {
          // Ordered-list numbering (start / type / reversed) is kept.
        } else if (FAQ_MARKERS.has(attr.name)) {
          el.setAttribute(attr.name, "");  // FAQ markers (markFaq) keep no value.
        } else if (imageAttribute(el, attr.name, attr.value) != null) {
          el.setAttribute(attr.name, imageAttribute(el, attr.name, attr.value));
        } else {
          el.removeAttribute(attr.name);
        }
      });
    });

    return temp.innerHTML;
  }

  CLC.pasteSanitizer = { sanitizePastedHtml, FAQ_SELECTORS, markFaq };
})((window.CLC = window.CLC || {}));
