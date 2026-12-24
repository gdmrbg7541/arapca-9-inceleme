/* ============================================================
   Kidef Arapça — FLIPBOOK ÇEVİRME MOTORU (rtl seçeneği eklendi: Arapça 6)
   Bağımlılık yok. CSS 3D yaprak modeli.

   Fiziksel kitap modeli:
     yaprak i  ->  ön yüz = sayfa 2i+1 , arka yüz = sayfa 2i+2
     c yaprak çevrilmişse açık sayfalar: sol = 2c , sağ = 2c+1
       c=0 -> sağda yalnız sayfa 1 (kapak)
       c=1 -> sol 2, sağ 3   ...
   ============================================================ */
(function (kok) {
  'use strict';

  function Flip(kap, ayar) {
    this.kap = kap;
    this.toplam = ayar.toplam;                    // toplam sayfa
    this.oran = ayar.oran || 1.414;               // sayfa boy/en
    this.gorselYolu = ayar.gorselYolu;            // (no) => url
    this.kucukYolu = ayar.kucukYolu || null;      // (no) => url  düşük çözünürlük
    this.katmanKur = ayar.katmanKur || null;      // (sayfaNo, katmanEl) => void
    this.degisti = ayar.degisti || function () {};
    this.yakin = ayar.yakin == null ? 5 : ayar.yakin;   // açık sayfanın kaç sayfa öncesi / sonrası indirilsin
    this.pencere = ayar.pencere == null ? 2 : ayar.pencere; // DOM'da tutulacak yaprak yarıçapı
    this.rtl = !!ayar.rtl;   // sağdan sola kitap (Arapça): yapraklar SOL yarıda durur, sağa çevrilir
    /* Önceki sürüm kabı scaleX(-1) ile aynalayıp sayfa içeriğini geri çeviriyordu.
       Safari'de (ve çevirme sırasında Chromium'da) dönüşümlü alt katmanlar
       backface-visibility'ye uymuyor: düğmeler arkadan TERS görünüyordu.
       Şimdi yön doğrudan CSS'te (.kitap.rtl), içerikte hiçbir dönüşüm yok. */
    this.dokunKenar = ayar.dokunKenar == null ? 0.2 : ayar.dokunKenar;
    /* ARTIK KULLANILMIYOR (02.10.2026): kenara dokununca sayfa çevirme
       kaldırıldı, dokunma yalnız bölgeyi büyütüyor. Ayar, dışarıdan
       verilmeye devam edebilsin diye duruyor. */

    this.yaprakSayisi = Math.ceil(this.toplam / 2);
    this.c = 0;                                   // çevrilmiş yaprak sayısı
    this.tekli = false;                           // dikey/mobil tek sayfa modu
    this.animasyonda = false;
    this.yapraklar = [];

    this._kur();
    this._olaylar();
    this.olcekle();
    this.git(1, true);
  }

  Flip.prototype._kur = function () {
    this.kitap = document.createElement('div');
    this.kitap.className = 'kitap' + (this.rtl ? ' rtl' : '');
    for (var i = 0; i < this.yaprakSayisi; i++) {
      var y = document.createElement('div');
      y.className = 'yaprak';
      y.dataset.i = i;
      y.appendChild(this._yuz('on', 2 * i + 1));
      y.appendChild(this._yuz('arka', 2 * i + 2));
      this.kitap.appendChild(y);
      this.yapraklar.push(y);
    }
    this.kap.appendChild(this.kitap);
  };

  Flip.prototype._yuz = function (sinif, no) {
    var f = document.createElement('div');
    f.className = 'yuz ' + sinif;
    f.dataset.sayfa = no;
    if (no > this.toplam) {
      var b = document.createElement('div');
      b.className = 'bos';
      b.textContent = '';
      f.appendChild(b);
      return f;
    }
    var img = document.createElement('img');
    img.alt = no + '. sayfa';
    img.decoding = 'async';
    f.appendChild(img);

    var k = document.createElement('div');
    k.className = 'katman';
    f.appendChild(k);

    var n = document.createElement('div');
    n.className = 'no';
    n.textContent = no;
    f.appendChild(n);
    return f;
  };

  /* ---------- görsel yükleme (tembel) ----------
     YALNIZ YAKIN SAYFALAR (24.12.2026) — öğretmen: "interneti gereksiz kullanmamak için
     sadece açılan sayfanın 5 sayfa öncesi ve sonrası indirilsin".
     · Sınır: açık sayfa(lar)ın `yakin` (5) sayfa öncesi ve sonrası; ötesi istenmez.
     · Sıra: önce açık sayfalar; onlar tamamlanınca (net yazı katmanı dahil) komşular, en yakından
       başlayarak, aynı anda en çok KOMSU_AYNI tane. Küçük önizlemeler (~7 KB) hemen istenir.
     · Uzağa atlanınca eski yerin yarım kalan indirmeleri bırakılır, yeni sayfa hattı onlarla paylaşmaz.
     İnen sayfa tarayıcıda kalır; geri dönülünce yeniden indirilmez. */
  var KOMSU_AYNI = 3;
  var ACIK_BEKLE = 5000;                          // açık sayfa bu sürede gelmezse komşular yine de başlar (ms)

  Flip.prototype._acikSayfalar = function () {
    var self = this;
    return (this.tekli ? [this.aktif] : [this.solSayfa(), this.sagSayfa()])
      .filter(function (n) { return n && n <= self.toplam; });
  };

  Flip.prototype._yuzu = function (no) {
    var y = this.yapraklar[(no - 1) >> 1];
    return y ? y.children[(no - 1) % 2] : null;
  };

  /* sayfa, açık sayfaların 5 öncesi – 5 sonrası aralığında mı */
  Flip.prototype.yakinMi = function (no) {
    var A = this._acikSayfalar();
    return no >= A[0] - this.yakin && no <= A[A.length - 1] + this.yakin;
  };

  /* açık sayfaların resmi ve (varsa) net yazı katmanı geldi mi */
  Flip.prototype.acikHazir = function () {
    var self = this;
    if (Date.now() - (this._acilis || 0) > ACIK_BEKLE) return true;
    return this._acikSayfalar().every(function (n) {
      var f = self._yuzu(n);
      return f.classList.contains('uretilmedi') || (!!f.dataset.tamGeldi && f.dataset.metin !== 'bekliyor');
    });
  };

  /* düğmeler ve küçük önizleme: yakındaki her sayfada hemen */
  Flip.prototype._hazirla = function (yuz) {
    var no = +yuz.dataset.sayfa, img = yuz.querySelector('img');
    if (!img) return;
    if (!yuz._katmanli) {
      yuz._katmanli = true;
      if (this.katmanKur) this.katmanKur(no, yuz.querySelector('.katman'));
    }
    if (this.kucukYolu && !yuz._kucuk && !yuz.dataset.tamGeldi) {
      var kck = yuz._kucuk = new Image();
      kck.onload = function () { kck.bitti = true; if (!yuz.dataset.tamGeldi) img.src = kck.src; };
      kck.onerror = function () { kck.bitti = true; };
      kck.src = this.kucukYolu(no);          // önce bulanık küçük
    }
  };

  Flip.prototype._yukle = function (yuz) {
    if (!yuz || yuz.dataset.yuklu) return;
    var no = +yuz.dataset.sayfa;
    if (no > this.toplam) return;
    var img = yuz.querySelector('img');
    if (!img) return;
    this._hazirla(yuz);
    yuz.dataset.yuklu = '1';
    var self = this, tam = yuz._tam = new Image();
    tam.onload = function () {
      yuz._tam = null;
      yuz.classList.remove('uretilmedi');
      img.src = tam.src;
      yuz.dataset.tamGeldi = '1';
      self.sirayiSur();
    };
    tam.onerror = function () { yuz._tam = null; yuz.classList.add('uretilmedi'); self.sirayiSur(); };
    tam.src = this.gorselYolu(no);
  };

  /* yarım kalan indirmeyi bırak: sayfa yeniden yakına gelince baştan istenir */
  Flip.prototype._birakYuz = function (yuz) {
    var k = yuz._kucuk, t = yuz._tam;
    if (k && !k.bitti) { k.onload = k.onerror = null; k.src = ''; yuz._kucuk = null; }
    if (t) { t.onload = t.onerror = null; t.src = ''; yuz._tam = null; delete yuz.dataset.yuklu; }
  };

  Flip.prototype._komsulariYukle = function () {
    var self = this, A = this._acikSayfalar(), bas = A[0], son = A[A.length - 1], sira = [], anahtar = A.join();
    if (this._acikAnahtar !== anahtar) { this._acikAnahtar = anahtar; this._acilis = Date.now(); }
    for (var n = 1; n <= this.toplam; n++) if (!this.yakinMi(n)) this._birakYuz(this._yuzu(n));
    A.forEach(function (s) { self._yukle(self._yuzu(s)); });
    for (var u = 1; u <= this.yakin; u++) {       // en yakından uzağa; önce sonraki sayfa
      if (son + u <= this.toplam) sira.push(son + u);
      if (bas - u >= 1) sira.push(bas - u);
    }
    sira.forEach(function (s) { self._hazirla(self._yuzu(s)); });
    this._sira = sira;
    this.sirayiSur();
    clearTimeout(this._siraZ);
    this._siraZ = setTimeout(function () { self.sirayiSur(); }, ACIK_BEKLE + 100);
    this._gorunurluk();
  };

  /* Sıradaki komşuları başlat. Bir sayfa ya da katman gelince çağrılır; bir an bekler ki
     katman (kitapzoom.js) açık sayfanın yazısını istemeye başlamış olsun. */
  Flip.prototype.sirayiSur = function () {
    var self = this;
    if (this._surZ) return;
    this._surZ = setTimeout(function () {
      self._surZ = 0;
      if (!self.acikHazir()) return;
      var suren = self._sira.filter(function (n) { return self._yuzu(n)._tam; }).length;
      for (var i = 0; i < self._sira.length && suren < KOMSU_AYNI; i++) {
        var f = self._yuzu(self._sira[i]);
        if (!f.dataset.yuklu) { self._yukle(f); suren++; }
      }
    }, 0);
  };

  /* Uzaktaki yaprakları DOM'dan düşür.
     231 sayfa = 116 yaprak = 232 adet backface-visibility'li 3B katman demek;
     hepsi birden canlıyken Chromium katmanları hatalı rasterize ediyor
     (solda yanlış sayfa / yarım boyanmış dikdörtgenler) ve bellek şişiyor.
     Görünür pencere dışındakiler zaten üsttekilerin altında kaldığı için
     gizlemek görüntüyü değiştirmez. */
  Flip.prototype._gorunurluk = function () {
    var a = Math.max(0, this.c - this.pencere);
    var b = Math.min(this.yaprakSayisi - 1, this.c + this.pencere);
    for (var i = 0; i < this.yaprakSayisi; i++) {
      this.yapraklar[i].style.display = (i >= a && i <= b) ? '' : 'none';
    }
  };

  /* ---------- z sırası ---------- */
  Flip.prototype._zSirala = function (ucan) {
    for (var i = 0; i < this.yaprakSayisi; i++) {
      var y = this.yapraklar[i];
      if (i === ucan) { y.style.zIndex = this.yaprakSayisi + 5; continue; }
      y.style.zIndex = (i < this.c) ? (i + 1) : (this.yaprakSayisi - i);
    }
  };

  /* ---------- boyutlandırma ---------- */
  Flip.prototype.olcekle = function () {
    // clientWidth/Height: yakınlaştırılmışken (kabın scale'i) ölçü şişmesin
    var W = this.kap.clientWidth, H = this.kap.clientHeight;
    if (!W || !H) return;
    var bosluk = 28;
    var oncekiTekli = this.tekli;
    this.tekli = W < H * 0.92;                 // dikey ekran -> tek sayfa
    var sayfaEn, sayfaBoy;
    if (this.tekli) {
      sayfaBoy = Math.min(H - bosluk, (W - bosluk) * this.oran);
      sayfaEn = sayfaBoy / this.oran;
    } else {
      sayfaBoy = Math.min(H - bosluk, ((W - bosluk) / 2) * this.oran);
      sayfaEn = sayfaBoy / this.oran;
    }
    this.sayfaEn = sayfaEn;
    // Kap HER ZAMAN iki sayfa genişliğinde kalır: .yaprak{left:50%;width:50%}
    // geometrisi buna dayanır. Tek sayfa modunda kabı daraltmak yaprakları
    // yarım genişliğe düşürür (sayfa şeride döner) — onun yerine kabı
    // kaydırıp aktif yarıyı ortalıyoruz.
    this.kitap.style.width = (sayfaEn * 2) + 'px';
    this.kitap.style.height = sayfaBoy + 'px';
    this.kitap.classList.toggle('tekli', this.tekli);
    this._tekliHiza();
    // ekran döndü (tek sayfa <-> çift sayfa): sayaç ve oklar yeni moda göre yazılsın
    // İSTENEN YÜZ (23.12.2026): adresteki sayfa çift sayfa düzenindeyken açılıp ekran sonradan dik ölçülürse
    // tek sayfada komşusu değil, istenen sayfa görünür (dik tablette ?s=16 → 17 açılıyordu)
    if (!oncekiTekli && this.tekli && this._istenen && Math.floor(this._istenen / 2) === this.c) this.aktif = this._istenen;
    if (oncekiTekli !== this.tekli && this._aktif) this._bildir();
  };

  Flip.prototype._tekliHiza = function () {
    if (!this.tekli) { this.kitap.style.transform = ''; return; }
    // Kap 2 sayfa geniş, sahne 1 sayfa geniş: kap taşar. Taşan bir grid
    // öğesini tarayıcı ortalamaz, sola yaslar ("safe" hizalama) — bu yüzden
    // yüzdelik kaydırma yanlış yere düşer. Kaydırmayı pikselle hesaplıyoruz.
    // offsetLeft: kabın kaydırmasız sol kenarı, tarayıcının düzende koyduğu yer
    // (taşanı sola yaslasa da ortalasa da doğru; transform ve zoom etkilemez)
    var en = this.sayfaEn || 0;
    var cift = this.c > 0 && this.aktif % 2 === 0;    // çift sayfa: ltr'de solda, rtl'de sağda
    var solda = this.rtl ? !cift : cift;
    var kapSol = this.kitap.offsetLeft;
    var suanki = kapSol + (solda ? 0 : en);              // aktif yarının şu anki sol kenarı
    var hedef = (this.kap.clientWidth - en) / 2;         // ortalanmış hâli
    this.kitap.style.transform = 'translateX(' + Math.round(hedef - suanki) + 'px)';
  };

  /* ---------- gezinme ---------- */
  Object.defineProperty(Flip.prototype, 'aktif', {
    get: function () { return this._aktif || 1; },
    set: function (v) { this._aktif = v; }
  });

  Flip.prototype.solSayfa = function () { return this.c > 0 ? 2 * this.c : null; };
  Flip.prototype.sagSayfa = function () {
    var n = 2 * this.c + 1;
    return n <= this.toplam ? n : null;
  };

  /* Sağ sayfadan sonra sayfa var mı? Tek sayılı kitapta (231) son yaprağın
     arkası boştur: o yaprak çevrilmez ("232– / 231" diye boş sayfa açılmaz). */
  Flip.prototype._ilerisiVar = function () { return 2 * this.c + 1 < this.toplam; };

  /* TEK SAYFA MODU (dikey ekran / telefon): açık yayılımın iki yüzünden yalnız
     biri görünür, `aktif` hangisi olduğunu tutar (sol yüz çift, sağ yüz tek).
     Sağ yüzdeyken ileri = yaprağı çevir (arkası, yani sonraki çift sayfa açılır);
     sol yüzdeyken ileri = yaprak çevirmeden aynı yayılımın sağ yüzüne kay.
     Geri bunun tersi. Önceden ileri her seferinde bir yaprak çevirip gösterimi
     sağ yüze koyuyordu: telefonda çift sayfalar hiç görünmüyordu (1, 3, 5 …). */
  Flip.prototype._bildir = function () {
    var sol = this.solSayfa(), sag = this.sagSayfa();
    if (this.tekli) {
      var a = this._aktif;
      if (!a || (a !== sol && a !== sag)) this.aktif = sag || sol || 1;
    } else {
      this.aktif = sag || sol || 1;
    }
    this._tekliHiza();
    if (this.tekli) this._komsulariYukle();        // aynı yayılımda yüz değişince aralık da bir sayfa kayar
    this.degisti({
      sol: sol, sag: sag,
      aktif: this.aktif, c: this.c, tekli: this.tekli,
      ilk: this.tekli ? this.aktif <= 1 : this.c === 0,
      son: this.tekli ? this.aktif >= this.toplam : !this._ilerisiVar()
    });
  };

  Flip.prototype.ileri = function () {
    if (this.animasyonda) return false;
    if (this.tekli) {
      var sol = this.solSayfa(), sag = this.sagSayfa();
      if (sol && this.aktif === sol && sag) { this.aktif = sag; this._bildir(); return true; }
      if (!this._ilerisiVar()) return false;
      this.aktif = 2 * this.c + 2;                 // çevrilecek yaprağın arka yüzü
    } else if (!this._ilerisiVar()) return false;
    var y = this.yapraklar[this.c];
    this._zSirala(this.c);
    this.c++;
    this._komsulariYukle();
    this._animasyon(y, true);
    return true;
  };

  Flip.prototype.geri = function () {
    if (this.animasyonda || this.c <= 0) return false;
    if (this.tekli) {
      var sol = this.solSayfa(), sag = this.sagSayfa();
      if (sag && this.aktif === sag && sol) { this.aktif = sol; this._bildir(); return true; }
      this.aktif = 2 * this.c - 1;                 // geri çevrilecek yaprağın ön yüzü
    }
    this.c--;
    var y = this.yapraklar[this.c];
    this._zSirala(this.c);
    this._komsulariYukle();
    this._animasyon(y, false);
    return true;
  };

  Flip.prototype._animasyon = function (y, ileri) {
    var self = this;
    this.animasyonda = true;
    y.classList.remove('suruklenen', 'yari');
    y.classList.add('donuyor');   /* GÖRÜNMEYEN YÜZ (16.12.2026): dönerken iki yüz de görünür; bitince arkadaki yüz CSS'le gizlenir (kitapzoom.css) */
    y.style.transform = '';
    // reflow -> geçişin tetiklenmesi
    void y.offsetWidth;
    y.classList.toggle('cevrildi', ileri);
    var bitti = false;
    function son(ev) {
      // içerideki bir öğenin geçişi (ör. hotspot'un kenar rengi) kabarcıkla
      // buraya gelirse çevirme erken bitmiş sayılmasın
      if (ev && (ev.target !== y || ev.propertyName !== 'transform')) return;
      if (bitti) return; bitti = true;
      y.classList.remove('donuyor');
      y.removeEventListener('transitionend', son);
      self.animasyonda = false;
      self._zSirala(-1);
      self._bildir();
    }
    y.addEventListener('transitionend', son);
    setTimeout(son, 900);   // güvenlik ağı
    this._bildir();
  };

  Flip.prototype.git = function (no, sessiz) {
    no = Math.max(1, Math.min(this.toplam, no | 0));
    var hedef = (no === 1) ? 0 : Math.floor(no / 2);
    this._istenen = no;
    this.aktif = no;                   // tek sayfa modunda açılacak yüz (çift sayfada _bildir düzeltir)
    if (hedef === this.c && !sessiz) { this._bildir(); return; }
    this.c = hedef;
    this.kitap.style.transition = 'none';   // atlarken kitap kaymasın, yerine otursun
    this.kitap.classList.add('atla');       // düğme katmanları da beklemeden yerine geçsin
    for (var i = 0; i < this.yaprakSayisi; i++) {
      var y = this.yapraklar[i];
      y.classList.remove('suruklenen', 'yari');
      y.style.transform = '';
      y.style.transition = 'none';
      y.classList.toggle('cevrildi', i < this.c);
    }
    this._gorunurluk();
    void this.kitap.offsetWidth;
    for (var j = 0; j < this.yaprakSayisi; j++) this.yapraklar[j].style.transition = '';
    this._zSirala(-1);
    this._komsulariYukle();
    this._bildir();
    void this.kitap.offsetWidth;
    this.kitap.classList.remove('atla');
    this.kitap.style.transition = '';
  };

  /* ---------- sürükleyerek çevirme ---------- */
  Flip.prototype._olaylar = function () {
    var self = this, s = null;

    function acilar(e) {
      var r = self.kitap.getBoundingClientRect();
      return { x: self.rtl ? r.right - e.clientX : e.clientX - r.left, y: e.clientY - r.top, r: r };
    }

    this.kitap.addEventListener('pointerdown', function (e) {
      if (self.animasyonda || self.kilitli) return;
      if (e.target.closest('.nokta')) return;      // hotspot'a dokunma
      if (self.tekli) {
        // TEK SAYFA: yaprak parmakla sürüklenmez, sayfa kaydırılır (kararı birak verir).
        // Başka bir parmak da inerse bu kıstırmadır (yakınlaştırma): kaydırma iptal.
        if (s && s.kaydirma && s.id !== e.pointerId) { s = null; return; }
        s = { kaydirma: true, id: e.pointerId, x0: e.clientX, y0: e.clientY };
        return;
      }
      var p = acilar(e);
      var ileri = p.x > p.r.width / 2;
      var i = ileri ? self.c : self.c - 1;
      if (i < 0 || i >= self.yaprakSayisi) return;
      if (ileri && !self._ilerisiVar()) return;    // tek sayılı kitapta son yaprağın arkası boş
      s = { i: i, ileri: ileri, x0: e.clientX, y0: e.clientY, y: self.yapraklar[i], w: p.r.width / 2, tasi: false, px: p.x, gen: p.r.width };
      self._zSirala(i);
    });

    window.addEventListener('pointermove', function (e) {
      if (!s || s.kaydirma) return;
      var dx = (e.clientX - s.x0) * (self.rtl ? -1 : 1);
      var dy = e.clientY - s.y0;
      /* YALNIZ YATAY KAYDIRMA SAYFA ÇEVİRİR (02.10.2026, öğretmen isteği:
         "parmağını yatay olarak kaydırınca veya oklara basınca olsun,
         çünkü hem büyütme hem sayfa çevirme aynı anda çakışmasın").
         Dikey ya da eğik hareket yaprağı hiç kıpırdatmaz; dokunma da
         çevirmez, yalnız dokunulan bölgeyi büyütür (kitapzoom.js).
         Oklar ve klavye her zaman çalışır. */
      if (!s.tasi) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;           /* karar verilmedi */
        if (Math.abs(dx) < Math.abs(dy) * 1.2) { s = null; return; }  /* dikey: yaprağı bırak */
      }
      if (!s.tasi) { s.tasi = true; s.y.classList.add('suruklenen'); }
      var oran;
      if (s.ileri) oran = Math.min(1, Math.max(0, -dx / s.w));
      else oran = Math.min(1, Math.max(0, dx / s.w));
      var aci = s.ileri ? -180 * oran : -180 * (1 - oran);
      if (self.rtl) aci = -aci;
      s.y.style.transform = 'rotateY(' + aci + 'deg)';
      /* 90°'yi geçince hangi yüzün düğmeleri görünsün — ek.css "SIZMASIN".
         aci ltr'de negatif, rtl'de pozitif; mutlak değere bakılıyor. */
      s.y.classList.toggle('yari', Math.abs(aci) > 90);
      s.oran = oran;
    });

    function birak(e) {
      if (!s) return;
      if (s.kaydirma) {
        if (e.pointerId !== s.id) return;
        var k = s; s = null;
        if (e.type !== 'pointerup' || self.kilitli) return;
        var dx = (e.clientX - k.x0) * (self.rtl ? -1 : 1), dy = e.clientY - k.y0;
        /* Sayfayı YALNIZ yatay kaydırma çevirir; dokunma çevirmez
           (02.10.2026) — oklar ve klavye her zaman çalışır. */
        // yatay ve yeterince uzun kaydırma: sola = ileri, sağa = geri (rtl'de tersi)
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) self.ileri(); else self.geri(); return; }
        return;
      }
      var t = s;
      s = null;
      t.y.classList.remove('suruklenen', 'yari');
      if (!t.tasi) {
        t.y.style.transform = ''; self._zSirala(-1);
        return;
      }
      if ((t.oran || 0) > 0.32) {
        if (t.ileri) { self.c = t.i + 1; self._animasyon(t.y, true); }
        else { self.c = t.i; self._animasyon(t.y, false); }
        self._komsulariYukle();
      } else {
        self._animasyon(t.y, !t.ileri ? true : false);
      }
    }
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', birak);
  };

  kok.Flip = Flip;
})(window);
