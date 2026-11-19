/* Website A – Left Image (originally script/renderers/image-left.js). */
CLC.registry.defineTemplate("website-a", "left-image", function (content, ctx) {
  return ctx.helpers.buildImageLayout(content, ctx, true);
});
