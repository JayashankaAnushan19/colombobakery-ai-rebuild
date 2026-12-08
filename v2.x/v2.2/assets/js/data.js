/*
  All site details in one place, taken from the original site (see v1.x/v1.0).
  img: null = the original site has no photo for that item.

  whatsapp: the bakery's WhatsApp number in international format without "+" or spaces,
  e.g. "971503864249". Leave it empty until the bakery confirms the number takes WhatsApp
  orders; while empty, the "Send on WhatsApp" button is hidden.
*/
window.CB_DATA = {
  whatsapp: "",
  phone: "+971503864249",
  phoneLabel: "050 386 4249",
  phone2: "+97167439186",
  phone2Label: "+971 6 743 9186",
  address: "Shop #1,2,3, Ajman Industrial Area 1, Ajman, United Arab Emirates",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Colombo+Bakery+Ajman+Industrial+Area+1",
  playUrl: "https://play.google.com/store/apps/details?id=com.traksyslanka.webview_cb",
  facebook: "https://www.facebook.com/colombobakery/",
  order: { cuid: "63b492b7-8318-4056-ba9e-a2343ce8375d", ruid: "f2e3e549-0cf4-4054-a9a8-be88bb5f03c7" },
  // 0 = Sunday ... 6 = Saturday. Times are UAE local time (UTC+4).
  hours: [
    { days: [6, 0, 1, 2, 3], label: "Saturday – Wednesday", open: "11:00", close: "22:00" },
    { days: [4, 5],          label: "Thursday & Friday",    open: "11:00", close: "23:00" }
  ],
  categories: [
    { id: "bakery-products", en: "Bakery Products",  si: "",              cover: "Bakery_Products.jpg" },
    { id: "shorts-eats",     en: "Short Eats",       si: "ෂෝට් ඊට්ස්",     cover: "Short_Eats.jpg" },
    { id: "koththu",         en: "Koththu",          si: "කොත්තු",          cover: "Mixed_Kothu.jpg" },
    { id: "fried-rice",      en: "Fried Rice",       si: "ෆ්‍රයිඩ් රයිස්",   cover: "Mixed_Fried_Rice.jpg" },
    { id: "lokka-s-mixture", en: "Lokka's Mixtures", si: "මික්ස්චර් වර්ග",  cover: "mixtures.jpg" },
    { id: "bites",           en: "Bites",            si: "",              cover: "Develled_Chicken.jpg" }
  ],
  items: [
    { cat: "bakery-products", en: "Achchu Paan", si: "", img: "Achchu_Paan.jpg" },
    { cat: "bakery-products", en: "Ada Sponge", si: "", img: "Ada_Sponge.jpg" },
    { cat: "bakery-products", en: "Butter Cake", si: "බටර් කේක්", img: "Butter_Cake.jpg" },
    { cat: "bakery-products", en: "Coco Bun", si: "", img: null },
    { cat: "bakery-products", en: "Cream Bun", si: "", img: "Cream_Bun.jpg" },
    { cat: "bakery-products", en: "Fruit Cake", si: "ෆෘට් කේක්", img: "Lokkas_Fruit_Cake.jpg" },
    { cat: "bakery-products", en: "Roast Paan", si: "", img: "Roast_Paan.jpg" },
    { cat: "bakery-products", en: "Tea Bun", si: "ටී බනිස්", img: "Tea_Bun.jpg" },
    { cat: "bakery-products", en: "Theti Paan", si: "", img: "Theti_Paan.jpg" },

    { cat: "shorts-eats", en: "Beef Rotti", si: "මස් රොටි", img: "Beef_Rotti.jpg" },
    { cat: "shorts-eats", en: "Chicken & Mushroom Pie", si: "චිකන් සහ මෂෘම් පයි", img: "Chix_Pie.jpg" },
    { cat: "shorts-eats", en: "Chicken Roll", si: "චිකන් රෝල්", img: "Chicken_Rolls.jpg" },
    { cat: "shorts-eats", en: "Chinese Roll (Fish)", si: "චයිනීස් රෝල් (මාළු)", img: "Fish_Rolls.jpg" },
    { cat: "shorts-eats", en: "Cutlet", si: "කට්ලට්", img: "Cutlets.jpg" },
    { cat: "shorts-eats", en: "Egg Bun", si: "", img: "Egg_Bun.jpg" },
    { cat: "shorts-eats", en: "Egg Roll", si: "බිත්තර රෝල්", img: "Egg_Rolls.jpg" },
    { cat: "shorts-eats", en: "Fish Bun", si: "මාළු පාන්", img: "Fish_Bun.jpg" },
    { cat: "shorts-eats", en: "Fish Rotti", si: "මාළු රොටි", img: "Fish_Rotti.jpg" },
    { cat: "shorts-eats", en: "Jam Bun", si: "ජෑම් බනිස්", img: "Jam_bun.jpg" },
    { cat: "shorts-eats", en: "Patty (Fish/Chicken)", si: "පැටී", img: "Patties.jpg" },
    { cat: "shorts-eats", en: "Pol Rotti", si: "පොල් රොටි", img: "Pol_Roti.jpg" },
    { cat: "shorts-eats", en: "Puff Pastry", si: "පෆ් පේස්ට්‍රි", img: "Egg_Pastry.jpg" },
    { cat: "shorts-eats", en: "Sausage Bun", si: "සොසේජ් බනිස්", img: "Sausage_Bun.jpg" },
    { cat: "shorts-eats", en: "Seeni Sambol Bun", si: "සීනි සම්බල් බනිස්", img: null },
    { cat: "shorts-eats", en: "Vegetable Rotti", si: "එලවළු රොටි", img: "Veg_Rotti.jpg" },

    { cat: "koththu", en: "Chicken Kotthu Roti", si: "චිකන් කොත්තු රොටි", img: "Chicken_Kothu.jpg" },
    { cat: "koththu", en: "Beef Kotthu Roti", si: "බීෆ් කොත්තු රොටි", img: "Beef_Kothu.jpg" },
    { cat: "koththu", en: "Mixed Kotthu Roti", si: "මික්ස් කොත්තු රොටි", img: "Mixed_Kothu.jpg" },
    { cat: "koththu", en: "Dolphin Kotthu Roti", si: "ඩොල්ෆින් කොත්තු රොටි", img: "Dolphin_Kothu.jpg" },
    { cat: "koththu", en: "Chicken Cheese Kotthu Roti", si: "චිකන් චීස් කොත්තු රොටි", img: "Cheese_Kothu.jpg" },

    { cat: "fried-rice", en: "Chicken Fried Rice", si: "චිකන් ෆ්‍රයිඩ් රයිස්", img: "Chicken_Fried_Rice.jpg" },
    { cat: "fried-rice", en: "Mixed Fried Rice", si: "මික්ස්ඩ් ෆ්‍රයිඩ් රයිස්", img: "Mixed_Fried_Rice.jpg" },
    { cat: "fried-rice", en: "Seafood Fried Rice", si: "සී ෆුඩ් ෆ්‍රයිඩ් රයිස්", img: "Seafood_Fried_Rice.jpg" },
    { cat: "fried-rice", en: "Nasigoreng", si: "නාසිගොරෙං", img: "Nasigoreng.jpg" },
    { cat: "fried-rice", en: "Fried Rice Combo", si: "ෆ්‍රයිඩ් රයිස් කොම්බො", img: null },

    { cat: "lokka-s-mixture", en: "Chillie Paste", si: "චිලී පේස්ට්", img: "Lokkas_Chillie_Paste.jpg" },
    { cat: "lokka-s-mixture", en: "Cocktail Murukku", si: "කොක්ටේල් මුරුක්කු", img: "Lokkas_Cocktail_Mixture.jpg" },
    { cat: "lokka-s-mixture", en: "Devilled Bite", si: "ඩෙවල් බයිට්", img: "Lokkas_Devilled_Bites.jpg" },
    { cat: "lokka-s-mixture", en: "Devilled Peanuts", si: "ඩෙවල් රටකජු", img: "Lokkas_Devilled_Peanuts.jpg" },
    { cat: "lokka-s-mixture", en: "Kooru Murukku", si: "කූරු මුරුක්කු", img: "Lokkas_Kooru_Murukku.jpg" },
    { cat: "lokka-s-mixture", en: "Miris Murukku", si: "මිරිස් මුරුක්කු", img: null },
    { cat: "lokka-s-mixture", en: "Spicy Balls", si: "මිරිස් බෝල", img: "Lokkas_Miris_Bola.jpg" },
    { cat: "lokka-s-mixture", en: "Taste Murukku", si: "ටේස්ට් මුරුක්කු", img: null },

    { cat: "bites", en: "Devilled Chicken", si: "ඩෙවල් චිකන්", img: "Develled_Chicken.jpg" },
    { cat: "bites", en: "Devilled Beef", si: "ඩෙවල් බීෆ්", img: "Devilled_Beef.jpg" },
    { cat: "bites", en: "Devilled Fish", si: "ඩෙවල් මාළු", img: "Devilled_Fish.jpg" },
    { cat: "bites", en: "Devilled Garlic", si: "ඩෙවල් සුදුළුනු", img: "Garlic.jpg" },
    { cat: "bites", en: "Handallo Fried", si: "", img: null },
    { cat: "bites", en: "Seafood Devilled", si: "සීෆුඩ් ඩෙවල්", img: null }
  ]
};
