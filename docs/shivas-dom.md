# Shivas Global (shivasglobal.com) – DOM reference

## Source

**Blog Page**: the Bangla Blog Page DOM pasted on 2026-11-30 ("মোবাইল এক্সেসরিজ
পাইকারি মার্কেট | ঢাকার সেরা হোলসেল মার্কেট"). Verbatim copy:
`tests/fixtures/shivas-blog-reference.js`; `tests/shivas-blog-input.js` turns it
back into pasted content and the test compares the whole blog.

**Inner Page**: the Inner Page DOM pasted on 2026-11-30 ("Green Palli Resort & Park | Best
family & corporate resort in Gazipur"). Verbatim copy:
`tests/fixtures/shivas-inner-reference.js`; `tests/shivas-inner-input.js` turns
it back into pasted content and the test compares every part. The disk files
in `~/abit/Shivas Global/` (March skeletons) are not used: the DOMs are pasted.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ block |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Everything else | pending: DOM not pasted yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, text, `a.theme-btn.mt-4 > span.btn-inner`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right (`Image left:` moves it); picture: pasted / `Image:` line, else the H1's slug `.jpg`; button default "Book Your Stay" |
| Backgrounds | `section.padding-top-bottom` + `bg-ash`, plain, in turn | the CTA block and the FAQ take a turn too |
| Image row (default) | text `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` + `.col-lg-6 > picture` (mobile source + img 690×450 lazy) | every section; image left, right, left … in turn (`Image left:` / `Image right:` choose) |
| Full width | `hN.theme-heading` + text + button | `Full width` |
| Centred | `.col-lg-11.text-center.mx-auto` > heading + text + button | `Centered` |
| Cards | `.col-lg-11.text-center.mx-auto.mb-5` header + `.row.justify-content-center` > `.col-lg-4.col-md-6…` > `.service-card` (`.img-box > picture` 545×300 lazy, `.content-box > div.title + p`) + `.text-center.mt-5 > a.theme-btn` | `Cards:` + deeper headings (each with its picture, else `/images/{slug}-thumb.webp`) … `End cards`, then a button |
| CTA | `div.padding-top-bottom.cta-sec-resort > .container > .cta-wrapper` > `div.cta-heading` + text + `.btn-box` (`a.theme-btn > span.btn-inner`, no rel; `a.cta-btn` tel:##phonecode## with the phone icon) | a heading with a `CTA` line, its text and `Button:` line |
| Lists | `ul` / `ol.theme-list[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.theme-btn.mt-4[rel=nofollow] > span.btn-inner` | `Button: <link>`; `Call: label` / `Call for details` → `tel:##phonecode##`, "label: ##phone##" |
| FAQ | `div.padding-top-bottom[.bg-ash] > .container > h2.theme-heading.mb-5` (+ intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + deeper question headings; first open; Bangla questions `bn-font` |

Card margins: `mb-5`, then `mb-{bp}-0` / `mb-{bp}-5` where the card's last-row
state changes (2 / 3 per row at md / lg); the last card none.

### Known differences from the DOM

1. Every section button has `rel="nofollow"`; the DOM's "Ask for Package
   Price" button has none.

## Blog Page

```
div.padding-top-bottom-blog.bn > .container > .row.justify-content-center
  .col-lg-8.col-md-10
    article      h1, text, picture.d-block.my-4, text, a.theme-btn.mt-4 > span.btn-inner
    section × n  plain hN, text, pictures, lists, sub-headings, numbered parts, buttons
    section      FAQ: .container > h2.theme-heading.mb-5 + .accordion > .faq-box
  .col-md-10.col-lg-4.mt-4.mt-lg-0 > .sticky-sidebar > .sidebar-widget
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Language | Bangla H1: `.bn` wrapper, Bangla digits (০১), `##phone-bn##`, Bangla button / sidebar texts; English H1: no `.bn`, 01, `##phone##`, English texts | the H1 |
| Article picture | `picture.d-block.my-4` > `source[media="(max-width: 440px)"][type]` (`-sm.webp`) + `source` (`.webp`) + `img` (`.jpg`) 950×400, eager | pasted picture / `Image:` line, else the H1's slug `.jpg` after the first paragraph |
| Section pictures | `picture.d-block.my-4` > `source[media="(max-width:440px)"]` + `img` 950×400 lazy | pasted pictures / `Image:` lines, where they are |
| Sub-headings | plain `hN` | `Subsections:` … `End subsections` |
| Numbered parts | `span.digit-style.mt-4` (০১ …) + `div.small-heading.mt-2` + blocks; blocks after `End numbered` in `div.mt-3` | `Numbered:` + deeper headings … `End numbered` |
| Small headings | `div.small-heading.mt-2` | H4–H6 |
| Lists | `ul` / `ol.theme-list[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.theme-btn.mt-4[rel=nofollow] > span.btn-inner` | `Button: <link>`; `Call: label` → `tel:##phonecode##`, "label: ##phone-bn##"; the article gets the link button when it has none |
| FAQ | `section > .container > h2.theme-heading.mb-5` (+ intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` (no `bn-font` inside the Bangla blog) | FAQ heading + deeper question headings |
| Sidebar | profile (80×80), `div.small-heading`, text, phone link, `a.main-btn` | `Sidebar: title | text`, else the config defaults |

The English texts (button labels, sidebar) are not from a DOM; replace them in
`config.js` when an English blog DOM is supplied.

### Blog Page: known differences from the DOM

1. The first `span.digit-style` is `০১`; the DOM has a stray emoji variation
   selector (U+FE0F) after it.

