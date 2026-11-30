# Eco Sphere (ecosphereasia.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/Eco Sphere/services/assurance-and-verification.html`.
Verbatim copy: `tests/fixtures/ecosphere-inner-reference.js`; `tests/ecosphere-inner-input.js`
turns it back into pasted content and the test compares every part.

The folder has no blog page, so the Blog Page stays pending.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (h1, text, `a.theme-btn.mt-4 > span`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right; default button "Contact for Consultation"; picture: pasted / `Image:` line, else the H1's slug `.jpg` |
| Sections | `section.padding-top-bottom[.bg-color]`; headings without a class | backgrounds in turn: bg-color, plain, … (the CTA and the FAQ take a turn) |
| Image row | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn |
| Plain | heading + text, `ul.theme-list[.count-lg-2]`, `ol.theme-list`, button | a section without an image; `Columns: lg-2` / `Columns: 2` |
| Cards | `.col-lg-11.text-center.mx-auto.mb-5` (heading + intro) + `.row.justify-content-center > .col-md-6.col-xl-4[.mb-5[.mb-xl-0]] > .single-service-box > .service-thumb > picture` (`media="(max-width:440px)"`, 545×380 lazy) `+ .service-content > h3 + p`; `.text-center > a.theme-btn.mt-5` | `Cards:` … `End cards`; image default `/images/{slug}-thumb.webp` |
| CTA | `div.cta-sec > .container > .row` > `.col-xl-6.col-md-6.mb-5.mb-lg-0` (`div.cta-heading` + p) + `.col-xl-6.col-md-6 > .cta-box` ("Get Your <br> span.color-green Free Consultation", `a.theme-btn.mr-3` Contact Us Now, "Or", `a.cta-call-us.ml-3[tel:##phonecode##]` with phone icon and "Call us <br> ##phone##") | a heading with `CTA` / `CTA: line \| highlight`, text, `Button:` |
| FAQ | `.col-lg-11.text-center.mx-auto.mb-5` (h2 + intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` (p, lists) | FAQ heading + question headings |

Buttons: `a.theme-btn[rel=nofollow] > span`. Link buttons `mt-4`; phone buttons
(`Call: label`, `Call for details`) `mt-5`, `tel:##phonecode##`, "label: ##phone##" –
as in the source. Ends with `##related-widgets##`.

## Differences from the source

- The cards' header has the class typo `text-cnter`; the output writes `text-center`.
