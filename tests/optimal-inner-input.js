/*
 * Optimal Interior Inner Page test helpers.
 *
 * optimalInnerInput(ref): the supplied Inner Page DOM turned into the content
 * a writer pastes (headings, paragraphs, lists, pictures) plus the content
 * lines the template reads:
 *   "Button: <link>"        centred / hero button     "Call for details"  phone button
 *   "Button left: <link>"   left button               "Cards:" … "End cards"
 *   "Products:" … "End products"
 *
 * optimalInnerExpected(ref): the reference with the documented differences
 * (docs/optimal-interior-dom.md) applied:
 *   1. the cards' button wrapper "mt-5 text-center" is written "text-center mt-5"
 *      (the class order every other centred button uses).
 */
(function () {
  const link = (a) => `<a href="${a.getAttribute("href")}">${a.textContent.trim()}</a>`;

  function buttonLine(wrapperOrAnchor) {
    const a = wrapperOrAnchor.tagName === "A" ? wrapperOrAnchor : wrapperOrAnchor.querySelector("a");
    const centred = wrapperOrAnchor !== a && wrapperOrAnchor.classList.contains("text-center");

    if (/^tel:/.test(a.getAttribute("href"))) {
      return "<p>Call for details</p>";
    }

    return `<p>${centred ? "Button" : "Button left"}: ${link(a)}</p>`;
  }

  function plainChildren(nodes) {
    return [...nodes].map((node) => {
      if (/^(H[1-6]|P|UL|OL)$/.test(node.tagName)) {
        return `<${node.tagName.toLowerCase()}>${node.innerHTML}</${node.tagName.toLowerCase()}>`;
      }

      if (node.tagName === "A" || (node.tagName === "DIV" && node.querySelector(":scope > a.cta-button"))) {
        return buttonLine(node);
      }

      return "";
    }).join("");
  }

  window.optimalPlainChildren = plainChildren;

  window.optimalInnerInput = function (ref) {
    const out = [];
    const article = ref.querySelector("article");
    const column = article.querySelector(".col-lg-6.mb-5");

    out.push(ref.querySelector(".dvLeadImg picture").outerHTML);
    out.push(`<h1>${article.querySelector("h1").innerHTML}</h1>`, `<p>${article.querySelector(":scope > p").innerHTML}</p>`);
    out.push(plainChildren(column.children), article.querySelector(".img-box picture").outerHTML);

    ref.querySelectorAll(":scope > section:not(.faq-questions)").forEach((section) => {
      const boxes = section.querySelectorAll(".common-box");
      const grid = section.querySelector(".product-grid");

      if (boxes.length) {
        const head = section.querySelector(".mb-4");

        out.push(plainChildren(head.children), "<p>Cards:</p>");
        boxes.forEach((box, index) => {
          out.push(`<h3>${box.querySelector(".small-heading").innerHTML}</h3>`, box.querySelector("picture").outerHTML);
          out.push(plainChildren(box.querySelector(".content").querySelectorAll(":scope > p")));
          if (index === boxes.length - 1) out.push("<p>End cards</p>");
        });
        out.push(plainChildren([...section.children].slice(2)));
      } else if (grid) {
        out.push(plainChildren(section.querySelector(".text-center").children), "<p>Products:</p>");
        grid.querySelectorAll(".product-card").forEach((card, index, all) => {
          const img = card.querySelector("img");

          out.push(`<h3>${card.querySelector(".product-card__title").innerHTML}</h3>`, `<img src="${img.getAttribute("src")}" alt="${img.getAttribute("alt")}">`);
          if (index === all.length - 1) out.push("<p>End products</p>");
        });
        out.push(plainChildren([...section.children].slice(2)));
      } else {
        out.push(plainChildren(section.children));
      }
    });

    const faq = ref.querySelector(".faq-questions");

    out.push(plainChildren(faq.querySelector(".mb-4").children));
    faq.querySelectorAll(".panel").forEach((panel) => {
      out.push(`<h3>${panel.querySelector(".accordion-toggle").textContent.trim()}</h3>`, `<p>${panel.querySelector(".panel-body").innerHTML.trim()}</p>`);
    });

    return out.join("");
  };

  window.optimalInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".mt-5.text-center").forEach((div) => (div.className = "text-center mt-5"));

    return copy;
  };
})();
