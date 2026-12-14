/* DATA WEBSITE DINAR WEDDOVER
   Satu-satunya tempat untuk mengubah harga, paket, katalog, dan foto.

   harga : angka tanpa titik (350000). Kosongkan (null) bila belum ada.
   verif : true  = harga ditampilkan.
           false = pengunjung melihat "Cek Harga" / "Minta Penawaran".
   tayang: false = item disembunyikan.
   foto  : nama file di folder assets/foto/ (contoh "sp-01.jpg"). Kosong = slot foto.
*/
window.DINAR = {
  kontak: {
    wa: "6285933133126", waTampil: "0859-3313-3126",
    email: "kebayadinar26@gmail.com",
    alamat: "Rumah Merah OXYZ, Jl. Bantaran 1 No. 25, Malang, Jawa Timur",
    ig: [["@dinar_weddover","https://www.instagram.com/dinar_weddover/"],["@dinarkebayaku","https://www.instagram.com/dinarkebayaku/"]]
  },

  foto: {
    hero: "", heroDetail: "",
    profil: "", fitting: "", studio: "",
    karya: [
      {judul:"Karya Dinar 01", foto:"karya-01.jpg"},
      {judul:"Karya Dinar 04", foto:"karya-04.jpg", tayang:false},
      {judul:"Karya Dinar 05", foto:"karya-05.jpg"},
      {judul:"Karya Dinar 06", foto:"karya-06.jpg"},
      {judul:"Karya Dinar 07", foto:"karya-07.jpg", tayang:false},
      {judul:"Karya Dinar 08", foto:"karya-08.jpg"}
    ]
  },

  wisuda: [
    {id:"lily",   nama:"Lily",   harga:350000, verif:true, fasilitas:"Makeup dan hijab styling"},
    {id:"rose",   nama:"Rose",   harga:400000, verif:true, fasilitas:"Makeup dan hairdo"},
    {id:"sakura", nama:"Sakura", harga:500000, verif:true, fasilitas:"Makeup, hijab styling, dan kebaya"}
  ],

  pengantin: [
    {id:"nonpaes", nama:"Makeup Non-Paes", harga:3500000, verif:true, fasilitas:"Makeup pengantin, hairdo atau hijab styling, bonus softlens dan melati"},
    {id:"paes",    nama:"Makeup Paes",     harga:4500000, verif:true, fasilitas:"Makeup pengantin dengan paes, hairdo atau hijab styling, bonus softlens dan melati"}
  ],

  makeupAcara: ["Penerima tamu atau among","Ibu dan keluarga","Pesta","Acara khusus","Kebutuhan artis","Makeup harian","Wisuda makeup saja"],
  kelas: ["Makeup diri sendiri","Makeup wisuda","Makeup pengantin","Perancang busana pemula"],

  jahit: [
    {nama:"Kebaya", harga:350000, verif:true},
    {nama:"Kebaya furing", harga:500000, verif:true},
    {nama:"Kebaya pengantin panjang berekor", harga:1500000, verif:true},
    {nama:"Dress pesta pendek", harga:500000, verif:true},
    {nama:"Dress pesta panjang", harga:675000, verif:true},
    {nama:"Bustier atau kamisol", harga:null, verif:false},
    {nama:"Rok jarik, wiru, atau songket", harga:null, verif:false},
    {nama:"Celana", harga:250000, verif:true},
    {nama:"Kemeja STF", harga:350000, verif:true},
    {nama:"Kemeja furing", harga:650000, verif:true},
    {nama:"Jas", harga:850000, verif:true},
    {nama:"Setelan jas", harga:1100000, verif:true},
    {nama:"Vest atau rompi", harga:250000, verif:true},
    {nama:"Basofi standar", harga:500000, verif:true},
    {nama:"Basofi premium", harga:850000, verif:true}
  ],

  /* angka = harga mulai, "tanya" = Minta Penawaran, null = tidak tersedia */
  payet: [
    {nama:"Kebaya pendek",     minimalis:350000, full:"tanya"},
    {nama:"Kebaya panjang",    minimalis:750000, full:2500000},
    {nama:"Dress",             minimalis:750000, full:null},
    {nama:"Kebaya berekor",    minimalis:null,   full:5000000},
    {nama:"Wedding gown",      minimalis:null,   full:7500000},
    {nama:"Beskap atau basofi",minimalis:850000, full:2500000}
  ],

  wedding: [
    {id:"silver", nama:"Silver", harga:7500000, verif:true, rangkaian:"Akad atau resepsi",
      fasilitas:["Makeup pengantin","Hairdo atau hijab","Sepasang busana pengantin","Rangkaian melati"]},
    {id:"gold", nama:"Gold", harga:10500000, verif:true, rangkaian:"Akad dan resepsi",
      fasilitas:["Makeup pengantin","Hairdo atau hijab","Dua pasang busana pengantin","Softlens normal","Rangkaian melati"]},
    {id:"platinum", nama:"Platinum", harga:14000000, verif:true, rangkaian:"Siraman, midodareni, akad, dan resepsi",
      fasilitas:["Makeup pengantin","Hairdo atau hijab","Busana untuk midodareni, akad, dan resepsi","Softlens normal","Rangkaian melati","Bonus prosesi temu manten"]}
  ],
  bonusWedding: "Semua paket mencantumkan bonus makeup dan busana keluarga serta pendamping. Admin merinci cakupan untuk dua bapak dan dua ibu, serta jumlah dan fasilitas pagar ayu dan pagar bagus.",

  bundling: [
    {id:"jatuhcinta", nama:"Jatuh Cinta", harga:14000000, verif:true, rangkaian:"Akad dan resepsi: rias, busana, foto, dan video",
      rincian:[
        ["Rias & busana","Makeup pengantin, hairdo atau hijab, dua pasang busana pengantin, softlens normal, rangkaian melati, serta bonus makeup dan busana keluarga dan pendamping sesuai rincian penawaran"],
        ["Kru","Satu fotografer dan satu videografer"],
        ["Jam liputan","Mulai makeup akad hingga maksimal pukul 20.00"],
        ["Album & video","Album magnetik 100 foto dan video cinematic highlight 3–5 menit"],
        ["Penyerahan file","Seluruh file lewat flashdisk dan Google Drive"]]},
    {id:"ikatanhati", nama:"Ikatan Hati", harga:null, verif:false, rangkaian:"Akad dan resepsi: rias, busana, dokumentasi, tenda, dan dekorasi",
      rincian:[
        ["Rias & busana","Makeup pengantin, hairdo atau hijab, dua pasang busana pengantin, softlens normal, rangkaian melati, serta bonus keluarga dan pendamping"],
        ["Foto & video","Satu fotografer dan satu videografer dari makeup akad hingga maksimal pukul 20.00, album magnetik 100 foto, video highlight 3–5 menit, file lewat flashdisk dan Google Drive"],
        ["Tenda & furnitur","Tiga tenda hias VIP 4 × 6 m (total 72 m²), 100 kursi Napolly dengan sarung dan pita, karpet seluas tenda, satu meja suvenir, satu meja buku tamu, tiga meja prasmanan 120 × 240 cm, dan meja bundar sesuai rincian penawaran"],
        ["Perlengkapan prasmanan","100 piring dan sendok, 50 mangkuk bakso, 50 mangkuk es, satu bowl es dan centong, satu dispenser jus atau sirup, dua pundi uang"],
        ["Dekorasi","Dekorasi 4 meter, bunga segar sesuai permintaan, hand bouquet, panggung pelaminan, welcome sign"],
        ["Bonus","Hiasan meja prasmanan, dua buku tamu, satu standing foto, 20 balon helium pilihan warna, pergola standar dengan bunga artifisial"]],
      catatan:"Menu dan jumlah porsi catering dapat dimasukkan ke penawaran sesuai kebutuhan acara."}
  ],

  paketBusana: [
    {nama:"Sewa Akad", harga:3000000, verif:false, rincian:"Kebaya akad simple tanpa ekor, kemben sesuai ukuran, jarik, jas atau beskap atau basofi untuk pengantin pria, dua kebaya ibu, dan dua set busana bapak"},
    {nama:"Sewa Resepsi", harga:5500000, verif:false, rincian:"Kebaya glamour, kemben VIP, jarik, busana pria, dua kebaya glamour ibu, dua set busana bapak, dua kebaya kembar mayang, dan dua set busana kembar bagus"},
    {nama:"Sewa Baru Akad", harga:4000000, verif:false, rincian:"Kebaya akad simple sesuai desain dan ukuran, panjang maksimal selutut dengan opsi ekor. Termasuk kemben, jarik, dan sewa baru jas, beskap, atau basofi lengkap"},
    {nama:"Sewa Baru Resepsi", harga:6000000, verif:false, rincian:"Kebaya resepsi glamour sesuai desain dan ukuran, opsi ekor, kemben, jarik, dan sewa baru busana pria lengkap"},
    {nama:"Sewa Baru Lengkap Akad", harga:10000000, verif:false, rincian:"Kebaya akad simple maksimal selutut sesuai desain dan ukuran, kemben, jarik, busana pengantin pria, dua kebaya ibu sesuai permintaan, dan dua busana bapak baru"},
    {nama:"Sewa Baru Lengkap Resepsi", harga:16000000, verif:false, rincian:"Kebaya glamour sesuai desain dan ukuran, opsi ekor, kemben, jarik, busana pengantin pria, dua kebaya ibu (jenisnya dikonfirmasi admin), dan dua busana bapak baru"},
    {nama:"Sewa Baju Baru Pengantin", harga:7000000, mulai:true, verif:false, rincian:"Satu pasang busana pengantin"},
    {nama:"Sewa Baju Baru Pengantin & Keluarga", harga:15000000, mulai:true, verif:false, rincian:"Satu pasang busana pengantin, busana dua pasang orang tua, dan enam penerima tamu"}
  ],

  sewaItem: [
    {nama:"Kebaya pengantin wanita akad", harga:2500000, verif:false},
    {nama:"Kebaya pengantin wanita resepsi", harga:2500000, verif:false},
    {nama:"Jas pria", harga:800000, verif:false},
    {nama:"Basofi pria", harga:800000, verif:false},
    {nama:"Kebaya untuk 2 ibu", harga:750000, verif:false},
    {nama:"Jas atau basofi untuk 2 bapak", harga:600000, verif:false},
    {nama:"Kebaya untuk 2 penerima tamu perempuan", harga:600000, verif:false},
    {nama:"Jas atau basofi untuk 2 penerima tamu laki-laki", harga:400000, verif:false}
  ],

  /* Jenis busana menurut cara pembuatannya (halaman Kebaya & Busana) */
  istilah: [
    {nama:"Ready to Wear", arti:"Siap pakai", penjelasan:"Busana yang sudah jadi, bisa dibeli dan langsung dipakai tanpa menunggu pembuatan.",
      dinar:"Beli Siap Pakai: koleksi ready-to-wear dan busana pengantin jual. Ukuran dan stok dicek admin.", tombol:"Lihat Koleksi RTW", link:"katalog#rtw"},
    {nama:"Made to Order", arti:"Dibuat setelah dipesan", penjelasan:"Busana baru dikerjakan setelah ada pesanan, mengikuti desain dan ukuran yang disepakati.",
      dinar:"Sewa Baru: kebaya dibuat untuk penyewa pertama, lalu dikembalikan sesuai ketentuan sewa.", tombol:"Tanya Sewa Baru", form:"busana", kode:"Sewa Baru"},
    {nama:"Custom Made", arti:"Dibuat sesuai permintaan", penjelasan:"Model, bahan, dan ukuran mengikuti permintaanmu, dan busananya menjadi milikmu.",
      dinar:"Jahit Baru / Beli Custom: kebaya wisuda, among, bridesmaids, acara keluarga, hingga dress.", tombol:"Konsultasi Jahit Custom", form:"jahit"},
    {nama:"Couture Pengantin", arti:"Eksklusif, pengerjaan khusus", penjelasan:"Terinspirasi dari haute couture: busana eksklusif dengan detail yang dikerjakan khusus untuk satu pemakai.",
      dinar:"Kebaya pengantin berekor dengan full payet, dirancang lewat konsultasi desain, pengukuran, dan fitting.", tombol:"Konsultasi Kebaya Pengantin", form:"jahit", jenis:"Kebaya pengantin berekor"}
  ],

  /* kategori: pengantin | wisuda | bridesmaids | among | rtw | pria
     transaksi: sewa | sewabaru | beli | custom */
  katalog: [
    {kode:"SP-01", nama:"Busana Pengantin 01", kategori:"pengantin", transaksi:"sewa", harga:3000000, verif:false, foto:"katalog-01.jpg"},
    {kode:"SP-02", nama:"Busana Pengantin 02", kategori:"pengantin", transaksi:"sewa", harga:2000000, verif:false, foto:"katalog-02.jpg"},
    {kode:"SP-03", nama:"Busana Pengantin 03", kategori:"pengantin", transaksi:"sewa", harga:2500000, verif:false, foto:"katalog-03.jpg"},
    {kode:"SP-04", nama:"Busana Pengantin 04", kategori:"pengantin", transaksi:"sewa", harga:1500000, verif:false, foto:"katalog-04.jpg"},
    {kode:"BP-01", nama:"Busana Pengantin 01", kategori:"pengantin", transaksi:"beli", harga:4000000, verif:false, foto:"karya-01.jpg"},
    {kode:"BP-02", nama:"Busana Pengantin 02", kategori:"pengantin", transaksi:"beli", harga:4000000, verif:false, foto:"karya-05.jpg"},
    {kode:"BP-03", nama:"Busana Pengantin 03", kategori:"pengantin", transaksi:"beli", harga:4000000, verif:false, foto:"karya-06.jpg"},
    {kode:"BP-04", nama:"Busana Pengantin 04", kategori:"pengantin", transaksi:"beli", harga:4000000, verif:false, foto:"karya-04.jpg"},
    {kode:"RTW-01", nama:"Ready-to-Wear 01", kategori:"rtw", transaksi:"beli", harga:1500000, verif:false, foto:"rtw-01.jpg"},
    {kode:"RTW-02", nama:"Ready-to-Wear 02", kategori:"rtw", transaksi:"beli", harga:1500000, verif:false, foto:"rtw-02.jpg"},
    {kode:"RTW-03", nama:"Ready-to-Wear 03", kategori:"rtw", transaksi:"beli", harga:1500000, verif:false, foto:"rtw-03.jpg"},
    {kode:"RTW-04", nama:"Ready-to-Wear 04", kategori:"rtw", transaksi:"beli", harga:1500000, verif:false, foto:"rtw-04.jpg"},
    {kode:"KW-01", nama:"Kebaya Wisuda Hijab", kategori:"wisuda", transaksi:"sewa", harga:null, verif:false, foto:"karya-08.jpg", kelengkapan:"Kebaya, jarik, dan aksesori. Makeup serta hijab styling tersedia sebagai layanan terpisah."},
    {kode:"BH-01", nama:"Basofi Hitam", kategori:"pria", transaksi:"sewa", harga:null, verif:false, foto:"", kelengkapan:"Set mengikuti koleksi. Tanyakan aksesori, selop, dan ketentuan celana."},
    {kode:"BW-01", nama:"Basofi Warna", kategori:"pria", transaksi:"sewa", harga:null, verif:false, foto:"", kelengkapan:"Set mengikuti koleksi. Tanyakan warna, ukuran, dan aksesori."},
    {kode:"BL-01", nama:"Beskap Lengkap", kategori:"pria", transaksi:"sewa", harga:350000, verif:true, foto:"", kelengkapan:"Beskap, rompi, jarik, pending atau sabuk, keris, selop, dan blangkon."}
  ],

  looks: [
    {nama:"Busana Adat Pink", foto:["karya-01.jpg"]},
    {nama:"Gaun Pengantin Putih", foto:["karya-04.jpg"]},
    {nama:"Busana Adat Merah", foto:["karya-05.jpg"]},
    {nama:"Gaun Pengantin Gold", foto:["karya-06.jpg"]},
    {nama:"Busana Adat Hijau", foto:["karya-07.jpg"]},
    {nama:"Kebaya Hijab Biru", foto:["karya-08.jpg"]},
    {nama:"Proses Makeup Pengantin", foto:["katalog-05.jpg"]},
    {nama:"Kebaya Merah", foto:["katalog-06.jpg"]},
    {nama:"Busana Pengantin Merah", foto:["katalog-07.jpg"]},
    {nama:"Kebaya Hijab Merah", foto:["katalog-08.jpg"]}
  ],

  kebutuhan: ["Makeup","Busana","Venue","Catering","Dekorasi","Tenda","Foto","Video","Prosesi adat","MC","Hiburan","Sound system","Lighting","Undangan","Penerima tamu","Suvenir"]
};
