/*
 * Dr. Salahuddin Inner Page test helpers (DOM pasted on 2026-11-30, "Child
 * constipation treatment in Bangladesh", tests/fixtures/salahuddin-inner-reference.js).
 *
 * salahuddinInnerInput(ref): the DOM turned into pasted content (headings with
 * their span.secondary-color parts bold) plus the content lines the template
 * reads: "Call: label", "Button: <link>", "Full width", "Image left:",
 * "Heading above", "Cards:" … "End cards", "Columns: 2" / "Columns: lg-2",
 * "##common-cta-section##".
 *
 * salahuddinInnerExpected(ref): the reference with the documented differences
 * (docs/salahuddin-dom.md) applied:
 *   1. an image-left text column is "col-lg-6 order-lg-last mb-5 mb-lg-0"
 *      (the "Why choose" section writes "col-lg-6 mb-5 mb-lg-0 order-lg-last");
 *   2. every section button is a.main-btn.mt-4 (one is "main-btn white mt-4").
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const headingOf = (h) => `<${h.tagName.toLowerCase()}>${h.innerHTML.replace(/<span class="secondary-color">/g, "<b>").replace(/<\/span>/g, "</b>").trim()}</${h.tagName.toLowerCase()}>`;

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${text(a)}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return headingOf(node);
    }

    if (t === "p") {
      return `<p>${node.innerHTML}</p>`;
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    return t === "a" ? buttonLine(node) : "";
  }

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function pastePart(part) {
    const container = part.querySelector(":scope > .container");
    const children = [...container.children];

    if (container.querySelector(".info-box")) {
      const boxes = [...container.querySelectorAll(".info-box")].map((box, n, all) =>
        [...box.children].map(paste).join("") + (n === all.length - 1 ? "<p>End cards</p>" : ""));

      return `${paste(children[0])}${paste(children[1])}<p>Cards:</p>${boxes.join("")}${buttonLine(container.querySelector(":scope > .text-center a"))}`;
    }

    if (container.querySelector(".accordion")) {
      const cards = [...container.querySelectorAll(".card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${headingOf(container.querySelector("h2"))}${cards.join("")}`;
    }

    const row = container.querySelector(":scope > .row.align-items-center");

    if (row) {
      const [col, media] = row.children;
      const left = col.classList.contains("order-lg-last") ? "<p>Image left:</p>" : "";
      const above = children[0] !== row ? children[0] : null;
      const body = [...col.children].map(paste).join("");

      return above ? `${headingOf(above)}<p>Heading above</p>${left}${body}${paste(media.querySelector("picture"))}` : afterHeading(body, left) + paste(media.querySelector("picture"));
    }

    return afterHeading(children.map(paste).join(""), "<p>Full width</p>");
  }

  root.salahuddinInnerInput = function (ref) {
    const out = [];

    ref.childNodes.forEach((node) => {
      if (node.nodeType === 1) {
        out.push(pastePart(node));
      } else if (node.textContent.includes("##common-cta-section##")) {
        out.push("<p>##common-cta-section##</p>");
      }
    });

    return out.join("");
  };

  root.salahuddinInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("section .row > .col-lg-6.order-lg-last").forEach((col) => (col.className = "col-lg-6 order-lg-last mb-5 mb-lg-0"));
    copy.querySelectorAll("section a.main-btn.white").forEach((a) => (a.className = "main-btn mt-4"));

    return copy;
  };
})(window);
