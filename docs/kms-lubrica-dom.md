# KMS Lubrica (kmslubricabd.com) – DOM reference

## Source

Built only from the DOMs the user pastes in chat. The files in
`~/abit/KMS Lubrica/` are not used (the user's choice, 2026-11-19).

| DOM | Verbatim copy |
|---|---|
| Blog Page, pasted 2026-11-19: "Best engine oil for cars in Bangladesh: 5W-30, 10W-40 or 20W-50?" (/resources/blog/best-engine-oil-for-cars) | `tests/fixtures/kms-blog-reference.js` |
| Inner Page, pasted 2026-11-19: "Hydraulic oil supplier in Bangladesh \| Best price & quality" (/lubricants/hydraulic) | `tests/fixtures/kms-inner-reference.js` |

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ `<section>` |
| UL | ready (`templates/ul.js`): `ul.theme-list` (both DOMs write it the same way); every pasted list's items in one `<ul>` |
| Table | ready (`templates/table.js`): the Blog Page DOM's `div.table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color` (the user's choice over the Inner Page DOM's plain one, 2026-11-19); a blank line between tables |
| Left / Right / No Image, OL, cards | pending: DOM not pasted yet |

Shared by both pages: `partials-common.js` (content lines, links, the `theme-btn` button, lists / tables, section images).

## Inner Page

| Pasted content | Output |
|---|---|
| first heading + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, blocks, the "Get A Free Quote" button when none is pasted) `+ .col-lg-6 > picture` (not lazy, image right) |
| every later heading | its own `section.padding-top-bottom[.bg-color]` with the DOM's image row: `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` (`hN.theme-heading` + blocks) `+ .col-lg-6 > picture` (lazy) |
| background / image side | in turn from `innerPage.sectionStyles`: bg-color + image right, plain + image left (the DOM's backgrounds, and its two image sides). The CTA and the FAQ are not counted. `Image left` / `Image right` overrides one section |
| section image | **every hero / content section has one**: pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `innerPage.sectionImages[heading slug]`, else the next unused `innerPage.fallbackImages` entry. `picture > source[media="(max-width:440px)"]` (+ `source[type=image/webp]` for a .jpg with a webp copy) `+ img` 690×450 |
| `Centered` | the DOM's imageless `.container > .col-lg-11.text-center.mx-auto` layout instead (no image) |
| `Full width` | the DOM's imageless `.container > heading + blocks` layout instead (no image) |
| H4–H6 / `Subsections:` | stay in the section: `h4.small-heading` + blocks |
| `<ul>` / `<ol>` (after `Columns: …`) | `ul.theme-list` (`.count-*`) |
| table | `div.table-responsive > table.table.table-bordered > thead.thead-color` (no striped / mt-4 in this DOM) |
| `Button: <link>` / `Call: label` / `Call for details` | `a.theme-btn.mt-4[rel=nofollow] > span.icon > img` (no width / height, as in this DOM) `+ span.btn-text`; phone default "Call For More Info ##phone##" |
| heading + `CTA:` + paragraphs (+ `Button:`) | `section.cta-sec > .row > .col-xl-7.col-md-6.mb-5.mb-lg-0` (`div.cta-heading` + paragraphs) `+ .col-xl-5.col-md-6 > .cta-box` (the DOM's "Get Your Free Consultation", `a.theme-btn.mr-3` "Get A Quote" or the pasted button, " Or ", the DOM's `a.cta-call-us` phone link) |
| FAQ heading + deeper question headings | `section.padding-top-bottom.faq-bg > .container > .col-lg-11.text-center.mx-auto.mb-5` (`h2.theme-heading` + intro) `+ .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]`; first open |

### Inner Page images

All checked (HTTP 200) on https://www.kmslubricabd.com on 2026-11-19.

| Section | Image |
|---|---|
| hero, "Key features…", "Advanced benefits…" | the DOM's own pictures (the hero's .jpg with its webp source) |
| "What is hydraulic oil?" (centered in the DOM) | `power-transmission-vs-engine-lubrication.webp` 950×400 (/resources/blog/hydraulic-oil-vs-engine-oil) |
| "Technical analysis results" (full width in the DOM) | `key-physical-properties-lubricants.webp` (/lab-testing) |
| "Hydraulic oil price in Bangladesh" (centered in the DOM) | `buy-hydraulic-oil-and-engine-oil-in-bangladesh.webp` 950×400 (/resources/blog/hydraulic-oil-vs-engine-oil) |
| "Why choose us…" (full width in the DOM) | `recognized-lubricant-brand-in-bangladesh.webp` (/lubricants) |
| any other heading | `innerPage.fallbackImages`: 6 general KMS Lubrica pictures, each once per page, then again in turn |

Known differences from the DOM: the 4 imageless sections become image rows
(text column + picture) – write `Centered` / `Full width` in a section for the
DOM's own layout; pasted `<strong>` becomes `<b>` (the app's paste handler).

## Blog Page

`.padding-top-bottom-blog > .container > .row.justify-content-center > .col-lg-8.col-md-10.mb-5.mb-lg-0`, then the sidebar and `##related-widgets##`.

| Pasted content | Output |
|---|---|
| first heading + blocks | `article > h1.theme-heading` + blocks + picture (not lazy) + `a.theme-btn.mt-4` (the link button "Find the Right Engine Oil" when none is pasted) |
| every later heading | its own `section > hN.theme-heading` + blocks, with its image after the first paragraph |
| H4–H6 | stay in the section before them: `h4.small-heading` + blocks |
| `Subsections:` | every deeper heading that follows stays in the section too, up to `End subsections` |
| section image | **every content section has one** (the FAQ none): pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `blogPage.sectionImages[heading slug]`, else the next unused `blogPage.fallbackImages` entry. `picture.d-block.mb-5 > source[media="(max-width: 440px)"][type=image/webp] + img` 950×400 (or the image's own size), lazy except the article's |
| `<ul>` / `<ol>` (after `Columns: 2` / `lg-2` / `xl-2`) | `ul.theme-list` / `ol.theme-list` (`.count-md-2` / `.count-lg-2` / `.count-xl-2`) |
| table | `div.table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color` |
| `Button: <link>` | `a.theme-btn.mt-4[rel=nofollow] > span.icon > img(btn-arrow-yellow-icon.svg) + span.btn-text` |
| `Call for details` / `Call: label` | the same button to `tel:##phonecode##` (default label "Order Engine Oil Now: ##phone##") |
| links in text | external: `target="_blank" rel="nofollow"`; `tel:` and `/about-us/contact-us`: `rel="nofollow"`; other site links as they are |
| FAQ heading + deeper question headings | `section > h2` (no class) + intro + `.accordion.mt-5 > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]`; Bangla questions get `bn-font` (as in the DOM); first open |

### Blog Page images

All checked (HTTP 200) on https://www.kmslubricabd.com on 2026-11-19.

| Section | Image |
|---|---|
| article, "What is engine oil…", "Is synthetic engine oil…", "Common mistakes…", "Why choose Lubrica…" | the DOM's own pictures |
| "5W-30 vs. 10W-40 vs. 20W-50: What do these numbers mean?" | `engine-oil-viscosity-comparison.webp` (/resources/blog/10w-30-vs-10w-40-engine-oil-for-bikes) |
| "5W-30 engine oil: Who should consider it?" | `engine-oil-price-by-sae-grade.webp` (/resources/blog/engine-oil-price-bangladesh) |
| "10W-40 Engine Oil: When is it suitable?" | `high-quality-lubricant-oil-reduces-friction.webp` 690×450 (/lubricants) |
| "20W-50 engine oil: Is it suitable for your car?" | `key-physical-properties-lubricants.webp` 690×450 (/lab-testing) |
| "What is the best car engine oil in Bangladesh?" | `car-engine-oil-price.webp` (/resources/blog/engine-oil-price-bangladesh) |
| "5W-30 vs 10W-40 vs 20W-50: Which one should you choose?" | `premium-car-engine-oil-in-bangladesh.webp` 1875×825 (home page) |
| "How to choose the best engine oil for your car" | `top-engine-oil-supplier-in-bangladesh.jpg` 690×450 (/lubricants/engine-oil) |
| "How often should you change car engine oil?" | `leading-engine-oil-supplier.webp` 690×450 (/lubricants/motorcycle-engine-oil) |
| "Buy the right car engine oil in Bangladesh" | `cutting-edge-lubricating-oil-blending-plant.webp` 690×450 (/about-us) |
| any other heading | `blogPage.fallbackImages`: 6 general KMS Lubrica pictures, each once per page, then again in turn |

Known differences from the DOM: the 9 imageless sections get a picture; the
DOM's one `h4.smlall-heading` (typo) is written `h4.small-heading`; the
double space in `theme-list  count-xl-2` is single; pasted `<strong>` becomes
`<b>` (the app's paste handler).
