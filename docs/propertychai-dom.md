# Property Chai (propertychai.com) – DOM reference

## Source

Built only from the DOMs the user pastes in chat. The files in
`~/abit/propertychai.com/default/` are not used (the user's choice,
2026-11-19), except as the source of image names (see below).
propertychai.com was added to the registry's domain list on 2026-11-19.

| DOM | Verbatim copy |
|---|---|
| Inner Page, pasted 2026-11-19: "3 Katha Plot for Sale in Dhaka" | `tests/fixtures/propertychai-inner-reference.js` |
| Blog Page, pasted 2026-11-19: "Why Rupganj and Kaliganj are becoming the next investment hotspots" | `tests/fixtures/propertychai-blog-reference.js` |

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ `<section>` |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Service Card | ready: the Inner Page DOM's "Other plot sizes available" cards (see below) |
| Left / Right / No Image, UL / OL / Table, other card output types | pending: DOM not pasted yet |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1`, blocks, "Book a Site Visit" when no button is pasted) `+ .col-lg-6 > picture` (not lazy, image right) |
| every later heading | its own `section.padding-top-bottom[.bg-green]` with the DOM's image row: `.col-lg-6[.order-lg-last].mb-4.mb-lg-0` (hN, no class, + blocks) `+ .col-lg-6 > picture` (lazy) |
| background / image side | in turn from `innerPage.sectionStyles`: bg-green + image right, plain + image left (the DOM's backgrounds; its one image row is plain with the image left). The FAQ is counted. `Image left` / `Image right` overrides one section |
| section image | **every hero / content section has one**: pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `innerPage.sectionImages[heading slug]` (the DOM's own), else the picture named after the heading (`/images/<heading-slug>.webp`). `picture > source[media="(max-width: 440px)"][type=image/webp] + img` 690×450 (or the image's own size) |
| `Full width` | the DOM's imageless `.container > heading + blocks` layout instead |
| `Locations:` + a list | header `.col-lg-10.mx-auto.text-center` (heading + blocks) `+ .apartment-list.mt-5.justify-content-center > .apartment-item.pr-4 > .apartment-icon > i.fa.fa-map-marker + div.title` (one per list item; no image) |
| `Cards:` + deeper headings (+ `End cards`) | header `.text-center.mb-5` (heading + blocks) `+ .row > .col-md-6.col-lg-4[.mb-5.mb-lg-0 / .mb-5.mb-md-0 / .mb-5] > .service-card > .service-img > picture` (`source[type=image/webp]` without media, img 545×300) `+ .service-content > div.small-heading + text`; the blocks after `End cards` follow the row |
| H4–H6 / `Subsections:` … `End subsections` | stay in the section (hN + blocks) |
| `<ul>` / `<ol>` / table | `ul.theme-list` (`Columns: …` → `.count-*`); `div.table-responsive > table.table.table-bordered > thead.thead-color` (no striped) |
| `Note: …` | `blockquote.highlighted-note.mt-4 > <b>Note:</b> text` |
| `Button: <link>` / `Call: label` / `Call for details` | `a.theme-btn.mt-3[rel=nofollow]`, plain-text label (phone default "Talk to Consultant: ##phone##") |
| links in text | external: `target="_blank" rel="nofollow"`; `tel:`: `rel="nofollow"`; site links as they are |
| FAQ heading + deeper question headings | `section.padding-top-bottom[.bg-green] > .container > .mb-5` (`h2` + intro) `+ .accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active]`; Bangla questions get `lang="bn"` (no `bn-font`, as in the DOM); first open. The Inner Page FAQ output type uses the plain background (`faq.styleIndex`) |

### Inner Page images

**Pictures are named after their heading** (the user's rule, 2026-11-19):
"Nearby facilities of Jolshiri Palash Mezzanine" →
`/images/nearby-facilities-of-jolshiri-palash-mezzanine.webp` (small screens:
`…-sm.webp`), alt = the heading text. Placeholders such as `##siteName##` are
left out of the name; a Bangla-only heading has no name, so no picture
(use an `Image:` line). Card pictures are named after the card title the
same way.

| Section | Image |
|---|---|
| hero, "What changes the price…", 3 cards | the DOM's own pictures (`sectionImages` / `cards.images`, named differently) |
| every other heading (e.g. the 4 full-width sections) | `/images/<heading-slug>.webp`, e.g. `3-katha-plot-price-in-dhaka.webp` |

Known differences from the DOM: the 4 full-width sections become image rows
(write `Full width` in a section for the DOM's own layout); the trailing
space in `class="padding-top-bottom "` is dropped; pasted `<strong>` becomes
`<b>` (the app's paste handler).

## Blog Page

`.padding-top-bottom-blog > .container > .row.justify-content-center > .col-md-10.col-lg-8`, then the sidebar (`.col-md-10.col-lg-4`, verbatim) and `##related-widgets##`.

| Pasted content | Output |
|---|---|
| first heading + blocks | `article > h1` (no class) + blocks + picture (not lazy, after the 2nd paragraph) + `a.theme-btn.mt-3` ("Explore Investment Opportunities" when none is pasted) |
| every later heading | its own `section > hN` (no class) + blocks, with its image after the first paragraph |
| H4–H6 / `Subsections:` … `End subsections` | stay in the section (hN + blocks) |
| section image | **every content section has one** (the FAQ none): pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `blogPage.sectionImages[heading slug]` (the DOM's two pictures), else the picture named after the heading (`/images/<heading-slug>.webp` + `-sm.webp`, alt = heading). `picture.d-block.mb-4 > source[media="(max-width: 440px)"][type=image/webp] + img` 770×350 |
| `<ul>` / `<ol>` (after `Columns: …`) | `ul.theme-list` (`.count-*`) |
| table | `div.table-responsive.mb-4 > table.table.table-bordered > thead.thead-color` |
| `Button: <link>` / `Call: label` / `Call for details` | `a.theme-btn.mt-3[rel=nofollow]`, plain-text label (phone default "Call Us Now: ##phone##") |
| links in text | external: `rel="nofollow" target="_blank"`; `tel:`: `rel="nofollow"`; site links as they are |
| FAQ heading + deeper question headings | `section > h2` + intro + `.accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active]`; first open |

Known differences from the DOM: the 17 imageless sections get the picture
named after their heading; pasted `<strong>` becomes `<b>` (the app's paste handler).

## Service Card (from the Inner Page DOM)

"Other plot sizes available": `section.padding-top-bottom` > `.text-center.mb-5`
(heading + intro) + `.row` > `.service-card` (`.service-img > picture` +
`.service-content > div.small-heading + p`). Card pictures as on the Inner Page.

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Cards:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one card; `End cards`
or a button in the last card goes below. A pasted `Cards:` line is ignored.
Without a section heading only the card row is written.
