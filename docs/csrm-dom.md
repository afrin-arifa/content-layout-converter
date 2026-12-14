# CSRM (csrm.com.bd)

Website id `csrm-com-bd` (derived from the domain). Folder: `sites/csrm-com-bd/`.

## Source

The Inner Page source is `~/abit/csrm/service/bulk-rebar-supply.html` (509
lines). A verbatim copy is in `tests/fixtures/csrm-inner-reference.js`.
`tests/csrm-inner-input.js` turns it back into pasted content, and the tests
compare the generated page with it part by part, with attribute order and
whitespace normalized.

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`) |
| Inner Page FAQ | ready (`templates/inner-faq.js`): the DOM's `.accordion > .faq-box` |
| UL | ready: shared renderer, `ul.theme-list` (the DOM's class) |
| OL | ready: shared renderer, `ol.theme-list`. The DOM has no `<ol>`; this is the shared output |
| Table | ready: shared renderer. Its classes are the DOM's (`table.table.table-bordered.table-striped > thead.thead-color`) |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`): the Bangla Blog Page DOM |
| Blog Page FAQ | ready (`templates/blog-faq.js`): the Blog Page DOM's FAQ section (not the Inner Page FAQ) |
| Common Card | ready: the Inner Page DOM's rebar grades section (see below) |
| Left / Right / No Image, other card output types | pending: no DOM supplied |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.padding-top-bottom > .container > .row.align-items-center`: `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, blocks, buttons) + `.col-lg-6 > picture` 670×600 (not lazy). Without an image: `/images/{h1-slug}.webp`. No button is added when none is given |
| every later heading | its own `section.padding-top-bottom > .container` with `hN.theme-heading`. Backgrounds alternate as in the DOM: `dark-bg`, plain, `dark-bg`, … (the FAQ section continues the alternation) |
| a pasted `<picture>` / `<img>`, or `Image: slug \| alt` | image row: `.row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (heading + blocks) + `.col-lg-6 > picture` 690×450 lazy. A pasted image keeps its values |
| `Image left:` | text column `col-lg-6 order-lg-last mb-5 mb-lg-0` |
| `Row:` | heading + blocks before the line go above the row, blocks after it into the text column (as the DOM's price section) |
| `Centre:` | `.col-lg-11.text-center.mx-auto` with heading + blocks |
| no image in a section | **every section has an image**: the image row with `/images/{heading-slug}.webp` (690×450 lazy, alt = heading; placeholders such as `##siteName##` left out of the file name). A `Centre:` section gets it too. Only a Bangla heading (no usable file name) leaves the section without an image: then `Centre:` gives the centred block, otherwise it is plain. Product-card sections use their card images; the FAQ has none |
| `Cards:` … `End cards` | the deeper headings between become `.col-md-6 > .common-item > .common-feature > a > img` (510×356 lazy) `+ .common-content > .title > h3 > a + p`. The image link is the title's link. Card titles never become sections. Columns: `mb-5`; the last row `mb-5 mb-md-0`; the last card none |
| a button after `End cards` | `div.text-center.mt-5 > a.theme-btn` |
| `Columns: 2` before a list | `ul.theme-list.count-md-2` |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note` |
| `Button: <link>` | `a.theme-btn[rel=nofollow]` + the DOM's inline SVG arrow |
| `Call for details` / `Call: label` | `a.theme-btn[href="tel:##phone##"]` "Contact Us Today: ##phone##" (or "label ##phone##") + SVG |
| FAQ heading + deeper question headings | `section > .container > .col-lg-11.text-center.mx-auto.mb-5` (h2 + intro) + `.accordion > .faq-box > h3.faq-title + .faq-body`. The first entry is `open` / `active`. Every entry is a plain `faq-box` (no `bn-font`, Bangla questions too), as in the DOM. Questions never become sections |
| — | `##related-widgets##` last |

Button spacing follows the DOM: after a paragraph `theme-btn`, after a note
`theme-btn mt-5`, after a table or list `theme-btn mt-4`.

Placeholders (`##siteName##`, `##phone##`, `##related-widgets##`) are written
where the DOM has them. The converter doesn't replace them.

### Known differences from the on-disk DOM

- Every content section has an image (requested). The DOM's three sections
  without one (rebar sizes, why choose, the centred CTA) get the image row with
  their heading-slug image: `/images/csrm-rebar-sizes-and-specifications.webp`,
  `/images/why-choose-for-bulk-rebar-supply.webp`,
  `/images/get-bulk-rebar-supply-for-your-project.webp`. These files must
  exist on the website. The reference test applies this to a copy of the DOM.
- The paste sanitizer removes `rel` from inline links in paragraphs (the
  centred section's "Contact us" link). The reference comparison bypasses it.

## Blog Page (Bangla)

Source: `~/abit/csrm/blog/international-standard-rod-bangla.html` (448 lines).
A verbatim copy is in `tests/fixtures/csrm-blog-reference.js`.
`tests/csrm-blog-input.js` turns it back into pasted content. The tests
compare the main column part by part, then the whole wrapper including the
sidebar. The generated Blog Page uses `.custom-container` for its outer
wrapper; the Inner Page and standalone Blog Page FAQ retain `.container`.

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `.padding-top-bottom-blog.bn > .custom-container > .row.justify-content-center > .col-lg-8.col-md-10.mb-5.mb-lg-0 > article`: `h1.theme-heading`, blocks in order. Without a button: the DOM's "CSRM রড সম্পর্কে জানুন" (`/about-us/contact-us`) |
| every later heading | its own `<section>` with `hN.theme-heading` at its original level |
| a pasted `<picture>` / `<img>` or `Image: slug \| alt` | `picture.d-block.mb-5` in place: `source` (`(max-width: 440px)`, `type="image/webp"` for .webp) + `img` 903×380 by default, lazy except in the article |
| no image in the article / a section | **every section has an image**: `/images/{heading-slug}.webp` after the first paragraph (where the DOM's section images sit), alt = heading, placeholders left out of the file name. A Bangla heading gives no usable file name (only stray Latin words such as "CSRM"), so such a section needs a pasted image or an `Image:` line. The FAQ has none |
| `Steps:` … `End steps` | the deeper headings between become the DOM's numbered sequence, flat in the section: `div.digit-style` (Bengali numeral ১, ২, …) + `div.small-heading` (the step title) + its blocks. Step titles never become sections |
| a list | shared renderer: `ul.theme-list` |
| `Columns: 2` / `Columns: lg-2` before a list | `ul.theme-list.count-md-2` / `ul.theme-list.count-lg-2` |
| a table | shared renderer: `.table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color` |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note.mt-4` |
| `Button: <link>` | `a.theme-btn.black[rel=nofollow]` + the blog's SVG arrow (`width="15px"`) |
| `Call for details` / `Call: label` | `a.theme-btn.black[href="tel:##phone-code##"]` "যোগাযোগ করুন: ##phone-bn##" (or "label ##phone-bn##") + SVG |
| FAQ heading + deeper question headings | `<section> > h2` (no class, as in the DOM) + intro + `.accordion.mt-5 > .faq-box > h3.faq-title + .faq-body`. The first entry is `open` / `active`. Questions never become sections |
| — | sidebar `.col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget`, verbatim from the DOM (logo, Bangla heading and text, `##phone-bn##` link, contact button, Google review with `##review-avg-bn##` / `##review-count-bn##`, products link) |
| — | `##related-widgets##` after the wrapper |

The Blog Page FAQ output type writes the same FAQ `<section>` on its own.

### Blog Page: notes

- The sidebar is verbatim, so its text is the same on every Bangla blog post.
- In the app, the paste sanitizer removes `target` / `rel` from inline links
  (the BUET / BSTI links), as for every website. The reference comparison
  bypasses the sanitizer.
- This DOM has no `bn-font` class; none is added.

## Common Card (from the Inner Page DOM)

"Rebar grades we manufacture and supply": `section.padding-top-bottom.dark-bg` >
heading + intro + `.row.justify-content-center` > `.common-item > .common-feature`
(img 510×356, linked when the title is a link; `.common-content > .title > hN` + text).

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Cards:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one card; `End cards`
or a button in the last card goes below. A pasted `Cards:` line is ignored.
Without a section heading only the card row is written.
