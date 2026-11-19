/*
 * FR Hajj Umrah Inner Page test helpers.
 *
 * frhajjInnerInput(ref): the supplied Inner Page DOM turned into the content
 * a writer pastes (headings, paragraphs, lists, pictures), plus the content
 * lines the template reads:
 *   "Button: <link>"  "Call for details" / "Call: label"  "CTA:"
 * The CTA's .call-us block is not pasted (it is part of the template).
 *
 * frhajjInnerExpected(ref, config): the reference with the documented
 * difference (docs/frhajjumrah-dom.md) applied: every content section has an
 * image – a section without one in the DOM gets the DOM's image row
 * (.row.align-items-center > .col-lg-6.mb-5.mb-lg-0[.order-lg-last] (its
 * content) + .col-lg-6 > picture.mask-style-one, lazy) with its configured
 * image, on the side innerPage.sectionStyles gives it.
 */
(function () {
  function buttonLines(a) {
    const span = a.querySelector(".btn-text");
    const label = span.getAttribute("data-back");
    const spacing = (a.className.match(/\bmt-[0-5]\b/) || [""])[0];
    const prefix = spacing && spacing !== "mt-3" ? `<p>Spacing: ${spacing}</p>` : "";

    if (/^tel:/.test(a.getAttribute("href"))) {
      return prefix + (label === "Call for Details" ? "<p>Call for details</p>" : `<p>Call: ${label}</p>`);
    }

    return `${prefix}<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ul|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      return buttonLines(node);
    }

    return [...node.children].map(paste).join("");
  }

  window.frhajjInnerInput = function (ref) {
    return [...ref.children].map((part) => {
      const cta = part.querySelector(".cta-wrapper");
      const accordion = part.querySelector(".accordion");

      if (cta) {
        const button = cta.querySelector(".cta-btns > a.theme-btn");

        return `${paste(cta.querySelector("h3"))}<p>CTA:</p>${[...cta.querySelectorAll(":scope > p")].map(paste).join("")}${buttonLines(button)}`;
      }

      if (accordion) {
        return paste(part.querySelector(".col-lg-11")) + [...accordion.querySelectorAll(":scope > .faq-box")]
          .map((box) => `<h3>${box.querySelector(".faq-title").innerHTML}</h3>${[...box.querySelector(".faq-body").children].map(paste).join("")}`)
          .join("");
      }

      return paste(part.querySelector(":scope > .container"));
    }).join("");
  };

  window.frhajjInnerExpected = function (ref, config) {
    const copy = ref.cloneNode(true);
    const content = [...copy.querySelectorAll(":scope > section")].filter((s) => !s.querySelector(".cta-wrapper, .accordion"));

    content.forEach((section, n) => {
      if (section.querySelector("img")) {
        return;
      }

      const container = section.querySelector(":scope > .container");
      const title = container.querySelector("h1, h2, h3, h4, h5, h6").textContent.trim();
      const image = config.sectionImages[CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "))];
      const side = config.sectionStyles[n % config.sectionStyles.length].image;
      const row = document.createElement("div");

      row.className = "row align-items-center";
      row.innerHTML = `<div class="col-lg-6 mb-5 mb-lg-0${side === "left" ? " order-lg-last" : ""}"></div><div class="col-lg-6"><picture class="mask-style-one">` +
        `<source media="(max-width: 440px)" srcset="${image.srcset}" type="image/webp">` +
        `<img src="${image.src}" alt="${image.alt}" width="${image.width}" height="${image.height}" loading="lazy"></picture></div>`;
      [...container.children].forEach((node) => row.firstElementChild.appendChild(node));
      container.replaceChildren(row);
    });

    return copy;
  };
})();
