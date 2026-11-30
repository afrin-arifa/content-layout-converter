# Sampan Resort (sampanresort.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Blog Page**: `~/abit/Sampan/blog/dhaka-coxs-bazar-train-service-bn.html` (a Bangla blog).
Verbatim copy: `tests/fixtures/sampan-blog-reference.js`; `tests/sampan-blog-input.js`
turns it back into pasted content and the test compares the whole blog (no differences).

The folder has no inner page, so the Inner Page stays pending.

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Everything else | pending: no source yet |

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.area-padding-blog.dark-area.bn > .container > .row.justify-content-center` > `.col-lg-8.col-md-10.mb-5.mb-lg-0` + `.col-md-10.col-lg-4 > .sticky-sidebar` | |
| Headings | hN without a class; the highlighted part in a bare `<span>` | the heading's bold part |
| Article | `article` > h1, text, `picture.d-block.mb-5` (mobile source with type, `.webp` img 770×430, eager), text, `a.btn.common-btn.mt-2[rel=nofollow]` | first heading; picture: pasted / `Image:` line, else the H1's slug `.webp` after the first paragraph (a Bangla H1 has no slug: no picture); default button "আজই রুম বুক করুন" |
| Section | `section` > hN, text, `picture.d-block.mb-5` (lazy), `.table-responsive.mt-4 > table.table.table-bordered > thead.bg-color`, `blockquote.highlighted-note.mt-4` (`<b>label:</b>` as pasted), `ul.check-square`, button | every later heading |
| Subsections | the following headings written flat in the section (hN + content) | `Subsections:` … `End subsections` |
| FAQ | `section` > hN + intro + `.accordion.mt-4#accordionExample > .card > .card-header#headingOne > h3.mb-0 > button.btn.btn-link[.collapsed][aria-expanded][aria-controls]` + `#collapseOne.collapse[.show][aria-labelledby][role=region][data-parent] > .card-body` (bare answer) | FAQ heading (the Bangla "প্রশ্ন" counts) + question headings |
| Sidebar | Bangla widget: profile 80×80, title, text, `a.main-btn` phone (`##phone-bn##`), contact `a.main-btn`, Google review (`##review-avg-bn##`), "বুকিং করুন" | `Sidebar: title \| text` |

Buttons: `a.btn.common-btn.mt-2[rel=nofollow]`. A `Button:` link keeps its href (an
http(s) link gets `target="_blank"`); `Call: label` -> `tel:##phone##`, "label: ##phone-bn##".
