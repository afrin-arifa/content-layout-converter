/*
 * Barnomala Inner Page test helpers (the Home interior DOM,
 * tests/fixtures/barnomala-inner-reference.js).
 *
 * barnomalaInnerInput(ref): the supplied Inner Page DOM turned into the
 * content a writer pastes, plus the content lines the template reads:
 *   "Cards:" … "End cards"  "Steps:" … "End steps"  "Highlights:" … "End highlights"
 *   "Columns: lg-2"  "Full width"  "Button: <link>"  "Call: label" / "Call for details"
 * Pictures are not pasted: they come from innerPage.sectionImages.
 *
 * barnomalaInnerExpected(ref): the reference with the documented differences
 * (docs/barnomala-interior-dom.md → Inner Page) applied:
 *   1. every image section has the same row: the DOM's cost section
 *      (.container, .col-lg-6.order-lg-last.mb-5.mb-lg-0 + .col-lg-6.mb-5.mb-lg-0 >
 *      .image-block.mb-4); the first one's "design-2" / ".container.mb-5.pb-5" are not
 *      reproduced;
 *   2. every cards section is section.service-sec (the second one lacked the class);
 *   3. source media "(max-width:440px)" gets its space.
 */
(function () {
  function buttonLines(a) {
    const label = a.textContent.replace(/\s+/g, " ").trim();

    if (/^tel:/.test(a.getAttribute("href"))) {
      return label === "Call for Service: ##phone##" || label === "##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/:?\s*##phone##$/, "")}</p>`;
    }

    return `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "table") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<p>Note: ${node.innerHTML.replace(/^\s*<b>Note:<\/b>\s*/, "").trim()}</p>`;
    }

    if (t === "a" && (node.classList.contains("themeBtn") || node.classList.contains("theme-btn"))) {
      return buttonLines(node);
    }

    if (t === "picture" || (t === "span" && node.classList.contains("dot-shape1"))) {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  const deeper = (heading) => `h${Number(heading.tagName[1]) + 1}`;

  window.barnomalaInnerInput = function (ref) {
    const out = [];

    [...ref.children].forEach((part) => {
      const container = part.querySelector(":scope > .container");

      if (!container) {
        return;
      }

      const cards = part.querySelectorAll(".service-card");
      const steps = part.querySelectorAll(".steps-box");
      const highlights = part.querySelectorAll(".process-block");
      const accordion = part.querySelector(".accordion");
      const head = container.querySelector(":scope > .text-center");
      const tag = head && deeper(head.querySelector("h1,h2,h3,h4,h5"));
      const after = () => [...container.querySelectorAll(":scope > .text-center ~ .text-center a")].map(buttonLines).join("");

      if (cards.length) {
        out.push(paste(head), "<p>Cards:</p>");
        cards.forEach((card) => out.push(`<${tag}>${card.querySelector(".small-heading").innerHTML.trim()}</${tag}>`, paste(card.querySelector(".service-text"))));
        out.push("<p>End cards</p>", after());
      } else if (steps.length) {
        out.push(paste(head), "<p>Steps:</p>");
        steps.forEach((box) => out.push(`<${tag}>${box.querySelector(".steps-number").textContent} ${box.querySelector(".small-heading").innerHTML.trim()}</${tag}>`, paste(box.querySelector("p"))));
        out.push("<p>End steps</p>", after());
      } else if (highlights.length) {
        out.push(paste(head), "<p>Highlights:</p>");
        highlights.forEach((box) => out.push(`<${tag}>${box.querySelector(".small-heading").innerHTML.trim()}</${tag}>`, paste(box.querySelector("p"))));
        out.push("<p>End highlights</p>", after());
      } else if (accordion) {
        out.push(paste(head));
        accordion.querySelectorAll(":scope > .card").forEach((card) => out.push(`<${tag}>${card.querySelector("button").textContent.trim()}</${tag}>`, `<p>${card.querySelector(".card-body").innerHTML.trim()}</p>`));
      } else if (part.tagName === "SECTION" && !part.querySelector("picture")) {
        // A section without a picture: "Full width" after its heading.
        const html = paste(container);
        const at = html.indexOf("</h") + 5;

        out.push(html.slice(0, at), "<p>Full width</p>", html.slice(at));
      } else {
        out.push(paste(container));
      }
    });

    return out.join("");
  };

  window.barnomalaInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll('source[media="(max-width:440px)"]').forEach((s) => s.setAttribute("media", "(max-width: 440px)"));
    copy.querySelectorAll(":scope > section").forEach((section) => {
      if (section.querySelector(".service-card")) {
        section.className = "padding-top-bottom service-sec";
      }

      const block = section.querySelector(".image-block");

      if (block) {
        const row = block.closest(".row");

        row.parentElement.className = "container";
        row.children[0].className = "col-lg-6 order-lg-last mb-5 mb-lg-0";
        row.children[1].className = "col-lg-6 mb-5 mb-lg-0";
        block.className = "image-block mb-4";
      }
    });

    return copy;
  };
})();
