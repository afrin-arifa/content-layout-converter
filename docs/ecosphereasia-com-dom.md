# Eco Sphere Singapore (ecosphereasia.com) – DOM reference

## Source

**Inner Page**: the page the user pasted on 2026-12-01 ("Sustainability and ESG advisory
services in Singapore"). Verbatim copy: `tests/fixtures/ecocom-inner-reference.js`;
`tests/ecocom-inner-input.js` turns it back into pasted content and the test compares every part.

ecosphereasia.com.my has different HTML and its own templates (`sites/ecosphereasia-com-my`,
docs/ecosphere-dom.md).

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready: the services slider (`templates/service-card.js`) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom > .container` > `h1` above `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (text, `a.theme-btn.mt-4 > span`) + `.col-lg-6 > picture` (690×450) | first heading; image right (`Image left:` swaps); default button the phone "Request ESG Consultation: ##phone##"; picture pasted / `Image:` line, else the H1's slug (first section: `.webp` only, core/picture-format.js) |
| Services slider | `section.padding-top-bottom.services-section` > `img.shape-1` + `img.shape-2` (`/images/eco-shape-1.png` / `-2.png`) + `.container` > `.col-lg-9.mx-auto.text-center.text-white.mb-5` (`span.featured-title` EcoSphere, `hN.text-white`, intro) + `.service-slider-container > .swiper.services-slider > .swiper-wrapper > .swiper-slide > .single-service-box` > `.service-thumb` (linked img 515×320 + `.service-icon` linked img 64×64, lazy) `+ .service-content` (`div > a` title + `p`), `.swiper-button-prev` / `-next` (theme-icon prev / next), `.text-center.mt-5 > a.theme-btn` | `Cards:` … `End cards`; each deeper heading is a slide (its link on image, icon and title); `Image: slug \| alt` (else `/images/{slug}.webp`, the title), `Icon: slug \| alt` (else `/images/{slug}-icon.svg`, "{title} Icon") |
| Plain | `section.padding-top-bottom` > hN, text, `ul/ol.theme-list[.count-md-2]`, `a.theme-btn.mt-4` | a section without an image; `Columns: 2` |
| Image row | `section.padding-top-bottom.bg-color` > `.row.align-items-center` > text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (mobile source, `.webp` img 690×450, lazy) | a section with a pasted image / `Image:` line; left, right … in turn, or `Image left:` / `Image right:` |
| CTA | `div.cta-sec` > `.col-xl-6.col-md-6.mb-5.mb-lg-0` (`div.cta-heading` + p) + `.col-xl-6.col-md-6 > .cta-box` ("Get Your <br> span.color-green Free Consultation", `.d-flex.align-items-center.flex-wrap.cta-call` > `a.theme-btn.mr-3` Contact Us Now, "Or", `a.cta-call-us.ml-3[aria-label]`) | a heading with `CTA` / `CTA: line \| highlight`, text; the section after it gets `mt-4` |
| Wide CTA | `section.cta-sec` > `.col-xl-7.col-md-6…` + `.col-xl-5.col-md-6 > .cta-box` (plain `.cta-call`, contact link `rel="nofollow"`, phone link without aria-label) | a heading with `Wide CTA`, text |
| FAQ | `section.padding-top-bottom.bg-color` > `.mb-5` (h2 + intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` | FAQ heading + question headings |

Buttons: `a.theme-btn.mt-4[rel=nofollow] > span`; `Call: label` -> `tel:##phonecode##`, "label: ##phone##".
Ends with `##related-widgets##`.

## Differences from the source

- The slider has an HTML comment (`<!-- EIA & environmental studies advisory -->`); the output
  has none.
- Some alt texts are wrapped over two lines in the paste; the output writes them on one line.
- The standard CTA's "Contact Us Now" link has no `rel` in the paste; the link rules add
  `rel="nofollow"` to every contact-page link (core/link-rules.js).
