# AB Power Engineering (abpowerbd.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/AB Power/service and solution/switchgear-installation.html`.
Verbatim copy: `tests/fixtures/abpower-inner-reference.js`; `tests/abpower-inner-input.js`
turns it back into pasted content and the test compares every part.

**Blog Page**: `~/abit/AB Power/blog/solar-panel-price-bangla.html` (a Bangla blog).
Verbatim copy: `tests/fixtures/abpower-blog-reference.js`; `tests/abpower-blog-input.js`
turns it back into pasted content and the test compares the whole blog (no differences).

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.common-box` cards section; written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.common-sec` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.common-heading`, text, `a.btn.common-btn.mt-4`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right; default button "Get a Free Quote"; picture: pasted / `Image:` line, else the H1's slug `.jpg` |
| Sections | `section.common-sec` (no backgrounds) | every later heading |
| Image row | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn |
| Plain | `hN.common-heading` + text, `ul.checked[.count-md-2 / .count-lg-2]`, `ol.checked`, button | a section without an image; `Columns: 2` / `Columns: lg-2` |
| Cards | `.col-lg-11.text-center.mx-auto.mb-5` (heading + intro) + `.row.justify-content-center > .col-md-6.col-lg-4[.mb-5…] > .common-box > .img-box > img (480×300 lazy) + .content > div.small-heading + p.services-text`; `.text-center.mt-3 > a.btn.common-btn` | `Cards:` … `End cards`; image default `/images/{slug}-thumb.webp` |
| CTA | `##common-cta##` | that line -> the placeholder right after its section |
| FAQ | `.col-lg-11.text-center.mx-auto.mb-5` (`h2.theme-heading` + intro) + `.accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + question headings |

Buttons: `a.btn.common-btn.mt-4[rel=nofollow]`. A `Button:` line keeps its link and
label (tel: links too); `Call: label` -> `tel:##phonecode##`, "label: ##phone##".

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.common-sec-blog.bn > .container > .row.justify-content-center` > `.col-md-10.col-lg-8.mb-5.mb-lg-0` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Article | `article` > h1, text, `picture.d-block.mb-5` (mobile source, `.webp` img 770×350, eager), text, `a.btn.common-btn.mt-3` | first heading; picture: pasted / `Image:` line, else the H1's slug `.webp` after the first paragraph (a Bangla H1 has no slug: no picture); default button "আজই যোগাযোগ করুন !" |
| Section | `section` > hN (no class), text, `picture.d-block.mb-5` (lazy), `ul.checked`, `ol.checked.pl-4`, `.table-responsive > table.table.table-bordered.table-striped > thead.thead-color.text-center`, `blockquote.highlighted-note.mt-4`, `a.btn.common-btn.mt-3` | every later heading |
| Solar cards | `.row.justify-content-center > .col-md-6[.mb-5[.mb-md-0]] > .solar-card > .solar-card-content > div.solor-title + p` (a "Price:" paragraph -> `p.price`) | `Cards:` … `End cards` |
| CTA | `div.cta.mb-4 > .container > .row.align-items-center.text-center` > `.col-12` (span tagline, `div.large-heading.mb-lg-0` heading + `<br class="d-none d-xl-block" /><span>` second line) + `.col-12 > a.cta-phone.common-btn.btn.mt-5[href=tel:##phone##] > i.icon-phone-call` + "label: ##phone##" | a heading with `CTA: tagline \| second line`, `Call: label` (default "কল করুন") |
| FAQ | `section` > `hN.common-heading.text-center` + `.accordion.mt-4#accordionExample > .card > .card-header#headingOne > h4.mb-0 > button.btn.btn-link[.collapsed][aria-expanded=false][aria-controls]` + `#collapseOne.collapse[.show][role=region][aria-labelledby][data-parent] > .card-body > p` | FAQ heading + question headings |
| Sidebar | Bangla widget: profile 80×80, title, text, phone `##phone-bn##`, "যোগাযোগ করুন", Google review (`##review-avg-bn##`), "আমাদের সেরা পণ্যসমূহ" | `Sidebar: title \| text` |

Blog buttons: `Call: label` -> `tel:##phonecode##`, "label: ##phone-bn##".

## Differences from the source

- Inner Page: the core keeps link text plain, so `<a><strong>…</strong></a>` inside a
  paragraph comes out as `<a>…</a>` (two links in the cards' intro).
