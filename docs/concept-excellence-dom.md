# Concept Excellence (conceptexcellence.com)

Website id `conceptexcellence-com` (derived from the domain, like every other
website). Folder: `sites/conceptexcellence-com/`.

## Source

The Inner Page source is
`~/abit/Conceptexcellence/service-pages/manpower-jeddah/apartments-for-sale.html`
(469 lines). A verbatim copy is in `tests/fixtures/concept-inner-reference.js`.
`tests/concept-inner-input.js` turns it back into pasted content, and the tests
compare the generated page with it part by part, with attribute order and
whitespace normalized.

The Inner Page FAQ, UL and OL output types use the markup embedded in that same
DOM (`.accordion > .faq-box`, `ul.checked`, `ol.checked`).

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`) |
| Inner Page FAQ | ready (`templates/inner-faq.js`) |
| UL / OL | ready (shared renderer, class `checked`) |
| Table | ready: the shared renderer's standard output (`div.table-responsive > table.table.table-bordered.table-striped > thead.thead-color`), as for Dr. Tarafder. No Concept Excellence table DOM was supplied, so no site-specific table classes are used; send one to customise it |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready (`templates/blog-faq.js`, mode id `blog-faq`): the Blog Page DOM's FAQ section, separate from the Inner Page FAQ |
| Left / Right / No Image | pending: no DOM supplied |
| Service Card, Process Card | ready: the Inner Page DOM's card / process sections (see below) |
| other card output types | pending: no DOM supplied |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.padding-top-bottom > .container > .row.align-items-center`: `.col-lg-6.mb-5.mb-lg-0` (H1, blocks, button) + `.col-lg-6 > picture` 690×450 (not lazy). Without a button, the DOM's "Request a Quote" button (`/about-us/contact-us`) is added. Without an image: `/images/{h1-slug}.webp` |
| every later H1–H3 | its own `section.padding-top-bottom > .container`. Backgrounds follow the DOM order, repeated: `bg-gold`, plain, `service-sec`, plain |
| a pasted `<picture>` / `<img>`, or `Image: slug \| alt` | that section becomes the image row: `.row.align-items-center` > `.col-lg-6.mb-5.mb-lg-0` (heading + blocks) + `.col-lg-6 > picture` 690×450 lazy. A pasted image keeps its src, srcset, media, alt, width, height and loading |
| `Image left:` (empty, or with slug \| alt) | text column `col-lg-6 order-lg-last mb-5 mb-lg-0` (image on the left) |
| no image in a section | plain section (heading + blocks). No image is invented |
| H4–H6 | `h4.small-heading` + its own content, written flat after the current section's content (as the apartment-type headings in the DOM). Each one is still its own heading section with its own content; nothing is nested |
| `Cards:` (3 per row) / `Cards: 4` | the section's heading + intro in `.col-xl-11` (3) / `.col-lg-11` (4) `.text-center.mx-auto.mb-5`, then the following deeper headings up to `End cards` → `.row.justify-content-center > .col-* > .service-card > .service-img > picture` (510×300 lazy, `(max-width:440px)`) + `.service-content > h3.small-heading + p`. A linked card title → `div.small-heading > a`; external links get `target="_blank" rel="nofollow"` as in the DOM. Card titles never become sections |
| blocks after `End cards` | below the row (the row gets `mb-5`): note → `blockquote.highlighted-note`, button → `div.text-center.mt-5 > a.primary-btn` |
| `Process:` + a list | `ul.process-list > li > span "01" + div > div (title) + p (description)`. Title = the item's leading bold text (or the text before the first `:`) |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note.mt-4` with the inline content (`<b>Note:</b>` kept / added) |
| `Button: <link>` | `a.primary-btn.mt-4[rel=nofollow]` label + ` <span><i class="fa-solid fa-envelopes"></i></span>` |
| `Call for details` / `Call: label` | `a.primary-btn.mt-4[href="tel:##phone-code##"][rel=nofollow]` "Call Us: ##phone##" (or "label ##phone##") + `<span><i class="fa-solid fa-phone-arrow-right"></i></span>` |
| FAQ heading + deeper question headings | `section.padding-top-bottom.bg-gold > .container > .col-lg-11.text-center.mx-auto.mb-5` (heading + intro) + `.accordion > .faq-box > h3.faq-title + .faq-body`. The first is `open` / `active`. Arabic questions get `lang="ar"` on `.faq-box`. Questions never become sections |
| — | `##related-widgets##` last |

Card column margins follow the DOM. The last card has none. The second-last
has `mb-5 mb-md-0`. Other cards in the last row have `mb-5 mb-lg-0`
(3 per row) or `mb-5 mb-xl-0` (4 per row). Cards before the last row have
`mb-5`.

Placeholders (`##siteName##`, `##phone##`, `##phone-code##`,
`##related-widgets##`) are written exactly where the DOM has them. The
converter doesn't replace them; the website does.

Parsing for this mode only (config `parsing`): `keepRepeatedText` and
`keepImages`, as for Sangen and Optimal Interior.

The six-step `ul.process-list` is a separate structure, written only for a
list that follows a `Process:` line. Every other list goes through the shared
renderer as `ul.checked` / `ol.checked` (UL stays UL, OL stays OL). A table
inside an Inner Page section uses the same standard shared table output.

### Known differences from the DOM

- The parser trims image alt text. The DOM's `alt="Ongoing apartments "`
  is written as `alt="Ongoing apartments"`. The reference test applies this
  to a copy of the DOM before comparing.
- The paste sanitizer removes `target` / `rel` from inline links in
  paragraphs (e.g. the hero's `tel:` link). Card title links get them back
  from the template.

## Blog Page

Source: the Concept Excellence Blog Page DOM pasted in the task ("How to hire
skilled manpower for construction projects in Jeddah", 417 lines). A verbatim
copy is in `tests/fixtures/concept-blog-reference.js`.
`tests/concept-blog-input.js` turns it back into pasted content, and the tests
compare the generated page with it (main column part by part, then the whole
wrapper including the sidebar).

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `.padding-top-bottom-blog > .container > .row.justify-content-center > .col-md-10.col-lg-8.mb-5 > article`: H1, blocks in order, featured picture, CTA. Without a button: the DOM's "Discuss Your Requirement" (`/about-us/contact-us`) |
| featured image | the first pasted `<picture>` / `<img>` or `Image: slug \| alt` line, in place, not lazy. Without one: `/images/{h1-slug}.webp` after the first two blocks |
| every later heading | its own `<section>` with its heading at its original level (every H1–H6 independent, nothing nested) |
| a pasted image / `Image:` line in a section | `picture.d-block.mb-3` in place: `source` (`(max-width:440px)`, `-sm` srcset, `type="image/webp"` for a .webp source) + `img` 850×350 `loading="lazy"`. A pasted image keeps its own values |
| a list | shared renderer: `ul.checked`, `ol.checked.mb-4` |
| `Columns: 2` before a list | `ul.checked.count-md-2` |
| a list followed by a button | `ul` gets `mb-4` (as the DOM's "Why choose" list) |
| a table | shared renderer: `.table-responsive > table.table.table-bordered > thead.bg-light > th.align-middle > b` + `tbody > tr > td` (opt-in shared options `thClass`, `headerBold`) |
| `Button: <link>` | `a.primary-btn.mt-3[rel=nofollow]` label + ` <span><i class="fa-solid fa-envelope"></i></span>` |
| `Call for details` / `Call: label` | `a.primary-btn.mt-3[href="tel:##phone-code##"]` "Call Us: ##phone##" + ` <span><i class="fa-solid fa-phone-volume"></i></span>` |
| FAQ heading + deeper question headings | `<section> > div.mb-5` (heading + intro) + `.accordion > .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active]`; the first entry is open / active, Arabic questions get `lang="ar"`; questions never become sections |
| — | sidebar column `.col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget`, verbatim from the DOM (profile, phone, Contact Us, Google review with `##review-avg##` / `##review-count##`, "Construction Manpower Services" link) |
| — | `##related-widgets##` after the wrapper |

The Blog Page FAQ output type writes the same FAQ `<section>` on its own: 7 entries for the supplied FAQ, the first heading is the FAQ heading + intro (never a question), every later heading one `.faq-box`.

### Blog Page: known differences from the DOM

- The DOM's third header cell has no `align-middle` (the first two do). The
  shared option puts it on every header cell. The reference test applies this
  to a copy of the DOM before comparing.
- The sidebar is verbatim, so its text ("Need Construction Manpower?", the
  manpower link) is the same on every blog post.
- The paste sanitizer removes `target` / `rel` from inline links (the DOM's
  external hrsd.gov.sa links). The reference comparison bypasses it.

## Card output types (from the Inner Page DOM)

| Output | Section | Markup |
|---|---|---|
| Service Card | "Apartment brokerage services in Jeddah" | `section.padding-top-bottom` > `.col-xl-11.text-center.mx-auto.mb-5` (heading + intro) + `.row.justify-content-center` > `.service-card`; `Cards: 4` in the intro gives the 4-per-row `.col-xl-3` grid |
| Process Card | "Our apartment buying assistance process" | `section.padding-top-bottom` > heading + intro + `ul.process-list` (`span` "01" + step title + `p`) |

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Cards:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one card; `End cards`
or a button in the last card goes below. A pasted `Cards:` line is ignored.
Without a section heading only the card row is written.

The Process Card also takes the Inner Page input as it is: one heading with a
list (`<b>Title</b> text` items) is the process list. Both sections are written
without a background (the DOM's 4-card section sits on `bg-gold`; the Service
Card uses the plain one).
