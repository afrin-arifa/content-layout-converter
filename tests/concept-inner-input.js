/*
 * Concept Excellence Inner Page test helper.
 *
 * conceptInnerInput(ref): the supplied Inner Page DOM turned into the content
 * a writer pastes (headings, paragraphs, lists, pictures, blockquotes), plus
 * the content lines the template reads:
 *   "Button: <link>"   link button          "Call for details" / "Call: label"  phone button
 *   "Image left:"      image on the left    "Cards:" / "Cards: 4" … "End cards"
 *   "Process:"         the next list is the process list
 *
 * conceptInnerExpected(ref): the reference with the documented difference
 * (docs/concept-excellence-dom.md) applied: image alt text is trimmed by the
 * parser ("Ongoing apartments " -> "Ongoing apartments").
 *
 * Classes are not pasted; card titles that are links are pasted as linked
 * headings (without target / rel, which the paste sanitizer removes).
 */
(function () {
  const tag = (node) => node.tagName.toLowerCase();

  function buttonLine(a) {
    const label = a.firstChild.textContent.trim();

    if (/^tel:/.test(a.getAttribute("href"))) {
      return label === "Call Us: ##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`;
    }

    return `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  /* One DOM node -> pasted HTML. */
  function paste(node) {
    const t = tag(node);

    if (/^h[1-6]$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "p" || (t === "ul" && !node.classList.contains("process-list")) || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      const items = [...node.children].map((li) => {
        const [title, description] = li.querySelectorAll(":scope > div > *");

        return `<li><b>${title.innerHTML}</b> ${description.innerHTML}</li>`;
      });

      return `<p>Process:</p><ol>${items.join("")}</ol>`;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (t === "div" && node.classList.contains("text-center") && node.querySelector(":scope > a")) {
      return buttonLine(node.querySelector("a"));
    }

    return [...node.children].map(paste).join("");
  }

  function cards(row, columns) {
    const boxes = [...row.querySelectorAll(".service-card")];

    return boxes.map((box, index) => {
      const title = box.querySelector(".small-heading");
      const link = title.querySelector("a");
      const titleHtml = link ? `<a href="${link.getAttribute("href")}">${link.textContent.trim()}</a>` : title.innerHTML;

      return [
        `<h3>${titleHtml}</h3>`,
        box.querySelector("picture").outerHTML,
        [...box.querySelectorAll(".service-content > p")].map(paste).join(""),
        index === boxes.length - 1 ? "<p>End cards</p>" : "",
      ].join("");
    }).join("");
  }

  window.conceptInnerInput = function (ref) {
    const out = [];

    [...ref.children].forEach((part) => {
      const container = part.querySelector(":scope > .container");
      const row = container.querySelector(":scope > .row.align-items-center");
      const cardRow = container.querySelector(":scope > .row.justify-content-center");
      const accordion = container.querySelector(":scope > .accordion");

      if (row) {
        const [text, image] = row.children;

        // "Image left:" goes after the section heading (it belongs to that section).
        const pasted = paste(text);

        out.push(text.classList.contains("order-lg-last") ? pasted.replace(/(<\/h[1-6]>)/, "$1<p>Image left:</p>") : pasted, paste(image));
      } else if (cardRow) {
        const columns = cardRow.querySelector(".col-xl-3") ? 4 : 3;

        out.push(paste(container.children[0]), columns === 4 ? "<p>Cards: 4</p>" : "<p>Cards:</p>", cards(cardRow, columns));
        [...container.children].slice(2).forEach((node) => out.push(paste(node)));
      } else if (accordion) {
        out.push(paste(container.children[0]));
        accordion.querySelectorAll(".faq-box").forEach((box) => {
          out.push(`<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3>`, paste(box.querySelector(".faq-body")));
        });
      } else {
        out.push(paste(container));
      }
    });

    return out.join("");
  };

  window.conceptInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("img[alt]").forEach((img) => img.setAttribute("alt", img.getAttribute("alt").trim()));

    return copy;
  };
})();
