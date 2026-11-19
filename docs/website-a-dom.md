# Website A: DOM reference

This is the markup each Website A template produces. It is the same as the v1
renderers, which still exist in `tests/legacy/script/`. `{…}` marks a value
that comes from the content.

## Shared pieces (`sites/website-a/partials.js`)

| Piece | Markup |
|---|---|
| Section heading | `<{h1–h6} class="theme-heading">{title}</{h…}>` |
| Paragraph | `<p>{inline html}</p>` |
| Button paragraph (`Button: …` / `Call for details`) | `<a href="{href \|\| /about-us/contact-us}" class="theme-btn mt-4" rel="nofollow">{label \|\| Book Appointment}</a>` |
| List | `<{ul\|ol} class="theme-list"><li>{item}</li>…</{ul\|ol}>` |
| Table | `<div class="table-responsive"><table class="table table-bordered table-striped"><thead class="thead-color"><tr><th>{row 1}</th></tr></thead><tbody><tr><td>…</td></tr></tbody></table></div>` |
| Auto button (first section of Inner / Left / Right, when the section has no button) | `<a href="/about-us/contact-us" class="theme-btn mt-5">Book Appointment</a>` |

Table notes:
- The first row is always rendered as `<th>`.
- Cell content keeps inline tags, but `<p>` tags are removed.

## Inner Page (`inner-page.js`)

```html
<article class="padding-top-bottom">          <!-- first section; later ones: <section> -->
  <div class="container">
    <div class="row align-items-center">
      <div class="col-lg-6 mb-5 mb-lg-0">     <!-- odd sections add " order-lg-last" after col-lg-6 -->
        {heading}{content}{nested sub-headings + content}{auto button on first}
      </div>
      <div class="col-lg-6">
        <picture>
          <source media="(max-width: 440px)" srcset="/images/{slug}-sm.webp">
          <img src="/images/{slug}.webp" alt="{title}" width="690" height="450" >
          <!-- later sections: loading="lazy" (line not indented) -->
        </picture>
      </div>
    </div>
  </div>
</article>
```

- `{slug}` comes from the title: lowercase, `&` becomes `and`, any other run of
  non-alphanumerics becomes `-`, and leading/trailing `-` are trimmed.
- Sections are joined with a blank line.

## Left Image / Right Image (`left-image.js`, `right-image.js`, `partials-image-layout.js`)

Same grid as Inner, with these differences:

- Every section uses a `<section>` wrapper.
- The text column is `col-lg-6 mb-5 mb-lg-0` + ` order-lg-last`.
  - Left Image adds `order-lg-last`, so the image sits on the left.
  - Right Image leaves it off.
- Images are named `section-{n}`:
  - **First section:**
    `<source …-sm.webp>`, `<source srcset="/images/section-1.webp" type="image/webp">`,
    `<img src="/images/section-1.jpg" … width="690" height="450" >`
  - **Later sections:** `<img src="/images/section-{n}.webp" … loading="lazy">`
- Every output line is separated by a blank line.

## No Image (`no-image.js`)

```html
<section class="padding-top-bottom">
  <div class="container">
      <div class="col-lg-10 text-center mx-auto">
        {heading}{content}
      </div>
  </div>
</section>
```

Every output line is separated by a blank line.

## Blog Page (`blog-page.js`)

```html
<div class="padding-top-bottom-blog">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">
        <article>                              <!-- first; later: <section> -->
          {heading}{content}                    <!-- tables use "table-responsive mt-4" -->
          <picture class="d-block mb-5">
            <source media="(max-width: 440px)" srcset="/images/{slug}-sm.webp" type="image/webp" />
          <img src="/images/{slug}.webp" alt="{title}" width="950" height="350" >
          </picture>
        </article>
      </div>
    </div>
  </div>
</div>
##related-widgets##
```

## Inner Page FAQ (`inner-faq.js`)

- The first heading is the FAQ title, and its first paragraph is the intro.
- Every later heading is one question.

```html
<section class="padding-top-bottom">
  <div class="container">
    <div class="col-lg-11 text-center mx-auto mb-5">
      <h2 class="theme-heading">{title}</h2>
      <p>{intro}</p>
    </div>
    <div class="accordion">
      <div class="faq-box">
        <h3 class="faq-title open">{question}</h3>    <!-- "open"/"active" on the first only -->
        <div class="faq-body active">
          {answer: <p>, plain <ul>/<ol> (no class), table-responsive tables}
        </div>
      </div>
    </div>
  </div>
</section>
##related-widgets##
```

## Blog FAQ (`blog-faq.js`)

```html
<section>
  <h2>{title}</h2>
  <p>{intro}</p>
  <div class="accordion mt-5">
    <div class="faq-box"> … same as above … </div>
  </div>
</section>
```

There is no related-widgets placeholder.

## UL / OL / Table

- **UL:**
  - Every list item goes into one `<ul class="theme-list">`.
  - Item N is paired with paragraph N as `<li><b>{item}</b> {paragraph}</li>`.
  - An item with no matching paragraph stays a plain `<li>`.
- **OL:**
  - Each list becomes its own `<ol class="theme-list">`.
  - Lines are separated by a blank line.
- **Table:** each table is wrapped in `<div class="table-responsive">`, and tables are separated by a blank line.

## Cards

There is no Website A card markup yet. The card output types are listed in
the toolbar and marked **no template** until their templates are added.
