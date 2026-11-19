/*
 * Saif Hajj Umrah Inner Page test helpers.
 *
 * saifInnerInput(ref): the Inner Page DOM turned into the content a writer
 * pastes (headings, paragraphs, lists, pictures), plus the content lines the
 * template reads:
 *   "Button: <link>"   "Call: label"
 *   "Split:" … "Next column" … "End split"   the two-column document lists
 *   "Steps:"   the ul.process-list steps, each pasted as an <h4> + text
 *
 * saifInnerExpected(ref, config): the DOM with its documented difference
 * applied: every content section has an image – a section without one in the
 * DOM gets the DOM's image row with its configured picture, on the side
 * innerPage.sectionStyles gives it.
 */
(function () {
  function buttonLine(a) {
    const label = a.textContent.replace(/\s+/g, " ").trim();

    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" && node.classList.contains("process-list")) {
      return `<p>Steps:</p>${[...node.children].map((li) => {
        const box = li.querySelector(":scope > div");

        return `<h4>${box.firstElementChild.innerHTML}</h4>${[...box.children].slice(1).map(paste).join("")}`;
      }).join("")}`;
    }

    if (t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("main-btn")) {
      return buttonLine(node);
    }

    if (t === "div" && node.classList.contains("row")) {
      return `<p>Split:</p>${[...node.children].map((col) => [...col.children].map(paste).join("")).join("<p>Next column</p>")}<p>End split</p>`;
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.querySelector(".accordion")) {
      return `${paste(part.querySelector(".text-center"))}${[...part.querySelectorAll(".card")]
        .map((card) => `<h3>${card.querySelector("button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`)
        .join("")}`;
    }

    const container = part.querySelector(":scope > .container");
    const row = part.querySelector("picture") && container.querySelector(":scope > .row.align-items-center");

    // Image row: the text column, then the picture.
    return row ? `${[...row.children[0].children].map(paste).join("")}${paste(row.children[1])}` : [...container.children].map(paste).join("");
  }

  window.saifInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  window.saifInnerExpected = function (ref, config) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const slug = (text) => text.toLowerCase().replace(/##[^#\s]+##/g, " ").trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    let n = 0;

    [...copy.children].forEach((part) => {
      if (part.tagName !== "SECTION") {
        return;
      }

      const style = config.sectionStyles[n % config.sectionStyles.length];
      const container = part.querySelector(":scope > .container");

      n += 1;

      if (part.querySelector("picture, .accordion")) {
        return;
      }

      const image = config.sectionImages[slug(container.querySelector("h1, h2, h3, h4, h5, h6").textContent)];
      const row = doc.createElement("div");
      const text = doc.createElement("div");
      const col = doc.createElement("div");

      row.className = "row align-items-center";
      text.className = `col-lg-6${style.image === "left" ? " order-lg-last" : ""} mb-5 mb-lg-0`;
      col.className = "col-lg-6";
      col.innerHTML = `<picture><source media="(max-width:440px)" srcset="${image.srcset}"><img src="${image.src}" alt="${image.alt}" width="690" height="450" loading="lazy"></picture>`;
      text.append(...container.childNodes);
      row.append(text, col);
      container.append(row);
    });

    return copy;
  };
})();
