/*
 * N Biswas Group Inner Page test helpers (tests/fixtures/nbiswas-inner-reference.js,
 * from ~/abit/N Biswas Group/service/poultry-farm.html).
 *
 * nbiswasInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Banner: slug | highlight | text | line",
 * "Button: <link>", "Call: label", "Full width", "Cards:" … "End cards",
 * "Columns: 2".
 *
 * nbiswasInnerExpected(ref): the reference as supplied (no differences).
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

    if (t === "table" || t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function bannerLine(banner) {
    const head = banner.querySelector(".banner-heading");
    const span = head.querySelector("span");
    const slug = banner.querySelector("img").getAttribute("src").replace(/^.*\//, "").replace(/\.webp$/, "");
    const second = banner.querySelector(".banner-text > p:not(.banner-heading)");

    return `<p>Banner: ${slug} | ${text(span)} | ${text(head).replace(text(span), "").trim()}${second ? ` | ${text(second)}` : ""}</p>`;
  }

  function pastePart(part, banner) {
    const container = part.querySelector(":scope > .container");

    if (container.querySelector(".accordion")) {
      const cards = [...container.querySelectorAll(".accordion > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(container.querySelector("h2"))}${paste(container.querySelector(":scope > p"))}${cards.join("")}`;
    }

    if (container.querySelector(".non-profit-organization")) {
      const head = container.querySelector(":scope > .text-center.mb-5");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".non-profit-organization")].map((card) => {
        const link = card.querySelector(".small-heading a");
        const title = link ? `<a href="${link.getAttribute("href")}">${text(link)}</a>` : text(card.querySelector(".small-heading"));

        return `<h${level}>${title}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(":scope > p, :scope > ul")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > .text-center.mt-5 a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    if (container.querySelector(":scope > .row")) {
      const html = paste(container);

      return banner ? afterHeading(html, banner) : html;
    }

    return afterHeading(paste(container), "<p>Full width</p>");
  }

  root.nbiswasInnerInput = function (ref) {
    const parts = [...ref.children];
    const banner = parts.find((part) => part.classList.contains("inner-page-banner"));
    const line = banner ? bannerLine(banner) : "";

    return parts.filter((part) => part !== banner).map((part) => pastePart(part, part.tagName === "ARTICLE" ? line : "")).join("");
  };

  root.nbiswasInnerExpected = (ref) => ref.cloneNode(true);
})(window);
