# For a Place to Live (foraplacetolive.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Blog Page**: `~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html`.
Verbatim copy: `tests/fixtures/placetolive-blog-reference.js`;
`tests/placetolive-blog-input.js` turns it back into pasted content and the test compares
the whole blog. That page has no list; `ul.square-list` comes from the folder's other
pages (`blog/hidden-costs-of-renting-an-apartment.html`, the city pages).

The folder has only blog and city pages, so the Inner Page stays pending.

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Everything else | pending: no source yet |

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.area-padding-blog > .container > .row.justify-content-center` > `.col-md-10.col-lg-8` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Headings | hN without a class; the highlighted part `span.text-green` | the heading's bold part |
| Article | `article` > h1, text, `picture.img-box.d-block.mb-3` (mobile source with type, `.webp` img 750×350, eager), text, `a.btn-default.mt-2[rel=nofollow]` | first heading; picture: pasted / `Image:` line, else the H1's slug `.webp` after the first paragraph; default button "Contact Our Experts" |
| Section | `section` > hN, text, `.table-responsive > table.table.table-bordered > thead.thead-color`, `blockquote.highlighted-note` (`mt-4` after a table, else `mt-3`), `picture.img-box.d-block.mb-4` (lazy; `picture.img-box` when it ends the section), `ul.square-list[.count-md-2]`, button | every later heading; `Columns: 2` |
| Subsections | `h3.small-heading.mb-2` + content, flat in the section | `Subsections:` … `End subsections` |
| CTA | `div.sec-cta.mt-3 > .box-cta > div.cta-heading + p + a.btn-default.mt-4` | a heading with a `CTA` line, text, `Button:` |
| FAQ | `section > .container` > `h2.section-heading` + intro + `.accordion-box.mt-5 > .accordion#accordionExample > .card > .card-header#faq-N > h3.mb-0 > button.btn.btn-link[.collapsed][aria-expanded][aria-controls]` + `#collapseN.collapse[.show][aria-labelledby][role=region][data-parent] > .card-body` (bare answer). As on the published Ground-floor page (2026-12-03); the smart-home reference had `.row.mt-4 > .col-lg-12` and `.row > .col-md-12` wrappers around it | FAQ heading + question headings |
| Sidebar | widget without a profile image: title, text, phone, `a.main-btn` Contact Us, Google review, "Our All Properties" | `Sidebar: title \| text` |

Buttons: `a.btn-default.mt-2[rel=nofollow]`; `Call: label` -> `tel:##phone##`, "label: ##phone##".

## Differences from the source

- The first table's first two `<th>` have `class="align-middle"` (the other columns and the
  second table don't); the output writes plain `<th>`.
- One section picture lacks `loading="lazy"`; every section picture is lazy in the output.
