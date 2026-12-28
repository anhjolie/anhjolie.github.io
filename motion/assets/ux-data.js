// Turns the shared project list into the UX/UI selection (same order and roles as the Figma portfolio).
(function () {
  "use strict";
  var IMG = window.IMG, P = window.PROJECTS, S = window.SITE;

  // LABID stills, cut from the user's own screen recordings
  var labid = [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
    var k = "labid-still-" + n, base = "assets/img/labid/0" + n;
    IMG[k] = { t: base + "-t.jpg", f: base + ".jpg", w: 1600, h: 900 };
    return IMG[k];
  });
  // skill card: the welcome screen without its own headline, so the card title stays readable
  IMG["labid-card"] = { t: "assets/img/labid/card.jpg", f: "assets/img/labid/card.jpg", w: 1600, h: 621 };
  IMG["labid-logo"] = { t: "assets/img/labid/logo.png", f: "assets/img/labid/logo.png", w: 1200, h: 1200 };

  var by = {};
  P.forEach(function (p) { by[p.slug] = p; });
  by.labid = { slug: "labid", title: "LABID.studios", cover: 1, images: labid,
    blurb: "Website design for a fashion and art compound — layout, type and colour in Figma." };
  by.branding = { slug: "branding", title: "Branding", cover: 0, images: [IMG["labid-logo"]],
    blurb: "Logo design and brand identity." };

  // [slug, subtitle, my role]
  var list = [
    ["labid", "Website", "Web Designer"],
    ["cao-fine", "Oriental Flourish", "Retoucher"],
    ["jemmia", "Phúc Duyên Khởi Vận, Ace of Fire", "High-end Jewelry Retoucher"],
    ["ngoc-tham", "Sắc Hương Độc Bản", "Retoucher"],
    ["pnj", "Family Infinity", "High-end Jewelry Retoucher"],
    ["le-thanh-hoa", "Golden Heritage", "Production Coordinator · Retoucher"],
    ["glamdoll", "Lookbook", "Lookbook Retoucher"],
    ["that", "Lookbook", "Lookbook Retoucher"],
    ["paulas-choice", "BHA/AHA Body Lotion", "On Set · Product Retoucher"],
    ["chi-pu-beauty", "Beauty portraits", "Beauty Retoucher"],
    ["cocolens", "Pinkscap", "Beauty Retoucher"],
    ["harpers-bazaar", "Echoes of Olympus", "Assistant Art Director"],
    ["hublot", "WOW Magazine", "Art Assistant"],
    ["nhu-nguyet", "Concept editorial", "Retoucher"],
    ["dana-phuong-oanh", "Giao Thừa", "Editorial Retoucher"],
    ["test-shoots", "Karina · Minimal Polina · Sandra", "Assistant Art Director"],
    ["tonny-show", "Winter–Spring", "Visual Designer · Show Production, A–Z"],
    ["branding", "Logo collection", "Logo Designer"],
    ["social-key-visuals", "Posts & layouts", "Graphic Designer"]
  ];
  var titles = { "chi-pu-beauty": "Chi Pu", "social-key-visuals": "Social Media Design", "dana-phuong-oanh": "Dana & Phương Oanh" };

  P.length = 0;
  list.forEach(function (row) {
    var p = by[row[0]];
    if (!p) return;
    p.title = titles[p.slug] || p.title;
    p.sub = row[1]; p.role = row[2];
    p.tags = [row[1], row[2], "NARC Studio"];
    p.cats = [];
    P.push(p);
  });

  window.UX = {
    groups: [
      ["Web Design", "Website & UI design", ["labid"]],
      ["Jewelry Brands", "Campaign & product retouching", ["cao-fine", "jemmia", "ngoc-tham", "pnj"]],
      ["Fashion & Beauty Retouching", "Lookbook, beauty & product", ["le-thanh-hoa", "glamdoll", "that", "paulas-choice", "chi-pu-beauty", "cocolens"]],
      ["Editorial Fashion", "Magazine & test shoots", ["harpers-bazaar", "hublot", "nhu-nguyet", "dana-phuong-oanh", "test-shoots"]],
      ["Branding & Visual", "Show identity, logos & social posts", ["tonny-show", "branding", "social-key-visuals"]]
    ],
    categories: [
      ["Web Design", ["labid"]],
      ["Brands & Visual", ["tonny-show", "branding"]],
      ["Magazine", ["hublot", "harpers-bazaar"]],
      ["Retouching", ["jemmia", "cao-fine", "ngoc-tham", "chi-pu-beauty"]]
    ],
    // the four cards of the sliding strip: [slug, images shown side by side, label]
    featured: [
      ["labid", ["labid-still-2"], "Web design • Website"],
      ["tonny-show", null, "Show • Event design"],
      ["harpers-bazaar", null, "Editorial • Still life"],
      ["jemmia", null, "Jewelry • Campaign"]
    ]
  };
  var pick = { "tonny-show": [1, 2, 3], "harpers-bazaar": [0, 1], "jemmia": [3, 4] };
  window.UX.featured.forEach(function (f) {
    if (!f[1]) f[1] = pick[f[0]].map(function (i) { return by[f[0]].images[i]; });
    else f[1] = f[1].map(function (k) { return IMG[k]; });
  });

  // skill galleries: leave out images of the projects that are no longer shown
  var removed = /\/(anjo|datt|mooris|thuy-design|brian|red-obsession)\//;
  var keep = function (k) { return IMG[k] && !removed.test(IMG[k].t); };
  var all = function (slug) { return by[slug].images.map(function (im, i) { var k = slug + "-" + i; IMG[k] = im; return k; }); };
  var old = {};
  S.expertise.forEach(function (e) { old[e.slug] = e.gallery.filter(keep); });

  S.expertise = [
    { slug: "web-design", t: "UX/UI & Web Design", img: "labid-card",
      d: "Website layouts and UI design in Figma — structure, type and color.",
      gallery: all("labid") },
    { slug: "retouching", t: "Retouching", img: all("chi-pu-beauty")[0],
      d: "Retouching for beauty, fashion and jewelry — clean skin, fabric and metal, with a natural result.",
      gallery: old.retouching },
    { slug: "design-social", t: "Design & Social", img: all("tonny-show")[1],
      d: "Posters, invitations, LED screen visuals and social media layouts that carry a campaign across every channel.",
      gallery: old["design-social"] },
    { slug: "art-direction", t: "Assistant Art Director", img: all("harpers-bazaar")[4],
      d: "Concepts, mood boards and styling that turn a client brief into one clear look and feel.",
      gallery: all("harpers-bazaar").concat(all("hublot"), all("test-shoots")) }
  ];

  S.brands = S.brands.filter(function (b) { return ["anjo", "mooris", "datt"].indexOf(b[1]) < 0; });
  S.footWord = "Thanh Huyen";
})();
