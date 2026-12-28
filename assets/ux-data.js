// What the home page, the category menus and "All Projects" show — same pictures and order as the Figma portfolio.
(function () {
  "use strict";
  var F = window.FIGMA, S = window.SITE;
  var IMG = window.IMG = F.img;

  var by = {};
  var P = window.PROJECTS = Object.keys(F.pages).map(function (slug) {
    var page = F.pages[slug];
    var p = { slug: slug, title: page.title, sub: page.sub, role: page.role, skill: !!page.skill, page: page, cover: 0, blurb: "",
      tags: [page.sub, page.role, "NARC Studio"].filter(function (t, i) { return t && (i < 2 || page.role); }),
      images: page.images.map(function (h) { return IMG[h]; }) };
    by[slug] = p;
    return p;
  });

  // a picture with its Figma crop, and the logo layer some covers carry on top
  var pic = function (h, crop, over) { return { h: h, crop: crop || 0, over: over || 0 }; };
  // [opens, title, subtitle, role, picture]
  var T = function (open, title, sub, role, media) { return { open: open, title: title, sub: sub, role: role, media: media }; };
  var tonyyCover = pic("df041e", 0, "ab32be");

  window.UX = {
    strip: [
      { open: "jemmia", title: "JEMMIA", cat: "Jewelry • Campaign", count: "8 images", media: [pic("c28a8b", [1, 0.9, 0, 0]), pic("016410", [0.8889, 1, 0, 0])] },
      { open: "labid", title: "LABID.studios", cat: "Web design • Website", count: "Landing page", outline: true, media: [pic("f4f8a6")] },
      { open: "tonny-show", title: "TONYY Show", cat: "Show • Event design", count: "27 images", media: [tonyyCover] },
      { open: "harpers-bazaar", title: "Harper’s Bazaar", cat: "Editorial • Still life", count: "7 images", media: [pic("1e39e9", [1, 0.9, 0, 0.1]), pic("758b43", [1, 0.9, 0, 0.1])] }
    ],
    categories: [
      { name: "Web Design", cols: 1, ratio: "860/484", tiles: [T("labid", "LABID.studios", "Website", "Web Designer", pic("f4f8a6"))] },
      { name: "Brands & Visual", cols: 3, ratio: "360/430", tiles: [
        T("tonny-show", "TONYY Show", "Winter–Spring", "Visual Designer · Show Production, A–Z", pic("df041e", [0.471, 1, 0.29, 0], "ab32be")),
        T("branding", "LABID.studios", "Logo design", "Logo Designer", pic("5b3107")),
        T("branding", "N’Archive", "Logo design", "Logo Designer", pic("e2a081"))] },
      { name: "Magazine", cols: 2, ratio: "550/470", tiles: [
        T("hublot", "HUBLOT", "WOW Magazine", "Art Assistant", pic("d68bd0")),
        T("harpers-bazaar", "Harper’s Bazaar", "Echoes of Olympus", "Assistant Art Director", pic("758b43"))] },
      { name: "Retouching", cols: 3, ratio: "360/430", tiles: [
        T("jemmia", "JEMMIA", "Phúc Duyên Khởi Vận, Ace of Fire", "High-end Jewelry Retoucher", pic("c28a8b")),
        T("cao-fine", "CAO Fine Jewellery", "Oriental Flourish", "Retoucher", pic("2a962c")),
        T("ngoc-tham", "Ngọc Thẩm Jewelry", "Sắc Hương Độc Bản", "Retoucher", pic("5bada6")),
        T("chi-pu-beauty", "Chi Pu", "Beauty portraits", "Beauty Retoucher", pic("2c2777"))] }
    ],
    // [heading, note, tiles with their width: "wide" | "c4" (four a row) | "c2" (two a row) | "" (three a row)]
    groups: [
      ["Web Design", "Website & UI design", [["labid", "wide", "f4f8a6", "Website"]]],
      ["Jewelry Brands", "Campaign & product retouching", [["cao-fine", "wide", "29e2c2"], ["jemmia", "", "c28a8b"], ["ngoc-tham", "", "5bada6"], ["pnj", "", "fc6c4f"]]],
      ["Fashion & Beauty Retouching", "Lookbook, beauty & product", [["le-thanh-hoa", "", "584bc7"], ["glamdoll", "", "b1af0f"], ["that", "", "4daf76"], ["paulas-choice", "", "8352ca"], ["chi-pu-beauty", "", "2c2777"], ["cocolens", "", "c72e47"]]],
      ["Editorial Fashion", "Magazine & test shoots", [["harpers-bazaar", "c4", "758b43"], ["hublot", "c4", "d68bd0"], ["nhu-nguyet", "c4", "314b7a"], ["dana-phuong-oanh", "c4", "a202db"], ["karina", "", "da8bc6"], ["minimal-polina", "", "696c40"], ["sandra", "", "c86d86"]]],
      ["Branding & Visual", "Show identity, logos & social posts", [["tonny-show", "wide", "df041e", null, "ab32be"], ["branding", "c2", "e2a081"], ["design-social", "c2", "465112"]]]
    ].map(function (g) {
      return [g[0], g[1], g[2].map(function (r) {
        var p = by[r[0]];
        var names = { branding: ["Branding", "Logo collection", "Logo Designer"], "design-social": ["Social Media Design", "Posts & layouts", "Graphic Designer"] }[r[0]];
        return { open: r[0], size: r[1], media: pic(r[2], 0, r[4]), title: names ? names[0] : p.title, sub: names ? names[1] : (r[3] || p.sub), role: names ? names[2] : p.role };
      })];
    })
  };

  // the four skill cards: title when open, title when narrow, and the picture layout inside each card
  var grid = function (hashes, xs, ys, w, h) { return hashes.map(function (k, i) { return [k, xs[i % xs.length], ys[Math.floor(i / xs.length)], w, h]; }); };
  S.expertise = [
    { open: "labid", t: "UX/UI & Web Design", short: "UX/UI &\nWeb Design", d: "Website layouts and UI design in Figma — structure, type and color.",
      comp: { w: 616, h: 616, boxes: grid(["877aeb", "3c3c9a", "e53cf5"], [0, 205, 410], [0], 206, 616), welcome: true } },
    { open: "retouching", t: "Retouching", short: "Retouching", d: "Retouching for beauty, fashion and jewelry — clean skin, fabric and metal, with a natural result.",
      cover: "2c2777" },
    { open: "design-social", t: "Design & Social", short: "Design &\nSocial", d: "Posters, invitations, LED screen visuals and social media layouts that carry a campaign across every channel.",
      comp: { w: 616, h: 616, boxes: grid(["60144e", "51fb05", "20f053", "1490ca", "0d665d", "e51db7", "fdbe47", "c064cd", "9b6bec", "f43d21", "7e4176", "da4d65", "d7c4af", "bc446e"], [0, 88, 177, 265, 354, 443, 531], [0, 110], 85, 106)
        .concat([["567460", 0, 220, 216, 270], ["0014c8", 177, 220, 203, 270], ["81bf02", 344, 220, 272, 270], ["a0cf42", 0, 494, 306, 122], ["c6f108", 310, 494, 306, 122]]) } },
    { open: "art-direction", t: "Assistant Art Director", short: "Assistant Art\nDirector", d: "Concepts, mood boards and styling that turn a client brief into one clear look and feel.",
      comp: { w: 746, h: 616, boxes: grid(["758b43", "1e39e9", "becc38", "87dcd9", "763f0f", "5c9c5e"], [0, 250, 500], [0, 308], 246, 308) } }
  ];

  S.brands = S.brands.filter(function (b) { return by[b[1]]; });
  S.footWord = "Thanh Huyen";
})();
