# Trendy Furniture (trendyfurnitureltd.com) – DOM reference

## Source

Built only from the DOMs the user pastes in chat. The files in
`~/abit/TrendyFurniture/` are not used (the user's choice, 2026-11-19).

| DOM | Verbatim copy |
|---|---|
| Blog Page, pasted 2026-11-19: "Top 10 furniture brands in Bangladesh" (/about-us/blog/top-10-furniture-brands) | `tests/fixtures/trendy-blog-reference.js` |
| Inner Page, pasted 2026-11-19: "Modern apartment interior design in Dhaka, Bangladesh" (/interior-design/home/apartment) | `tests/fixtures/trendy-inner-reference.js` |
| Inner Page, pasted 2026-12-02: "Custom office interior design in Dhaka, Bangladesh" – its three card sections and its CTA | `tests/fixtures/trendy-office-cards-reference.js` |
| Numbered steps section, pasted 2026-12-02: "Our commercial interior design process" | the same file (`TRENDY_NUMBERED_STEPS_REFERENCE`) |

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ `<section>` |
| UL | ready (`templates/ul.js`): `ul.theme-list` (both DOMs write it the same way); every pasted list's items in one `<ul>` |
| Table | ready (`templates/table.js`): the Inner Page DOM's `div.table-responsive > table.table.table-bordered.table-striped > thead.thead-color` (the Blog Page DOM has no table); a blank line between tables |
| Service Card, Process Card | ready: the Inner Page DOMs' card / process sections (see below) |
| Common Card | ready: the office DOM's text-only workplace cards (`Text cards:`) |
| Step Card | ready: the commercial DOM's numbered steps (`Numbered steps:`) |
| Left / Right / No Image, OL, Product Card | pending: DOM not pasted yet |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1`, blocks, "Get a Free Quote" when no button is pasted) `+ .col-lg-6 > picture` (not lazy, image right) |
| every later heading | its own `section.padding-top-bottom[.bg-color]` with the DOM's image row: `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` (hN, no class, + blocks) `+ .col-lg-6 > picture` (lazy) |
| background / image side | in turn from `innerPage.sectionStyles`: bg-color + image right, plain + image left (the DOM's backgrounds and its two image rows). The FAQ is counted. `Image left` / `Image right` overrides one section |
| section image | **every hero / content section has one**: pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `innerPage.sectionImages[heading slug]`, else the next unused `innerPage.fallbackImages` entry. `picture > source[media="(max-width: 440px)"] + img` 690×450 |
| `Full width` | the DOM's imageless `.container > heading + blocks` layout instead |
| `Cards:` + deeper headings (+ `End cards` + buttons) | header `.col-xl-11.text-center.mx-auto.mb-5` (heading + blocks) `+ .row.justify-content-center > .col-xl-4.col-md-6[.mb-5 / .mb-5.mb-xl-0 / .mb-5.mb-md-0] > .service-card > .service-img > picture` (510×350, webp source) `+ .service-content > h3.small-heading + text` (the office DOM's title tag; the apartment DOM had `div`); the buttons after `End cards` in `.text-center.mt-5 > a.theme-btn`. Card picture: `Image:` line, else `cards.images[title]`, else the next unused DOM card picture |
| `Steps:` + deeper headings (+ `End steps` + buttons) | the same header + `.row.mt-5.process-wrapper > .col-xl-4.col-md-6[.mb-…, xl margins] > .process-card > .process-content > div.small-heading + text` (no image). As on the showroom / restaurant pages (2026-12-07 / 08); the apartment / office DOMs had `.row.justify-content-center` and `col-lg-4` |
| `Text cards:` + deeper headings (+ `End text cards` + buttons) | the same header + `.row.justify-content-center.mt-4 > .col-md-6[.mb-5 / .mb-5.mb-md-0] > .service-card > div.small-heading + text` (no picture, two a row; the office DOM's workplace cards) |
| `CTA` in a section | the office DOM's `div.cta-sec.py-50 > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0 > picture` (552×318, lazy; pasted / `Image:` line, else `cta.images`, else `commercial-office-seating-area-interior.webp`) `+ .col-lg-6 > div.cta-heading` + text + `.d-flex.align-items-center > a.theme-btn.btn-black.mr-3` (`Button:` line, else "Start Your Project" → /about-us/contact-us) + "or" + `a.cta-call-us.ml-3` (tel, icon, `##phone##`). It takes its turn in the background alternation, as in the DOM. In the app, "CTA" in a section's Section layout dropdown adds the line for you (any section but the first) |
| `Numbered steps:` + deeper headings (+ `End numbered steps` + buttons) | the restaurant DOM's (newest): header `.col-xl-11.text-center.mx-auto.mb-5` (heading + blocks) `+ .row.mt-5.justify-content-center > .col-md-6.col-lg-4[.mb-…] > .steps-box > div.steps-number` (01, 02 …) `+ h3.small-heading + text`; buttons (commercial DOM) `.text-center > a.theme-btn.mt-5` |
| H4–H6 / `Subsections:` | stay in the section (hN + blocks) |
| `<ul>` / `<ol>` / table | `ul.theme-list` (`Columns: …` → `.count-*`); `div.table-responsive > table.table.table-bordered.table-striped > thead.thead-color` |
| `Note: …` / `Tips: …` | `blockquote.highlighted-note.mt-4 > <b>Note:</b> text` (mt-4 as the office / restaurant DOMs; the apartment DOM had mt-5) |
| a list in a full-width section | 6+ items of at most 6 words: `ul.theme-list.count-md-2` (the restaurant DOM's), else `ul.theme-list` |
| `Button: <link>` / `Call: label` / `Call for details` | `a.theme-btn.mt-3[rel=nofollow]`, plain-text label (phone default "Call for Service: ##phone##"); `Spacing: mt-4` before it gives `mt-4` (the DOM's cost and last sections) |
| FAQ heading + deeper question headings | `section.padding-top-bottom[.bg-color] > .container > h2 + intro + .accordion.mt-5 > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]`; first open. The Inner Page FAQ output type uses bg-color (`faq.styleIndex`) |

### Inner Page images

All checked (HTTP 200) on https://www.trendyfurnitureltd.com on 2026-11-19.

| Section | Image |
|---|---|
| hero, "2BHK and small flat…", "Why choose…" | the DOM's own pictures |
| 11 service cards | the DOM's own card pictures (`cards.images`) |
| office DOM: hero, "Custom office furniture…", "Small office interior design ideas", "Why choose…", 6 service cards | its own pictures (checked HTTP 200 on 2026-12-02) |
| "Flat and apartment interior design cost in Dhaka" (full width in the DOM) | `custom-furniture-price-in-bangladesh.webp` (/custom-furniture) |
| "Custom furniture solutions for modern flat interior" (full width in the DOM) | `custom-furniture-solutions.webp` (/products) |
| "Ready to plan your apartment interior design?" (full width in the DOM) | `home-interior-design-company-custom-furniture-service.webp` (/interior-design/home) |
| any other heading | `innerPage.fallbackImages`: 6 general Trendy Furniture pictures, each once per page, then again in turn |

Known differences from the DOM: the 3 full-width sections become image rows
(write `Full width` in a section for the DOM's own layout); the process-card
section stays imageless (its cards have no pictures in the DOM); pasted
`<strong>` becomes `<b>` (the app's paste handler).

## Blog Page

`.padding-top-bottom-blog > .container > .row.justify-content-center > .col-lg-8.col-md-10.mb-4.mb-lg-0`, then the sidebar (`.col-md-10.col-lg-4.mt-4.mt-lg-0`, verbatim) and `##related-widgets##`.

| Pasted content | Output |
|---|---|
| first heading + blocks | `article > h1` (no class) + blocks + picture (not lazy, after the 2nd paragraph) + `a.theme-btn.mt-3` ("Get A Free Quote" when none is pasted) |
| every later heading | its own `section > hN` (no class) + blocks, with its image after the first paragraph |
| H4–H6 / `Subsections:` | stay in the section (hN + blocks), up to `End subsections` |
| `Numbered:` | the deeper headings that follow become the DOM's numbered items, up to `End numbered`: `span.digit-style.my-4` (1, 2, …) + the first item's heading (hN), later items `div.medium-heading` + blocks |
| section image | **every content section has one** (the FAQ none): pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `blogPage.sectionImages[heading slug]` (a subsection's entry goes in that subsection: the DOM's brand picture in item 1), else the next unused `blogPage.fallbackImages` entry. `picture.d-block.mb-5 > source[media="(max-width: 440px)"] + img` 930×400; a .jpg with a webp copy gets both sources `type="image/webp"` (the article's) |
| `<ul>` / `<ol>` (after `Columns: 2` / `lg-2` / `xl-2`) | `ul.theme-list` / `ol.theme-list` (`.count-md-2` / `.count-lg-2` / `.count-xl-2`) |
| `Button: <link>` | `a.theme-btn.mt-3[rel=nofollow]`, plain-text label |
| `Call for details` / `Call: label` | the same to `tel:##phonecode##` (default "Call Us: ##phone##"; the DOM has no phone button) |
| links in text | external: `rel="nofollow" target="_blank"`; `tel:`: `rel="nofollow"`; site links as they are |
| FAQ heading + deeper question headings | `section > h2` + intro + `.accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]`; Bangla questions get `bn-font` (as in the DOM); first open |

### Blog Page images

Checked on https://www.trendyfurnitureltd.com on 2026-11-19.

| Section | Image |
|---|---|
| article | the DOM's `top-10-furniture-brands.jpg` + webp sources. **The .jpg is missing on the live site (404)**; the webp sources load, so browsers show the picture |
| "10 best furniture companies…" (in item 1, "Trendy Furniture Ltd."), "Tips on how to choose…" | the DOM's own pictures |
| "Why does choosing the right furniture brand matter?" | `furniture-buying-guide-in-bangladesh.webp` (/about-us/blog/furniture-buying-guide) |
| "Why trust ##siteName## in Bangladesh?" | `best-furniture-supplier-in-bangladesh.webp` (/about-us/blog/furniture-buying-guide) |
| any other heading | `blogPage.fallbackImages`: 6 blog pictures (930×400) of other posts, each once per page, then again in turn |

Known differences from the DOM: the 2 imageless sections get a picture;
pasted `<strong>` becomes `<b>` (the app's paste handler).

## Card output types (from the Inner Page DOM)

| Output | Section | Markup |
|---|---|---|
| Service Card | "Complete apartment interior design services in Dhaka" | `section.padding-top-bottom.bg-color` > `.col-xl-11.text-center.mx-auto.mb-5` + `.row.justify-content-center` > `.service-card` |
| Process Card | "Our apartment interior design process" | the same header + `.row.mt-5.process-wrapper` > `.process-card > .process-content` (no image) |

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Cards:` / `Steps:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one card / step; `End cards` / `End steps`
or a button in the last card / step goes below. A pasted `Cards:` / `Steps:` line is ignored.
Without a section heading only the card row is written.
