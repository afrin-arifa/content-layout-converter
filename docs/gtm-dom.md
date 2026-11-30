# GTM Consultancy (gtmconsultancybd.com) – DOM reference

## Source

**Blog Page**: the DOM pasted on 2026-11-30 ("Latest company registration,
tax, and VAT compliance updates in Bangladesh"). Verbatim copy:
`tests/fixtures/gtm-blog-reference.js`; `tests/gtm-blog-input.js` turns it back
into pasted content and the test compares the whole blog.

**Inner Page**: the DOM pasted on 2026-11-30 ("Professional business advisory
services in Bangladesh"). Verbatim copy: `tests/fixtures/gtm-inner-reference.js`;
`tests/gtm-inner-input.js` turns it back into pasted content and the test
compares every part (no differences). The files in
`~/abit/gtm-consultancy-limited/` are not used: the DOMs are pasted.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ section |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Everything else | pending: DOM not pasted yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, text, `a.theme-btn.mt-4 > span.icon + span.btn-text`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right (`Image left:` moves it); picture: pasted / `Image:` line, else the H1's slug `.jpg`; button default "Book a Consultation" |
| Backgrounds | `section.padding-top-bottom` + `digital-sec`, plain, `bg-offer`, plain, in turn | the CTA block takes no turn; the FAQ is plain |
| Image row (default) | text `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` + `.col-lg-6 > picture` (mobile source `(max-width: 440px)` + img 690×450 lazy) | every section; image left, right, left … in turn (`Image left:` / `Image right:` choose) |
| Full width | `hN.theme-heading` + text + button | `Full width` |
| Centred | `.col-lg-11.text-center.mx-auto` > heading + text + button | `Centered` |
| Cards | `.col-lg-11.text-center.mx-auto.mb-5` header + `.row.justify-content-center` > `.col-lg-4.col-md-6…` > `.service-card` > `.service-content` (`hN.title` [link] + text) + `.service-img > picture` (545×300 lazy, mobile source `(max-width:440px)`) | `Cards:` + deeper (linked) headings, each with its picture (else `/images/{slug}-thumb.webp`) … `End cards` |
| Process | header + `.row.justify-content-center` > `.col-lg-5.col-md-6…` > `.service-card.process > .service-content` (`div.title`, text, `div.digit` 1, 2 …) + `.text-center.mt-5 > a.theme-btn` | `Process:` + deeper headings … `End process`, then a button |
| Industries | header + `.industries-box > .industry-item` (`.industry-icon > img`, `.industry-name`) + `.text-center.mt-5 > a.theme-btn` | `Industries:` + deeper headings, each with its icon (else `/images/theme-icon/{slug}-icon.svg`) … `End industries`, then a button |
| CTA | `div.cta-sec > .container > .row.align-items-center`: `.col-xl-7.col-md-6.mb-5.mb-lg-0` (`div.cta-heading` + text) + `.col-xl-5.col-md-6 > .cta-box` (box text with `span.color-yellow`, `.cta-call`: `a.theme-btn`, "Or", `a.cta-call-us` tel:##phonecode##) | a heading with a `CTA` / `CTA: line | highlight` line, its text and `Button:` line |
| Lists | `ul` / `ol.theme-list[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.theme-btn.mt-4[rel=nofollow] > span.icon + span.btn-text` | `Button: <link>`; `Call: label` / `Call for details` → `tel:##phonecode##`, "label: ##phone##" |
| FAQ | `section.padding-top-bottom` > centred header (.mb-5: `h2.theme-heading` + intro) + `.accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + deeper question headings; first open; Bangla questions `lang="bn"` |

Card margins: `mb-5`, then `mb-{bp}-0` / `mb-{bp}-5` where the card's last-row
state changes (cards: 2 / 3 per row at md / lg; process: 2 per row); the last card none.

## Blog Page

```
div.padding-top-bottom-blog > .container > .row.justify-content-center
  .col-lg-8.col-md-10.mb-5.mb-lg-0
    article      h1.theme-heading, text, picture.img-box.d-block.mt-4.mb-5, text, a.theme-btn.mt-4
    section × n  hN.theme-heading (+ "Subsections:" headings), text, tables, lists, notes, pictures, buttons
    section      FAQ: h2.theme-heading + intro + .accordion.mt-5 > .faq-box[lang="bn"]
  .col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Sections | one `<section>` per heading; the headings after a `Subsections:` line (any level) stay in it until `End subsections`; H4–H6 always do | every heading |
| Article picture | `picture.img-box.d-block.mt-4.mb-5` > `source[media="(max-width:440px)"][type]` (`-sm.webp`) + `source` (`.webp`) + `img` (`.jpg`) 950×400 `fetchpriority="high"` | pasted picture / `Image:` line, else the H1's slug `.jpg` after the first two paragraphs |
| Section pictures | `picture.img-box.d-block.mt-4.mb-5` (`my-5` as the section's last block) > `source[media="(max-width: 440px)"][type]` + `img` 950×400 lazy | pasted pictures / `Image:` lines, where they are |
| Tables | `div.table-responsive > table.table.table-bordered > thead.thead-color` | first row = header |
| Notes | `blockquote.highlighted-note.mt-4` | a pasted blockquote (kept as written, e.g. "Sources:") or a `Note:` paragraph |
| Lists | `ul` / `ol.theme-list[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.theme-btn.mt-4[rel=nofollow] > span.icon + span.btn-text` | `Button: <link>`; `Call: label` → `tel:##phonecode##`, "label: ##phone##"; the article gets "Get A Compliance Support" when it has none |
| FAQ | `section` > `h2.theme-heading` + intro + `.accordion.mt-5 > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + deeper question headings; Bangla questions `lang="bn"` |
| Sidebar | profile (80×80), `div.small-heading`, text, phone `a.theme-btn.mb-2`, Contact Us `a.theme-btn` | `Sidebar: title | text`, else the config defaults |

### Blog Page: known differences from the DOM

1. Every heading is `.theme-heading`; one DOM h4 ("What has changed in the BIN
   system?") is `.small-heading`.
2. Bold inside a link is not kept (`<a><b>…</b></a>` → `<a>…</a>`), the shared
   parser rule for every website.
3. The DOM's unclosed `<p><b>New rules…</b><p>` creates an empty `<p></p>`;
   it is not written.

