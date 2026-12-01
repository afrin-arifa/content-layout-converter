# N Biswas Group (nbiswasgroup.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/N Biswas Group/service/poultry-farm.html`. Verbatim copy:
`tests/fixtures/nbiswas-inner-reference.js`; `tests/nbiswas-inner-input.js`
turns it back into pasted content and the test compares every part (no
differences).

**Blog Page**: `~/abit/N Biswas Group/blog/upvc-roof-sheet-price.html`. Verbatim
copy: `tests/fixtures/nbiswas-blog-reference.js`; `tests/nbiswas-blog-input.js`
turns it back into pasted content and the test compares the whole blog.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Product Card | ready (`templates/product-card.js`): the Inner Page's roofing-types cards section (`Cards:` … `End cards`); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Banner | `div.inner-page-banner > img` (`/images/banner/{slug}.webp`, alt = H1, 1920×400) + `.banner-text-wrapper > .container > .banner-text > p.banner-heading` (`span.font-color` + text) [+ `p`] | `Banner: slug \| highlight \| text \| second line`, else the H1's slug and title |
| Hero | `article.common-sec` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, text, `a.btn.common-btn.mt-4[rel=nofollow]`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×400, eager) | first heading; image right (`Image left:` moves it); default button "Get A Free Quote" |
| Image row | `section.common-sec` > row; text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` (hN.theme-heading, text, lists, button mt-4) + picture (mobile source without type, `.webp` img 690×400 lazy) | default; image left, right, left … in turn (full-width sections don't count) |
| Full width | `section.common-sec > .container` > hN.theme-heading + text, `ul.check-square[.count-md-2]`, `.table-responsive > table.table.table-bordered > thead.thead-color`, button (mt-5 after a table, else mt-4) | `Full width` |
| Cards | `.text-center.mb-5` (h2.common-heading + intro) + `.row.justify-content-center` > `.col-md-6[.mb-5[.mb-md-0]] > .non-profit-organization > .img-box > picture (545×330) + div.small-heading + text` + `.text-center.mt-5 > a.btn.common-btn` | `Cards:` … `End cards` (deeper headings); a button after `End cards` goes below |
| FAQ | `section.common-sec` > h2.common-heading + intro + `#accordionExample.accordion.mt-5 > .card[.bn-font] > .card-header#headingOne > h3.mb-0 > button.btn.btn-link[.collapsed]` + `#collapseOne.collapse[.show] > .card-body` (bare answer) | FAQ heading + question headings; ids One, Two … |

Phone buttons: `tel:##phonecode##`, "label: ##phone##" (default "Order Now").
Ends with `##related-widgets##`.

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.common-sec-blog > .container > .row.justify-content-center` > `.col-md-10.col-lg-8.mb-5.mb-lg-0` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Article | `article` > h1.common-heading, text, `picture.d-block.mb-4` (mobile source with type, `.webp` source, `.jpg` img 770×430, eager), text, `a.btn.common-btn.mt-3` | first heading; picture: pasted / `Image:` line, else the H1's slug `.jpg` after the first paragraph; default button "Talk to a Consultant: ##phone##" (`tel:##phone##`) |
| Section | `section` > hN.common-heading, text, `ul.check-square[.count-lg-2]`, `.table-responsive.mt-4 > table.table.table-bordered > thead.bg-color`, `a.btn.common-btn.mt-3` | every later heading; `Columns: lg-2` |
| Picture | as the section's last block: `picture` (no class, mobile source without type, img 770×430 lazy) | pasted / `Image:` line |
| Types cards | `.row.justify-content-center.mt-4 > .col-sm-6[.mb-5] > .types-card.h-100 > picture (545×330) + .card-body > h3.small-heading + text` | `Cards:` … `End cards` |
| CTA | `div.cta.pattern-bg.d-block.mb-4.mt-4 > .container.text-center > div.large-heading + p.mt-2.mb-2 + a.cta-phone.common-btn.btn.mt-5 > i.icon-phone-call` | a heading with a `CTA` line, text, `Call: label` |
| FAQ | `section` > h2.common-heading + intro + `#accordionExample.accordion` (no mt-5), same cards as the Inner Page | |
| Sidebar | profile image, `div.small-heading`, text, phone link, Contact Us, Google review, "Clients of ##siteName##" | `Sidebar: title \| text` |

## Not covered by the source

A picture that is not a blog section's last block gets `d-block mb-4` (the
article picture's class); a note becomes `blockquote.highlighted-note`. The
source shows neither.
