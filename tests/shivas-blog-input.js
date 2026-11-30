/*
 * Shivas Global Blog Page test helpers (Bangla DOM pasted on 2026-11-30,
 * tests/fixtures/shivas-blog-reference.js).
 *
 * shivasBlogInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Columns: 2",
 * "Subsections:" … "End subsections", "Numbered:" … "End numbered",
 * "Sidebar: title | text". div.small-heading parts are pasted as H4.
 *
 * shivasBlogExpected(ref): the reference with the documented difference
 * (docs/shivas-dom.md) applied: the first span.digit-style is "০১" (the DOM
 * has a stray U+FE0F after it).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone(-bn)?##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function pasteSection(part) {
    const out = [];
    let headings = 0;
    let subsections = false;
    let numbered = false;

    [...part.children].forEach((node) => {
      const t = node.tagName.toLowerCase();

      if (/^h[1-6]$/.test(t)) {
        headings += 1;

        if (headings === 2) {
          out.push("<p>Subsections:</p>");
          subsections = true;
        }

        out.push(`<${t}>${node.innerHTML}</${t}>`);
      } else if (t === "span" && node.classList.contains("digit-style")) {
        if (!numbered) {
          out.push("<p>Numbered:</p>");
          numbered = true;
        }
      } else if (t === "div" && node.classList.contains("small-heading")) {
        out.push(`<h4>${node.innerHTML}</h4>`);
      } else if (t === "div" && node.classList.contains("mt-3")) {
        out.push("<p>End numbered</p>", ...[...node.children].map((p) => `<p>${p.innerHTML}</p>`));
        numbered = false;
      } else if (t === "ul" || t === "ol") {
        out.push(`${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`);
      } else if (t === "p") {
        out.push(`<p>${node.innerHTML}</p>`);
      } else if (t === "picture") {
        out.push(node.outerHTML);
      } else if (t === "a") {
        out.push(buttonLine(node));
      }
    });

    if (subsections) {
      out.push("<p>End subsections</p>");
    }

    return out.join("");
  }

  root.shivasBlogInput = function (ref) {
    const column = ref.querySelector(".col-lg-8.col-md-10");
    const sidebar = ref.querySelector(".sidebar-widget");
    const out = [];

    [...column.children].forEach((part) => {
      if (part.querySelector(".accordion")) {
        const boxes = [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${box.querySelector(".faq-body").innerHTML}`);

        out.push(`<h2>${part.querySelector("h2").innerHTML}</h2>`, boxes.join(""));
        return;
      }

      out.push(pasteSection(part));

      if (part.tagName === "ARTICLE") {
        out.push(`<p>Sidebar: ${text(sidebar.querySelector(".small-heading"))} | ${text(sidebar.querySelector(":scope > p"))}</p>`);
      }
    });

    return out.join("");
  };

  root.shivasBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".digit-style").forEach((span) => (span.textContent = span.textContent.replace(/️/g, "")));

    return copy;
  };
})(window);
