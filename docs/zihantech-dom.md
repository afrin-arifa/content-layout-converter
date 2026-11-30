# Zihan Tech (zihantech.com.bd) – DOM reference

## Source

`~/abit/Zihan Tech/` (same files in `~/zzz/aa/ABIT Websites/Zihan Tech/`):

| File | Use |
|---|---|
| Blog Page demo DOM (pasted 2026-11-18) | the complete Bangla Blog Page – **the reference** (`tests/fixtures/zihantech-blog-reference.js`) |
| `blog/what-is-aac-block-bn.html` (369 lines) | the earlier version of that page (img 850×350, sidebar `##phone##` + review count); superseded |
| `zihantech-blog.html` | English Blog Page skeleton (empty headings): wrapper without `bn`, phone button, English sidebar |
| `blog/draf-bn.html` | Bangla skeleton (same layout, `bn` wrapper) |
| `blog/check.html` | empty |

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the reference's FAQ `<section>` |
| UL / Table | ready: `ul.checked`; `.table-responsive.mt-3 > table.table.table-bordered.data-table > thead` (no class) |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`): the Inner Page DOM pasted 2026-11-18 (see **Inner Page** below) |
| Inner Page FAQ | ready: that DOM's FAQ `<section>` |
| Service Card | ready: the Inner Page DOM's equipment cards (see below) |
| Left / Right / No Image, OL, other card output types | pending: no DOM supplied (no `<ol>` in any DOM) |

## Inner Page

Source: the Inner Page DOM pasted on 2026-11-18, "Biomass pellet machines
supplier in Bangladesh" (live at /products/biomass-pellet-machine; verbatim:
`tests/fixtures/zihantech-inner-reference.js`).

| Pasted content | Output |
|---|---|
| first heading + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1`, blocks, `a.themeBtn`) `+ .col-lg-6 > picture` (not lazy, image right) |
| every later heading | its own `section.padding-top-bottom[.bg-light]` (every H1–H6 independent, pasted tag kept) with the DOM's image row: `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` (heading + blocks) `+ .col-lg-6 > picture` (lazy) |
| background / image side | in turn from `innerPage.sectionStyles` (8 entries, the DOM's order: bg-light / plain alternate; sides of the DOM's image sections kept). `Image left:` / `Image right:` overrides one section. The CTA is not counted; cards and FAQ are |
| heading classes | `h1` none; `h2` none in an image row (`large-heading mb-4` full width); `h3`–`h6` `mb-4`; FAQ `h2.large-heading` |
| section image | **every hero / content section has one**: pasted `<picture>` / `<img>` / `Image: slug \| alt` (image column), else `innerPage.sectionImages[heading slug]`, else the next unused `innerPage.fallbackImages` entry. `picture > source[media="(max-width: 400px)"][type=image/webp] + img` 690×650 (configured sizes kept) |
| `<ul>` (after `Columns: 2` / `Columns: lg-2`) | `ul.checked` (`.count-md-2` / `.count-lg-2`) |
| `<table>` | `.table-responsive.mt-3 > table.table.table-bordered.data-table` |
| `Button: <link>` | `a.themeBtn[.mt-4][rel=nofollow]` + `<i class="fa-regular fa-message">` (`fa-solid fa-phone-volume` when the label has `##phone##`); no `mt-4` in the hero |
| `Call for details` / `Call: label` | `a.themeBtn.mt-4[href=tel:##phone##]` "label" (default "Call Us Now!") + `fa-solid fa-phone-volume` |
| links in text | external: `target="_blank" rel="nofollow"`; `tel:`: `rel="nofollow"` (as in the DOM) |
| `Cards:` in a section, then deeper headings | `.text-center` (h2, no class + intro) `+ .row.justify-content-center.mt-5 > .col-lg-4.col-md-6[.mb-5…] > .service-card > .service-img > picture (480×355) + .service-content > h3 + .service-text`; `End cards` (or a button in the last card) → `.text-center.mt-5` below. A card's image: pasted / `Image:` / `sectionImages`; none → no `.service-img` |
| `CTA:` in a section | `.cta-section > .container.position-relative > .cta-thumb > img` (pasted / `sectionImages` / `innerPage.cta.image`) `+ .col-lg-7 > div.large-heading + p + .mt-5 >` the DOM's 3 buttons (call, WhatsApp, quote) |
| FAQ heading + deeper question headings | `section > .text-center.mb-5 > h2.large-heading + .accordion-box > .accordion#accordionExample > .card` (`.card-header#faq-N > h3.mb-0 > button`, `#collapseN.collapse[.show] > .card-body`); first open |

### Inner Page images

All checked (HTTP 200) on https://www.zihantech.com.bd on 2026-11-18.

| Section | Image |
|---|---|
| hero, "Comprehensive…", "Raw materials…", "Installation…", "Why choose…", 6 cards, CTA | the DOM's own pictures |
| "Biomass pellet machines" (no image in the DOM) | `zihan-tech-biomass-pellet-production-solutions.webp` (blog: biomass pellet machine cost and ROI) |
| "Biomass pellet machine price in Bangladesh" (none in the DOM) | `biomass-pellet-machine-cost-by-production-capacity.webp` (same blog) |
| "Applications of biomass pellets" (none in the DOM) | `biomass-pellets-for-industrial-fuel.webp` (/products/biomass-pellet) |
| any other heading | `innerPage.fallbackImages`: 6 general Zihan Tech pictures, each once per page |

Known differences from the DOM: the 3 imageless sections get the image row
(their `h2` then has no class, as the DOM's image rows); pasted `<strong>`
becomes `<b>` (the app's paste handler).

## Blog Page

| Pasted content | Output |
|---|---|
| first heading (Bangla → Bangla page) | `.padding-top-bottom-blog.bn` (English page: no `bn`) `> .container > .row.justify-content-center > .col-lg-8.col-md-10 > <article>` with `h1` (no class) + blocks |
| every later heading | its own `<section>` with the pasted `hN` (no class), in order |
| `<picture>` / `<img>` / `Image: slug \| alt` | `picture.d-block.mb-4 > source[media="(max-width:440px)"]` (mobile, no type) `+ img` 830×350, where pasted; lazy except in the article |
| a section without a pasted image | **every content section has an image**: `blogPage.sectionImages[key]` (Bangla heading: its text; else its slug), else the demo DOM's pictures (`blogPage.defaultImages`): the article gets `aac-block-benefits-construction` (not lazy), every other section `aac-block-main-features` (lazy) – after the first paragraph. The FAQ has none (as in the DOM). All verified (HTTP 200) on zihantech.com.bd |
| `<ul>` (after `Columns: 2` / `Columns: lg-2`) | `ul.checked` (`.count-md-2` / `.count-lg-2`) |
| `<ol>` | `<ol>` without a class (no `<ol>` in the DOM) |
| `<table>` | `.table-responsive.mt-3 > table.table.table-bordered.data-table` |
| `Button: <link>` | `a.themeBtn[rel=nofollow]` label + `<i class="fa-solid fa-envelope">` |
| `Call for details` / `Call: label` | `a.themeBtn[href=tel:##phonecode##]` "সরাসরি কল: ##phone-bn##" (English: `tel:##phone##` "Call for Consultation! ##phone##") + `fa-mobile-screen` |
| article without a button | Bangla: the link button "বিস্তারিত জানুন"; English: the phone button (as each DOM) |
| a `tel:` link in text | gets `rel="nofollow"` (as in the DOM) |
| FAQ heading + deeper question headings | `<section> > h2.text-center` + `.accordion-box > .accordion#accordionExample > .card` (`.card-header#faq-N > h3 > button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show] > .card-body`). First open unless pasted open; a one-paragraph answer goes straight into `.card-body`, longer ones keep their blocks |
| sidebar | `blogPage.sidebar.bn` (the demo DOM: `##phone-bn##`, no review count) / `.en` (the English skeleton), verbatim |

`##related-widgets##` follows the wrapper.

### Known differences / to decide

- The Bangla sidebar heading and text are the AAC block page's own
  ("এএসি ব্লক কি? আধুনিক নির্মাণে সম্পূর্ণ ধারণা"); change
  `blogPage.sidebar.bn` per page if needed.
- The demo DOM has pictures in the article and 2 of its 9 sections; the
  other 7 get the default section picture (the same file in each, until
  `blogPage.sectionImages` gives a section its own).

## Service Card (from the Inner Page DOM)

"Equipment used in the biomass pellet production line": `section.padding-top-bottom` >
`.text-center` (heading + intro) + `.row.justify-content-center.mt-5` > `.service-card`
(`.service-img > picture` 480×355 + `.service-content > h3 + .service-text`), and the
blocks after the cards centred in `div.text-center.mt-5`.

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Cards:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one card; `End cards`
or a button in the last card goes below. A pasted `Cards:` line is ignored.
Without a section heading only the card row is written.
