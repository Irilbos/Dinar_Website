(function(){
"use strict";
var D = window.DINAR, ROOT = window.SITE_ROOT || "", IDX = window.SITE_INDEX || "";
var $ = function(s,c){return (c||document).querySelector(s)};
var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var esc = function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var url = function(p){return ROOT + (p ? p + "/" : "") + IDX || "./"};
var rp = function(n){return "Rp" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")};
var live = function(a){return a.filter(function(x){return x.tayang !== false})};
var shown = function(x){return x.verif && typeof x.harga === "number"};
var label = function(x,ask){return shown(x) ? (x.mulai ? "Mulai " : "") + rp(x.harga) : (ask || "Cek Harga")};
var priceP = function(x,ask){return '<p class="price'+(shown(x)?'':' ask')+'">'+esc(label(x,ask))+'</p>'};
var byId = function(a,id){return a.filter(function(x){return x.id===id})[0]};
var waLink = function(t){return "https://wa.me/" + D.kontak.wa + "?text=" + encodeURIComponent(t)};

function photo(file,alt,text){
  if(file) return '<figure class="ph has"><img src="'+ROOT+'assets/foto/'+esc(file)+'" alt="'+esc(alt)+'" loading="lazy"></figure>';
  return '<figure class="ph" role="img" aria-label="'+esc("Foto belum tersedia: "+alt)+'"><span>'+esc(text)+'</span></figure>';
}
/* tombol booking: tanpa JavaScript tetap membuka WhatsApp */
function book(type,text,attrs,cls){
  var d = "", k; attrs = attrs || {};
  for(k in attrs) d += ' data-'+k+'="'+esc(attrs[k])+'"';
  var hello = "Halo Dinar "+(type==="busana"||type==="jahit"?"Kebaya":"Weddover")+", saya ingin bertanya tentang "+(attrs.pilih||attrs.kode||text)+".";
  return '<a class="btn '+(cls||'')+'" href="'+waLink(hello)+'" target="_blank" rel="noopener" data-form="'+type+'"'+d+'>'+esc(text)+'</a>';
}
function row(name,val,ask){return '<li><span>'+esc(name)+'</span><i aria-hidden="true"></i><b'+(ask?' class="ask"':'')+'>'+val+'</b></li>'}
function priceRows(list,ask,prefix){return list.map(function(x){return row(x.nama,(shown(x)&&prefix?'<small>mulai </small>':'')+esc(label(x,ask)),!shown(x))}).join("")}

var TX = {sewa:"Sewa Koleksi",sewabaru:"Sewa Baru",beli:"Beli",custom:"Jahit Custom"};
var CAT = {pengantin:"Busana Pengantin",wisuda:"Kebaya Wisuda",bridesmaids:"Bridesmaids",among:"Among & Keluarga",rtw:"Ready-to-Wear",pria:"Busana Pria",makeup:"Galeri Makeup"};

function itemCard(x){
  var buy = x.transaksi==="beli";
  return '<article class="card item">'+photo(x.foto, x.nama+" ("+x.kode+"), "+TX[x.transaksi]+" di Dinar Kebaya Malang","Foto "+x.kode)+
   '<p class="meta">'+esc(x.kode)+' · '+TX[x.transaksi]+'</p><h3>'+esc(x.nama)+'</h3>'+priceP(x, x.kategori==="pria"?"Cek Harga & Ketersediaan":"Cek Harga")+
   '<p class="meta">Ukuran: '+esc(x.ukuran||"dikonfirmasi saat fitting")+'<br>Kelengkapan: '+esc(x.kelengkapan||"tanyakan ke admin")+'</p>'+
   '<div class="btns">'+book("busana", buy?"Tanya Stok & Ukuran":"Cek Ketersediaan", {kode:x.kode})+'</div></article>';
}
function lookCard(l){
  var f = l.foto||[];
  return '<article class="card item">'+photo(f[0],"Look makeup pengantin "+l.nama+" oleh Dinar Weddover Malang",l.nama)+
   f.slice(1).map(function(s){return photo(s,"Detail look "+l.nama,l.nama)}).join("")+
   '<p class="meta">Galeri look pengantin</p><h3>'+esc(l.nama)+'</h3><div class="btns">'+book("pengantin","Tanya Look Ini",{look:l.nama})+'</div></article>';
}
function packCard(p){
  return '<article class="card" id="'+p.id+'"><p class="eyebrow">'+esc(p.rangkaian)+'</p><h3>'+esc(p.nama)+'</h3>'+priceP(p,"Minta Penawaran")+
   '<ul>'+p.fasilitas.map(function(f){return "<li>"+esc(f)+"</li>"}).join("")+'</ul>'+
   '<div class="btns">'+book("wedding","Cek Tanggal untuk "+p.nama,{pilih:"Paket "+p.nama})+'</div></article>';
}
function bundleCard(p){
  return '<article class="card" id="'+p.id+'"><p class="eyebrow">'+esc(p.rangkaian)+'</p><h3>'+esc(p.nama)+'</h3>'+priceP(p,"Minta Penawaran")+
   '<dl class="spec">'+p.rincian.map(function(r){return "<dt>"+esc(r[0])+"</dt><dd>"+esc(r[1])+"</dd>"}).join("")+'</dl>'+(p.catatan?'<p class="note">'+esc(p.catatan)+'</p>':'')+
   '<div class="btns">'+book("wedding",shown(p)?"Cek Tanggal untuk "+p.nama:"Minta Penawaran "+p.nama,{pilih:"Paket "+p.nama})+'</div></article>';
}

var R = {
  hero:function(){return photo(D.foto.hero,"Makeup pengantin Malang karya Dinar Weddover","Foto rias pengantin")+photo(D.foto.heroDetail,"Detail kebaya Dinar Kebaya","Detail kebaya")},
  highlights:function(){
    var a = [["Paket Wisuda Lily",byId(D.wisuda,"lily"),"layanan/makeup"],["Makeup Pengantin Non-Paes by Owner",byId(D.pengantin,"nonpaes"),"layanan/makeup"],["Wedding Package Silver by Owner",byId(D.wedding,"silver"),"paket-wedding"]];
    var j = D.jahit[0];
    a.push(["Jasa Jahit Kebaya",{harga:j.harga,verif:j.verif,mulai:true},"layanan/kebaya-busana"]);
    return a.map(function(h){return row(h[0],esc(label(h[1])),!shown(h[1])).replace("<span>"+esc(h[0])+"</span>",'<span><a href="'+url(h[2])+'">'+esc(h[0])+'</a></span>')}).join("");
  },
  karya:function(){return D.foto.karya.filter(function(k){return k.tayang!==false}).map(function(k){return '<div>'+photo(k.foto,k.judul+" Dinar Weddover Malang",k.judul)+'</div>'}).join("")},
  about:function(){return [["profil","Dinar, founder Dinar Weddover"],["fitting","Proses desain dan fitting"],["studio","Suasana studio"]].filter(function(k){return D.foto[k[0]]}).map(function(k){return '<div>'+photo(D.foto[k[0]],k[1],k[1])+'</div>'}).join("")},
  istilah:function(){return D.istilah.map(function(x){
    var b = x.form ? book(x.form,x.tombol,x.kode?{kode:x.kode}:(x.jenis?{jenis:x.jenis}:{}),"ghost") : '<a class="btn ghost" href="'+ROOT+x.link.split("#")[0]+'/'+IDX+'#'+x.link.split("#")[1]+'">'+esc(x.tombol)+'</a>';
    return '<article class="card"><p class="eyebrow">'+esc(x.arti)+'</p><h3>'+esc(x.nama)+'</h3><p>'+esc(x.penjelasan)+'</p><p><strong>Di Dinar:</strong> '+esc(x.dinar)+'</p><div class="btns">'+b+'</div></article>'}).join("")},
  wisuda:function(){return live(D.wisuda).map(function(p){return '<article class="card"><h3>Wisuda '+esc(p.nama)+'</h3>'+priceP(p)+'<p>'+esc(p.fasilitas)+'</p><div class="btns">'+book("makeup","Cek Jadwal "+p.nama,{pilih:"Paket Wisuda "+p.nama})+'</div></article>'}).join("")},
  pengantin:function(){return live(D.pengantin).map(function(p){return '<article class="card"><h3>'+esc(p.nama)+' by Owner</h3>'+priceP(p)+'<p>'+esc(p.fasilitas)+'</p><div class="btns">'+book("pengantin","Cek Jadwal Makeup Pengantin",{pilih:p.nama+" by Owner"})+'</div></article>'}).join("")},
  acara:function(){return D.makeupAcara.map(function(n){return row(n,"Minta Penawaran",true)}).join("")},
  kelas:function(){return D.kelas.slice(0,3).map(function(n){return row(n,"Tanya biaya",true)}).join("")},
  jahit:function(){return priceRows(live(D.jahit),"Cek Harga Sesuai Model",true)},
  payetMin:function(){return D.payet.filter(function(p){return p.minimalis!==null}).map(function(p){return payRow(p.nama,p.minimalis)}).join("")},
  payetFull:function(){return D.payet.filter(function(p){return p.full!==null}).map(function(p){return payRow(p.nama,p.full)}).join("")},
  wedding:function(){return live(D.wedding).map(packCard).join("")},
  bonus:function(){return esc(D.bonusWedding)},
  bundling:function(){return live(D.bundling).map(bundleCard).join("")},
  paketBusana:function(){return live(D.paketBusana).map(function(p){return '<article class="card"><h3>'+esc(p.nama)+'</h3>'+priceP(p,"Minta Penawaran")+'<p>'+esc(p.rincian)+'</p><div class="btns">'+book("busana","Tanya Paket Ini",{kode:p.nama},"ghost")+'</div></article>'}).join("")},
  sewaItem:function(){return priceRows(live(D.sewaItem),"Cek Harga",true)},
  beskap:function(){return live(D.katalog).filter(function(x){return x.kategori==="pria"}).map(function(x){return row(x.nama,esc(label(x,"Cek Harga & Ketersediaan")),!shown(x))}).join("")},
  plWisuda:function(){return live(D.wisuda).map(function(p){return plRow("Wisuda "+p.nama,p.fasilitas,p)}).join("")},
  plPengantin:function(){return live(D.pengantin).map(function(p){return plRow(p.nama+" by Owner",p.fasilitas,p)}).join("")},
  plWedding:function(){return live(D.wedding).concat(live(D.bundling)).map(function(p){return plRow(p.nama,p.rangkaian,p,"Minta Penawaran")}).join("")}
};
function plRow(n,f,x,ask){return '<li><span><strong>'+esc(n)+'</strong><br><span class="note">'+esc(f)+'</span></span><i aria-hidden="true"></i><b'+(shown(x)?'':' class="ask"')+'>'+esc(label(x,ask))+'</b></li>'}
function payRow(n,v){return v==="tanya" ? row(n,"Minta Penawaran",true) : row(n,"<small>mulai </small>"+rp(v))}

/* ---------- katalog ---------- */
function katalog(){
  var box = $("#katalog"); if(!box) return;
  var state = {k:"semua",t:"semua"};
  var chips = function(key,map){return Object.keys(map).map(function(v){return '<button type="button" class="chip" data-f="'+key+'" data-v="'+v+'" aria-pressed="false">'+map[v]+'</button>'}).join("")};
  var liveItems = live(D.katalog);
  var cats = {semua:"Semua"};
  Object.keys(CAT).forEach(function(k){ if(liveItems.some(function(x){return x.kategori===k}) || (k==="makeup" && D.looks.length)) cats[k]=CAT[k] });
  $("#f-kat").insertAdjacentHTML("beforeend",chips("k",cats));
  var txs = {semua:"Semua"};
  Object.keys(TX).forEach(function(t){ if(liveItems.some(function(x){return x.transaksi===t})) txs[t]=TX[t] });
  $("#f-tx").insertAdjacentHTML("beforeend",chips("t",txs));
  function draw(){
    if(state.k==="makeup") state.t="semua";
    $$(".chip[data-f]").forEach(function(b){b.setAttribute("aria-pressed",String(state[b.dataset.f]===b.dataset.v))});
    var items = live(D.katalog).filter(function(x){return (state.k==="semua"||x.kategori===state.k)&&(state.t==="semua"||x.transaksi===state.t)});
    var looks = state.k==="makeup" ? D.looks : [];
    var txBox = $("#f-tx"); if(txBox) txBox.style.display = state.k==="makeup" ? "none" : "";
    var n = items.length + looks.length;
    $("#count").textContent = n ? n+" pilihan ditampilkan" : "";
    box.className = n ? "grid items" : "";
    if(n){box.innerHTML = items.map(itemCard).join("")+looks.map(lookCard).join("");return}
    var what = [state.k!=="semua"?CAT[state.k]:"", state.t!=="semua"?TX[state.t]:""].filter(Boolean).join(" · ");
    box.innerHTML = '<div class="empty"><h3>'+esc(what)+'</h3><p>Belum ada kartu koleksi untuk pilihan ini. Tanyakan langsung ke admin, atau lihat pilihan lain.</p><div class="btns">'+
      book(state.t==="custom"?"jahit":"busana","Tanya via WhatsApp",{kode:what})+'<button type="button" class="btn ghost" id="reset">Tampilkan Semua</button></div></div>';
    $("#reset").onclick=function(){state.k=state.t="semua";draw()};
  }
  $(".filters").addEventListener("click",function(e){var b=e.target.closest(".chip[data-f]"); if(!b)return; state[b.dataset.f]=b.dataset.v; draw()});
  var h = location.hash.slice(1); if(cats[h]) state.k=h;
  window.addEventListener("hashchange",function(){var v=location.hash.slice(1); if(cats[v]){state.k=v;state.t="semua";draw()}});
  draw();
}

/* ---------- formulir booking ---------- */
var names = function(a,pre,suf){return a.map(function(x){return pre+x.nama+(suf||"")})};
function options(type){
  if(type==="makeup") return names(D.wisuda,"Paket Wisuda ").concat(D.makeupAcara.map(function(n){return "Makeup "+n.toLowerCase()}));
  if(type==="pengantin") return names(D.pengantin,""," by Owner").concat(["Belum tahu, mohon rekomendasi"]);
  if(type==="busana") return live(D.katalog).map(function(x){return x.kode+" – "+x.nama}).concat(names(D.paketBusana,"Paket "),["Belum menentukan kode"]);
  if(type==="wedding") return ["Belum memilih paket"].concat(names(D.wedding,"Paket "),names(D.bundling,"Paket "),["Koordinasi Hari H","Perencanaan Wedding Lengkap"]);
  if(type==="kelas") return D.kelas;
  return [];
}
/* [kunci, label, jenis, wajib, pilihan/placeholder] */
function fields(type){
  var nama=["nama","Nama","text",1];
  return {
    makeup:[nama,["paket","Paket / layanan","select",1,options("makeup")],["tanggal","Tanggal acara","date",1],["lokasi","Lokasi","text",1,"Kota atau alamat"],["jumlah","Jumlah orang","number",0,"1"],["jam","Jam harus siap","time",1]],
    pengantin:[nama,["paket","Layanan","select",1,options("pengantin")],["tanggal","Tanggal acara","date",1],["lokasi","Lokasi","text",1,"Kota atau venue"],["sesi","Sesi acara","text",1,"Akad, resepsi, dll."],["jam","Jam harus siap","time",1],["look","Look yang diinginkan","select",0,["Belum menentukan"].concat(D.looks.map(function(l){return l.nama}))]],
    busana:[nama,["kode","Kode koleksi / paket","select",1,options("busana")],["tx","Sewa atau beli","select",1,["Sewa koleksi","Sewa baru","Beli"]],["tanggal","Tanggal acara","date",1],["ukuran","Ukuran perkiraan","text",0,"S / M / L, atau lingkar badan"],["fitting","Kebutuhan fitting","text",0,"Hari yang bisa, penyesuaian"]],
    jahit:[nama,["jenis","Jenis busana","text",1,"Contoh: kebaya panjang"],["kerja","Jenis pengerjaan","select",1,["Jahit","Payet","Jahit dan payet","Permak / penyesuaian"]],["target","Target selesai","date",1]],
    wedding:[nama,["paket","Paket","select",1,options("wedding")],["tanggal","Tanggal atau bulan","text",1,"Contoh: 14 Juni 2027"],["lokasi","Kota atau venue","text",1],["rangkaian","Rangkaian acara","text",1,"Akad, resepsi, prosesi adat"],["tamu","Perkiraan jumlah tamu","number",1,"300"],["anggaran","Kisaran anggaran","text",0,"Contoh: 20–30 juta"],["butuh","Daftar kebutuhan","checks",0,D.kebutuhan],["lain","Kebutuhan lain","textarea",0]],
    kelas:[nama,["paket","Kelas","select",1,options("kelas")],["kemampuan","Kemampuan saat ini","text",0,"Pemula, pernah belajar, dll."],["topik","Topik yang ingin dipelajari","textarea",0]]
  }[type];
}
var TITLES={makeup:"Cek Jadwal Wisuda & Makeup Acara",pengantin:"Cek Jadwal Makeup Pengantin",busana:"Cek Busana",jahit:"Estimasi Jahit & Payet",wedding:"Susun Paket Wedding",kelas:"Tanya Jadwal & Biaya Kelas"};
var BULAN="Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(" ");
function fmtDate(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v);return m?(+m[3])+" "+BULAN[m[2]-1]+" "+m[1]:v}

function message(type,v){
  var n=v.nama, o=function(x){return x||"belum ditentukan"};
  if(type==="makeup") return "Halo Dinar Weddover, saya "+n+" ingin cek jadwal "+v.paket+". Tanggal "+v.tanggal+", lokasi "+v.lokasi+(v.jumlah?", jumlah orang "+v.jumlah:"")+", dan saya perlu siap pukul "+v.jam+". Apakah jadwalnya tersedia?";
  if(type==="pengantin") return "Halo Dinar Weddover, saya "+n+" ingin cek layanan "+v.paket+" untuk "+v.sesi+". Tanggal "+v.tanggal+", lokasi "+v.lokasi+", jam siap "+v.jam+". Pilihan look saya: "+o(v.look)+". Mohon info jadwal dan penawarannya.";
  if(type==="busana") return "Halo Dinar Kebaya, saya "+n+" tertarik "+(v.tx==="Sewa koleksi"?"sewa":v.tx.toLowerCase())+(/^Paket /.test(v.kode)?" "+v.kode.replace("Paket ","dengan paket "):/^Belum/.test(v.kode)?" busana (belum menentukan kode)":" koleksi "+v.kode)+". Tanggal acara "+v.tanggal+", ukuran perkiraan "+o(v.ukuran)+", kebutuhan fitting: "+o(v.fitting)+". Bisa dibantu cek ketersediaan, detail kelengkapan, serta jadwal fitting?";
  if(type==="jahit") return "Halo Dinar Kebaya, saya "+n+" ingin konsultasi "+v.kerja.toLowerCase()+" untuk "+v.jenis+". Target selesai "+v.target+". Saya akan kirim foto referensi setelah pesan ini. Mohon info estimasi biaya dan jadwal ukur.";
  if(type==="kelas") return "Halo Dinar Weddover, saya "+n+" ingin tanya jadwal dan biaya kelas privat "+v.paket+". Kemampuan saya saat ini: "+o(v.kemampuan)+". Topik yang ingin dipelajari: "+o(v.topik)+".";
  var p = v.paket==="Belum memilih paket" ? "paket wedding" : v.paket;
  var need=[v.butuh,v.lain].filter(Boolean).join(", ");
  return "Halo Dinar Weddover, saya "+n+" ingin konsultasi "+p+". Rencana acara "+v.tanggal+", rangkaian "+v.rangkaian+", di "+v.lokasi+", dengan perkiraan "+v.tamu+" tamu dan kisaran anggaran "+o(v.anggaran)+". Kebutuhan saya: "+o(need)+". Mohon dibantu cek jadwal dan penawarannya.";
}

var uid=0;
function buildForm(host,type,pre){
  pre=pre||{}; var p="f"+(++uid)+"-";
  var list=fields(type);
  var html=list.map(function(f){
    var k=f[0],lab=f[1],t=f[2],req=f[3]?" required":"",x=f[4],id=p+k,val=pre[k]||"";
    var head='<label for="'+id+'">'+lab+(f[3]?'':' <span class="note">(opsional)</span>');
    if(t==="checks") return '<fieldset class="full"><legend>'+lab+'</legend><div class="checks">'+x.map(function(c){return '<label><input type="checkbox" name="'+k+'" value="'+esc(c)+'">'+esc(c)+'</label>'}).join("")+'</div></fieldset>';
    if(t==="select") return '<div>'+head+'<select id="'+id+'" name="'+k+'"'+req+'>'+x.map(function(o){return '<option'+(o===val?' selected':'')+'>'+esc(o)+'</option>'}).join("")+'</select></label></div>';
    if(t==="textarea") return '<div class="full">'+head+'<textarea id="'+id+'" name="'+k+'">'+esc(val)+'</textarea></label></div>';
    return '<div>'+head+'<input id="'+id+'" name="'+k+'" type="'+t+'"'+req+(t==="number"?' min="1" inputmode="numeric"':'')+(x?' placeholder="'+esc(x)+'"':'')+' value="'+esc(val)+'"></label></div>';
  }).join("");
  host.innerHTML='<form class="book" novalidate>'+html+'<p class="err full" role="alert" hidden></p><div class="full"><button class="btn" type="submit">Lihat Ringkasan</button></div></form><div class="summary" hidden></div>';
  var form=$("form",host), sum=$(".summary",host), err=$(".err",host);
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var v={}, shownRows=[], missing=[], first=null;
    list.forEach(function(f){
      var k=f[0], val;
      if(f[2]==="checks") val=$$('input[name="'+k+'"]:checked',form).map(function(i){return i.value}).join(", ");
      else { var el=form.elements[k]; val=el.value.trim(); if(f[2]==="date") val=fmtDate(val);
        var bad=(f[3]&&!val)||(val&&f[2]==="number"&&!(+val>=1));
        el.setAttribute("aria-invalid",bad?"true":"false"); if(bad){missing.push(f[1]); first=first||el} }
      v[k]=val; if(val) shownRows.push([f[1],val]);
    });
    if(missing.length){err.hidden=false; err.textContent="Lengkapi dulu: "+missing.join(", ")+"."; first.focus(); return}
    err.hidden=true;
    var text=message(type,v);
    sum.innerHTML='<h3>Periksa ringkasan</h3><dl>'+shownRows.map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>'}).join("")+'</dl><p class="note">Pesan yang akan dikirim:</p><div class="msg">'+esc(text)+'</div>'+
      '<p class="note">Pesan terkirim setelah Anda menekan Kirim di WhatsApp. Tanggal, stok, dan harga akhir dikonfirmasi admin.'+(type==="jahit"?' Foto referensi bisa dikirim setelah chat terbuka.':'')+'</p>'+
      '<div class="btns"><a class="btn send" target="_blank" rel="noopener" href="'+waLink(text)+'">Lanjut ke WhatsApp</a><button type="button" class="btn ghost edit">Ubah Data</button><button type="button" class="btn ghost copy">Salin Pesan</button></div><p class="note">Jika WhatsApp tidak terbuka, salin pesan lalu kirim ke '+D.kontak.waTampil+'.</p>';
    form.hidden=true; sum.hidden=false;
    sum.setAttribute("tabindex","-1"); sum.focus({preventScroll:true}); sum.scrollIntoView({block:"nearest"});
    $(".edit",sum).onclick=function(){sum.hidden=true; form.hidden=false};
    $(".copy",sum).onclick=function(){var b=this;
      var fail=function(){var r=document.createRange();r.selectNodeContents($(".msg",sum));var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Pesan dipilih, salin manual"};
      if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){b.textContent="Tersalin"},fail); else fail();
    };
  });
}

var dlg;
function openForm(type,data){
  if(!dlg){dlg=document.createElement("dialog"); document.body.appendChild(dlg)}
  var pre={look:data.look,jenis:data.jenis};
  if(data.pilih) pre.paket=data.pilih;
  if(data.kode){
    var item=live(D.katalog).filter(function(x){return x.kode===data.kode})[0];
    if(item){pre.kode=item.kode+" – "+item.nama; pre.tx=item.transaksi==="beli"?"Beli":"Sewa koleksi"}
    else if(byName(D.paketBusana,data.kode)){pre.kode="Paket "+data.kode; pre.tx=/Baru|Baju/.test(data.kode)?"Sewa baru":"Sewa koleksi"}
    else { pre.kode="Belum menentukan kode"; if(/Sewa Baru/.test(data.kode)) pre.tx="Sewa baru"; else if(/Beli/.test(data.kode)) pre.tx="Beli" }
  }
  dlg.innerHTML='<div class="inner"><div class="top"><h2 id="dlg-t">'+TITLES[type]+'</h2><button type="button" class="close" aria-label="Tutup">×</button></div><div class="host"></div></div>';
  dlg.setAttribute("aria-labelledby","dlg-t");
  buildForm($(".host",dlg),type,pre);
  $(".close",dlg).onclick=function(){dlg.close()};
  if(!dlg.open) dlg.showModal();
  dlg.scrollTop=0;
}
function byName(a,n){return a.filter(function(x){return x.nama===n})[0]}

/* ---------- start ---------- */
$$("[data-render]").forEach(function(el){var f=R[el.dataset.render]; if(f) el.innerHTML=f()});
$$("[data-book]").forEach(function(el){
  var d={}; if(el.dataset.pilih) d.pilih=el.dataset.pilih; if(el.dataset.kode) d.kode=el.dataset.kode; if(el.dataset.jenis) d.jenis=el.dataset.jenis;
  el.outerHTML=book(el.dataset.book,el.textContent.trim(),d,el.className);
});
$$("form-slot").forEach(function(el){buildForm(el,el.getAttribute("type"))});
katalog();
if(typeof HTMLDialogElement==="function") document.addEventListener("click",function(e){
  var a=e.target.closest("a[data-form]"); if(!a||e.metaKey||e.ctrlKey) return;
  e.preventDefault(); openForm(a.dataset.form,a.dataset);
});
var mb=$(".menu-btn"), nav=$("nav.main");
if(mb) mb.onclick=function(){mb.setAttribute("aria-expanded",String(nav.classList.toggle("open")))};
/* konten dibuat lewat JavaScript, jadi lompat ke anchor setelah selesai */
if(location.hash.length>1){var t=document.getElementById(location.hash.slice(1)); if(t) t.scrollIntoView()}
})();
