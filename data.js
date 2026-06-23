/* =======================================================
   PRODUCT-DATA.JS
   File ini KHUSUS berisi data produk (PC) dan seller.
   Najwa/Sekar bisa edit file ini sendiri tanpa menyentuh
   script.js — misalnya untuk:
   - Ganti foto PC (ganti nilai "image" dengan URL foto asli)
   - Tambah PC baru (tinggal copy salah satu objek di bawah)
   - Ubah harga, kondisi, atau data seller

   Format gambar:
   - Boleh pakai URL gambar online, contoh:
     image: "https://contoh.com/foto-pc.jpg"
   - Atau pakai gradient warna placeholder (default sekarang),
     contoh: image: null, thumbClass: "grad-jimin"
   ======================================================= */

const pcData = {

  jimin: {
    id: "jimin",
    group: "BTS",
    category: "BTS • Map of the Soul: 7",
    name: "Jimin — Soundwave ver.",
    price: "Rp 145.000",
    priceNum: 145000,
    kondisi: "MINT",
    kondisiColor: "#10B981",
    seller: "@bts.collector",
    sellerName: "BTS.Collector Official",
    sellerAvatar: "BC",
    sellerLevel: "Trusted",
    sellerRating: 4.9,
    sellerTransaksi: 87,
    watermark: "@bts.collector • 09 Jun 2026 14:32 • #KC-00142",
    table: { Grup: "BTS", Member: "Jimin", Album: "Map of the Soul: 7", Versi: "Soundwave ver.", Kondisi: "MINT" },
    thumbClass: "grad-jimin",
    image: null,
    priceHistory: [60, 45, 55, 30, 40, 20, 35, 25],
    reviews: [
      { user: "@armypurple.y", avatar: "AY", stars: 5, text: "PC kondisi persis sesuai video condi! Packing rapih banget pake bubble wrap dobel. Seller responsif dan fast respon. Recommended!", date: "2 Jun 2026" },
      { user: "@jiminsz", avatar: "JS", stars: 5, text: "Mint banget sesuai deskripsi, dikirim cepat. Terima kasih kak!", date: "30 Mei 2026" },
      { user: "@btsfan_id", avatar: "BF", stars: 4, text: "PC bagus, cuma pengiriman agak lama karena ekspedisi, bukan salah seller.", date: "27 Mei 2026" }
    ]
  },

  karina: {
    id: "karina",
    group: "aespa",
    category: "aespa • Drama",
    name: "Karina — Drama ver.",
    price: "Rp 210.000",
    priceNum: 210000,
    kondisi: "NM",
    kondisiColor: "#3B82F6",
    seller: "@aespa.karina",
    sellerName: "aespa.Karina Store",
    sellerAvatar: "AK",
    sellerLevel: "Verified",
    sellerRating: 4.7,
    sellerTransaksi: 52,
    watermark: "@aespa.karina • 08 Jun 2026 10:05 • #KC-00098",
    table: { Grup: "aespa", Member: "Karina", Album: "Drama", Versi: "Drama ver.", Kondisi: "Near Mint (NM)" },
    thumbClass: "grad-karina",
    image: null,
    priceHistory: [70, 50, 80, 60, 90, 75, 85, 65],
    reviews: [
      { user: "@rndm.nj", avatar: "RN", stars: 5, text: "Seller amanah, PC ori sudah dicek. Suka banget ada fitur video condi watermark, jadi lebih yakin sebelum beli. Makasih!", date: "28 Mei 2026" },
      { user: "@myanyway", avatar: "MA", stars: 4, text: "Kondisi sesuai NM, ada sedikit corner ding tapi udah dikasih tau dari awal. Jujur sellernya.", date: "20 Mei 2026" }
    ]
  },

  hanni: {
    id: "hanni",
    group: "NewJeans",
    category: "NewJeans • Get Up",
    name: "Hanni — Get Up ver.",
    price: "Rp 89.000",
    priceNum: 89000,
    kondisi: "GOOD",
    kondisiColor: "#F59E0B",
    seller: "@nj.collector",
    sellerName: "NJ Collector Store",
    sellerAvatar: "NJ",
    sellerLevel: "Basic",
    sellerRating: 4.5,
    sellerTransaksi: 14,
    watermark: "@nj.collector • 05 Jun 2026 19:40 • #KC-00077",
    table: { Grup: "NewJeans", Member: "Hanni", Album: "Get Up", Versi: "Get Up ver.", Kondisi: "Good (G)" },
    thumbClass: "grad-hanni",
    image: null,
    priceHistory: [30, 55, 40, 70, 55, 65, 50, 45],
    reviews: [
      { user: "@bunnies.id", avatar: "BI", stars: 4, text: "Sesuai kondisi yang dideskripsikan, ada sedikit bekas tapi wajar untuk kondisi Good.", date: "6 Jun 2026" }
    ]
  },

  mingyu: {
    id: "mingyu",
    group: "SEVENTEEN",
    category: "SEVENTEEN • FML",
    name: "Mingyu — FML ver.",
    price: "Rp 175.000",
    priceNum: 175000,
    kondisi: "MINT",
    kondisiColor: "#10B981",
    seller: "@carat.store",
    sellerName: "Carat Store Official",
    sellerAvatar: "CS",
    sellerLevel: "Trusted",
    sellerRating: 5.0,
    sellerTransaksi: 134,
    watermark: "@carat.store • 02 Jun 2026 08:15 • #KC-00051",
    table: { Grup: "SEVENTEEN", Member: "Mingyu", Album: "FML", Versi: "FML ver.", Kondisi: "MINT" },
    thumbClass: "grad-mingyu",
    image: null,
    priceHistory: [50, 75, 60, 85, 70, 95, 80, 90],
    reviews: [
      { user: "@caratvmin", avatar: "CV", stars: 5, text: "Transaksi lancar via escrow K-Kolekt, aman banget! PC datang mulus kondisi mint. Trusted seller memang beda levelnya.", date: "15 Mei 2026" },
      { user: "@svtcaratid", avatar: "SC", stars: 5, text: "Langganan beli di toko ini, selalu mint dan original. Terpercaya!", date: "10 Mei 2026" },
      { user: "@gyu.lover", avatar: "GL", stars: 5, text: "PC favoritku akhirnya dapet juga, makasih kak Carat Store!", date: "3 Mei 2026" }
    ]
  },

  wonyoung: {
    id: "wonyoung",
    group: "IVE",
    category: "IVE • I've Mine",
    name: "Wonyoung — Mine ver.",
    price: "Rp 198.000",
    priceNum: 198000,
    kondisi: "MINT",
    kondisiColor: "#10B981",
    seller: "@ive.dive",
    sellerName: "IVE Dive Shop",
    sellerAvatar: "ID",
    sellerLevel: "Verified",
    sellerRating: 4.8,
    sellerTransaksi: 41,
    watermark: "@ive.dive • 11 Jun 2026 09:00 • #KC-00163",
    table: { Grup: "IVE", Member: "Wonyoung", Album: "I've Mine", Versi: "Mine ver.", Kondisi: "MINT" },
    thumbClass: "grad-karina",
    image: null,
    priceHistory: [40, 60, 50, 75, 65, 80, 70, 85],
    reviews: [
      { user: "@diveforu", avatar: "DF", stars: 5, text: "Cantik banget PC-nya, kondisi mint sesuai foto. Seller fast respon!", date: "12 Jun 2026" }
    ]
  },

  seungkwan: {
    id: "seungkwan",
    group: "SEVENTEEN",
    category: "SEVENTEEN • God of Music",
    name: "Seungkwan — GOM ver.",
    price: "Rp 132.000",
    priceNum: 132000,
    kondisi: "NM",
    kondisiColor: "#3B82F6",
    seller: "@carat.store",
    sellerName: "Carat Store Official",
    sellerAvatar: "CS",
    sellerLevel: "Trusted",
    sellerRating: 5.0,
    sellerTransaksi: 134,
    watermark: "@carat.store • 13 Jun 2026 11:20 • #KC-00171",
    table: { Grup: "SEVENTEEN", Member: "Seungkwan", Album: "God of Music", Versi: "GOM ver.", Kondisi: "Near Mint (NM)" },
    thumbClass: "grad-mingyu",
    image: null,
    priceHistory: [35, 50, 45, 60, 55, 65, 58, 62],
    reviews: []
  }

};

/* =======================================================
   SELLER PROFILE TAMBAHAN (dipakai layar profil seller)
   ======================================================= */
const sellerProfiles = {
  "bts.collector": {
    username: "@bts.collector",
    displayName: "BTS.Collector Official",
    avatar: "BC",
    level: "Trusted",
    rating: 4.9,
    totalTransaksi: 87,
    bergabung: "Jun 2024",
    responTime: "< 1 jam",
    status: "aktif",
    listings: ["jimin"]
  },
  "carat.store": {
    username: "@carat.store",
    displayName: "Carat Store Official",
    avatar: "CS",
    level: "Trusted",
    rating: 5.0,
    totalTransaksi: 134,
    bergabung: "Jan 2024",
    responTime: "< 1 jam",
    status: "aktif",
    listings: ["mingyu", "seungkwan"]
  }
};
