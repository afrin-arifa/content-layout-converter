/*
 * Dr. Siraj Blog Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/drsiraj-blog-reference.js).
 *
 * drsirajBlogInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Call: label", "Button: <link>", "Columns: 2" /
 * "Columns: lg-2", "Subsections:", "Sidebar: title | text".
 *
 * drsirajBlogExpected(ref): the reference with the documented difference
 * (docs/drsiraj-dom.md) applied: a srcset written over several lines is one
 * trimmed URL.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${text(a)}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function pasteChildren(nodes) {
    let subs = false;

    return [...nodes].map((node) => {
      const t = node.tagName.toLowerCase();

      if (t === "div" && node.classList.contains("border-line")) {
        const h = node.querySelector("h1,h2,h3");

        return `<${h.tagName.toLowerCase()}>${h.innerHTML.trim()}</${h.tagName.toLowerCase()}>`;
      }

      if (t === "div" && node.classList.contains("small-heading")) {
        const line = subs ? "" : "<p>Subsections:</p>";

        subs = true;

        return `${line}<h3>${node.innerHTML}</h3>`;
      }

      if (t === "div" && node.classList.contains("table-responsive")) {
        return node.querySelector("table").outerHTML;
      }

      if (t === "ul" || t === "ol") {
        const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

        return `${columns}<${t}>${node.innerHTML}</${t}>`;
      }

      if (t === "a") {
        return buttonLine(node);
      }

      if (/^h[1-6]$/.test(t) || t === "p") {
        return `<${t}>${node.innerHTML}</${t}>`;
      }

      return t === "picture" ? node.outerHTML : "";
    }).join("");
  }

  root.drsirajBlogInput = function (ref) {
    const column = ref.querySelector(".col-lg-8.col-md-10");
    const sidebar = ref.querySelector(".sidebar-widget");
    const out = [];

    [...column.children].forEach((part) => {
      if (part.querySelector(".accordion")) {
        const boxes = [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${box.querySelector(".faq-body").innerHTML}`);

        out.push(pasteChildren([...part.children].filter((n) => !n.classList.contains("accordion"))), boxes.join(""));
        return;
      }

      out.push(pasteChildren(part.children));

      if (part.tagName === "ARTICLE") {
        out.push(`<p>Sidebar: ${text(sidebar.querySelector(".small-heading"))} | ${text(sidebar.querySelector(":scope > p"))}</p>`);
      }
    });

    return out.join("");
  };

  root.drsirajBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("source[srcset]").forEach((s) => s.setAttribute("srcset", s.getAttribute("srcset").trim()));

    return copy;
  };
})(window);
