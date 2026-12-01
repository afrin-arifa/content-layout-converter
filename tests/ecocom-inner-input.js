/*
 * ecosphereasia.com Inner Page test helpers (tests/fixtures/ecocom-inner-reference.js, the
 * Inner Page the user pasted on 2026-12-01).
 *
 * ecocomInnerInput(ref): the DOM turned into pasted content plus the content lines the
 * template reads: "Button: <link>", "Call: label", "Columns: 2", "Image left:",
 * "Cards:" … "End cards" (per slide a linked H3, "Image: slug | alt", "Icon: slug | alt"),
 * "CTA", "Wide CTA".
 *
 * ecocomInnerExpected(ref): the reference with formatting-only differences
 * (docs/ecosphereasia-com-dom.md): the HTML comment in the slider is left out, and alt
 * texts wrapped over several lines are written on one line.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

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

  const slug = (img, ext) => img.getAttribute("src").replace(/^\/images\//, "").replace(ext, "");
  const alt = (img) => img.getAttribute("alt").replace(/\s+/g, " ").trim();

  function pastePart(part) {
    if (part.classList.contains("cta-sec")) {
      const wide = part.tagName === "SECTION";

      return `<h3>${text(part.querySelector(".cta-heading"))}</h3><p>${wide ? "Wide CTA" : "CTA"}</p>${[...part.querySelectorAll(".col-md-6 > p")].map(paste).join("")}`;
    }

    const container = part.querySelector(":scope > .container");

    if (part.classList.contains("services-section")) {
      const head = container.querySelector(":scope > .col-lg-9");
      const slides = [...container.querySelectorAll(".single-service-box")].map((box) => {
        const link = box.querySelector(".service-content a");
        const [thumb, icon] = box.querySelectorAll("img");

        return `<h3><a href="${link.getAttribute("href")}">${text(link)}</a></h3><p>Image: ${slug(thumb, ".webp")} | ${alt(thumb)}</p>` +
          `<p>Icon: ${slug(icon, ".svg")} | ${alt(icon)}</p>${paste(box.querySelector(".service-content > p"))}`;
      });
      const below = container.querySelector(":scope > .text-center a");

      return `${paste(head.querySelector("h2"))}${paste(head.querySelector("p"))}<p>Cards:</p>${slides.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector(":scope > .mb-5"))}${boxes.join("")}`;
    }

    if (part.tagName === "ARTICLE") {
      return `${paste(container.querySelector(":scope > h1"))}${paste(container.querySelector(":scope > .row"))}`;
    }

    const textCol = container.querySelector(":scope > .row > .col-lg-6");

    if (textCol && container.querySelector("picture")) {
      const side = textCol.classList.contains("order-lg-last") ? "left" : "right";

      return paste(container).replace(/(<\/h[1-6]>)/, `$1<p>Image ${side}:</p>`);
    }

    return paste(container);
  }

  root.ecocomInnerInput = (ref) => [...ref.children].map(pastePart).join("");

  root.ecocomInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);
    const walker = copy.ownerDocument.createTreeWalker(copy, NodeFilter.SHOW_COMMENT);
    const comments = [];

    while (walker.nextNode()) {
      comments.push(walker.currentNode);
    }

    comments.forEach((comment) => comment.remove());
    copy.querySelectorAll("img[alt]").forEach((img) => img.setAttribute("alt", img.getAttribute("alt").replace(/\s+/g, " ").trim()));

    return copy;
  };
})(window);
