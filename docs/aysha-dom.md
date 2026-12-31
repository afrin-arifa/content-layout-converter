# Hajj with Aysha (hajjwithaysha.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/hajj-with-aysha/umrah/umrah.html`. Verbatim copy:
`tests/fixtures/aysha-inner-reference.js`; `tests/aysha-inner-input.js` turns it back
into pasted content and the test compares every part.

**Blog Page**: the supplied Bangla Hajj guide DOM (`Pasted text #1`). Verbatim copy:
`tests/fixtures/aysha-blog-reference.js`; `tests/aysha-blog-input.js` turns it back
into pasted content and the test compares the complete blog.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.service-wrapper` cards section (islamic-pattern unless `Background:` names one); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`): article and later content sections use the site's Inner Page theme classes |
| Blog Page FAQ | ready: the Blog Page's FAQ section |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-head-II`, text, `a.theme-btn.mt-4`) + `.col-lg-6 > picture.mask-style-one` (mobile source, `.webp` img 690×583, eager) | first heading; image right; default button "Get Umrah Packages"; picture: pasted / `Image:` line, else the H1's slug `.webp` |
| Sections | `section.padding-top-bottom[.package-bg / .islamic-pattern]`; `hN.theme-head-II` | the source's backgrounds follow no cycle: a `Background: name` line sets one (`none` = plain); without it package-bg, islamic-pattern, plain in turn |
| Centred | `.col-lg-11.text-center.mx-auto.mb-5` (heading + intro), then a `##placeholder##` line (e.g. `##umrah-packages##`) bare | `Centered` |
| Image row | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture.mask-style-N` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn; masks two, three … in turn, `Mask: seven` names one |
| Plain | heading + text, `ul.theme-list`, button | a section without an image |
| Cards | centred header + `.row.service-row > .col-xl-4.col-sm-6[.mb-5[.mb-xl-0 / .mb-md-0]] > .service-wrapper > .details > .icon > img.svg 48×48 lazy` `+ h3 + p`; `.text-center.mt-5 > a.theme-btn` | `Cards:` … `End cards`; the card's pasted image is the icon |
| CTA | `section.padding-top-bottom > .call-action-bg` (`div.title`, p, `.cta-btns`: `a.theme-btn.d-none.d-sm-flex` booking button, WhatsApp link, "Request for Book", `##phone##`, hidden tel link; `img.bg-cta` lanterns) | a heading with `CTA` / `CTA: call text`, text, `Button:` |
| FAQ | `section.padding-top-bottom.shape-bg` > centred header + `.accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + question headings |

Buttons: `a.theme-btn.mt-4[rel=nofollow] > span.content > span.text + span.circle > img`
(arrow icon 25×25). `Call: label` / `Call for details` -> `tel:##phonecode##`,
"label: ##phone##". A paragraph that is only a `##placeholder##` is written bare.
Ends with `##related-widgets##`.

## Differences from the source

- The Blog Page wrapper keeps the source's `bn` class:
  `<div class="padding-top-bottom-blog bn">`.
- The cards' button wrapper is `<div class="text-center mt-5" rel="nofollow">`; a div
  takes no `rel`, so the output leaves it out.
