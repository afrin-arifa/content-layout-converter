/*
 * Eco Sphere Inner Page test helpers (tests/fixtures/ecosphere-inner-reference.js,
 * the Inner Page the user pasted on 2026-12-01).
 *
 * ecosphereInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Columns: 2" /
 * "Columns: lg-2", "Image left:" / "Image right:", "Cards:" … "End cards",
 * "Steps:" … "End steps", "Process:" … "End process", "Industries:" … "End industries"
 * (Icon: / Image: per card), "CTA: line | highlight".
 *
 * ecosphereInnerExpected(ref): the reference with one difference
 * (docs/ecosphere-dom.md): srcset values wrapped over several lines are written trimmed.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const cols = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${cols}<${t}>${node.innerHTML}</${t}>`;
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
    if (part.classList.contains("cta-sec")) {
      const box = part.querySelector(".cta-box > div");
      const green = box.querySelector(".color-green");

      return `<h3>${text(part.querySelector(".cta-heading"))}</h3><p>CTA: ${text(box).replace(text(green), "").trim()} | ${text(green)}</p>` +
        `${[...part.querySelectorAll(".col-md-6 > p")].map(paste).join("")}${buttonLine(part.querySelector("a.theme-btn"))}`;
    }

    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector(":scope > .mb-5"))}${boxes.join("")}`;
    }

    if (container.querySelector(".single-service-box")) {
      const head = container.querySelector(":scope > .text-center.mb-5");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".single-service-box")].map((card) =>
        `<h${level}>${card.querySelector(".service-content > h3").innerHTML}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`);
      const below = container.querySelector(":scope > div.text-center a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    if (container.querySelector(".steps-box")) {
      const head = container.querySelector(":scope > .col-10");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const steps = [...container.querySelectorAll(".steps-box")].map((box) =>
        `<h${level}>${text(box.querySelector(".small-heading"))}</h${level}>${[...box.querySelectorAll(":scope > p")].map(paste).join("")}`);

      return `${paste(head)}<p>Steps:</p>${steps.join("")}<p>End steps</p>`;
    }

    if (container.querySelector(".process-card")) {
      const head = container.querySelector(".text-center");
      const steps = [...container.querySelectorAll(".process-card")].map((card) =>
        `<h3>${text(card.querySelector(".process-title"))}</h3>${paste(card.querySelector(".content > p"))}`);
      const below = container.querySelector(":scope > .text-center a");

      return `<h2>${text(head.querySelector("h2"))}</h2>${paste(head.querySelector("p"))}<p>Process:</p>${steps.join("")}<p>End process</p>${below ? buttonLine(below) : ""}`;
    }

    if (container.querySelector(".industry-card")) {
      const head = container.querySelector(":scope > .text-center");
      const slug = (img, ext) => img.getAttribute("src").replace(/^\/images\//, "").replace(ext, "");
      const cards = [...container.querySelectorAll(".industry-card")].map((card) => {
        const [icon, thumb] = card.querySelectorAll("img");

        return `<h4>${text(card.querySelector(".card-title"))}</h4><p>Icon: ${slug(icon, ".svg")} | ${icon.getAttribute("alt")}</p><p>Image: ${slug(thumb, ".webp")} | ${thumb.getAttribute("alt")}</p>`;
      });

      return `${paste(head)}<p>Industries:</p>${cards.join("")}<p>End industries</p>`;
    }

    const textCol = container.querySelector(":scope > .row > .col-lg-6");

    if (part.tagName === "SECTION" && textCol && container.querySelector("picture")) {
      const side = textCol.classList.contains("order-lg-last") ? "left" : "right";

      return paste(container).replace(/(<\/h[1-6]>)/, `$1<p>Image ${side}:</p>`);
    }

    return paste(container);
  }

  root.ecosphereInnerInput = (ref) => [...ref.children].map(pastePart).join("");

  root.ecosphereInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("[srcset]").forEach((el) => el.setAttribute("srcset", el.getAttribute("srcset").trim()));

    return copy;
  };
})(window);
