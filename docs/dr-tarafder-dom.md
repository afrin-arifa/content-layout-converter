# Dr. Tarafder (drtarafderent.com): DOM reference

These are the original sources each Dr. Tarafder template reproduces. They
live outside this repo, in `ABIT Websites/Dr Tarafder/`. `{…}` marks a value
that comes from the content.

| Template | Source | File |
|---|---|---|
| Inner Page | `inr.html` (hero, `bg-blue` / plain sections, `##cta-sec##`, FAQ, `##related-widgets##`) | `templates/inner-page.js` |
| Blog Page | `blog/sore-throat-causes-treatment-bangla.html` (layout + sidebar) | `templates/blog-page.js` |
| Service Card | `.treatment-box` card section the user pasted on 2026-12-01 ("Ear, Nose, and Throat (ENT) treatments we provide"; linked and unlinked cards); fixture `tests/fixtures/tarafder-cards-reference.js` | `templates/service-card.js` |
| Common Card | `.common-box` DOM supplied in the task (title, `<p>`, `ul.theme-list`) | `templates/common-card.js` |
| Process Card | `.steps-box` from `inr.html` (mode `process-card`, not Step Card) | `templates/process-card.js` |

Product Card and Step Card are **unavailable** for this website.

**FAQ:** both FAQ output types use the FAQ markup from the sources, and
are built by the same partials as the FAQ inside the pages
(`innerFaqSection`, `blogFaqSection`):
- **Inner Page FAQ** (`inr.html`): `section.padding-top-bottom.bg-blue`,
  `h2.theme-heading`, intro, `.accordion`, then `##related-widgets##`.
- **Blog FAQ** (blog source): `<section>`, `<h2>` without a class, intro,
  `.accordion.mt-5`.

The first heading is the FAQ heading, with its paragraphs as the intro. Every
later heading is one question, and the first question is `open` / `active`.
A FAQ heading without an intro is kept. Byte-for-byte snapshot tests lock the
output.

No Dr. Tarafder-specific list or table DOM has been supplied, so the UL, OL and
Table output types use the standard output (`core/list-table-renderers.js`),
the same as Website A. The only difference is grouping: every heading is
independent, so lists under empty or repeated headings are kept.

## Heading-to-section grouping

On the Inner Page and Blog Page, every heading (H1–H6) starts its own
section, whatever its level. An H3 is never placed inside the H2 above it,
and an H4 is never placed inside the H3 above it. A section's content runs
until the next heading of any level. The original tag, text, order and
inline formatting (`b`, `i`, `u`, `a`, `sup`, `sub`; other markup removed)
are kept. Headings with no content of their own are kept too.

This is set in `config.js` → `sectionGrouping` (`"independent"`). It
overrides the mode's own grouping for this website only, so Website A keeps
its hierarchical Inner Page.

## Content conventions

- `Button: <link>` becomes a `theme-btn` link button, with the diagonal-arrow icon.
  - Inner Page default: `Book Appointment` → `/about-me/contact-us` (`theme-btn mt-5`).
  - Blog Page default: `এ্যাপয়ন্টমেন্ট বুক করুন` (`theme-btn mt-2`).
- `Call for details` becomes the phone CTA:
  - Inner Page: `tel:##phonecode##`, `Start Your Treatment: ##phone##`.
  - Blog Page: `tel:##phonecode##`, `ডাক্তারের পরামর্শ নিন: ##phone-bn##`.
- `Image: slug | alt text` names an image. Only Dr. Tarafder templates read it.
  Without one, the slug comes from the heading. Bangla headings give an empty
  slug (`/images/.webp`), so add an `Image:` line for Bangla content.
  - Inner Page: sets the hero image. In later sections the line stays a paragraph.
  - Blog Page: in the article it sets the featured image. Anywhere else it
    becomes a lazy-loaded `<picture class="d-block mb-5">` (810×300).
  - Service Card: sets the card image.
- A heading containing `FAQ`, `প্রশ্ন` or `জিজ্ঞাসা`, followed by deeper
  headings (the questions), becomes the FAQ accordion. It is always placed
  last, as in the sources. The first item is `faq-title open` / `faq-body active`.
- Placeholders such as `##siteName##`, `##phone##` and `##siteName-bn##` in pasted text
  are kept as written.

## Inner Page

```html
<article class="padding-top-bottom">
  <div class="container">
    <div class="row align-items-center">
      <div class="col-lg-6 mb-5 mb-lg-0">
        <h1 class="theme-heading">{title}</h1>
        {paragraphs, lists, tables, buttons}
        <a href="/about-me/contact-us" class="theme-btn mt-5" rel="nofollow">Book Appointment <img arrow /></a>
      </div>
      <div class="col-lg-6">
        <picture>
          <source media="(max-width: 440px)" srcset="/images/{slug}-sm.webp" type="image/webp" />
          <source srcset="/images/{slug}.webp" type="image/webp" />
          <img src="/images/{slug}.jpg" alt="{alt}" width="690" height="450" />
        </picture>
      </div>
    </div>
  </div>
</article>
<!-- one section per later heading (any level), alternating, starting with bg-blue -->
<section class="padding-top-bottom bg-blue">  <!-- or class="padding-top-bottom" -->
  <div class="container">
    <h2 class="theme-heading">{title}</h2>
    {body up to the next heading}
  </div>
</section>
##cta-sec##
<section class="padding-top-bottom bg-blue">
  <div class="container">
    <h2 class="theme-heading">{FAQ title}</h2>
    <div class="accordion">
      <div class="faq-box">
        <h3 class="faq-title open">{question}</h3>
        <div class="faq-body active"><p>{answer}</p></div>
      </div>
    </div>
  </div>
</section>
##related-widgets##
```

The Inner Page doesn't produce `inr.html`'s image section (text column with
`order-lg-last` + picture). The chosen layout alternates blue and plain sections.

## Blog Page

```html
<div class="padding-top-bottom-blog bn">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-md-10 col-lg-8 mb-5 mb-lg-0">
        <article>
          <h1 class="theme-heading">{title}</h1>
          {first block}
          <picture class="d-block mb-5">
            <source media="(max-width: 440px)" srcset="/images/{slug}-sm.webp" />
            <img src="/images/{slug}.webp" alt="{alt}" width="810" height="300" />
          </picture>
          {other blocks}
          <a href="tel:##phonecode##" class="theme-btn mt-2" rel="nofollow">ডাক্তারের পরামর্শ নিন: ##phone-bn## <img arrow /></a>
        </article>
        <section><h{n} class="theme-heading">{title}</h{n}>{body}</section>   <!-- one per heading, any level -->
        <section>
          <h2>{FAQ title}</h2><p>{intro}</p>
          <div class="accordion mt-5">{faq-box …}</div>
        </section>
        <div>##disclaimer-bn##</div>
      </div>
      <div class="col-md-10 col-lg-4">
        <div class="sticky-sidebar"><div class="sidebar-widget">
          profile-area (doctor image + .profile-content .small-heading = H1 title),
          <p>আজই ##siteNamebn##-এর সাথে যোগাযোগ করুন।</p>, phone link (##phone-bn##),
          a.main-btn contact link, Google review (##review-avg-bn##, ##review-count-bn##),
          case study link
        </div></div>
      </div>
    </div>
  </div>
</div>
##related-widgets##
```

Notes on the sources:
- The image is WebP only, as in `sore-throat-causes-treatment-bangla.html`.
- The sidebar keeps the source's `##siteNamebn##` (no hyphen).
- No Dr. Tarafder source contains `##disclaimer-bn##`. Its position (after the
  FAQ, inside the article column) is copied from Dr. Tariqakhtarkhan's
  `blog/draf-bn.html`.

## Cards

All cards in one generation share one row. There is one card per heading.

```html
<!-- Service Card: with a section heading (deeper headings = cards) the whole section;
     same-level headings only: the .row alone. A linked heading links the image, the
     title and adds a.bottom-icon; an unlinked one has neither. -->
<section class="padding-top-bottom">
  <div class="container">
    <div class="col-xl-10 mx-auto text-center mb-5">
      <h2 class="theme-heading">{heading}</h2>
      <p>{intro}</p>
    </div>
    <div class="row justify-content-center">
      <div class="col-xl-4 col-md-6 mb-5">   <!-- last xl row mb-xl-0, last md row mb-md-0, last card none -->
        <div class="treatment-box">
          <div class="treatment-img">
            <a href="{link}">
              <picture>
                <source media="(max-width:440px)" srcset="/images/{slug}-sm.webp">
                <img src="/images/{slug}.webp" alt="{alt}" width="515" height="355" loading="lazy">
              </picture>
            </a>
          </div>
          <div class="title"><a href="{link}">{title}</a></div>
          <div class="content"><p>{paragraph}</p></div>
          <a href="{link}" class="bottom-icon">
            <img src="/images/theme-icon/diagonal-arrow-icon-gray.svg" alt="diagonal arrow icon" width="20" height="20">
          </a>
        </div>
      </div>
    </div>
    <div class="text-center mt-5">   <!-- a button in the last card, and what follows -->
      <a href="…" class="theme-btn" rel="nofollow">{label} <img … alt="Diagonal arrow icon" /></a>
    </div>
  </div>
</section>

<!-- Common Card -->
<div class="row justify-content-center">
  <div class="col-lg-4 col-md-6 mb-5 mb-lg-0">
    <div class="common-box">
      <div class="small-heading">{title}</div>
      <p>{paragraph}</p>
      <ul class="theme-list"><li>{item, inline HTML kept}</li></ul>
    </div>
  </div>
</div>

<!-- Process Card -->
<div class="row mt-4">
  <div class="col-md-6 col-lg-4 mb-5">
    <div class="steps-box">
      <div class="steps-number">{01, 02, …}</div>
      <div class="small-heading">{title}</div>
      <p>{paragraph}</p>
    </div>
  </div>
</div>
```

The Service Card and Process Card have no place for lists or tables, so these
are left out. A card with no paragraphs gets no empty `<p>`, and a Common Card
with no list items gets no empty `<ul>`.

## Card tables in the Inner Page

A pasted table that is really a grid of cards becomes the treatment-card section
above (inside the section's own background turn), instead of a table. It counts as
cards (`core/card-tables.js`) when every non-empty cell, the first row too, starts
with a title – a link, bold text or a heading – followed by a sentence, and no cell is merged:

| Table cell | Card |
|---|---|
| `[Ear diseases](https://www.drtarafderent.com/treatments/otology) Care for ear pain…` | title "Ear diseases", link `/treatments/otology` (own domain made relative), text "Care for ear pain…", image `/images/ear-diseases.webp` ("Ear diseases thumb") |

The section heading and the text before the table go in the
`.col-xl-10.mx-auto.text-center.mb-5` header; the text and buttons after it go in
`.text-center.mt-5` (buttons `a.theme-btn`). A data table (a header row of labels,
short values such as prices or dates) stays a table.

Differences from the pasted card section: one bottom icon there has
`alt="diagonal arrow thumb"`; the output always writes "diagonal arrow icon".

## Links (every output)

Applied to all output, on every website (`core/link-rules.js`, README "Links"; asked on
2026-12-01 for Dr. Tarafder, then all sites). Only missing attributes are added, so links the templates write themselves
(the sidebar's Google review link with `rel="noopener noreferrer"`) are unchanged.

| Pasted link | Output |
|---|---|
| `https://www.drtarafderent.com/treatments/otology` (http / https, www or not) | `/treatments/otology` |
| any other `http(s)://…` | `target="_blank" rel="nofollow"` |
| `tel:+8801823025305` (the site's raw mobile number; other numbers such as short codes stay) | `tel:##phonecode##` `rel="nofollow"`; a raw number in its text -> `##phone##` |
| `/about-me/contact-us` | `rel="nofollow"` |
