/*
 * Trendy Furniture Blog Page test helpers.
 *
 * trendyBlogInput(ref): the Blog Page DOM turned into the content a writer
 * pastes – headings (div.medium-heading items as h3), paragraphs, lists
 * ("Columns: …" before a count-* list), "Button: <link>" lines, "Numbered:"
 * after a heading whose section has span.digit-style items ("End numbered"
 * at its end); FAQ boxes as
 * question headings + answers. Pictures are not pasted (they come from
 * blogPage.sectionImages); the sidebar is part of the template.
 *
 * trendyBlogExpected(ref, blogPage): the DOM with its documented difference:
 * every content section without a picture gets its configured one after its
 * first paragraph.
 */
(function () {
  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (node.classList.contains("medium-heading")) {
      return `<h3>${node.innerHTML}</h3>`;
    }

    if (t === "ul" || t === "ol") {
      const count = ["xl-2", "lg-2", "md-2"].find((c) => node.classList.contains(`count-${c}`));

      return `${count ? `<p>Columns: ${count === "md-2" ? "2" : count}</p>` : ""}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      return `<p>Button: <a href="${node.getAttribute("href")}">${node.textContent.trim()}</a></p>`;
    }

    if (t === "picture" || node.classList.contains("digit-style")) {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.querySelector(".accordion")) {
      return (
        [...part.children].filter((n) => !n.classList.contains("accordion")).map(paste).join("") +
        [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3><p>${box.querySelector(".faq-body > p").innerHTML.trim()}</p>`).join("")
      );
    }

    const [head, ...rest] = [...part.children];

    const numbered = Boolean(part.querySelector(".digit-style"));

    return paste(head) + (numbered ? "<p>Numbered:</p>" : "") + rest.map(paste).join("") + (numbered ? "<p>End numbered</p>" : "");
  }

  const main = (root) => root.querySelector(".col-lg-8.col-md-10");

  window.trendyBlogInput = function (ref) {
    return [...main(ref).children].map(pastePart).join("");
  };

  const slug = (text) => String(text).replace(/##[^#\s]+##/g, " ").toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  window.trendyBlogExpected = function (ref, blogPage) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const p = blogPage.picture;

    [...main(copy).querySelectorAll(":scope > section")].filter((sec) => !sec.querySelector("picture, .accordion")).forEach((sec) => {
      const image = blogPage.sectionImages[slug(sec.querySelector("h1,h2,h3").textContent)];
      const picture = doc.createElement("picture");
      const source = doc.createElement("source");
      const img = doc.createElement("img");

      picture.className = p.className;
      source.setAttribute("media", p.media);
      source.setAttribute("srcset", image.srcset);
      [["src", image.src], ["alt", image.alt], ["width", p.width], ["height", p.height], ["loading", "lazy"]].forEach(([name, value]) => img.setAttribute(name, String(value)));
      picture.append(source, img);
      sec.querySelector(":scope > p").after(picture);
    });

    return copy;
  };
})();
