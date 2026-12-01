# Rongin Interior (rongininterior.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/Rongin Interior/hospitality/waiting-room.html` (the fullest page:
cards, CTA, FAQ and `##related-widgets##`). Verbatim copy:
`tests/fixtures/rongin-inner-reference.js`; `tests/rongin-inner-input.js` turns it back
into pasted content and the test compares every part (no differences).

That page has no image row; the image row comes from the same site's
`reformat/community-center.html`. `~/abit/Rongin Interior/blog.html` is a skeleton
without content, so the Blog Page stays pending.

The FAQ heading is "Common Questions": `core/faq-sections.js` now also takes
"common questions" as a FAQ heading.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.service-box` cards section (plain); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom.first-section` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, text, `a.theme-btn.mt-4`) + `.col-lg-6 > picture` (mobile source `(max-width: 440px)` `-sm.webp` + `.webp` img 690×450, eager) | first heading; image right; default button "Get a Design Quote"; image: pasted (its own path, e.g. `/images/hospitality/…`, written `.webp`) / `Image:` line, else the H1's slug |
| Sections | `section.padding-top-bottom[.bg-light]`; `hN.theme-heading` | backgrounds in turn: plain, bg-light, … (the CTA and the FAQ take a turn) |
| Image row | (community-center.html) text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture > img` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn |
| Plain | heading + text, `ul.check-item`, button | a section without an image |
| Cards | `.col-lg-11.text-center.mx-auto.mb-5` (heading + intro) + `.row.justify-content-center > .col-lg-4.col-sm-6[.mb-5] > .service-box.box-2 > .service-box-content > h3 + p`; `.text-center.mt-5 > a.theme-btn` | `Cards:` … `End cards`; every column `mb-5` but the last (as in the source) |
| CTA | `div.padding-top-bottom.cta-sec > .container > .cta-wrapper` > `div.title` + p + `.d-flex.align-items-center.flex-wrap` (`a.theme-btn` Contact Us + envelope icon, `.call-us` with phone icon, "Talk to our Designer", `span.f-number ##phone##`, hidden tel link) | a heading with `CTA` / `CTA: call text`, text, `Button:` |
| FAQ | `h2.theme-heading.mb-5` + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` (p, `ul.check-item`) | FAQ heading + question headings |

Buttons: `a.theme-btn.mt-4[rel=nofollow]`; link "label <i class="fa-solid
fa-envelopes"></i>"; phone (`Call: label`, `Call for details`): `tel:##phonecode##`,
"label: ##phone##<i class="fa-duotone fa-phone"></i>". Ends with `##related-widgets##`.

## Differences from the source

- The hero image is a bare `.jpg` img in the source; the output writes it as a `.webp` picture
  (asked on 2026-12-01: no `.jpg` in the first section, every site).
