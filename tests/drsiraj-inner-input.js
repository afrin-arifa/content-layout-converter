/*
 * Dr. Siraj Inner Page test helpers (DOM pasted on 2026-11-30, "Fungal
 * infection treatment in Bangladesh", tests/fixtures/drsiraj-inner-reference.js).
 *
 * drsirajInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Full width",
 * "Centered", "Steps:" … "End steps", "Columns: 2", "##common-cta##", and
 * "Background: …" where a section leaves the green / plain / hexagon / plain turn.
 *
 * drsirajInnerExpected(ref): the reference with the documented difference
 * (docs/drsiraj-dom.md) applied: an image-left text column is
 * "col-lg-6 mb-5 mb-lg-0 col-xl-7 order-lg-last" (as the hero; one section
 * writes "col-lg-6 order-lg-last mb-5 mb-lg-0 col-xl-7").
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const TURN = ["bg-green", "", "hexagon-bg", ""];
  const NAMES = { "bg-green": "green", "": "plain", "hexagon-bg": "hexagon" };

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  /* Put a content line right after the part's first heading. */
  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function pastePart(part, background) {
    const container = part.querySelector(":scope > .container");

    if (part.tagName === "ARTICLE") {
      return paste(container);
    }

    let html;

    if (container.querySelector(".step-card-box")) {
      const head = container.querySelector(".col-lg-11");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const steps = [...container.querySelectorAll(".step-card")].map((card) =>
        `<h${level}>${text(card.querySelector(".title"))}</h${level}>${[...card.querySelectorAll(":scope > p")].map(paste).join("")}`);

      html = `${paste(head)}<p>Steps:</p>${steps.join("")}<p>End steps</p>${buttonLine(container.querySelector(":scope > .text-center.mt-4 a"))}`;
    } else if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      html = `${paste(container.querySelector(".mb-5"))}${boxes.join("")}`;
    } else if (container.querySelector(":scope > .row")) {
      html = paste(container);
    } else if (container.querySelector(":scope > .col-lg-11")) {
      html = afterHeading(paste(container), "<p>Centered</p>");
    } else {
      html = afterHeading(paste(container), "<p>Full width</p>");
    }

    return background == null ? html : afterHeading(html, `<p>Background: ${NAMES[background]}</p>`);
  }

  root.drsirajInnerInput = function (ref) {
    const out = [];
    let turn = 0;

    ref.childNodes.forEach((node) => {
      if (node.nodeType !== 1) {
        if (node.textContent.includes("##common-cta##")) {
          out.push("<p>##common-cta##</p>");
        }

        return;
      }

      if (node.tagName === "ARTICLE") {
        out.push(pastePart(node, null));
        return;
      }

      const bg = TURN.find((name) => name && node.classList.contains(name)) || "";
      const expected = TURN[turn % TURN.length];

      if (bg !== expected) {
        turn = TURN.indexOf(bg);
      }

      out.push(pastePart(node, bg !== expected ? bg : null));
      turn += 1;
    });

    return out.join("");
  };

  root.drsirajInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".row > .col-lg-6.order-lg-last").forEach((col) => (col.className = "col-lg-6 mb-5 mb-lg-0 col-xl-7 order-lg-last"));

    return copy;
  };
})(window);
