/*
 * For a Place to Live Blog Page test helpers (tests/fixtures/placetolive-blog-reference.js,
 * from ~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html).
 *
 * placetoliveBlogInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Call: label", "Subsections:" … "End subsections",
 * "CTA"; heading highlights (span.text-green) pasted bold.
 *
 * placetoliveBlogExpected(ref): the reference with three differences (docs/placetolive-dom.md):
 * no th.align-middle in the first table, every section picture is lazy, and the FAQ as on
 * the newer published Ground-floor page (2026-12-03): .accordion-box.mt-5 > .accordion > .card,
 * without the .row.mt-4 > .col-lg-12 / .row > .col-md-12 wrappers.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  const headingHtml = (h) => h.innerHTML.replace(/<span class="text-green">([\s\S]*?)<\/span>/g, "<b>$1</b>");

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return `<${t}>${headingHtml(node)}</${t}>`;
    }

    if (t === "p" || t === "ul" || t === "ol") {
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

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("sec-cta")) {
      return `<h3>${text(part.querySelector(".cta-heading"))}</h3><p>CTA</p>${[...part.querySelectorAll(".box-cta > p")].map(paste).join("")}${buttonLine(part.querySelector("a"))}`;
    }

    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(".card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(part.querySelector("h2"))}${paste(part.querySelector(".container > p"))}${cards.join("")}`;
    }

    const subs = part.querySelectorAll(":scope > h3.small-heading");

    if (subs.length) {
      return `${paste(part.firstElementChild)}<p>Subsections:</p>${[...part.children].slice(1).map(paste).join("")}<p>End subsections</p>`;
    }

    return paste(part);
  }

  root.placetoliveBlogInput = (ref) => [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");

  root.placetoliveBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("th.align-middle").forEach((th) => th.removeAttribute("class"));
    copy.querySelectorAll("section picture img:not([loading])").forEach((img) => img.setAttribute("loading", "lazy"));
    copy.querySelectorAll(".accordion-box").forEach((box) => {
      const outer = box.closest(".row.mt-4");
      const accordion = box.querySelector(".accordion");

      accordion.replaceChildren(...accordion.querySelectorAll(".card"));
      box.classList.add("mt-5");
      outer.replaceWith(box);
    });

    return copy;
  };
})(window);
