# Assure Group (assuregroupbd.com)

Website id `assuregroupbd-com` (the existing registration). Folder:
`sites/assuregroupbd-com/`.

## Source

The Inner Page source is the Assure Group DOM pasted in the task ("Modern
kitchen interior design in Dhaka, Bangladesh", 716 lines). A verbatim copy is
in `tests/fixtures/assure-inner-reference.js`. `tests/assure-inner-input.js`
turns it back into pasted content, and the tests compare the generated page
with it part by part, with attribute order and whitespace normalized.

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`) |
| Inner Page FAQ | ready (`templates/inner-faq.js`): the DOM's Bootstrap accordion |
| UL | ready: shared renderer, `ul.ul-style-dark` (the supplied UL) |
| OL | ready: shared renderer, `ol.ul-style-dark`. The supplied OL keeps the UL style class; the tag decides the list type, never the class |
| Table | ready: shared renderer, `.table-responsive > table.table.table-bordered > thead` (plain) with `th.align-middle` on the last header cell (the supplied table) |
| Product Card | ready (`templates/product-card.js`): the supplied `.interior-card` section (see below) |
| Process Card | ready (`templates/process-card.js`): the supplied `.process-card` section (see below) |
| Blog Page | ready (`templates/blog-page.js`): the supplied flat-pricing Blog Page DOM (`tests/fixtures/assure-blog-reference.js`) |
| Blog FAQ | ready (`templates/blog-faq.js`): the Blog Page's Bootstrap accordion |
| Left / Right / No Image, Service / Step / Common Card | pending: no DOM supplied |

## Blog Page

Source: the supplied Assure Group Bangla flat-pricing Blog Page
(`tests/fixtures/assure-blog-reference.js`).

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article` in the main `.col-md-10.col-lg-8` column |
| each following heading + blocks | one `section`; deeper headings remain in that section |
| article / section image | `picture.d-block.mb-4`; blog content defaults to 910×400 and retains explicitly pasted dimensions and responsive source |
| property-card image rows | `.row.justify-content-center.mt-4 > .col-12.col-sm-6.col-lg-4.mb-4 > .single-property`; the six pasted 376×428 thumbnails retain their own dimensions |
| list | `ul.ul-style-dark`; `Columns: 2` before a list produces `ul.ul-style-dark.count-lg-2` |
| table | `.table-responsive.mb-4 > table.table.table-bordered > thead.thd-color` |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note.mt-4` |
| `Button: <link>` / `Call: label` | `div.d-inline-block.mt-N > a.slider-btn[rel=nofollow]` |
| FAQ heading + question headings | `.accordion.pr-lg-0.mt-3#accordionExample > .card > .card-header > h3.mb-0 > button` and Bootstrap `.collapse`; first question open |
| sidebar | the supplied `.sticky-sidebar` and review/contact links |
| — | `##related-widgets##` last |

Blog content controls: `Subsections:` / `End subsections` keep only the
intended deeper headings together; `Section class: number` and
`Heading class: title` preserve source classes. `Small heading: …`,
`List class: …`, `Columns: 2`, `Spacing: mt-N`, and `Button rel: none`
preserve the supplied content styling.

## Inner Page

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.area-padding > .container > .row.align-items-center`: `.col-xl-6.mb-4.mb-xl-0` (h1, blocks) + `.col-xl-6 > picture` 690×450 (not lazy) |
| every later heading | its own `section.area-padding > .container`. **Every section has an image** (see Images) in the DOM's image row: `.row.align-items-center[.mb-4] > .col-xl-6.mb-4.mb-xl-0` (heading + blocks) + `.col-xl-6 > picture` 690×450 lazy, `type="image/webp"`. The first table and everything after it go below the row (row gets `mb-4`) |
| `Image left:` | text column `col-xl-6 order-xl-last mb-4 mb-xl-0` |
| `Cards:` … `End cards` | heading + intro in `.col-lg-10.mx-auto.text-center`, then `.row > .col-lg-4.col-md-6 > .interior-card.h-100 > picture` (545×300 lazy) `+ .interior-card-content > h3 + p` |
| `Cards: centred` … `End cards` | the same cards, with heading, intro and the card row inside one `div.text-center` (the services section) |
| `Process:` … `End process` | `.row > .col-lg-4.col-md-6 > .process-card.h-100 > span.process-number` (01, 02, …) `+ div.process-title + p`; the section's image row above the cards |
| a button after `End cards` / `End process` | `div.text-center > a.slider-btn.d-inline-block.mt-5` |
| card / step headings | written as the card's `h3` / `.process-title`; never sections |
| a list | shared renderer: `ul.ul-style-dark`; `Columns: 2` before it: `ul.ul-style-dark.count-2` |
| a table | shared renderer: `.table-responsive > table.table.table-bordered > thead`, last `th.align-middle` (shared option `lastThClass`) |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note.mt-4` |
| `Button: <link>` | `a.slider-btn.d-inline-block.mt-3[rel=nofollow]` (after a list `mt-4`) |
| `Call for details` / `Call: label` | the same with `href="tel:##phone##"`, "Call for Service: ##phone##" (or "label ##phone##") |
| `Spacing: mt-N` before a button | that margin class instead (the DOM uses mt-2 … mt-5) |
| FAQ heading + deeper question headings | the FAQ section: its image row (FAQ heading + intro), then `.accordion.pr-lg-0#accordionExample > .card[.bn-font] > .card-header#headingN > h3.mb-0 > button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show] > .card-body`. The first entry is expanded (`show`, `aria-expanded="true"`). A Bangla question gets `card bn-font`. Questions never become sections |
| — | `##related-widgets##` last |

Card column margins follow the DOM: `mb-4`; the last lg row `mb-4 mb-lg-0`;
the last md row `mb-4 mb-md-0`; the last card none.

Placeholders (`##siteName##`, `##siteName-bn##`, `##phone##`,
`##related-widgets##`) are written where the DOM has them. The converter
doesn't replace them.

## Product Card

Source: the supplied card section "Complete kitchen interior design and
execution services in Dhaka" (`tests/fixtures/assure-product-card-reference.js`).
It is byte-identical to the Inner Page's services section, and both use the
same markup code (`productCardSection` / `componentSection` in `partials.js`).

| Pasted content | Output |
|---|---|
| first heading, when the next headings are deeper | `section.area-padding > .container > div.text-center > h2` + its paragraphs (the introduction) – not a card |
| every other heading + its blocks | one card, in order, any number: `.col-lg-4.col-md-6[.mb-4…] > .interior-card.h-100 > picture` (the card's pasted picture: srcset, media, alt, 545×300, lazy; else `/images/{title-slug}.webp`) `+ .interior-card-content > h3 + p` (inline HTML kept) |
| a button after the last card's text (or after `End cards`) | the CTA: `div.text-center > a.slider-btn.d-inline-block.mt-5` |
| only same-level headings | no section heading: every heading is a card |

Column margins follow the DOM: `mb-4`; the last lg row `mb-4 mb-lg-0`; the
last md row `mb-4 mb-md-0`; the last card none.

## Process Card

Source: the supplied process section "Our kitchen interior design process"
(`tests/fixtures/assure-process-card-reference.js`). It is byte-identical to
the Inner Page's process section and uses the same markup code
(`processCardSection` / `componentSection`).

| Pasted content | Output |
|---|---|
| first heading, when the next headings are deeper | `section.area-padding > .container > .col-lg-10.mx-auto.text-center > h3` + its paragraphs (the introduction) – not a card |
| every other heading + its text | one card, in order, any number: `.col-lg-4.col-md-6[.mb-4…] > .process-card.h-100 > span.process-number + div.process-title + p` |
| a number at the start of a card heading (`01 Title`, `3. Title`) | kept as written in `.process-number` (leading zeros kept, never renumbered); without one: 01, 02, … |
| a button after the last card's text (or after `End process`) | the CTA: `div.text-center > a.slider-btn.d-inline-block.mt-5` |

No image is added: the supplied section has none, and process cards have no
images. In the Inner Page the same section gets its configured section image
(`our-kitchen-interior-design-process`) in the image row above the cards.

## Images

Every top-level section has an image. A section's image comes from, in order:

1. a pasted `<picture>` / `<img>` or an `Image: slug | alt` line,
2. `innerPage.sectionImages` in `sites/assuregroupbd-com/config.js` (key: the
   heading's slug with placeholders left out; value: the path, or
   `{ src, srcset, alt }`). Change an image there without touching the template,
3. `/images/{heading-slug}.webp`.

Card sections use their card images.

Coverage for the supplied DOM: **12 / 12 top-level parts have an image.**

| Part | Image | On assuregroupbd.com (2026-11-17) |
|---|---|---|
| Hero | `/images/modern-kitchen-interior-design-dhaka.webp` (DOM) | exists |
| Kitchen services | 6 card images (DOM) | exist |
| Kitchen interior design cost | `/images/kitchen-interior-design-cost-in-bangladesh.webp` (config) | **missing** |
| Small kitchen interior design | `/images/small-kitchen-interior-design-for-dhaka-apartments.webp` (config) | **missing** |
| Kitchen layout planning | 6 card images (DOM) | exist |
| New kitchen vs renovation | `/images/new-kitchen-interior-vs-kitchen-renovation.webp` (config) | **missing** |
| Kitchen interior design ideas | `/images/kitchen-interior-design-ideas.webp` (config) | **missing** |
| Design process | `/images/our-kitchen-interior-design-process.webp` (config) | **missing** |
| Prime areas of Dhaka | `/images/kitchen-interior-design-prime-locations-dhaka.webp` (DOM) | exists |
| Why choose | `/images/why-choose-for-kitchen-interior-design.webp` (config) | **missing** |
| Final CTA | `/images/start-planning-your-kitchen-interior-with-us.webp` (config) | **missing** |
| FAQ | `/images/faqs-about-kitchen-interior-design.webp` (config) | **missing** |

28 of 44 files exist: 14 DOM images and their `-sm` versions. The 16 missing
files are the 8 configured images and their `-sm` versions. Upload them, or
point the config at existing images. Re-check with
`node tests/check-assure-images.mjs`. The result is recorded in
`tests/fixtures/assure-image-assets.js`, and the tests use it.

### Known differences from the DOM

- Sections without an image in the DOM get the image row (requested). Their
  intro wrapper (`div.mb-4`, `.col-lg-10.mx-auto.text-center`,
  `.area-heading…`) becomes the row's text column.
- The reference test applies this to a copy of the DOM before comparing.
- In the app, the paste sanitizer removes `rel` from inline links (the hero's
  `tel:` link), as for every website.
