# Hijaz Hajj Umrah (hijazhajjnumrah.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Blog Page**: `~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html`
(a Bangla blog). Verbatim copy: `tests/fixtures/hijaz-blog-reference.js`;
`tests/hijaz-blog-input.js` turns it back into pasted content and the test compares the
whole blog (no differences).

**Inner Page: pending.** The folder's `hajj-package/*.html` pages are package
layouts (a star-icon intro with `##Hajj-At-Glance##`, `.package-detail` tabbed
accordions, a day-by-day itinerary accordion, ribbons), not a general inner page.
They need their own design decision before a template is made.

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Everything else | pending |

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.padding-top-bottom-blog.bn > .container > .row.justify-content-center` > `.col-lg-8.col-md-10.mb-5.mb-lg-0` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Article | `article` > h1, text, `picture.d-block.mb-5` (mobile source and `.webp` source with type, `.jpg` img 950×400, eager), text, `div.theme-btn.mt-3 > a` | first heading; picture: pasted / `Image:` line, else the H1's slug `.jpg` after the first paragraph (a Bangla H1 has no slug: no picture); default button "প্রি রেজিস্ট্রেশন করুন" → `/hajj/hajj-pre-registration` |
| Section | `section` > hN, text, `picture.d-block.mb-5` (lazy), `.table-responsive > table.table.table-bordered > thead.thead-color.text-center`, `ul/ol.theme-list[.count-md-2 / .count-lg-2]`, `blockquote.highlighted-note.mt-5`, `div.theme-btn.mt-3 > a` | every later heading; `Columns: 2` / `Columns: lg-2` |
| Numbered | `span.digit-style.mt-3` ("১." … for a Bangla section heading, else "1.") + hN + content, flat in the section | `Numbered:` then deeper headings … `End numbered` |
| FAQ | `section` > `hN.small-heading` + intro + `.accordion-box.mt-5 > .accordion#accordionExample > .card > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed][aria-expanded=true for the first, else false][aria-controls]` + `#collapseN.collapse[.show][aria-labelledby][role=region][data-parent] > .card-body > p` | FAQ heading (the Bangla "প্রশ্ন" counts) + question headings |
| Sidebar | Bangla widget: profile 100×110, title, text, `tel:##phone##` with `##phone-bn##`, "যোগাযোগ করুন" `a.main-btn`, Google review, umrah / hajj package links | `Sidebar: title \| text` |

Buttons: `div.theme-btn.mt-3 > a`. A `Button:` link has no rel; `Call: label` ->
`tel:##phonecode##` with `rel="nofollow"`, "label: ##phone-bn##".
