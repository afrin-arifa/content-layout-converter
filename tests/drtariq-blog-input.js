/*
 * Dr. Tariq Akhtar Khan Blog Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/drtariq-blog-reference.js).
 *
 * drtariqBlogInput(ref): the DOM turned into the content a writer pastes:
 * headings with their span.secondary-color parts bold, paragraphs, lists,
 * tables, pictures, blockquotes, plus the content lines the template reads:
 *   "Button: <link>"  "Call: label"  "Columns: 2"  "Numbered:" … "End numbered"
 *   "Sidebar: title | text"
 *
 * drtariqBlogExpected(ref): the reference with the documented difference
 * (docs/drtariq-dom.md) applied: the first FAQ card's inner div is
 * "mb-0 headingOne" (the DOM writes "mb-0 headingFive").
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const bolded = (h) => h.innerHTML.replace(/<span class="secondary-color">/g, "<b>").replace(/<\/span>/g, "</b>");
  const headingOf = (h) => `<${h.tagName.toLowerCase()}>${bolded(h)}</${h.tagName.toLowerCase()}>`;

  function buttonLine(wrapper) {
    const a = wrapper.querySelector("a");
    const label = text(a);

    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${label.replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node, state) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return headingOf(node);
    }

    if (t === "span" && node.classList.contains("digit-style")) {
      if (state.numbered) {
        return "";
      }

      state.numbered = true;

      return "<p>Numbered:</p>";
    }

    if (t === "div" && node.classList.contains("mt-4")) {
      const end = state.numbered ? "<p>End numbered</p>" : "";

      state.numbered = false;

      return end + buttonLine(node);
    }

    if (t === "ul" || t === "ol") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "p" || t === "picture" || t === "div" && node.classList.contains("table-responsive")) {
      return t === "div" ? node.querySelector("table").outerHTML : t === "p" ? `<p>${node.innerHTML}</p>` : node.outerHTML;
    }

    return "";
  }

  function faqPart(section) {
    const head = section.querySelector(".mb-4");
    const cards = [...section.querySelectorAll(".card")].map((card) =>
      `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

    return `${headingOf(head.querySelector("h2"))}${[...head.querySelectorAll("p")].map((p) => `<p>${p.innerHTML}</p>`).join("")}${cards.join("")}`;
  }

  root.drtariqBlogInput = function (ref) {
    const column = ref.querySelector(".col-md-10.col-lg-8");
    const sidebar = ref.querySelector(".sidebar-widget");
    const out = [];

    [...column.children].forEach((part) => {
      if (part.querySelector(".accordion")) {
        out.push(faqPart(part));
        return;
      }

      const state = { numbered: false };

      out.push([...part.children].map((node) => paste(node, state)).join(""));

      if (part.tagName === "ARTICLE") {
        out.push(`<p>Sidebar: ${text(sidebar.querySelector(".small-heading"))} | ${text(sidebar.querySelector(":scope > p"))}</p>`);
      }
    });

    return out.join("");
  };

  root.drtariqBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelector("#headingOne > div").className = "mb-0 headingOne";

    return copy;
  };
})(window);
