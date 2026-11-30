# Dr. Tariq Akhtar Khan (drtariqakhtarkhan.com) – DOM reference

## Source

Both DOMs were pasted on 2026-11-30:

- Blog Page: "Rectal pain: Common causes, symptoms, diagnosis and treatment in
  Bangladesh" (copy: `tests/fixtures/drtariq-blog-reference.js`, input helper
  `tests/drtariq-blog-input.js`).
- Inner Page: "Tenesmus treatment in Bangladesh" (copy:
  `tests/fixtures/drtariq-inner-reference.js`, input helper
  `tests/drtariq-inner-input.js`).

The tests turn each DOM back into pasted content and compare the whole output.
The files in `~/abit/Dr. Tariqakhtarkhan/` are not used: the DOMs are pasted.

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ `<section>` (with `##disclaimer-en##`) |
| Service Card | ready: the Inner Page DOM's "Common conditions" `.service-box` section (see below) |
| UL | ready: `ul.check-item.mt-4` (the Inner Page DOM's list); standard UL rules |
| OL | ready: one `ol.check-item.mt-4` per list. No DOM has an `<ol>`; the class is the user's choice (2026-11-30) |
| Table | ready: the table DOM pasted on 2026-11-30 (`div.table-responsive > table.table.table-bordered > thead.bg-primary.text-white`, the Blog Page's table markup); a blank line between tables |
| Other cards, image layouts | pending: DOM not pasted yet |

## Blog Page

```
div.common-sec-blog > .container > .row.justify-content-center
  .col-md-10.col-lg-8.mb-5.mb-lg-0
    article      h1, text, picture.d-block.mb-4 (930×402, eager), text, div.mt-4 > a.main-btn
    section × n  heading, text, pictures (lazy), lists, tables, notes, buttons
    section      FAQ: div.mb-4 (h2 + intro) + .accordion#accordionExample > .card[.bn-font]
    div.container > ##disclaimer-en##
  .col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Headings | `<hN>` with `span.secondary-color` | the bold parts of a pasted heading (a heading bold throughout: none) |
| Article picture | `picture.d-block.mb-4` > `source[media="(max-width:440px)"]` (`-sm`) + `img` 930×402 | pasted picture / `Image:` line, else the H1's slug image after the first two paragraphs |
| Buttons | `div.mt-4 > a.main-btn[rel=nofollow]` label + arrow `img.ml-3` (10×16) | `Button: <link>`; `Call: label` / `Call for details` → `tel:##phone##`, "label: ##phone##"; the article gets "Book an Appointment" when it has none |
| Numbered causes | `span.digit-style` "01" (+ `mt-3` after a note) + the heading + its blocks, inside the section | `Numbered:` + deeper headings, closed by `End numbered` |
| Lists | `ul.check-item[.count-md-2]` | `Columns: 2` before a list |
| Tables | `div.table-responsive > table.table.table-bordered > thead.bg-primary.text-white` | first row = header |
| Notes | `blockquote.highlighted-note.mt-4 > <b>Note:</b> …` | `Note:` paragraph or pasted blockquote |
| FAQ | `.card[.bn-font] > .card-header#headingN > div.mb-0.headingN > h3 > button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show] > .card-body` (one paragraph: bare text) | FAQ heading + deeper question headings; first open; Bangla questions `bn-font` |
| Sidebar | profile (thumb 100×100, `div.small-heading`), text, phone link, Contact Us, Google review, Case Study | `Sidebar: title | text`, else the config defaults |

Ids are `One` … `Twenty`, then numbers.

### Known differences from the DOM

1. The first FAQ card's inner div is `mb-0 headingOne`; the DOM writes
   `mb-0 headingFive` (every other card matches its own number).

## Inner Page

```
article.common-sec   hero: .row.align-items-center > .col-lg-6.mb-5.mb-lg-0 (h1, text, a.main-btn)
                     + .col-lg-6 > .img-box > picture 690×450 (source media "(max-width: 440px)", type webp)
section.common-sec   one per heading (no alternating background)
div.common-sec       "Services:" grid
section.common-sec   FAQ: .mb-5 (h2 + intro) + .accordion.mb-5#accordionExample + div.mt-5 > ##disclaimer-en##
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Hero | as above; button default: phone "Call for Appointment: ##phone##" (`tel:##phonecode##`) | first heading; picture: pasted / `Image:` line, else the H1's slug image |
| Image row (default) | `.row.align-items-center` > text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > .img-box > picture` 690×450 lazy (`media="(max-width:440px)"`) | every section; image = pasted / `Image:` line / `/images/{heading-slug}.webp`; `Image left:` |
| Full width | heading + blocks in the container | `Full width` |
| Centred | `.text-center.mb-5` (heading + text) + `.text-center > a.main-btn` | `Centered` |
| Services | `div.common-sec` > `.text-center` (`h2.common-heading` + text) + `.row.justify-content-center.mt-5` > `.col-md-6.col-lg-4.col-xl-3…` > `.service-box` (`h3.small-heading` [link], `.img-box > [a] > .circle-animation + img` 150×150 lazy, text) + `.text-center.mt-5 > a.main-btn` | `Services:` + deeper headings (each with its image) … `End services`, then the button |
| Sub-headings | H4–H6 inside the section (no class); `Subsections:` headings as `hN.mt-2` | H4–H6 automatically; `Subsections:` … `End subsections` for H3 |
| Lists | `ul.check-item[.count-md-2|.count-lg-2].mt-4`; `mb-4` instead when a sub-heading follows | `Columns: 2` / `Columns: lg-2` |
| Buttons | `div.mt-4 > a.main-btn` + arrow (phone: `tel:##phonecode##`, "label: ##phone##") | `Button: <link>`, `Call: label` |
| FAQ | the Blog Page's `.card` accordion; answers as `<p>` blocks; `bn-font` for Bangla | FAQ heading + deeper question headings |

Service card margins follow the DOM's 2 / 3 / 4 per row (md / lg / xl):
`mb-5`, then `mb-{bp}-0` / `mb-{bp}-5` where the card's last-row state changes.

### Inner Page: known differences from the DOM

1. Every FAQ card's inner div is `mb-0 heading<N>`; the DOM writes
   `mb-0 headingFive` in cards 1, 6 and 7.
2. `Subsections:` headings are all `h3.mt-2`; the DOM's last two are `mt-3`.

## Service Card, UL, OL (from the Inner Page DOM)

- **Service Card**: the Inner Page's `Services:` section on its own
  (`div.common-sec`, `.text-center` with `h2.common-heading`, the
  `.service-box` row, a centred button), through `core/card-sections.js`: the
  first heading (when every later heading is deeper) is the section heading +
  intro, every other heading is one card, and `End services` or a button in
  the last card goes below. Without a section heading only the cards.
- **UL**: `<ul class="check-item mt-4">`, every item in one list, item N
  paired with paragraph N (shared UL rules).
- **OL**: each list its own `<ol class="check-item mt-4">`, a blank line
  between lists. Lists inside the Blog / Inner Page also write `ol.check-item`.

