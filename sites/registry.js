/*
 * Registered websites, in dropdown order.
 *
 * Each entry is either
 *   - configured: has a `folder` with config.js (+ templates), or
 *   - pending:    listed by domain only. It shows in the Website dropdown but
 *                 has no config and no templates, so generating for it
 *                 produces a "not configured yet" comment, never HTML.
 *
 * `id` defaults to the domain with dots replaced by dashes
 * ("zihantech.com.bd" -> "zihantech-com-bd") and `label` defaults to the
 * domain. Ids and domains must be unique (the registry throws otherwise).
 *
 * To configure a pending website: give it an `id` and a `folder`, create
 * sites/<id>/config.js and its templates (see README.md → "Adding a website").
 */
(function (CLC) {
  "use strict";

  // Every website by domain, in dropdown order. Websites listed in
  // CONFIGURED get a folder; all others are pending.
  const DOMAINS = [
    "nbiswasgroup.com",
    "interiorconceptsbd.com",
    "sangenbd.com",
    "assuregroupbd.com",
    "asseticltd.com",
    "son.ac",
    "americanbestit.com",
    "holyhajjnumrah.com",
    "pestncontrol.com",
    "homelandabason.com",
    "foraplacetolive.com",
    "barnomalainterior.com",
    "drtariqakhtarkhan.com",
    "libanzafilms.com",
    "sigma-oil.com",
    "hijazhajjnumrah.com",
    "barnomala.events",
    "sampanresort.com",
    "pestcontrolbd.com",
    "abpowerbd.com",
    "pearlhotelbd.com",
    "primehrestoration.com",
    "doyelproperties.com",
    "drsalahuddin.com",
    "deraresort.com",
    "swadeshproperties.com",
    "zihantech.com.bd",
    "drsikhan.com",
    "rongininterior.com",
    "saifhajjumrahtravels.com",
    "rpclbd.com",
    "drsirajbd.com",
    "conceptexcellence.com",
    "ecosphereasia.com.my",
    "ecosphereasia.com",
    "drtarafderent.com",
    "kmslubricabd.com",
    "shivasglobal.com",
    "frhajjumrah.com",
    "trendyfurnitureltd.com",
    "conspert.com",
    "optimalinterior.com",
    "gtmconsultancybd.com",
    "hajjwithaysha.com",
    "ctbinfo.com",
    "csrm.com.bd",
    "propertychai.com",
  ];

  const CONFIGURED = {
    "drtarafderent.com": { id: "dr-tarafder", folder: "sites/dr-tarafder", default: true },
    "sangenbd.com": { folder: "sites/sangenbd-com" },
    "optimalinterior.com": { folder: "sites/optimalinterior-com" },
    "conceptexcellence.com": { folder: "sites/conceptexcellence-com" },
    "csrm.com.bd": { folder: "sites/csrm-com-bd" },
    "assuregroupbd.com": { folder: "sites/assuregroupbd-com" },
    "barnomalainterior.com": { id: "barnomala-interior", folder: "sites/barnomala-interior" },
    "frhajjumrah.com": { folder: "sites/frhajjumrah-com" },
    "zihantech.com.bd": { folder: "sites/zihantech-com-bd" },
    "saifhajjumrahtravels.com": { folder: "sites/saifhajjumrahtravels-com" },
    "kmslubricabd.com": { folder: "sites/kmslubricabd-com" },
    "trendyfurnitureltd.com": { folder: "sites/trendyfurnitureltd-com" },
    "propertychai.com": { folder: "sites/propertychai-com" },
    "drtariqakhtarkhan.com": { folder: "sites/drtariqakhtarkhan-com" },
    "drsirajbd.com": { folder: "sites/drsirajbd-com" },
    "shivasglobal.com": { folder: "sites/shivasglobal-com" },
    "gtmconsultancybd.com": { folder: "sites/gtmconsultancybd-com" },
    "drsalahuddin.com": { folder: "sites/drsalahuddin-com" },
    "nbiswasgroup.com": { folder: "sites/nbiswasgroup-com" },
    "conspert.com": { folder: "sites/conspert-com" },
    "pestcontrolbd.com": { folder: "sites/pestcontrolbd-com" },
    "pestncontrol.com": { folder: "sites/pestncontrol-com" },
    "abpowerbd.com": { folder: "sites/abpowerbd-com" },
    // EcoSphere's two addresses share one design (asked on 2026-12-01): the templates are
    // ecosphereasia-com's; ecosphereasia.com.my uses them with its own domain.
    "ecosphereasia.com": { folder: "sites/ecosphereasia-com" },
    "ecosphereasia.com.my": { id: "ecosphereasia-com-my", sameAs: "ecosphereasia-com" },
    "rongininterior.com": { folder: "sites/rongininterior-com" },
    "hijazhajjnumrah.com": { folder: "sites/hijazhajjnumrah-com" },
    "hajjwithaysha.com": { folder: "sites/hajjwithaysha-com" },
    "sampanresort.com": { folder: "sites/sampanresort-com" },
    "foraplacetolive.com": { folder: "sites/foraplacetolive-com" },
    "ctbinfo.com": { folder: "sites/ctbinfo-com" },
  };

  [
    { id: "website-a", label: "Website A", folder: "sites/website-a" },
    ...DOMAINS.map((domain) => ({ domain, ...CONFIGURED[domain] })),
  ].forEach((entry) => CLC.registry.listSite(entry));
})((window.CLC = window.CLC || {}));
