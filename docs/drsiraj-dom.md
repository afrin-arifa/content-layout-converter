# Dr. Siraj (drsirajbd.com) – DOM reference

## Source

**Blog Page**: the DOM pasted on 2026-11-30 ("Laser tattoo removal in
Bangladesh: Step-by-step process, safety & aftercare"). Verbatim copy:
`tests/fixtures/drsiraj-blog-reference.js`; `tests/drsiraj-blog-input.js` turns
it back into pasted content and the test compares the whole blog.

**Inner Page**: the DOM pasted on 2026-11-30 ("Fungal infection treatment in
Bangladesh"). Verbatim copy: `tests/fixtures/drsiraj-inner-reference.js`;
`tests/drsiraj-inner-input.js` turns it back into pasted content and the test
compares every part. It replaced the earlier `~/abit/Dr. Siraj/sirajbd-inr.html`
skeleton; only the skeleton's `Treatments:` card grid (`.treatments-card`) is kept.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ section |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Everything else | pending: no DOM yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0.col-xl-7.order-lg-last` (`.border-line > h1.theme-heading`, text, `a.theme-btn.mt-4`) + `.col-lg-6.col-xl-5 > picture` (mobile source, `.webp` source with type, `.jpg` img 555×460, eager) | first heading; image on the left (`Image right:` moves it); picture: pasted / `Image:` line, else the H1's slug `.jpg`; button default "Book An Appointment" |
| Backgrounds | `section.padding-top-bottom` + `bg-green`, plain, `hexagon-bg`, plain, in turn (the FAQ takes a turn) | `Background: green / hexagon / plain` sets the turn from that section on |
| Image row (default) | image right: text `.col-lg-7.mb-5.mb-lg-0` + `.col-lg-5`; image left: the hero's columns; picture: mobile source + img 555×460 lazy | every section; image right, left, right … in turn; `Image left:` / `Image right:` choose |
| Full width | `.border-line > hN.theme-heading` + text + button | `Full width` |
| Centred | `.col-lg-11.text-center.mx-auto` > `.border-line.center > hN.theme-heading` + text + button | `Centered` |
| Steps | `.col-lg-11.text-center.mx-auto.mb-5` (centred heading + intro) + `.step-card-box > .step-card` (`.number` 01, `.title`, text) + `.text-center.mt-4 > a.theme-btn.mt-4` | `Steps:` + deeper headings … `End steps`, then a button |
| Treatments (skeleton) | `section.padding-top-bottom.hexagon-bg` > `.text-center.text-white` header + `.row.justify-content-center.mt-5` > `.col-xl-3.col-lg-4.col-md-6…` > `.treatments-card` (image 500×300 above / below in turn; `h3.title > a`) + `.text-center > a.theme-btnTrns.mt-5` | `Treatments:` + deeper (linked) headings … `End treatments` |
| Lists | `ul` / `ol.theme-list[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.theme-btn.mt-4[rel=nofollow]` | `Button: <link>`; `Call: label` / `Call for details` → `tel:##phonecode##`, "label: ##phone##" |
| `##common-cta##` | the placeholder between sections | a `##common-cta##` paragraph → right after that section; else before the FAQ |
| FAQ | `.mb-5` (`.border-line > h2.theme-heading` + intro) + `.accordion > .faq-box[.bn-font]` + `blockquote.highlighted-note.mt-3 > ##disclaimer-en##` | FAQ heading + deeper question headings; first open; Bangla questions `bn-font` |

### Inner Page: known differences from the DOM

1. An image-left text column is written as the hero's
   `col-lg-6 mb-5 mb-lg-0 col-xl-7 order-lg-last`; the DOM's "How do we
   diagnose" section has the same classes in the order
   `col-lg-6 order-lg-last mb-5 mb-lg-0 col-xl-7`.

## Blog Page

```
div.padding-top-bottom-blog > .container > .row.justify-content-center
  .col-lg-8.col-md-10.mb-4.mb-lg-0
    article      .border-line > h1.theme-heading, text, picture.d-block.mb-4, text, a.theme-btn
    section × n  heading, text, pictures, lists, table, buttons
    section      FAQ: .border-line > h2 (no class), intro, .accordion > .faq-box[.bn-font]
    div > ##disclaimer-en##
  .col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Headings | H1 / H2: `.border-line > hN.theme-heading`; H3: plain `<h3>` | every heading starts a section |
| Sub-headings | `div.small-heading` + blocks inside the section | H4–H6, or `Subsections:` … `End subsections` |
| Article picture | `picture.d-block.mb-4` > `source[media="(max-width: 440px)"]` (`-sm.webp`, type webp) + `source` (`.webp`) + `img` (`.jpg`) 950×370, eager | pasted picture / `Image:` line, else the H1's slug `.jpg` after the first two paragraphs |
| Section pictures | `picture.d-block.mb-5` (no class as the section's last block) > mobile `source` + `img` 950×370 lazy | pasted pictures / `Image:` lines, where they are |
| Lists | `ul.theme-list[.count-md-2|.count-lg-2][.mb-4]` (`mb-4` when a picture follows) | `Columns: 2` / `Columns: lg-2` |
| Table | `div.table-responsive > table.table.table-bordered > thead.th-color`; first `th.align-middle` | first row = header |
| Buttons | `a.theme-btn[rel=nofollow]` (no wrapper) | `Button: <link>`; `Call: label` → `tel:##phonecode##` with the label as written; the article gets "Book Appointment" (phone) when it has none |
| FAQ | `.faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + deeper question headings; first open; Bangla questions `bn-font` |
| Sidebar | profile (thumb), `div.small-heading`, text, phone, Contact Us, Google review, Chamber | `Sidebar: title | text`, else the config defaults |

### Blog Page: known differences from the DOM

1. A `srcset` the DOM writes over several lines is written as one trimmed URL.

