/*
 * GTM Consultancy Blog Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/gtm-blog-reference.js).
 *
 * gtmBlogInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Call: label", "Columns: lg-2",
 * "Subsections:" … "End subsections" (a section with more than one heading),
 * "Sidebar: title | text".
 *
 * gtmBlogExpected(ref): the reference with the documented differences
 * (docs/gtm-dom.md) applied:
 *   1. every heading is .theme-heading (one DOM h4 is .small-heading);
 *   2. bold inside a link is not kept (<a><b>x</b></a> -> <a>x</a>, the shared parser rule);
 *   3. the empty <p></p> the DOM's unclosed "<p><b>New rules…</b><p>" creates is not written.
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

    if (/^h[1-6]$/.test(t)) {
      return `<${t}>${node.innerHTML.trim()}</${t}>`;
    }

    if (t === "p") {
      return node.innerHTML.trim() ? `<p>${node.innerHTML}</p>` : "";
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    return t === "a" ? buttonLine(node) : "";
  }

  function pasteSection(part) {
    const children = [...part.children];
    const headings = children.filter((n) => /^H[1-6]$/.test(n.tagName));
    const out = children.map(paste);

    if (headings.length > 1) {
      out.splice(children.indexOf(headings[0]) + 1, 0, "<p>Subsections:</p>");
      out.push("<p>End subsections</p>");
    }

    return out.join("");
  }

  root.gtmBlogInput = function (ref) {
    const column = ref.querySelector(".col-lg-8.col-md-10");
    const sidebar = ref.querySelector(".sidebar-widget");
    const out = [];

    [...column.children].forEach((part) => {
      if (part.querySelector(".accordion")) {
        const boxes = [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${box.querySelector(".faq-body").innerHTML}`);

        out.push(paste(part.querySelector("h2")), paste(part.querySelector(":scope > p")), boxes.join(""));
        return;
      }

      out.push(pasteSection(part));

      if (part.tagName === "ARTICLE") {
        out.push(`<p>Sidebar: ${text(sidebar.querySelector(".small-heading"))} | ${text(sidebar.querySelector(":scope > p"))}</p>`);
      }
    });

    return out.join("");
  };

  root.gtmBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("h4.small-heading").forEach((h) => (h.className = "theme-heading"));
    copy.querySelectorAll("a b, a strong").forEach((b) => b.replaceWith(...b.childNodes));
    copy.querySelectorAll("p").forEach((p) => !p.innerHTML.trim() && p.remove());

    return copy;
  };
})(window);
