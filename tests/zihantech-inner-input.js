/*
 * Zihan Tech Inner Page test helpers.
 *
 * zihantechInnerInput(ref): the Inner Page DOM turned into the content a
 * writer pastes (headings, paragraphs, lists, tables, pictures), plus the
 * content lines the template reads:
 *   "Columns: 2" / "Columns: lg-2"   "Button: <link>"   "Call: label"
 *   "Cards:" … "End cards"           "CTA:"
 * The CTA's buttons and thumb are not pasted (they are part of the template).
 *
 * zihantechInnerExpected(ref, config): the DOM with its documented difference
 * applied: every content section has an image – a section without one in
 * the DOM gets the DOM's image row with its configured picture, on the side
 * innerPage.sectionStyles gives it (its h2 then has no class, as in the
 * DOM's image rows). Pasted alt text is trimmed.
 */
(function () {
  function buttonLine(a) {
    const label = a.textContent.trim();

    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<ul>${node.innerHTML}</ul>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("themeBtn")) {
      return buttonLine(node);
    }

    if (t === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (t === "div" && node.classList.contains("service-card")) {
      return `<h3>${node.querySelector("h3").innerHTML}</h3>${node.querySelector("picture").outerHTML}${[...node.querySelector(".service-text").children].map(paste).join("")}`;
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta-section")) {
      const col = part.querySelector(".col-lg-7");

      return `<h2>${col.querySelector(".large-heading").innerHTML}</h2><p>CTA:</p>${[...col.querySelectorAll(":scope > p")].map(paste).join("")}`;
    }

    if (part.querySelector(".accordion")) {
      return `<h2>${part.querySelector("h2").innerHTML}</h2>${[...part.querySelectorAll(".card")]
        .map((card) => `<h3>${card.querySelector("button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`)
        .join("")}`;
    }

    if (part.querySelector(".service-card")) {
      const head = part.querySelector(".text-center");
      const after = part.querySelector(".text-center.mt-5");

      return `${paste(head)}<p>Cards:</p>${[...part.querySelectorAll(".service-card")].map(paste).join("")}<p>End cards</p>${paste(after)}`;
    }

    // Image row: the text column, then the picture.
    const row = part.querySelector(".row.align-items-center");

    return row ? `${paste(row.children[0])}${paste(row.children[1])}` : paste(part.querySelector(".container"));
  }

  window.zihantechInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  window.zihantechInnerExpected = function (ref, config) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const slug = (text) => text.toLowerCase().replace(/##[^#\s]+##/g, " ").trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    let n = 0;

    copy.querySelectorAll("img[alt]").forEach((img) => img.setAttribute("alt", img.getAttribute("alt").trim()));

    [...copy.children].forEach((part) => {
      if (part.tagName !== "SECTION") {
        return;
      }

      const style = config.sectionStyles[n % config.sectionStyles.length];
      const container = part.querySelector(":scope > .container");

      n += 1;

      if (part.querySelector(".row.align-items-center, .service-card, .accordion")) {
        return;
      }

      const h = container.querySelector("h1, h2, h3, h4, h5, h6");
      const image = config.sectionImages[slug(h.textContent)];

      if (h.tagName === "H2") {
        h.removeAttribute("class");
      }

      const row = doc.createElement("div");
      const text = doc.createElement("div");
      const col = doc.createElement("div");

      row.className = "row align-items-center";
      text.className = `col-lg-6 mb-5 mb-lg-0${style.image === "left" ? " order-lg-last" : ""}`;
      col.className = "col-lg-6";
      col.innerHTML = `<picture><source media="(max-width: 400px)" srcset="${image.srcset}" type="image/webp"><img src="${image.src}" alt="${image.alt}" width="${image.width}" height="${image.height}" loading="lazy"></picture>`;
      text.append(...container.childNodes);
      row.append(text, col);
      container.append(row);
    });

    return copy;
  };
})();
