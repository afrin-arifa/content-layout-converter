/*
 * Property Chai Blog Page test helpers.
 *
 * propertychaiBlogInput(ref): the Blog Page DOM turned into the content a
 * writer pastes – headings, paragraphs, lists, tables, "Button: <link>" /
 * "Call: label"; FAQ boxes as question headings + answers. Pictures are not
 * pasted (the DOM's come from blogPage.sectionImages); the sidebar is part of
 * the template.
 *
 * propertychaiBlogExpected(ref, blogPage): the DOM with its documented
 * difference: every content section without a picture gets the picture
 * named after its heading (/images/<heading-slug>.webp) after its first paragraph.
 */
(function () {
  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol" || t === "table") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      const label = node.textContent.replace(/\s+/g, " ").trim();

      return /^tel:/.test(node.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${node.getAttribute("href")}">${label}</a></p>`;
    }

    if (t === "picture") {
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

    return paste(part);
  }

  const main = (root) => root.querySelector(".col-md-10.col-lg-8");

  window.propertychaiBlogInput = function (ref) {
    return [...main(ref).children].map(pastePart).join("");
  };

  const slug = (text) => String(text).replace(/##[^#\s]+##/g, " ").toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  /* picture.d-block.mb-4 named after the heading: /images/<slug>.webp + -sm.webp, alt = the heading, 770×350 lazy. */
  function headingPicture(doc, title) {
    const key = slug(title);
    const picture = doc.createElement("picture");
    const source = doc.createElement("source");
    const img = doc.createElement("img");

    picture.className = "d-block mb-4";
    [["media", "(max-width: 440px)"], ["srcset", `/images/${key}-sm.webp`], ["type", "image/webp"]].forEach(([name, value]) => source.setAttribute(name, value));
    [["src", `/images/${key}.webp`], ["alt", title.replace(/\s+/g, " ").trim()], ["width", "770"], ["height", "350"], ["loading", "lazy"]].forEach(([name, value]) => img.setAttribute(name, value));
    picture.append(source, img);

    return picture;
  }

  window.propertychaiBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    [...main(copy).querySelectorAll(":scope > section")].filter((sec) => !sec.querySelector("picture, .accordion")).forEach((sec) => {
      sec.querySelector(":scope > p").after(headingPicture(copy.ownerDocument, sec.querySelector("h1,h2,h3").textContent));
    });

    return copy;
  };
})();
