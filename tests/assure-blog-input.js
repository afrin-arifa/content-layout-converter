/*
 * Assure Group Blog Page test helper.
 * Converts the supplied DOM into the HTML content pasted into the editor;
 * the sidebar is supplied by the site template.
 */
(function () {
  function paste(node) {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const tag = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      return `${node.outerHTML}${node.className ? `<p>Heading class: ${node.className}</p>` : ""}`;
    }

    if (/^(p|picture|img|blockquote)$/.test(tag)) {
      return node.outerHTML;
    }

    if (tag === "ul" || tag === "ol") {
      const classMarker = node.className && !node.closest(".single-property") ? `<p>List class: ${node.className}</p>` : "";

      return `${classMarker}${node.outerHTML}`;
    }

    if (tag === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (tag === "div" && node.classList.contains("accordion")) {
      return [...node.querySelectorAll(":scope > .card")].map((card) => {
        const question = card.querySelector(".card-header button").innerHTML.trim();
        const answer = card.querySelector(".card-body").innerHTML.trim();

        return `<h3 data-faq-question>${question}</h3><div data-faq-answer><p>${answer}</p></div>`;
      }).join("");
    }

    if (tag === "div" && node.classList.contains("d-inline-block")) {
      const link = node.querySelector("a.slider-btn");

      if (link) {
        const spacing = [...node.classList].find((className) => /^mt-[0-5]$/.test(className));
        const prefix = spacing ? `<p>Spacing: ${spacing}</p>` : "";

        const rel = link.hasAttribute("rel") ? link.getAttribute("rel") : "none";

        return `${prefix}<p>Button rel: ${rel}</p>${paste(link)}`;
      }
    }

    if (tag === "a" && node.classList.contains("slider-btn")) {
      const label = node.textContent.trim();

      return /^tel:/i.test(node.getAttribute("href"))
        ? `<p>Call: ${label}</p>`
        : `<p>Button: <a href="${node.getAttribute("href")}">${node.innerHTML}</a></p>`;
    }

    if (tag === "a") {
      return `<p>${node.outerHTML}</p>`;
    }

    if (tag === "div" && node.classList.contains("small-heading")) {
      return `<p>Small heading: ${node.innerHTML}</p>`;
    }

    return [...node.children].map(paste).join("");
  }

  window.assureBlogInput = function (ref) {
    const main = ref.querySelector(".col-md-10.col-lg-8");

    return [...main.children].map((part) => {
      const opener = part.tagName === "SECTION" ? part.querySelector("h1, h2, h3, h4, h5, h6") : null;
      const nestedHeadings = opener && [...part.querySelectorAll("h1, h2, h3, h4, h5, h6")]
        .filter((heading) => heading !== opener && !heading.closest(".accordion") &&
          Number(heading.tagName.slice(1)) > Number(opener.tagName.slice(1)));
      const hasSubsections = Boolean(nestedHeadings && nestedHeadings.length);
      let endAfter = null;

      if (nestedHeadings && nestedHeadings.length) {
        const lastSubheading = nestedHeadings[nestedHeadings.length - 1];
        endAfter = [...part.children].find((node) => node === lastSubheading || node.contains(lastSubheading));
      }

      return [...part.children].map((node) =>
        `${paste(node)}${node === opener && part.classList.contains("number") ? "<p>Section class: number</p>" : ""}` +
        `${node === opener && hasSubsections ? "<p>Subsections:</p>" : ""}` +
        `${node === endAfter ? "<p>End subsections</p>" : ""}`).join("");
    }).join("");
  };
})();
