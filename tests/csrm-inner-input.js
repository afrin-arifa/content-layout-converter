/*
 * CSRM Inner Page test helper.
 *
 * csrmInnerInput(ref): the supplied Inner Page DOM turned into the content a
 * writer pastes (headings, paragraphs, lists, tables, pictures, images,
 * blockquotes), plus the content lines the template reads:
 *   "Button: <link>"   link button        "Call for details" / "Call: label"  phone button
 *   "Cards:" … "End cards"                "Columns: 2"  next list in two columns
 *   "Image left:"      image on the left  "Row:"  blocks before it go above the row
 *   "Centre:"          centred .col-lg-11 block
 *
 * csrmInnerExpected(ref): the reference with the documented differences
 * (docs/csrm-dom.md) applied:
 *   every content section has an image (requested): a section without one
 *      in the DOM becomes the DOM's image row with /images/{heading-slug}.webp
 *      (690×450 lazy, alt = heading) – the centred section included.
 */
(function () {

  function buttonLine(a) {
    const label = a.firstChild.textContent.trim();

    if (/^tel:/.test(a.getAttribute("href"))) {
      return label === "Contact Us Today: ##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`;
    }

    return `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<ul>${node.innerHTML}</ul>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (t === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    // A wrapper whose only child is the button (div.text-center.mt-5 > a.theme-btn).
    if (t === "div" && node.children.length === 1 && node.firstElementChild.matches("a.theme-btn")) {
      return buttonLine(node.querySelector("a"));
    }

    return [...node.children].map(paste).join("");
  }

  function cards(row) {
    const items = [...row.querySelectorAll(".common-item")];

    return items.map((item, index) => [
      item.querySelector(".title").innerHTML.trim(),
      item.querySelector(".common-feature > a > img").outerHTML,
      [...item.querySelectorAll(".common-content > p")].map(paste).join(""),
      index === items.length - 1 ? "<p>End cards</p>" : "",
    ].join("")).join("");
  }

  window.csrmInnerInput = function (ref) {
    const out = [];

    [...ref.children].forEach((part) => {
      const container = part.querySelector(":scope > .container");
      const row = container.querySelector(":scope > .row.align-items-center");
      const cardRow = container.querySelector(":scope > .row.justify-content-center");
      const accordion = container.querySelector(":scope > .accordion");
      const centred = container.querySelector(":scope > .col-lg-11.text-center:not(.mb-5)");

      if (accordion) {
        out.push(paste(container.children[0]));
        accordion.querySelectorAll(".faq-box").forEach((box) => {
          out.push(`<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3>`, paste(box.querySelector(".faq-body")));
        });
      } else if (cardRow) {
        const [head, intro] = container.children;

        out.push(paste(head), paste(intro), "<p>Cards:</p>", cards(cardRow));
        [...container.children].slice(3).forEach((node) => out.push(paste(node)));
      } else if (row) {
        const [text, image] = row.children;
        const above = [...container.children].slice(0, [...container.children].indexOf(row));
        const left = text.classList.contains("order-lg-last") ? "<p>Image left:</p>" : "";

        if (above.length) {
          out.push(above.map(paste).join(""), "<p>Row:</p>", left, paste(text), paste(image));
        } else {
          out.push(paste(text).replace(/(<\/h[1-6]>)/, `$1${left}`), paste(image));
        }
      } else if (centred) {
        out.push(paste(centred).replace(/(<\/h[1-6]>)/, "$1<p>Centre:</p>"));
      } else {
        out.push(paste(container));
      }
    });

    return out.join("");
  };

  window.csrmInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(":scope > section").forEach((section) => {
      if (section.querySelector("img, .accordion")) {
        return;
      }

      const container = section.querySelector(":scope > .container");
      const centred = container.querySelector(":scope > .col-lg-11.text-center");
      const nodes = [...(centred || container).children];
      const title = nodes.find((n) => /^H[1-6]$/.test(n.tagName)).textContent.trim();
      const slug = CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "));
      const row = document.createElement("div");

      row.className = "row align-items-center";
      row.innerHTML = '<div class="col-lg-6 mb-5 mb-lg-0"></div><div class="col-lg-6"><picture>' +
        `<source media="(max-width: 440px)" srcset="/images/${slug}-sm.webp">` +
        `<img src="/images/${slug}.webp" alt="${title}" width="690" height="450" loading="lazy"></picture></div>`;
      nodes.forEach((n) => row.firstElementChild.appendChild(n));
      container.replaceChildren(row);
    });

    return copy;
  };
})();
