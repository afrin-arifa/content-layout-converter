/*
 * Dr. Salahuddin Blog Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/salahuddin-blog-reference.js).
 *
 * salahuddinBlogInput(ref): the DOM turned into pasted content: headings with
 * their span.secondary-color parts bold, plus the content lines the template
 * reads: "Call: label", "Columns: 2", "Cards:" … "End cards", "CTA",
 * "Sidebar: title | text".
 *
 * salahuddinBlogExpected(ref): the reference with the documented differences
 * (docs/salahuddin-dom.md) applied:
 *   1. FAQ answers are plain <p> (the first two are p.mb-3 in the DOM);
 *   2. every section picture's mobile source has type="image/webp" (one has none);
 *   3. the sidebar's Contact Us link is a.main-btn (the newer blog pages, 2026-11 / 12).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const headingOf = (h, tag = h.tagName.toLowerCase()) =>
    `<${tag}>${h.innerHTML.replace(/<span class="secondary-color">/g, "<b>").replace(/<\/span>/g, "</b>").trim()}</${tag}>`;

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${text(a)}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node, level) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return headingOf(node);
    }

    if (t === "p") {
      return `<p>${node.innerHTML}</p>`;
    }

    if (t === "ul" || t === "ol") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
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

    if (t === "div" && node.classList.contains("row")) {
      const cards = [...node.querySelectorAll(".simple-card")].map((card) =>
        `<h${level}>${text(card.querySelector(".small-heading"))}</h${level}>${[...card.children].slice(1).map((n) => paste(n, level + 1)).join("")}`);

      return `<p>Cards:</p>${cards.join("")}<p>End cards</p>`;
    }

    return "";
  }

  root.salahuddinBlogInput = function (ref) {
    const column = ref.querySelector(".col-md-10.col-lg-8");
    const sidebar = ref.querySelector(".sidebar-widget");
    const out = [];

    [...column.children].forEach((part) => {
      if (part.classList.contains("cta-section")) {
        out.push(`<h3>${text(part.querySelector(".cta-heading"))}</h3><p>CTA</p>`, ...[...part.children].slice(1).map((n) => paste(n, 4)));
        return;
      }

      if (part.querySelector(".accordion")) {
        const head = part.querySelector(".mb-5");
        const cards = [...part.querySelectorAll(".card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3>${[...card.querySelectorAll(".card-body > p")].map((p) => `<p>${p.innerHTML}</p>`).join("")}`);

        out.push(headingOf(head.querySelector("h2")), ...[...head.querySelectorAll("p")].map((p) => `<p>${p.innerHTML}</p>`), cards.join(""));
        return;
      }

      if (part.tagName !== "ARTICLE" && part.tagName !== "SECTION") {
        return;
      }

      const level = Number(part.querySelector("h1,h2,h3").tagName[1]) + 1;

      out.push([...part.children].map((n) => paste(n, level)).join(""));

      if (part.tagName === "ARTICLE") {
        out.push(`<p>Sidebar: ${text(sidebar.querySelector(".small-heading"))} | ${text(sidebar.querySelector(":scope > p"))}</p>`);
      }
    });

    return out.join("");
  };

  root.salahuddinBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".card-body > p.mb-3").forEach((p) => p.removeAttribute("class"));
    copy.querySelectorAll("section picture source:not([type])").forEach((s) => s.setAttribute("type", "image/webp"));
    copy.querySelectorAll('.sidebar-widget > a[href="/about-us/contact-us"]').forEach((a) => a.classList.add("main-btn"));

    return copy;
  };
})(window);
