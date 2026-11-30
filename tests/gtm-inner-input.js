/*
 * GTM Consultancy Inner Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/gtm-inner-reference.js).
 *
 * gtmInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Full width",
 * "Centered", "Cards:" / "Process:" / "Industries:" … "End …",
 * "CTA: line | highlight", "Columns: 2".
 *
 * gtmInnerExpected(ref): the reference as supplied (no differences).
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

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function pastePart(part) {
    const container = part.querySelector(":scope > .container");

    if (part.classList.contains("cta-sec")) {
      const [left, right] = container.querySelector(".row").children;
      const box = right.querySelector(".cta-box > div");

      return `<h3>${text(left.querySelector(".cta-heading"))}</h3><p>CTA: ${text(box).replace(text(box.querySelector("span")), "").trim()} | ${text(box.querySelector("span"))}</p>${[...left.querySelectorAll("p")].map(paste).join("")}${buttonLine(right.querySelector("a.theme-btn"))}`;
    }

    const head = container.querySelector(":scope > .col-lg-11");
    const level = head ? Number(head.querySelector("h2,h3").tagName[1]) + 1 : 3;
    const below = container.querySelector(":scope > .text-center a");
    const tail = (word) => `<p>End ${word}</p>${below ? buttonLine(below) : ""}`;

    if (container.querySelector(".service-card.process")) {
      const steps = [...container.querySelectorAll(".service-card")].map((card) =>
        `<h${level}>${text(card.querySelector(".title"))}</h${level}>${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`);

      return `${paste(head)}<p>Process:</p>${steps.join("")}${tail("process")}`;
    }

    if (container.querySelector(".service-card")) {
      const cards = [...container.querySelectorAll(".service-card")].map((card) => {
        const title = card.querySelector(".title");
        const link = title.querySelector("a");

        return `<h${level}>${link ? `<a href="${link.getAttribute("href")}">${text(link)}</a>` : text(title)}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`;
      });

      return `${paste(head)}<p>Cards:</p>${cards.join("")}${tail("cards")}`;
    }

    if (container.querySelector(".industries-box")) {
      const items = [...container.querySelectorAll(".industry-item")].map((item) => {
        const img = item.querySelector("img");

        return `<h${level}>${text(item.querySelector(".industry-name"))}</h${level}><img src="${img.getAttribute("src")}" alt="${img.getAttribute("alt")}">`;
      });

      return `${paste(head)}<p>Industries:</p>${items.join("")}${tail("industries")}`;
    }

    if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(head)}${boxes.join("")}`;
    }

    if (part.tagName === "ARTICLE" || container.querySelector(":scope > .row")) {
      return paste(container);
    }

    return afterHeading(paste(container), head ? "<p>Centered</p>" : "<p>Full width</p>");
  }

  root.gtmInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  root.gtmInnerExpected = (ref) => ref.cloneNode(true);
})(window);
