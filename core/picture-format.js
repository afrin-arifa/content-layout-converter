/*
 * Picture format applied to every website's Page mode output (Inner Page, Blog
 * Page, …; the user asked on 2026-12-01 for the first section without the .jpg
 * version image, on every site):
 *
 *   <picture>                                       <picture>
 *     <source media="…" srcset="x-sm.webp"            <source media="…" srcset="x-sm.webp">
 *             type="image/webp">              ->      <img src="x.webp" alt="…" width height>
 *     <source srcset="x.webp" type="image/webp">    </picture>
 *     <img src="x.jpg" alt="…" width height>
 *   </picture>
 *
 * Only the output's first <picture> (the first section's: Inner Page hero, Blog
 * Page article), and only when it has a .webp source (no media) named like its
 * img (.jpg / .jpeg / .png, or that same .webp): that source is dropped, the img
 * takes the .webp name and the remaining sources lose type="image/webp". Later
 * pictures are left as the template writes them. Text transform, so the
 * template's formatting is kept.
 */
(function (CLC) {
  "use strict";

  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function webpOnly(html) {
    return String(html).replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/i, (block) => {
      const img = block.match(/<img\b[^>]*?\bsrc="([^"]+)\.(?:jpe?g|png|webp)"/i);

      if (!img) {
        return block;
      }

      const base = img[1];
      const same = new RegExp(`\\bsrcset="\\s*${escapeRe(base)}\\.webp\\s*"`, "i");
      const full = [...block.matchAll(/(?:\r?\n[ \t]*)*<source\b[^>]*>/gi)].find((m) => !/\bmedia=/i.test(m[0]) && same.test(m[0]));

      if (!full) {
        return block;
      }

      return block
        .replace(full[0], "")
        .replace(/(<source\b[^>]*?)\s+type="image\/webp"/gi, "$1")
        .replace(/(<img\b[^>]*?\bsrc=")[^"]+\.(?:jpe?g|png|webp)"/i, `$1${base}.webp"`);
    });
  }

  CLC.pictures = { webpOnly };
})((window.CLC = window.CLC || {}));
