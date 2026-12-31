/*
 * Conspert Blog Page test helper. The sidebar is template content; only the
 * article, sections, and FAQ are converted back into pasted input.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const tag = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag) || tag === "p" || tag === "ul" || tag === "ol") {
      return `<${tag}>${node.innerHTML}</${tag}>`;
    }

    if (tag === "picture" || tag === "table") {
      return node.outerHTML;
    }

    if (tag === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (tag === "a") {
      return buttonLine(node);
    }

    if (tag === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (tag === "div" && node.classList.contains("accordion-box")) {
      return [...node.querySelectorAll(".accordion > .card")].map((card) =>
        `<h3>${card.querySelector(".card-header button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`).join("");
    }

    return [...node.children].map(paste).join("");
  }

  root.conspertBlogInput = (ref) => {
    const main = ref.querySelector(".col-lg-8.col-md-10");

    return [...main.children].map(paste).join("");
  };
})(window);
