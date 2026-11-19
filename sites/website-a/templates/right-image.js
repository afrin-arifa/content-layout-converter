/* Website A – Right Image (originally script/renderers/image-right.js). */
CLC.registry.defineTemplate("website-a", "right-image", function (content, ctx) {
  return ctx.helpers.buildImageLayout(content, ctx, false);
});
