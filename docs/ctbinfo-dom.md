# CTB Fashion (ctbinfo.com) – DOM reference

## Source

Built on 2026-12-01 from the abit folder (the user asked to work from it):

**Inner Page**: the product page `~/abit/ctbinfo/product/office-bags.html`.
Verbatim copy: `tests/fixtures/ctbinfo-inner-reference.js`; `tests/ctbinfo-inner-input.js`
turns it back into pasted content and the test compares every section.

**Blog Page**: `~/abit/ctbinfo/blog/wholesale-bag-price-bangla.html` (Bangla blog).
Verbatim copy: `tests/fixtures/ctbinfo-blog-reference.js`; `tests/ctbinfo-blog-input.js`
turns it back into pasted content and the test compares the whole blog.

The folder's other files (`default/index.html`, `product/draf.html`, `blog/draf.html`) are empty.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's `section.faq-sec` |
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Product Card | ready (`templates/product-card.js`): the Inner Page's bag cards section (bg-solid); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Process Card | ready (`templates/process-card.js`): the Inner Page's process section (plain); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

Every section is `section.padding-top-bottom > .container`; every second one (the 2nd, 4th, …) adds
`bg-solid`. Headings are hN without a class.

| Part | Markup | Content |
|---|---|---|
| Hero | `.row.align-items-center` > `.col-xl-5.col-md-5.mb-5.mb-lg-0 > picture` (mobile source, `.webp` source, `.jpg` img 690×450, eager) + `.col-xl-7.col-md-7` > h1, `p.product-desc`, `ul.theme-list.mt-4`, `a.main-btn[rel=nofollow] > span` | first heading; picture: pasted / `Image:` line, else the H1's slug `.jpg`; default button "Request a Wholesale Quote" |
| Section | hN, text, `ul.theme-list` (`mt-3` right after the heading, else `mt-4`), `div.mt-4 > a.main-btn > span` | every later heading |
| Bag cards | hN + text + `.row > .col-lg-3.col-md-6 > .bag-card` > `.bag-gallery > a.bag-preview[href=image] > img` (510×510, lazy) + `h3.bag-title` + `a.bag-btn[href=##wpphone##][rel=nofollow] > span` | `Cards:` … `End cards`: each deeper heading is a card (image pasted / `Image:` line, else its slug `.webp`; `Button:` replaces "Get Price Quote") |
| Grid | hN + text + `.row.mt-2 > .col-lg-6` (hN + text) | `Grid:` … `End grid` |
| Process | hN + text + `.row.g-4.mt-2 > .col-lg-3.col-md-6` (hN + text) | `Process:` … `End process` |
| Split | `.row.align-items-center` > `.col-lg-6.mb-4.mb-lg-0` (hN + text) + `.col-lg-6` (the deeper headings + text) | a `Split` line |
| FAQ | `section.padding-top-bottom.faq-sec > .container` > hN + intro + `.accordion > .faq-box[lang=bn]` > `h3.faq-title[.open]` + `.faq-body[.active] > p` | FAQ heading + question headings; `lang="bn"` on a Bangla question; the first open |
| End | `##product-modal##` `##related-widgets##` | |

Buttons: `a.main-btn[rel=nofollow] > span`; `Call: label` -> `tel:##phonecode##`, "label: ##phone##".

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.padding-top-bottom-blog.bn > .container > .row.justify-content-center` > `.col-md-10.col-lg-8` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Article | `article` > h1, text, `picture.d-block.mb-4` (mobile source, `.webp` source, `.jpg` img 770×350, eager), text, `a.main-btn[rel=nofollow] > span` | first heading; picture: pasted / `Image:` line, else the H1's slug `.jpg` after the first paragraph; default button "পাইকারি দাম জানুন" |
| Section | `section` > hN, text, `.table-responsive > table.table.table-bordered` (plain thead), `blockquote.highlighted-note` (bold as `<strong>`), `ul.theme-list[.count-lg-2]`, button | every later heading; `Columns: lg-2`; `Note:` -> "নোট:" |
| Subsections | hN + content, flat in the section | `Subsections:` … `End subsections` |
| FAQ | `section` > `h2.theme-heading` + intro + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` | FAQ heading + question headings |
| Sidebar | logo (100×73), title, text, phone, `a.main-btn` contact, Google review (Bangla) | `Sidebar: title \| text` |
| End | `##related-widgets##` | |

Buttons: `a.main-btn[rel=nofollow] > span`; `Call: label` -> `tel:##phonecode##`, "label: ##phone-bn##".

Both pages: paste drops `rel`, so the templates add `rel="nofollow"` to text links to
`/about-us/contact-us` and `tel:` links, as the source pages have it.

## Differences from the source

- Blog Page: the phone number link in "সরাসরি প্রস্তুতকারকের কাছ থেকে…" is bold inside the
  link (`<a><b>##phone-bn##</b></a>`); the app does not keep bold inside links, so the
  output has `<a href="tel:##phonecode##" rel="nofollow">##phone-bn##</a>`.
