/*
 * Dr. Tariq Akhtar Khan Inner Page test helpers (DOM pasted on 2026-11-30,
 * "Tenesmus treatment in Bangladesh", tests/fixtures/drtariq-inner-reference.js).
 *
 * drtariqInnerInput(ref): the DOM turned into the content a writer pastes
 * (headings with their span.secondary-color parts bold, paragraphs, lists,
 * pictures) plus the content lines the template reads:
 *   "Button: <link>"  "Call: label"  "Full width"  "Centered"  "Image left:"
 *   "Columns: 2" / "Columns: lg-2"  "Services:" … "End services"
 *   "Subsections:" … "End subsections"
 *
 * drtariqInnerExpected(ref): the reference with the documented differences
 * (docs/drtariq-dom.md) applied:
 *   1. every FAQ card's inner div is "mb-0 heading<N>" (the DOM writes
 *      "headingFive" in cards 1, 6 and 7);
 *   2. "Subsections:" headings are h3.mt-2 (the DOM's last two are mt-3).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const bolded = (h) => h.innerHTML.replace(/<span class="secondary-color">/g, "<b>").replace(/<\/span>/g, "</b>").trim();
  const headingOf = (h) => `<${h.tagName.toLowerCase()}>${bolded(h)}</${h.tagName.toLowerCase()}>`;

  function buttonLine(a) {
    const label = text(a);

    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${label.replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  /* One node -> pasted HTML. */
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

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    const container = part.querySelector(":scope > .container");

    if (part.tagName === "ARTICLE") {
      return paste(container);
    }

    if (container.querySelector(".service-box")) {
      const boxes = [...container.querySelectorAll(".service-box")].map((box, n, all) => {
        const title = box.querySelector(".small-heading");
        const link = title.querySelector("a");
        const img = box.querySelector(".img-box img");
        const heading = link ? `<a href="${link.getAttribute("href")}">${text(link)}</a>` : text(title);

        return `<h3>${heading}</h3><img src="${img.getAttribute("src")}" alt="${img.getAttribute("alt")}">${[...box.querySelectorAll(":scope > p")].map(paste).join("")}${n === all.length - 1 ? "<p>End services</p>" : ""}`;
      });

      return `${paste(container.querySelector(".text-center"))}<p>Services:</p>${boxes.join("")}${buttonLine(container.querySelector(":scope > .text-center.mt-5 a"))}`;
    }

    if (container.querySelector(".accordion")) {
      const cards = [...container.querySelectorAll(".card")].map((card) =>
        `<h3>${text(card.querySelector("button"))}</h3>${[...card.querySelector(".card-body").children].map(paste).join("")}`);

      return `${paste(container.querySelector(".mb-5"))}${cards.join("")}`;
    }

    const row = container.querySelector(":scope > .row.align-items-center");

    if (row) {
      const [col, media] = row.children;
      const left = col.classList.contains("order-lg-last") ? "<p>Image left:</p>" : "";

      return paste(col).replace(/(<\/h[1-6]>)/, `$1${left}`) + paste(media);
    }

    if (container.querySelector(":scope > .text-center.mb-5")) {
      return paste(container.querySelector(".text-center.mb-5")).replace(/(<\/h[1-6]>)/, "$1<p>Centered</p>") + buttonLine(container.querySelector(":scope > .text-center:not(.mb-5) a"));
    }

    // Full width: h3 sub-headings with a class are "Subsections:"; h4 stay on their own.
    const children = [...container.children];
    const subs = children.filter((node) => node.tagName === "H3" && node.classList.length);
    const out = [];

    children.forEach((node, n) => {
      if (subs[0] === node) {
        out.push("<p>Subsections:</p>");
      }

      if (node.classList.contains("mt-4") && node.tagName === "DIV" && subs.length) {
        out.push("<p>End subsections</p>");
      }

      out.push(paste(node));

      if (n === 0) {
        out.push("<p>Full width</p>");
      }
    });

    return out.join("");
  }

  root.drtariqInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  root.drtariqInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".card-header").forEach((header) => (header.firstElementChild.className = `mb-0 ${header.id}`));
    copy.querySelectorAll("h3.mt-3").forEach((h) => (h.className = "mt-2"));

    return copy;
  };
})(window);
