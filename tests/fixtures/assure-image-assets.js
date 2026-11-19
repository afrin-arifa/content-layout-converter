/*
 * Assure Group image assets, checked with HTTP HEAD requests against
 * https://www.assuregroupbd.com on 2026-11-17 (re-check with
 * `node tests/check-assure-images.mjs`).
 *   existing: HTTP 200 image/webp
 *   missing:  HTTP 404 – the heading-based section images configured in
 *             sites/assuregroupbd-com/config.js; they must be uploaded (or
 *             replaced in the config with existing images).
 */
window.ASSURE_IMAGE_ASSETS = {
  "checked": "2026-11-17",
  "existing": [
    "/images/custom-kitchen-cabinet-design-sm.webp",
    "/images/custom-kitchen-cabinet-design.webp",
    "/images/galley-kitchen-sm.webp",
    "/images/galley-kitchen.webp",
    "/images/island-kitchen-sm.webp",
    "/images/island-kitchen.webp",
    "/images/kitchen-countertop-design-sm.webp",
    "/images/kitchen-countertop-design.webp",
    "/images/kitchen-interior-design-prime-locations-dhaka-sm.webp",
    "/images/kitchen-interior-design-prime-locations-dhaka.webp",
    "/images/kitchen-layout-planning-sm.webp",
    "/images/kitchen-layout-planning.webp",
    "/images/kitchen-lighting-electrical-planning-sm.webp",
    "/images/kitchen-lighting-electrical-planning.webp",
    "/images/kitchen-ventilation-planning-sm.webp",
    "/images/kitchen-ventilation-planning.webp",
    "/images/l-shaped-kitchen-layout-sm.webp",
    "/images/l-shaped-kitchen-layout.webp",
    "/images/modern-kitchen-interior-design-dhaka-sm.webp",
    "/images/modern-kitchen-interior-design-dhaka.webp",
    "/images/one-wall-kitchen-layout-sm.webp",
    "/images/one-wall-kitchen-layout.webp",
    "/images/peninsula-kitchen-sm.webp",
    "/images/peninsula-kitchen.webp",
    "/images/smart-kitchen-storage-solutions-sm.webp",
    "/images/smart-kitchen-storage-solutions.webp",
    "/images/u-shaped-kitchen-layout-sm.webp",
    "/images/u-shaped-kitchen-layout.webp"
  ],
  "missing": [
    "/images/kitchen-interior-design-cost-in-bangladesh.webp",
    "/images/kitchen-interior-design-cost-in-bangladesh-sm.webp",
    "/images/small-kitchen-interior-design-for-dhaka-apartments.webp",
    "/images/small-kitchen-interior-design-for-dhaka-apartments-sm.webp",
    "/images/new-kitchen-interior-vs-kitchen-renovation.webp",
    "/images/new-kitchen-interior-vs-kitchen-renovation-sm.webp",
    "/images/kitchen-interior-design-ideas.webp",
    "/images/kitchen-interior-design-ideas-sm.webp",
    "/images/our-kitchen-interior-design-process.webp",
    "/images/our-kitchen-interior-design-process-sm.webp",
    "/images/why-choose-for-kitchen-interior-design.webp",
    "/images/why-choose-for-kitchen-interior-design-sm.webp",
    "/images/start-planning-your-kitchen-interior-with-us.webp",
    "/images/start-planning-your-kitchen-interior-with-us-sm.webp",
    "/images/faqs-about-kitchen-interior-design.webp",
    "/images/faqs-about-kitchen-interior-design-sm.webp"
  ]
};
