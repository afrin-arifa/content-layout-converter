/*
 * KMS Lubrica Inner Page test helpers.
 *
 * kmsInnerInput(ref): the Inner Page DOM turned into the content a writer
 * pastes – headings, paragraphs, lists, tables, "Button: <link>" /
 * "Call: label" lines; the CTA section as a heading + "CTA:" + its text + its
 * button; FAQ boxes as question headings + answers. Pictures are not pasted
 * (they come from innerPage.sectionImages).
 *
 * kmsInnerExpected(ref, innerPage): the DOM with its documented difference:
 * every content section without a picture (centered / full width in the DOM)
 * becomes the DOM's image row with its configured picture, the side in turn
 * from innerPage.sectionStyles.
 */
(function () {
  function buttonLine(a) {
    const label = a.querySelector(".btn-text").textContent.replace(/\s+/g, " ").trim();

    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol" || t === "table") {
      return node.outerHTML;
    }

    if (t === "picture") {
      return "";
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta-sec")) {
      return `<h3>${part.querySelector(".cta-heading").innerHTML}</h3><p>CTA:</p>${[...part.querySelectorAll(".col-xl-7 > p")].map(paste).join("")}${buttonLine(part.querySelector(".cta-call a.theme-btn"))}`;
    }

    if (part.querySelector(".accordion")) {
      return (
        paste(part.querySelector(".mb-5")) +
        [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3><p>${box.querySelector(".faq-body > p").innerHTML.trim()}</p>`).join("")
      );
    }

    return paste(part);
  }

  window.kmsInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  const slug = (text) => String(text).toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  window.kmsInnerExpected = function (ref, innerPage) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const el = (tag, className) => Object.assign(doc.createElement(tag), className ? { className } : {});
    const contentSections = [...copy.children].filter((part) => part.tagName === "SECTION" && !part.classList.contains("cta-sec") && !part.classList.contains("faq-bg"));

    contentSections.forEach((sec, n) => {
      if (sec.querySelector("picture")) {
        return;
      }

      const container = sec.querySelector(".container");
      const centered = container.querySelector(":scope > .col-lg-11");
      const nodes = [...(centered || container).children];
      const style = innerPage.sectionStyles[n % innerPage.sectionStyles.length];
      const image = innerPage.sectionImages[slug(nodes[0].textContent)];
      const row = el("div", "row align-items-center");
      const text = el("div", `col-lg-6 mb-5 mb-lg-0${style.image === "left" ? " order-lg-last" : ""}`);
      const media = el("div", "col-lg-6");
      const picture = el("picture");
      const source = el("source");
      const img = el("img");

      source.setAttribute("media", innerPage.picture.media);
      source.setAttribute("srcset", image.srcset);
      [["src", image.src], ["alt", image.alt], ["width", image.width || innerPage.picture.width], ["height", image.height || innerPage.picture.height], ["loading", "lazy"]].forEach(([name, value]) => img.setAttribute(name, String(value)));
      picture.append(source, img);
      media.append(picture);
      text.append(...nodes);
      row.append(text, media);
      container.replaceChildren(row);
    });

    return copy;
  };
})();
