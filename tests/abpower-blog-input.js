/*
 * AB Power Blog Page test helpers (tests/fixtures/abpower-blog-reference.js, from
 * ~/abit/AB Power/blog/solar-panel-price-bangla.html).
 *
 * abpowerBlogInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>" (tel: links too), "Cards:" … "End cards",
 * "CTA: tagline | second line", "Call: label".
 *
 * abpowerBlogExpected(ref): the reference as supplied (no differences).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const buttonLine = (a) => `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p" || t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "table" || t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (node.classList.contains("row") && node.querySelector(".solar-card")) {
      const cards = [...node.querySelectorAll(".solar-card-content")].map((card) => `<h3>${card.querySelector(".solor-title").innerHTML}</h3>${[...card.querySelectorAll("p")].map(paste).join("")}`);

      return `<p>Cards:</p>${cards.join("")}<p>End cards</p>`;
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta")) {
      const big = part.querySelector(".large-heading");
      const second = big.querySelector("span");
      const first = [...big.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
      const call = part.querySelector("a.cta-phone");

      return `<h3>${first}</h3><p>CTA: ${text(part.querySelector(".col-12 > span"))} | ${text(second)}</p><p>Call: ${text(call)}</p>`;
    }

    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h4>${text(card.querySelector("button"))}</h4>${card.querySelector(".card-body").innerHTML}`);

      return `${paste(part.querySelector("h2,h3"))}${cards.join("")}`;
    }

    return paste(part);
  }

  root.abpowerBlogInput = (ref) => [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");
  root.abpowerBlogExpected = (ref) => ref.cloneNode(true);
})(window);
