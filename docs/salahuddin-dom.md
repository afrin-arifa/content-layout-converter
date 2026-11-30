# Dr. Salahuddin (drsalahuddin.com) – DOM reference

## Source

**Inner Page**: the DOM pasted on 2026-11-30 ("Child constipation treatment in
Bangladesh"). Verbatim copy: `tests/fixtures/salahuddin-inner-reference.js`;
`tests/salahuddin-inner-input.js` turns it back into pasted content and the
test compares every part.

**Blog Page**: the DOM pasted on 2026-11-30 ("Neonatal jaundice in newborns: Signs,
causes, diagnosis and treatment in Bangladesh"). Verbatim copy:
`tests/fixtures/salahuddin-blog-reference.js`; `tests/salahuddin-blog-input.js`
turns it back into pasted content and the test compares the whole blog. The
files in `~/abit/dr. salauddin/` are not used: the DOMs are pasted.

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ section (with `##Disclaimer-en##`) |
| Everything else | pending: DOM not pasted yet |

## Blog Page

```
div.padding-top-bottom-blog > .container > .row.justify-content-center
  .col-md-10.col-lg-8
    article             h1, text, picture, a.main-btn.white.d-inline-block.mt-5
    section × n         hN, text, lists, pictures, notes, .simple-card rows, buttons
    div.cta-section     where its "CTA" line is
    section             FAQ: .mb-5 (h2.common-heading + intro) + .accordion-box > .accordion > .card
    div > ##disclaimer-en##
  .col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget
##related-widgets##
```

| Part | Markup | Content |
|---|---|---|
| Headings | `<hN>` with `span.secondary-color` | the bold parts of a pasted heading (a heading bold throughout: none) |
| Article picture | `picture` > `source[media="(max-width: 440px)"][type]` (`-sm.webp`) + `source` (`.webp`) + `img` (`.jpg`) 930×350, eager | pasted picture / `Image:` line, else the H1's slug `.jpg` after the first two paragraphs |
| Section pictures | `picture.d-block.mb-5` (no class as the section's last block) > mobile `source[type]` + `img` 930×350 lazy | pasted pictures / `Image:` lines, where they are |
| Lists | `ul.check-item` / `ol.pl-4` (+ `count-md-2` after `Columns: 2`; + `mb-4` before a picture or button) | lists |
| Notes | `blockquote.highlighted-note` | a pasted blockquote (kept as written, e.g. "Safety note:") or a `Note:` paragraph |
| Cards | `.row[.justify-content-center].mt-4 > .col-md-6.mb-5[.mb-md-0] > .simple-card > div.small-heading` + blocks; when the row ends the section: `justify-content-center` and `mb-md-0` on the last md row | `Cards:` + deeper headings … `End cards` |
| Buttons | `a.main-btn.white.d-inline-block.mt-N[rel=nofollow]` with the label as written; N: after a picture 5, a card row 2, a list 3, else 4 | `Call: label` / `Call for details` → `tel:##phone##`; `Button: <link>`; the article gets "Consult with Doctor" (phone) when it has none |
| CTA | `div.cta-section.mb-4.mt-3 > div.cta-heading` + text + button | a heading with a `CTA` line |
| FAQ | `.card[.bn-font] > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show] > .card-body > p` | FAQ heading + deeper question headings; first open; Bangla questions `bn-font` |
| Sidebar | profile (150×150), `div.small-heading`, text, phone link, Contact Us, Google review, Success Story | `Sidebar: title | text`, else the config defaults |

### Blog Page: known differences from the DOM

1. FAQ answers are plain `<p>`; the DOM's first two are `p.mb-3`.
2. Every section picture's mobile source has `type="image/webp"`; one DOM
   picture ("prevention and care tips") has none.

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (h1 with `span.secondary-color`, text, `a.main-btn.mt-4`) + `.col-lg-6 > picture` (source `-sm.webp` with media + type, img 635×450, eager) | first heading; image right (`Image left:` moves it); picture: pasted / `Image:` line, else the H1's slug `.webp`; button default "Consult with the Doctor: ##phone##" (phone) |
| Backgrounds | `section.padding-top-bottom` + `bg-green`, plain, in turn | the FAQ takes a turn; `##common-cta-section##` does not |
| Image row (default) | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (lazy) | every section; image right unless `Image left:`; `Heading above` puts the heading above the row |
| Full width | heading + text + button | `Full width` |
| Info boxes | heading + intro + `.row > .col-lg-6.mb-5[.mb-lg-0] > .info-box` (the card's own heading tag + blocks) + `.text-center.mt-4 > a.main-btn.mt-4` | `Cards:` + deeper headings … `End cards`, then a button |
| Lists | `ul.check-item[.count-md-2|.count-lg-2]` | `Columns: 2` / `Columns: lg-2` |
| Buttons | `a.main-btn.mt-4[rel=nofollow]`, label as written | `Call: label` / `Call for details` → `tel:##phone##`; `Button: <link>` |
| `##common-cta-section##` | the placeholder between sections | a `##common-cta-section##` paragraph → right after that section; else before the FAQ |
| FAQ | `.mb-4 > h2.common-heading` + `.accordion-box > .accordion#accordionExample > .card[.bn-font]` (`.card-header#faq-N`, `#collapseN.collapse[.show]` without role, bare-text `.card-body`) + `##Disclaimer-en##` | FAQ heading + deeper question headings |

### Inner Page: known differences from the DOM

1. An image-left text column is written `col-lg-6 order-lg-last mb-5 mb-lg-0`;
   the "Why choose" section has the same classes in another order.
2. Every section button is `a.main-btn.mt-4`; the "Why choose" button is
   `main-btn white mt-4`.

