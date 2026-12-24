/* TEK MOTOR (14.12.2026): asıl _kaynak/motor-ders/kitapyan.js — MEB kopyalarında index.html'de window.KITAP_MEB=1 site parçalarını kapatır */
/* ============================================================
   ARAYÜZ ARAKOM (24.10.2026)
   Öğretmen: "sonradan eklediklerimizde arakom yazısı olmayan yazıları
   var, onları klasördeki arakom tipiyle görelim". Kitap sitenin içinde
   (kidefarapca.com/kitap/…) açılınca sitenin arakom-arayuz.css'i yüklenir:
   araç çubuğu, paneller, pencereler, kalem takımı, deneme hakları Arakom;
   kitap sayfaları (.sahne) kendi yazı tipinde kalır. Bilgisayara
   indirilmiş kopyada (file://) değişiklik yok.
   ============================================================ */
(function () {
  'use strict';
  if (location.protocol === 'file:' || window.KITAP_MEB || window.KITAP_INCELEME || document.getElementById('arakomArayuz')) return;   /* MEB KOPYASI (14.12.2026): site arayüzü yok */
  var yol = location.pathname, i = yol.indexOf('/kitap/');
  if (i < 0) return;
  var l = document.createElement('link');
  l.id = 'arakomArayuz';
  l.rel = 'stylesheet';
  l.href = yol.slice(0, i + 1) + 'arakom-arayuz.css?v=06c07a30';
  (document.head || document.documentElement).appendChild(l);
})();

/* ============================================================
   YAN ARAÇ ÇUBUĞU — üstteki şeridi sola taşır              02.10.2026
   Öğretmen: "kitap iki sayfa açıkken çok küçük duruyor, yukardaki tüm
   araç çubukları sola alalım kitap seçme kısmının altına, açılıp
   kapanabilir olsun."

   Biçimin tamamı kitapyan.css'te; burada yalnız üç iş var:
     1) <html>'e "yanli" sınıfı — CSS devreye girer (yalnız ≥760 px'te),
     2) alttaki şeridin içi (ünite/ders bilgisi, ilerleme çizgisi, sayaç,
        "sayfaya git") yan çubuğun altına taşınır, alt şerit kalkar;
        yakınlaştırma üçlüsü bir kutuya girer, yazısız düğmelere
        aria-label'dan yazı eklenir,
     3) en alta aç/kapat düğmesi (Y tuşu da yapar), seçim hatırlanır.
   Dört kitapta da aynı sınıf adları kullanıldığı için tek dosya yetiyor.
   ============================================================ */
(function () {
  'use strict';
  var ANAHTAR = 'kitap_yanDar';

  var IK_KAPAT = '<svg viewBox="0 0 24 24"><path d="M14.5 7.5 10 12l4.5 4.5"/>' +
    '<path d="M4 4v16"/></svg>';

  function yaz(el, metin) {
    var s = document.createElement('span');
    s.className = 'yan-et';
    s.textContent = metin;
    el.appendChild(s);
  }

  /* aria-label'ı uzun olan birkaç düğme için kısa ad (yan çubuğa sığsın) */
  var KISA = {
    tIpucu: 'Düğmeler', tTamEkran: 'Tam ekran', tUzaklas: 'Uzaklaş', tYaklas: 'Yaklaş',
    tYardim: 'Yardım', tNasil: 'Nasıl kullanılır'
  };

  /* title'daki "(I)" gibi kısayol ekini at: "İçindekiler (I)" → "İçindekiler" */
  function etiket(b) {
    if (b.id && KISA[b.id]) return KISA[b.id];
    var t = b.getAttribute('aria-label') || b.getAttribute('title') || '';
    t = t.replace(/\s*\([^)]*\)\s*$/, '').trim();
    return t.length > 17 ? t.split(/[\/,]/)[0].trim() : t;   /* "Düğmeleri göster/gizle" gibi */
  }

  function kur() {
    var ust = document.querySelector('.ust');
    var araclar = ust && ust.querySelector('.araclar');
    if (!ust || !araclar || ust.dataset.yanli) return;
    ust.dataset.yanli = '1';
    document.documentElement.classList.add('yanli');

    /* 1 — alt şeridin içi yan çubuğa: ünite/ders, ilerleme çizgisi, sayfaya git
           (öğretmen: "aşağıdaki ilerleme çizgisini de sola alalım daha kısa olsun")
           Alt şerit boşalınca CSS onu kaldırıyor, kitap o 44 px'i de kazanıyor.
           DAR EKRANDA (telefon) yan çubuk yok: parçalar eski yerine döner,
           yoksa üst şeride sığmayıp taşıyorlar. */
    var alt = document.querySelector('.alt');
    var ilerleme = document.createElement('div');
    ilerleme.className = 'yan-ilerleme';
    ust.appendChild(ilerleme);

    var tasinir = [];                       /* {el, anne, komsu} — eski yeri */
    ['.konum', '.kaydirac', '.git'].forEach(function (se) {
      var n = (ust.querySelector(se) || (alt && alt.querySelector(se)));
      if (n) tasinir.push({ el: n, anne: n.parentNode, komsu: n.nextSibling });
    });

    function yerlestir(yan) {
      tasinir.forEach(function (k) {
        if (yan) {
          if (k.el.parentNode !== ilerleme) ilerleme.appendChild(k.el);
        } else if (k.el.parentNode !== k.anne) {
          k.anne.insertBefore(k.el, k.komsu);
        }
      });
      if (alt) alt.classList.toggle('yan-bos', !!yan && !!ilerleme.children.length);
    }

    var genis = window.matchMedia('(min-width: 760px) and (min-height: 521px)');   /* MOBİL MENÜ: yatay telefonda yan çubuk yok */
    yerlestir(genis.matches);
    var dinle = function (e) { yerlestir(e.matches); window.dispatchEvent(new Event('resize')); };
    if (genis.addEventListener) genis.addEventListener('change', dinle);
    else genis.addListener(dinle);

    /* 2 — yakınlaştırma üçlüsü tek kutuda kalsın */
    var eksi = araclar.querySelector('#tUzaklas'),
        olcu = araclar.querySelector('#zoomEt'),
        arti = araclar.querySelector('#tYaklas');
    if (eksi && arti) {
      var kutu = document.createElement('div');
      kutu.className = 'yan-zoom';
      araclar.insertBefore(kutu, eksi);
      kutu.appendChild(eksi);
      if (olcu) kutu.appendChild(olcu);
      kutu.appendChild(arti);
    }

    /* 3 — yazısız düğmelere yazı */
    araclar.querySelectorAll('.tus').forEach(function (b) {
      if (b.querySelector('span')) return;
      var t = etiket(b);
      if (t) yaz(b, t);
    });

    /* 4 — aç/kapat */
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'yan-kapat';
    d.innerHTML = IK_KAPAT + '<span>Daralt</span>';
    ust.appendChild(d);

    function uygula(dar, kaydet) {
      document.documentElement.classList.toggle('dar', dar);
      d.title = (dar ? 'Araç çubuğunu genişlet' : 'Araç çubuğunu daralt') + ' (Y)';
      d.setAttribute('aria-label', d.title);
      d.lastChild.textContent = 'Daralt';
      if (kaydet) { try { localStorage.setItem(ANAHTAR, dar ? '1' : '0'); } catch (e) {} }
      /* kitap yeni ene göre yeniden ölçeklensin */
      window.dispatchEvent(new Event('resize'));
    }

    var basla = false;
    try { basla = localStorage.getItem(ANAHTAR) === '1'; } catch (e) {}
    uygula(basla, false);

    d.addEventListener('click', function () {
      uygula(!document.documentElement.classList.contains('dar'), true);
    });

    /* Y: daralt/genişlet — yazı kutusundayken karışmasın */
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var h = document.activeElement;
      if (h && (h.tagName === 'INPUT' || h.tagName === 'TEXTAREA' || h.isContentEditable)) return;
      if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        uygula(!document.documentElement.classList.contains('dar'), true);
      }
    });
  }

  /* ---------- panellerde iki parmakla kaydırma yedeği ----------
     Bazı tarayıcılarda (Safari) panel gövdesi tekerlek/iki parmak
     olayına yanıt vermiyor. Burada olay sonrası bir kare beklenip
     kutunun GERÇEKTEN kayıp kaymadığına bakılıyor; kaymadıysa o kutu
     bundan sonra elle kaydırılıyor. Çalışan tarayıcıda hiçbir şey
     değişmez, momentum bozulmaz. */
  var KUTULAR = '.panel .pgovde, .panel .cevap-alan, .ks-panel .ks-govde, .ust';

  function kaydirabilir(g, d) {
    if (d > 0) return g.scrollTop + g.clientHeight < g.scrollHeight - 1;
    if (d < 0) return g.scrollTop > 1;
    return false;
  }

  function piksel(e) {
    if (e.deltaMode === 1) return e.deltaY * 16;        /* satır */
    if (e.deltaMode === 2) return e.deltaY * 400;       /* sayfa */
    return e.deltaY;
  }

  function kutuKur(g) {
    if (g.dataset.kaydirmaYedegi) return;
    g.dataset.kaydirmaYedegi = '1';
    var elle = false;
    g.addEventListener('wheel', function (e) {
      var d = piksel(e);
      if (!kaydirabilir(g, d)) return;                  /* kenardayız: sayfaya bırak */
      if (elle) {
        e.preventDefault();
        g.scrollTop += d;
        return;
      }
      var onceki = g.scrollTop;
      /* İKİ kare: Safari kaydırmayı kendi katmanında yaptığı için bir kare
         sonra scrollTop henüz değişmemiş olabiliyordu (02.10.2026). */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (g.scrollTop === onceki) {                 /* tarayıcı kaydırmadı */
            elle = true;
            g.scrollTop = onceki + d;
          }
        });
      });
    }, { passive: false });
  }

  /* Parmak gövdenin dışındayken (başlık, kenar boşluğu) de gövde kaysın */
  function panelKur(pa) {
    if (pa.dataset.kaydirmaPanel) return;
    pa.dataset.kaydirmaPanel = '1';
    pa.addEventListener('wheel', function (e) {
      var g = pa.querySelector('.pgovde, .cevap-alan, .ks-govde');
      if (!g || g === e.target || g.contains(e.target)) return;   /* gövde kendi dinler */
      var d = piksel(e);
      if (!kaydirabilir(g, d)) return;
      e.preventDefault();
      g.scrollTop += d;
    }, { passive: false });
  }

  function kaydirmaYedegi() {
    document.querySelectorAll(KUTULAR).forEach(kutuKur);
    document.querySelectorAll('.panel, .ks-panel').forEach(panelKur);
  }

  /* paneller sonradan da açılabiliyor (kitap seçici gibi): gözle */
  function gozle() {
    kaydirmaYedegi();
    if (!window.MutationObserver) return;
    new MutationObserver(function () { kaydirmaYedegi(); })
      .observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- ileri/geri oklarının ikizi sol kenarda ----------
     Öğretmen: "ileri geri tuşu sol tarafta da olsun."
     Düğme çoğaltılmıyor, kopyalanıyor: tıklama aslına iletiliyor, pasif
     durumu aslını izliyor. Sayfa çevirme mantığına dokunulmuyor. */
  function okIkizle() {
    if (document.querySelector('.ok.ikiz')) return;
    var ana = document.querySelectorAll('.ok.sol, .ok.sag');
    for (var n = 0; n < ana.length; n++) {
      (function (o) {
        if (o.classList.contains('ikiz')) return;
        var i = o.cloneNode(true);
        i.removeAttribute('id');
        i.classList.add('ikiz');
        i.disabled = o.disabled;
        i.addEventListener('click', function (e) { e.preventDefault(); o.click(); });
        o.parentNode.insertBefore(i, o.nextSibling);
        if (window.MutationObserver) {
          new MutationObserver(function () { i.disabled = o.disabled; })
            .observe(o, { attributes: true, attributeFilter: ['disabled'] });
        }
      })(ana[n]);
    }
  }

  /* ---------- eşler birlikte vurgulansın ----------
     Öğretmen: "bi ileri tuşuna basınca diğerine de basmış gibi vurgu olsun."
     Aynı işi yapan oklar (ileri ↔ ileri, geri ↔ geri) birbirinin
     üzerine gelme/basılma durumunu paylaşıyor. */
  function okEslestir() {
    var hepsi = document.querySelectorAll('.ok.sol, .ok.sag');
    function esleri(o) {
      var tur = o.classList.contains('sag') ? 'sag' : 'sol';
      var d = [];
      for (var i = 0; i < hepsi.length; i++) {
        if (hepsi[i] !== o && hepsi[i].classList.contains(tur)) d.push(hepsi[i]);
      }
      return d;
    }
    function isaret(o, sinif, var_) {
      var d = esleri(o);
      for (var i = 0; i < d.length; i++) d[i].classList[var_ ? 'add' : 'remove'](sinif);
    }
    for (var n = 0; n < hepsi.length; n++) {
      (function (o) {
        if (o.dataset.esli) return;
        o.dataset.esli = '1';
        o.addEventListener('pointerenter', function () { isaret(o, 'es-vurgu', 1); });
        o.addEventListener('focus', function () { isaret(o, 'es-vurgu', 1); });
        ['pointerleave', 'pointercancel', 'blur'].forEach(function (e) {
          o.addEventListener(e, function () { isaret(o, 'es-vurgu', 0); isaret(o, 'es-basili', 0); });
        });
        o.addEventListener('pointerdown', function () { isaret(o, 'es-basili', 1); });
        ['pointerup', 'pointercancel'].forEach(function (e) {
          o.addEventListener(e, function () {
            setTimeout(function () { isaret(o, 'es-basili', 0); }, 130);
          });
        });
      })(hepsi[n]);
    }
  }

  function basla() { kur(); gozle(); okIkizle(); okEslestir(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', basla);
  } else {
    basla();
  }
})();

/* ============================================================
   İNDİR YALNIZ GİRİŞ YAPANLARA                            17.10.2026
   Öğretmen: "flipbooklardaki indir özelliğine siteye giriş yapanlar
   sahip olsun" · 18.10.2026: "siteye giriş yapmayanlara 5-10 arası
   kitapları flipbookları indirme seçeneği görünmesin flipbook
   motorunda".

   Kitap sitenin içinde (kidefarapca.com/kitap/…) açıldığında, siteye
   giriş yapılmamışsa "İndir" düğmesi (flaş/bilgisayar paketi) ve
   Kaynaklar listesindeki tek tek "İndir" bağlantıları HİÇ GÖRÜNMEZ.
   Giriş anlaşılana kadar da gizli durur (bir an görünüp kaybolmaz);
   girişliyse belirir. Giriş yapıp bu sekmeye dönünce kendiliğinden
   görünür. Kitabı okumak, sesleri ve videoları açmak herkese açık.

   Giriş nereden anlaşılıyor: site Firebase'le giriş yapıyor; Firebase
   oturumu aynı sitedeki tarayıcı deposunda tutuyor (IndexedDB
   "firebaseLocalStorageDb", oturumluk girişte sessionStorage). Kitap
   sayfası Firebase'i yüklemeden yalnız orayı okur; misafir (anonim)
   kimlik giriş sayılmaz. Depo yoksa hiçbir şey OLUŞTURULMAZ.
   Bilgisayardan (file://) açılan indirilmiş kopyada gizleme yok.
   KALEM DE YALNIZ GİRİŞ YAPANLARA (24.10.2026) — öğretmen: "flipbooklarda
   öğretmen veya herhangi bi giriş yapmayınca da kalemle yazma özelliği kapalı
   olacaktı": girişsizken Kalem düğmesi görünmez, P kısayolu çalışmaz, açık
   kalem kapanır. Sınıf Ekranı kumandanın kalemini yine gösterir.
   GİRİŞSİZKEN DE DÜĞME, TIKLAYINCA DESTEK (24.10.2026) — öğretmen:
   "flipbooklarda kalem ve indir seçeneği giriş yapılmasada tuş olarak
   görünsün ama giriş yapmayanlar için tıklayınca destek istensin": Kalem ve
   İndir düğmeleri herkese görünür; girişsiz basınca (P de) iş yapılmaz,
   sitenin destek penceresi açılır (sistem/hak.js girisIste: «Giriş yap,
   destek ol», destek isteğe bağlı). Kaynaklardaki tek tek «İndir»
   bağlantıları girişsizken yine gizli.
   ============================================================ */
(function () {
  'use strict';
  if (location.protocol === 'file:' || window.KITAP_MEB || window.KITAP_INCELEME) return;   /* MEB KOPYASI: indir kapısı yok */
  var kok = document.documentElement;
  var izin = null;                                    /* null: henüz bilinmiyor */
  /* başta gizli: giriş anlaşılınca açılır */
  try {
    var st = document.createElement('style');
    st.id = 'ikStil';
    /* 24.10.2026: Kalem ve İndir düğmeleri girişsizken de görünür (basınca destek penceresi) */
    st.textContent = 'html.ik-girissiz a[download]:not([href^="blob:"]):not([href^="data:"]){display:none !important}';
    (document.head || kok).appendChild(st);
  } catch (e) { }
  kok.classList.add('ik-girissiz');

  function depodaVar(depo) {
    try {
      for (var i = 0; i < depo.length; i++) {
        var k = depo.key(i);
        if (k && k.indexOf('firebase:authUser:') === 0) {
          var v = JSON.parse(depo.getItem(k) || 'null');
          if (v && v.uid && !v.isAnonymous) return true;
        }
      }
    } catch (e) { }
    return false;
  }
  function girisVarMi() {
    return new Promise(function (bitir) {
      var oldu = false;
      function son(v) { if (!oldu) { oldu = true; bitir(v); } }
      try { if (depodaVar(window.localStorage) || depodaVar(window.sessionStorage)) return son(true); } catch (e) { }
      if (!window.indexedDB) return son(false);
      setTimeout(function () { son(false); }, 3000);
      var r;
      try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return son(false); }
      /* depo yoksa açmak onu oluşturur — oluşturmadan vazgeç */
      r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) { } };
      r.onerror = function (e) { try { e.preventDefault(); } catch (x) { } son(false); };
      r.onblocked = function () { son(false); };
      r.onsuccess = function () {
        var db = r.result;
        try {
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return son(false); }
          var c = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').openCursor();
          c.onsuccess = function () {
            var k = c.result;
            if (!k) { db.close(); return son(false); }
            var x = k.value || {}, v = x.value;
            if (String(x.fbase_key || k.key || '').indexOf('firebase:authUser:') === 0 && v && v.uid && !v.isAnonymous) {
              db.close(); return son(true);
            }
            k.continue();
          };
          c.onerror = function () { db.close(); son(false); };
        } catch (e) { try { db.close(); } catch (x) { } son(false); }
      };
    });
  }

  /* girişsiz: İndir düğmesi ve paketleri iş yapmaz, destek penceresi açılır
     (24.10.2026); kaynaklardaki gizli «İndir» bağlantıları sessizce durur */
  document.addEventListener('click', function (e) {
    if (izin === true || !e.target || !e.target.closest) return;
    var a = e.target.closest('a[download]');
    if (a && /^(blob|data):/i.test(a.getAttribute('href') || '')) a = null;   /* hazırlanan ZIP'in kendisi */
    var d = e.target.closest('#tIndir, #pIndir [data-p]');
    if (d || a) {
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (d && e.isTrusted) destekIste('kitapIndir');
    }
  }, true);

  /* kalem: girişsizken açılmaz; basınca (P de) destek penceresi (24.10.2026) */
  document.addEventListener('click', function (e) {
    if (izin === true || !e.isTrusted || !e.target || !e.target.closest) return;
    if (e.target.closest('#tKalem, .kk-tus')) {
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      destekIste('kitapKalem');
    }
  }, true);
  window.addEventListener('keydown', function (e) {
    if (izin === true || !e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'p' && e.key !== 'P') return;
    var h = e.target || {};
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName || '') || h.isContentEditable) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (!e.repeat) destekIste('kitapKalem');
  }, true);
  /* girişsiz basışta sitenin destek penceresi (sistem/hak.js girisIste).
     Giriş henüz anlaşılmadıysa önce o beklenir: girişliyse pencere çıkmaz,
     ikinci basışta düğme her zamanki gibi çalışır. */
  function destekIste(oz) {
    function ac() {
      var H = window.KidefHak;
      if (H && typeof H.girisIste === 'function') { H.girisIste(oz); return; }
      var y = location.pathname, i = y.indexOf('/kitap/');
      try { window.open((i >= 0 ? y.slice(0, i + 1) : '/') + 'index.html#destek', '_blank'); } catch (x) { }
    }
    if (izin === false) { ac(); return; }
    girisVarMi().then(function (v) { izin = v; kok.classList.toggle('ik-girissiz', !v); if (!v) ac(); });
  }
  function kalemKapat() {
    var k = document.getElementById('tKalem');
    if (k && k.getAttribute('aria-pressed') === 'true') { try { k.click(); } catch (x) { } }
  }
  function tazele() {
    girisVarMi().then(function (v) {
      izin = v;
      if (!v) kalemKapat();
      kok.classList.toggle('ik-girissiz', !v);
    });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tazele(); });
  window.addEventListener('focus', tazele);
  window.addEventListener('pageshow', tazele);
  tazele();
})();

/* ============================================================
   DENEME HAKLARI (24.10.2026)
   Öğretmen: "kitap flipbook indirme ve kalem kullanma ... bunlarda hak
   verilsin öğretmenlere denemeleri için". Kitap sitenin içinde
   (kidefarapca.com/kitap/…) açıldığında sitenin sistem/hak.js'i yüklenir:
   destek vermeyen öğretmene İndir panelindeki paketlerde ve Kalem'de
   haftada 5 deneme hakkı (düğmede küçük sayı, basınca 5 → 4). Kimin
   girişli olduğu sitenin oturum deposundan okunur (Firebase yüklenmez);
   girişli değilse hiçbir şey sınırlanmaz. Bilgisayara indirilmiş kopyada
   (file://) yok.
   ============================================================ */
(function () {
  'use strict';
  if (location.protocol === 'file:' || window.KITAP_MEB || window.KITAP_INCELEME) return;   /* MEB KOPYASI: deneme hakkı yok */
  var yol = location.pathname, i = yol.indexOf('/kitap/');
  if (i < 0) return;
  var kok = yol.slice(0, i + 1);
  function depodan(depo) {
    try {
      for (var j = 0; j < depo.length; j++) {
        var k = depo.key(j);
        if (k && k.indexOf('firebase:authUser:') === 0) {
          var v = JSON.parse(depo.getItem(k) || 'null');
          if (v && v.uid && !v.isAnonymous) return v.uid;
        }
      }
    } catch (e) { }
    return '';
  }
  function hesap() {
    return new Promise(function (bitir) {
      var oldu = false;
      function son(v) { if (!oldu) { oldu = true; bitir(v || ''); } }
      var y = '';
      try { y = depodan(window.localStorage) || depodan(window.sessionStorage); } catch (e) { }
      if (y) return son(y);
      if (!window.indexedDB) return son('');
      setTimeout(function () { son(''); }, 3000);
      var r;
      try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return son(''); }
      r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) { } };
      r.onerror = function (e) { try { e.preventDefault(); } catch (x) { } son(''); };
      r.onblocked = function () { son(''); };
      r.onsuccess = function () {
        var db = r.result;
        try {
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return son(''); }
          var c = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').openCursor();
          c.onsuccess = function () {
            var k = c.result;
            if (!k) { db.close(); return son(''); }
            var x = k.value || {}, v = x.value;
            if (String(x.fbase_key || k.key || '').indexOf('firebase:authUser:') === 0 && v && v.uid && !v.isAnonymous) { db.close(); return son(v.uid); }
            k.continue();
          };
          c.onerror = function () { db.close(); son(''); };
        } catch (e) { try { db.close(); } catch (x) { } son(''); }
      };
    });
  }
  function bildir() {
    if (!window.KidefHak) return;
    hesap().then(function (u) { window.KidefHak.uid(u); });
  }
  function hazir() {
    if (!window.KidefHak) return;
    window.KidefHak.destekAdresi(kok + 'index.html#destek');
    bildir();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) bildir(); });
    window.addEventListener('pageshow', bildir);
  }
  if (window.KidefHak) { hazir(); return; }
  var s = document.createElement('script');
  var d = new Date();
  s.src = kok + 'sistem/hak.js?t=' + d.getFullYear() + (d.getMonth() + 1) + d.getDate();
  s.async = true;
  s.onload = hazir;
  (document.head || document.documentElement).appendChild(s);
})();

/* ============================================================
   VİDEO · ETKİNLİK: TAM EKRAN VE YENİ SEKME                 22.10.2026
   Öğretmen: "FLİPBOOK MOTORUNDA VİDEO VE ETKİNLİKLERDE TAM EKRAN VE AYRI
   SEKMEDE ÖZELLİĞİ YOK MU". Video ve etkinlik pencerelerinin başlığına:
     · «Tam ekran» — video kendi tam ekranında (iPhone'da da), etkinlik
       başlığıyla birlikte ekranı kaplar; yeniden basınca «Küçült». Tarayıcı
       izin vermezse (ör. tahtaya kumandadan gelen dokunuşta) pencere ekranı
       kaplar. Pencere kapanınca tam ekrandan çıkılır.
     · «Yeni sekmede» — video sitenin izleme sayfasında (kitap/izle.html,
       adres çubuğunda kidefarapca.com) kaldığı saniyeden açılır, penceredeki
       durur; bilgisayara indirilmiş kitapta video dosyasının kendisi açılır.
       Etkinlik kendi sayfasıyla açılır (zaten «Yeni sekmede aç» bağlantısı
       olan kitaplarda o kullanılır, ikincisi eklenmez).
   Bütün kitaplarda aynı (ortak dosya; Kidef 2. baskı dahil).
   ============================================================ */
(function () {
  'use strict';
  var pV = document.getElementById('pVideo'), pE = document.getElementById('pEtkinlik');
  if ((!pV && !pE) || window.__kitapMedyaTus) return;
  window.__kitapMedyaTus = true;

  var IK_TAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var IK_KUC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  var IK_SEK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/>' +
               '<path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  var IK_INDIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';

  var st = document.createElement('style');
  st.textContent =
    '.km-dug{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;padding:6px 12px;border-radius:99px;cursor:pointer;' +
    'font-size:12px;font-weight:700;line-height:1.2;font-family:inherit;white-space:nowrap;text-decoration:none;' +
    'border:1.5px solid var(--line,#E3E8F0);background:#fff;color:var(--ink2,#2B3A55);transition:.15s}' +
    '.km-dug:hover{border-color:var(--gold,#E3A02A);color:var(--ink,#122040)}' +
    '.km-dug svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}' +
    '@media (max-width:560px){.km-dug span{display:none}.km-dug{padding:8px}}' +
    '@media (pointer:coarse){.km-dug{padding:9px 14px;font-size:13.5px}}' +
    '.panel.km-tam{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
    'width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;' +
    'transform:none!important;border-radius:0!important;z-index:2147483000!important;opacity:1!important}' +
    '.panel:fullscreen{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;' +
    'transform:none!important;border-radius:0!important;opacity:1!important}' +
    '.panel:-webkit-full-screen{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;' +
    '-webkit-transform:none!important;transform:none!important;border-radius:0!important;opacity:1!important}';
  document.head.appendChild(st);

  function tamEleman() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function tamMi(p) {
    var f = tamEleman();
    return !!((f && (f === p || p.contains(f))) || p.classList.contains('km-tam'));
  }
  function yedekTam(p, ac) { p.classList.toggle('km-tam', !!ac); tazele(); }
  function tamAc(p, hedef) {
    var el = hedef || p, iste = el.requestFullscreen || el.webkitRequestFullscreen;
    if (iste) {
      try {
        var s = iste.call(el);
        if (s && s.then) s.then(tazele, function () { yedekTam(p, true); });
        else setTimeout(function () { if (!tamEleman()) yedekTam(p, true); else tazele(); }, 400);
        return;
      } catch (e) { }
    }
    if (hedef && hedef.webkitEnterFullscreen) {                    /* iPhone: videonun kendi tam ekranı */
      try { hedef.webkitEnterFullscreen(); return; } catch (e) { }
    }
    yedekTam(p, true);
  }
  function tamKapat(p) {
    if (tamEleman()) {
      try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { }
    }
    yedekTam(p, false);
  }

  function dugme(ad, ik, yazi, ipucu) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'km-dug'; b.setAttribute('data-km', ad);
    b.title = ipucu; b.setAttribute('aria-label', ipucu);
    b.innerHTML = ik + '<span>' + yazi + '</span>';
    return b;
  }
  /* başlıktaki eski bağlantılar (İndir, Yeni sekmede aç) yeni düğmelerle aynı görünsün */
  function susle(a, ik) {
    if (!a || a.querySelector('svg')) return;
    var yazi = (a.textContent || '').trim();
    a.classList.add('km-dug');
    a.textContent = '';
    a.insertAdjacentHTML('afterbegin', ik);
    var sp = document.createElement('span'); sp.textContent = yazi; a.appendChild(sp);
    if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', yazi);
  }
  function yerlestir(p, dugmeler) {
    var bas = p.querySelector('.pbas');
    if (!bas) return;
    var kapat = bas.querySelector('[data-kapat]');
    dugmeler.forEach(function (b) { if (kapat) bas.insertBefore(b, kapat); else bas.appendChild(b); });
  }
  function tamDugTazele(p) {
    var b = p && p.querySelector('[data-km="tam"]');
    if (!b) return;
    var t = tamMi(p);
    b.innerHTML = (t ? IK_KUC : IK_TAM) + '<span>' + (t ? 'Küçült' : 'Tam ekran') + '</span>';
    b.title = t ? 'Tam ekrandan çık' : 'Tam ekranda göster';
    b.setAttribute('aria-label', b.title);
  }
  function tazele() { tamDugTazele(pV); tamDugTazele(pE); }

  /* indirilmiş (bilgisayardan açılan) kitapta site sayfası yok: dosyanın kendisi */
  function siteMi() { return /^https?:$/.test(location.protocol); }
  function sitePath(u) {                                          /* materyal deposu → site yolu */
    var m = /^https:\/\/gdmrbg7541\.github\.io(\/kidefarapca-materyal-[^\/]+\/.+)$/i.exec(u);
    if (m) return m[1];
    try { var x = new URL(u, location.href); if (x.origin === location.origin) return x.pathname + x.search; } catch (e) { }
    return u;
  }
  function yeniSekme(adres) {
    var w = null;
    try { w = window.open(adres, '_blank', 'noopener'); } catch (e) { w = null; }
    if (!w) {                                                     /* açılır pencere engeli: aynı adres bağlantıyla */
      var a = document.createElement('a');
      a.href = adres; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    }
  }

  if (pV) {
    var v = document.getElementById('videoOyn');
    var vTam = dugme('tam', IK_TAM, 'Tam ekran', 'Tam ekranda göster');
    var vYeni = dugme('yeni', IK_SEK, 'Yeni sekmede', 'Videoyu yeni sekmede aç');
    yerlestir(pV, [vTam, vYeni]);
    susle(document.getElementById('videoIndir'), IK_INDIR);
    vTam.addEventListener('click', function () {
      if (tamMi(pV)) { tamKapat(pV); return; }
      tamAc(pV, v || null);
    });
    vYeni.addEventListener('click', function () {
      if (!v) return;
      var src = v.currentSrc || v.getAttribute('src') || '';
      if (!src) return;
      var t = Math.floor(v.currentTime || 0);
      try { v.pause(); } catch (e) { }
      if (!siteMi()) { yeniSekme(src + (t ? '#t=' + t : '')); return; }
      var b = ((document.getElementById('videoBaslik') || {}).textContent || '').trim();
      var izle = new URL('../izle.html', location.href);
      izle.search = '?v=' + encodeURIComponent(sitePath(src)) + (b ? '&b=' + encodeURIComponent(b.slice(0, 140)) : '') + (t ? '&t=' + t : '');
      yeniSekme(izle.href);
    });
  }

  if (pE) {
    var fr = document.getElementById('etkinlikCerceve');
    var eTam = dugme('tam', IK_TAM, 'Tam ekran', 'Tam ekranda göster');
    var ekle = [eTam];
    if (!document.getElementById('etkinlikYeni')) {                /* Kidef: bağlantı yoksa düğme */
      var eYeni = dugme('yeni', IK_SEK, 'Yeni sekmede', 'Yeni sekmede aç');
      eYeni.addEventListener('click', function () {
        var s = fr && fr.getAttribute('src');
        if (!s || /^about:/i.test(s)) return;
        yeniSekme(new URL(s, location.href).href);
      });
      ekle.push(eYeni);
    }
    yerlestir(pE, ekle);
    susle(document.getElementById('etkinlikYeni'), IK_SEK);
    eTam.addEventListener('click', function () {
      if (tamMi(pE)) { tamKapat(pE); return; }
      tamAc(pE, null);
    });
  }

  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      [pV, pE].forEach(function (p) { if (p && !tamEleman() && !p.classList.contains('acik')) yedekTam(p, false); });
      tazele();
    });
  });
  /* pencere kapanınca (her yoldan: ×, perde, Esc, başka pencere) tam ekrandan çık */
  if (window.MutationObserver) {
    [pV, pE].forEach(function (p) {
      if (!p) return;
      new MutationObserver(function () {
        if (!p.classList.contains('acik') && tamMi(p)) tamKapat(p);
      }).observe(p, { attributes: true, attributeFilter: ['class'] });
    });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && !tamEleman()) {
      [pV, pE].forEach(function (p) { if (p && p.classList.contains('km-tam')) yedekTam(p, false); });
    }
  });
  tazele();
})();


/* ============================================================
   SAYFADAKİ HATAYI BİLDİR                                   20.11.2026
   Öğretmen: "flipbooklarda bi hata olan sayfada öğretmen geri bildirim
   gönderebilmeli, bunlara yönetici ulaşıp bakabilmeli, flipbook
   sidebarına ekleyelim bu özelliği."

   NE VAR
   · Yan çubuğun en altında «Hata bildir» düğmesi (telefonda üst şerit dolu
     olduğundan 520 px altında alt şeritte, kaydırıcının yanında yalnız
     simge). Basınca soldan bir panel açılır: kitap, sayfa
     ve ünite kendiliğinden doldurulur; öğretmen hata türünü seçer, birkaç
     satır yazar, «Yöneticiye gönder»e basar. İki sayfa açıkken hatanın
     hangi sayfada olduğu seçilir (ikisi de olabilir).
   · Yalnız giriş yapmış ÖĞRETMEN (onaylı) ya da yönetici gönderebilir.
     Girişsiz ziyaretçiye giriş yolu, öğrenciye kısa bir açıklama gösterilir.
   · Bildirim sitenin MEVCUT mesaj kanalına (Firestore «mesajlar») yazılır.
     Kurallar zaten «kullanıcı kendi mesajını yazar; yönetici hepsini okur
     ve cevaplar» diyor, yani Firebase kuralı DEĞİŞMEZ. Yönetici Mesajlar
     noktasını görür; ayrıca Yönetici Paneli › «Kitap hata bildirimleri»nde
     kitaba, sayfaya ve duruma göre listeler (hesap/teacher-admin.js).
     Yönetici cevap yazarsa öğretmenin Mesajlar kutusuna düşer.
     Kayıt alanları: from:'user', tur:'kitapHata', hataTuru, aciklama, kitap, kitapAd,
     sayfa, sayfaNo, unite, ders, adres, durum:'yeni' (+ mesajın olağan
     alanları: uid, email, ad, kategori, text, createdAt, readByAdmin…).
   · Firebase bu sayfada yüklü DEĞİL (kitap Firebase'siz açılıyor): SDK,
     düğmeye ilk basışta (ya da üstüne gelince) gstatic'ten, siteyle aynı
     sürümle (8.10.1) yüklenir; oturum sitenin tarayıcı deposundan gelir.
     Girişsiz ziyaretçide hiçbir şey yüklenmez. Bilgisayara indirilmiş
     kopyada (file://) düğme hiç eklenmez.
   · Tahtaya yansıtılan kopyadaki yinelenen tıklar (isTrusted:false)
     gönderim yapmaz: bildirim iki kez kaydedilmez.
   · Aynı tarayıcıdan saatte en çok 12 bildirim (yanlışlıkla art arda
     basışa karşı); yeniden denemede AYNI belge kimliği kullanılır, bağlantı
     kopup gelince çift kayıt oluşmaz.
   ============================================================ */
(function () {
  'use strict';
  if (location.protocol === 'file:' || window.KITAP_MEB || window.KITAP_INCELEME || window.__kitapHataBildir) return;   /* MEB KOPYASI: hata bildir siteye giriş ister */
  var YOL = location.pathname, KI = YOL.indexOf('/kitap/');
  if (KI < 0) return;
  window.__kitapHataBildir = true;
  var KOK = YOL.slice(0, KI + 1);                       /* sitenin kökü */

  /* sitenin Firebase ayarı (hesap/auth.js ile aynı; web anahtarı gizli değil) */
  var AYAR = {
    apiKey: 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w',
    authDomain: 'kidefarapca-98f9c.firebaseapp.com',
    projectId: 'kidefarapca-98f9c',
    storageBucket: 'kidefarapca-98f9c.firebasestorage.app',
    messagingSenderId: '503317118211',
    appId: '1:503317118211:web:a9c8cf15b854597e0b3d36'
  };
  var SDK = 'https://www.gstatic.com/firebasejs/8.10.1/';
  var TURLER = [
    ['yazim', 'Yazım ya da hareke hatası'],
    ['anlam', 'Çeviri ya da anlam hatası'],
    ['cevap', 'Cevap anahtarı yanlış'],
    ['medya', 'Ses, video ya da etkinlik çalışmıyor'],
    ['gorunum', 'Sayfa görünümü bozuk ya da eksik'],
    ['diger', 'Diğer']
  ];
  var EN_AZ = 8, EN_COK = 1000, SAATLIK = 12, GECMIS = 'kitap_hata_gecmis';

  var IK_BILDIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 4v-4h-.3A2.5 2.5 0 0 1 4 13.5z"/><path d="M12 7v4"/><path d="M12 13.4v.1"/></svg>';
  var IK_TAMAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.6l2.7 2.7L16.5 9.6"/></svg>';
  var IK_KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var IK_BILGI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.9v.1"/></svg>';

  function $(s, k) { return (k || document).querySelector(s); }
  function kac(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function duz(e) { return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  /* ---------- oturum: siteyle aynı tarayıcı deposundan (Firebase yüklenmeden) ---------- */
  function depodanUid(depo) {
    try {
      for (var j = 0; j < depo.length; j++) {
        var k = depo.key(j);
        if (k && k.indexOf('firebase:authUser:') === 0) {
          var v = JSON.parse(depo.getItem(k) || 'null');
          if (v && v.uid && !v.isAnonymous) return v.uid;
        }
      }
    } catch (e) { }
    return '';
  }
  function oturumUid() {
    return new Promise(function (bitir) {
      var oldu = false;
      function son(v) { if (!oldu) { oldu = true; bitir(v || ''); } }
      var y = '';
      try { y = depodanUid(window.localStorage) || depodanUid(window.sessionStorage); } catch (e) { }
      if (y) return son(y);
      if (!window.indexedDB) return son('');
      setTimeout(function () { son(''); }, 3000);
      var r;
      try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return son(''); }
      /* depo yoksa açmak onu oluşturur — oluşturmadan vazgeç */
      r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) { } };
      r.onerror = function (e) { try { e.preventDefault(); } catch (x) { } son(''); };
      r.onblocked = function () { son(''); };
      r.onsuccess = function () {
        var db = r.result;
        try {
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return son(''); }
          var c = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').openCursor();
          c.onsuccess = function () {
            var k = c.result;
            if (!k) { db.close(); return son(''); }
            var x = k.value || {}, v = x.value;
            if (String(x.fbase_key || k.key || '').indexOf('firebase:authUser:') === 0 && v && v.uid && !v.isAnonymous) {
              db.close(); return son(v.uid);
            }
            k.continue();
          };
          c.onerror = function () { db.close(); son(''); };
        } catch (e) { try { db.close(); } catch (x) { } son(''); }
      };
    });
  }

  /* ---------- Firebase SDK: gerektiğinde, yalnız eksik parçalar ---------- */
  var sdkSoz = null;
  function var_(ad) {
    var f = window.firebase;
    if (!f) return false;
    if (ad === 'app') return typeof f.initializeApp === 'function';
    return typeof f[ad] === 'function';
  }
  function sdkYukle() {
    if (sdkSoz) return sdkSoz;
    sdkSoz = new Promise(function (coz, red) {
      function bitir() {
        try {
          if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(AYAR);
        } catch (e) {
          /* başka bir kod aynı anda başlattıysa sorun yok */
          if (!(firebase.apps && firebase.apps.length)) { red(e); return; }
        }
        coz(window.firebase);
      }
      var liste = [['app', 'firebase-app.js'], ['auth', 'firebase-auth.js'], ['firestore', 'firebase-firestore.js']];
      (function sonraki(i) {
        while (i < liste.length && var_(liste[i][0])) i++;
        if (i >= liste.length) { bitir(); return; }
        var s = document.createElement('script');
        s.src = SDK + liste[i][1];
        s.onload = function () { sonraki(i + 1); };
        s.onerror = function () { red({ code: 'sdk-yuklenemedi' }); };
        (document.head || document.documentElement).appendChild(s);
      })(0);
    });
    sdkSoz.then(null, function () { sdkSoz = null; });      /* hata olursa bir sonraki denemede yeniden */
    return sdkSoz;
  }
  function zamanla(p, ms, kod) {
    return new Promise(function (coz, red) {
      var t = setTimeout(function () { red({ code: kod || 'zaman-asimi' }); }, ms);
      p.then(function (v) { clearTimeout(t); coz(v); }, function (e) { clearTimeout(t); red(e); });
    });
  }

  /* ---------- hesap: giriş var mı, öğretmen mi ---------- */
  function tamam(u, v, rol) {
    /* ad: sitenin ortak çözücüsüyle aynı sıra (sistem/rol.js › isimCoz) — «Belirtilmedi» ad sayılmaz */
    var ad = (v.name && v.name !== 'Belirtilmedi') ? v.name : (u.displayName || v.email || u.email || '');
    return { durum: 'tamam', uid: u.uid, email: v.email || u.email || '', ad: ad, rol: rol };
  }
  function hesapKontrol() {
    return zamanla(sdkYukle().then(function (fb) {
      return new Promise(function (coz, red) {
        var bitti = false, iptal = null;
        /* oturum kayıtlı ama Firebase 9 sn'de yanıt vermediyse "girişsiz" değil, bağlantı sorunu say */
        var z = setTimeout(function () { if (!bitti) { bitti = true; try { if (iptal) iptal(); } catch (e) { } red({ code: 'zaman-asimi' }); } }, 9000);
        iptal = fb.auth().onAuthStateChanged(function (u) {
          if (bitti) return;
          bitti = true; clearTimeout(z);
          try { if (iptal) iptal(); } catch (e) { }
          coz(u || null);
        }, function (e) {
          if (bitti) return;
          bitti = true; clearTimeout(z);
          red(e || { code: 'auth-hatasi' });
        });
      });
    }), 25000, 'sdk-zaman-asimi').then(function (u) {
      if (!u || u.isAnonymous) return { durum: 'girissiz' };
      return zamanla(firebase.firestore().collection('kullanicilar').doc(u.uid).get(), 12000, 'zaman-asimi').then(function (d) {
        var v = d && d.exists ? d.data() : null;
        if (!v) return { durum: 'kayitYok', uid: u.uid };
        var rol = String(v.role || '');
        /* «role» alanı eksik eski hesaplar: sitenin ortak çözücüsüyle (sistem/rol.js › rolCoz) AYNI —
           öğretmen izi (teacherStaticCode ya da userData sınıf listesi) varsa öğretmen sayılır */
        if (!rol) rol = (v.teacherStaticCode || v.userData) ? 'teacher' : 'student';
        if (rol === 'admin') return tamam(u, v, rol);
        if (rol === 'teacher') {
          if (v.ogretmenOnay === 'bekliyor' || v.ogretmenOnay === 'reddedildi') return { durum: 'onayBekliyor' };
          return tamam(u, v, rol);
        }
        return { durum: 'ogrenci' };
      });
    });
  }

  /* ---------- açık sayfanın bilgisi ---------- */
  function sayfaBilgisi() {
    var m = /\/kitap\/([^\/]+)\//.exec(YOL), kod = '';
    try { kod = m ? decodeURIComponent(m[1]) : ''; } catch (e) { kod = m ? m[1] : ''; }
    var et = duz(document.getElementById('sayfaEt')).replace(/\s*\/\s*\d+\s*$/, '');   /* "44–45 / 231" → "44–45" */
    var say = [], bul = et.match(/\d+/g) || [];
    for (var i = 0; i < bul.length; i++) { if (say.indexOf(bul[i]) < 0) say.push(bul[i]); }
    var marka = $('.ust .marka'), ad = '', yil = '';
    if (marka) {
      ad = duz($('b', marka));
      var sp = marka.querySelectorAll('span');
      for (var j = 0; j < sp.length; j++) {
        if (/\bks-(kik|sag|yazi|ok)\b/.test(sp[j].className || '')) continue;
        if (sp[j].closest && sp[j].closest('.ks-sag')) continue;
        var t = duz(sp[j]); if (t) yil = t;
      }
    }
    var kitapAd = ad ? (ad + (yil ? ' · ' + yil : '')) : (duz($('title')) || kod);
    var unite = duz(document.getElementById('uniteEt')), ders = duz(document.getElementById('dersEt'));
    if (/^Ünite\s*[—-]\s*$/.test(unite)) unite = '';
    if (/^[—-]+$/.test(ders)) ders = '';
    return { kod: kod, kitapAd: kitapAd, etiket: et || '—', sayfalar: say, unite: unite, ders: ders };
  }

  /* ---------- durum ---------- */
  var D = { ac: false, sayac: 0, hesap: null, bilgi: null, tur: '', secili: [], metin: '', gonderiliyor: false, ref: null, goruntu: '' };
  var dugme = null, perde = null, panel = null, govde = null;

  function turAdi(k) { for (var i = 0; i < TURLER.length; i++) if (TURLER[i][0] === k) return TURLER[i][1]; return ''; }
  function sirala(a, b) { return parseInt(a, 10) - parseInt(b, 10); }

  /* ---------- görünümler ---------- */
  function satir(et, ic) { return '<div class="hb-ctx-s"><b>' + et + '</b><span class="hb-ctx-d">' + ic + '</span></div>'; }
  function sayfaHtml(b) {
    if (b.sayfalar.length > 1) {
      var s = '<span class="hb-chips hb-sayfalar" role="group" aria-label="Hata hangi sayfada?">';
      for (var i = 0; i < b.sayfalar.length; i++) {
        var on = D.secili.indexOf(b.sayfalar[i]) >= 0;
        s += '<button type="button" class="hb-chip hb-sayfa" data-hb-sayfa="' + kac(b.sayfalar[i]) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + kac(b.sayfalar[i]) + '</button>';
      }
      return s + '</span>';
    }
    return '<span class="hb-sabit">' + kac(b.sayfalar.length ? b.sayfalar[0] : b.etiket) + '</span>';
  }
  function formHtml() {
    var b = D.bilgi, h = D.hesap, s = '';
    s += '<div class="hb-ctx">' + satir('Kitap', '<span class="hb-ad">' + kac(b.kitapAd) + '</span>') +
         satir('Sayfa', sayfaHtml(b)) +
         ((b.unite || b.ders) ? satir('Ünite', kac([b.unite, b.ders].filter(Boolean).join(' · '))) : '') + '</div>';
    s += '<div class="hb-blok"><div class="hb-et" id="hbTurEt">Ne tür bir hata?</div>' +
         '<div class="hb-chips" role="radiogroup" aria-labelledby="hbTurEt">';
    for (var i = 0; i < TURLER.length; i++) {
      var on = D.tur === TURLER[i][0];
      s += '<button type="button" class="hb-chip hb-tur" role="radio" data-hb-tur="' + TURLER[i][0] + '" aria-checked="' + (on ? 'true' : 'false') + '">' + kac(TURLER[i][1]) + '</button>';
    }
    s += '</div></div>';
    s += '<div class="hb-blok"><label class="hb-et" for="hbMetin">Açıklama</label>' +
         '<textarea id="hbMetin" class="hb-metin" rows="5" maxlength="' + EN_COK + '" placeholder="Neresi yanlış, doğrusu ne olmalı? Örnek: 3. satırdaki kelimenin harekesi eksik.">' + kac(D.metin) + '</textarea>' +
         '<div class="hb-say"><span id="hbSay">' + D.metin.length + '</span> / ' + EN_COK + '</div></div>';
    s += '<div class="hb-uyari" id="hbUyari" role="alert" hidden></div>';
    s += '<button type="button" class="hb-gonder" data-hb-gonder>Yöneticiye gönder</button>';
    s += '<p class="hb-not">Gönderen: ' + kac(h.ad || h.email || 'öğretmen') + (h.ad && h.email ? ' · ' + kac(h.email) : '') +
         '. Yanıt gelirse sitedeki <b>Mesajlar</b> bölümünde görürsün.</p>';
    return s;
  }
  function durumHtml(ik, baslik, yazi, alt, sinif) {
    return '<div class="hb-durum' + (sinif ? ' ' + sinif : '') + '">' + ik + '<h3>' + baslik + '</h3><p>' + yazi + '</p>' + (alt || '') + '</div>';
  }
  var GORUNUM = {
    kontrol: function () { return '<div class="hb-durum"><div class="hb-don" aria-hidden="true"></div><p>Hesabın kontrol ediliyor…</p></div>'; },
    girissiz: function () {
      return durumHtml(IK_KILIT, 'Önce giriş yapmalısın',
        'Hata bildirimi öğretmen hesabıyla yapılır; böylece yönetici sana dönüş yapabilir.',
        '<div class="hb-dugmeler"><a class="hb-gonder hb-bag" href="' + kac(KOK + 'index.html') + '" target="_blank" rel="noopener">Siteye giriş yap</a></div>' +
        '<small>Giriş yaptıktan sonra bu sekmeye dön; panel kendiliğinden yenilenir.</small>');
    },
    ogrenci: function () {
      return durumHtml(IK_BILGI, 'Hata bildirimi öğretmenlere açık',
        'Sayfada bir hata görürsen öğretmenine söyleyebilirsin; o da buradan yöneticiye iletir.');
    },
    onayBekliyor: function () {
      return durumHtml(IK_BILGI, 'Hesabın onay bekliyor', 'Öğretmen hesabın onaylanınca hata bildirebilirsin.');
    },
    kayitYok: function () {
      return durumHtml(IK_BILGI, 'Hesap kaydın eksik görünüyor',
        'Ana sayfadan giriş yapıp kaydını tamamla, sonra tekrar dene.',
        '<div class="hb-dugmeler"><a class="hb-gonder hb-bag" href="' + kac(KOK + 'index.html') + '" target="_blank" rel="noopener">Ana sayfaya git</a></div>');
    },
    ag: function () {
      return durumHtml(IK_BILGI, 'Bağlantı kurulamadı',
        'Hesabın kontrol edilemedi. İnternet bağlantını kontrol edip tekrar dene.',
        '<div class="hb-dugmeler"><button type="button" class="hb-gonder" data-hb-tekrar>Tekrar dene</button></div>', 'hb-uyar');
    },
    tamam: function () {
      return durumHtml(IK_TAMAM, 'Teşekkürler!',
        'Bildirimin yöneticiye iletildi. Yanıt gelirse sitedeki <b>Mesajlar</b> bölümünde görürsün.',
        '<div class="hb-dugmeler"><button type="button" class="hb-ikinci" data-hb-yeni>Bir bildirim daha</button>' +
        '<button type="button" class="hb-gonder" data-hb-kapat>Kitaba dön</button></div>', 'hb-iyi');
    },
    form: formHtml
  };
  function goster(ad) {
    D.goruntu = ad;
    govde.innerHTML = (GORUNUM[ad] || GORUNUM.ag)();
    panel.setAttribute('data-hb', ad);
    var ilk = $('.hb-metin, .hb-bag, [data-hb-tekrar], [data-hb-yeni], [data-hb-kapat]', govde);
    if (D.ac && ad !== 'kontrol') {
      var odak = ad === 'form' ? ($('.hb-tur', govde) || ilk) : ilk;
      if (odak) try { odak.focus({ preventScroll: true }); } catch (e) { }
    }
  }
  function uyar(m) {
    var u = $('#hbUyari', govde);
    if (!u) return;
    u.textContent = m || '';
    u.hidden = !m;
  }

  /* ---------- hesap sorgusu (panel her açılışta yenilenir) ---------- */
  function hesapIste() {
    var n = ++D.sayac;
    goster('kontrol');
    oturumUid().then(function (uid) {
      if (n !== D.sayac || !D.ac) return;
      if (!uid) { D.hesap = null; goster('girissiz'); return; }
      hesapKontrol().then(function (h) {
        if (n !== D.sayac || !D.ac) return;
        D.hesap = h;
        if (h.durum === 'tamam') {
          D.bilgi = sayfaBilgisi();
          D.secili = D.bilgi.sayfalar.slice();
          goster('form');
        } else goster(h.durum);
      }, function () {
        if (n !== D.sayac || !D.ac) return;
        goster('ag');
      });
    });
  }

  /* ---------- gönderim ---------- */
  function gecmis() {
    try {
      var a = JSON.parse(localStorage.getItem(GECMIS) || '[]'), s = Date.now() - 3600000;
      return a.filter(function (t) { return typeof t === 'number' && t > s; });
    } catch (e) { return []; }
  }
  function gecmisEkle() {
    var a = gecmis(); a.push(Date.now());
    try { localStorage.setItem(GECMIS, JSON.stringify(a.slice(-40))); } catch (e) { }
  }
  function hataMetni(e) {
    var k = (e && e.code) || '';
    if (k === 'permission-denied') return 'Bildirim gönderilemedi: bu hesabın yazma izni yok. Sayfayı yenileyip yeniden giriş yapmayı dene.';
    if (k === 'unavailable' || k === 'zaman-asimi' || k === 'deadline-exceeded' || k === 'sdk-yuklenemedi') return 'İnternet bağlantısı kurulamadı. Bağlantını kontrol edip tekrar dene.';
    return 'Bildirim gönderilemedi' + (k ? ' (' + k + ')' : '') + '. Birazdan tekrar dene.';
  }
  function gonder(olay) {
    if (olay && olay.isTrusted === false) return;          /* tahtaya yansıyan tık: ikinci kayıt olmasın */
    if (D.gonderiliyor || D.goruntu !== 'form') return;
    var b = D.bilgi, h = D.hesap;
    var ta = $('#hbMetin', govde);
    var ileti = String((ta && ta.value) || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!D.tur) { uyar('Önce hata türünü seç.'); return; }
    if (b.sayfalar.length > 1 && !D.secili.length) { uyar('Hatanın hangi sayfada olduğunu seç.'); return; }
    if (ileti.length < EN_AZ) { uyar('Hatayı birkaç sözcükle anlat (en az ' + EN_AZ + ' harf).'); if (ta) ta.focus(); return; }
    if (gecmis().length >= SAATLIK) { uyar('Kısa sürede çok bildirim gönderdin. Biraz sonra tekrar dene.'); return; }
    uyar('');
    D.gonderiliyor = true;
    var dg = $('[data-hb-gonder]', govde);
    if (dg) { dg.disabled = true; dg.textContent = 'Gönderiliyor…'; }

    var sec = D.secili.slice().sort(sirala);
    var sayfaYazi = sec.length ? sec.join(' – ') : b.etiket;
    var konum = sec.length ? ('sayfa ' + sayfaYazi) : b.etiket;
    var s = sec.length ? sec[0] : '';
    var metin = 'Kitap hatası: ' + b.kitapAd + ', ' + konum +
      ((b.unite || b.ders) ? ' (' + [b.unite, b.ders].filter(Boolean).join(' · ') + ')' : '') +
      '\nTür: ' + turAdi(D.tur) + '\n\n' + ileti;
    var kayit = {
      uid: h.uid, email: h.email || '', ad: h.ad || 'Öğretmen',
      from: 'user', kategori: 'Kitap hatası', text: metin,
      tur: 'kitapHata', hataTuru: D.tur, aciklama: ileti,
      kitap: b.kod, kitapAd: b.kitapAd, sayfa: sayfaYazi, sayfaNo: s ? parseInt(s, 10) : null,
      unite: b.unite || '', ders: b.ders || '',
      adres: YOL + (s ? '?s=' + encodeURIComponent(s) : ''),
      durum: 'yeni',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      readByAdmin: false, readByUser: true
    };
    var ref;
    try {
      /* aynı form oturumunda yeniden denemede AYNI belge: çift kayıt olmaz */
      ref = D.ref || (D.ref = firebase.firestore().collection('mesajlar').doc());
    } catch (e) { D.gonderiliyor = false; goster('ag'); return; }
    zamanla(ref.set(kayit), 15000, 'zaman-asimi').then(function () {
      D.gonderiliyor = false; D.ref = null; D.tur = ''; D.metin = '';
      gecmisEkle();
      if (D.ac) goster('tamam');
    }, function (e) {
      D.gonderiliyor = false;
      if (!D.ac || D.goruntu !== 'form') return;
      var d2 = $('[data-hb-gonder]', govde);
      if (d2) { d2.disabled = false; d2.textContent = 'Yöneticiye gönder'; }
      uyar(hataMetni(e));
    });
  }

  /* ---------- aç / kapat ---------- */
  function digerleriniKapat() {                          /* İçindekiler, Kaynaklar… açıksa kendi × düğmesiyle kapanır */
    var l = document.querySelectorAll('.panel.acik');
    for (var i = 0; i < l.length; i++) {
      if (l[i] === panel) continue;
      var k = l[i].querySelector('.kapat');
      if (k) { try { k.click(); } catch (e) { } }
    }
  }
  function ac() {
    if (D.ac) return;
    kur();
    digerleriniKapat();
    D.ac = true;
    panel.classList.add('acik'); panel.setAttribute('aria-hidden', 'false');
    perde.classList.add('acik');
    if (dugme) { dugme.classList.add('aktif'); dugme.setAttribute('aria-expanded', 'true'); }
    D.bilgi = sayfaBilgisi();
    D.secili = D.bilgi.sayfalar.slice();
    try { panel.focus({ preventScroll: true }); } catch (e) { }      /* kısayollar panele girsin, kitaba gitmesin */
    hesapIste();
  }
  function kapat(sessiz) {
    if (!D.ac) return;
    D.ac = false; D.sayac++;
    panel.classList.remove('acik'); panel.setAttribute('aria-hidden', 'true');
    perde.classList.remove('acik');
    if (dugme) {
      dugme.classList.remove('aktif'); dugme.setAttribute('aria-expanded', 'false');
      if (!sessiz) { try { dugme.focus({ preventScroll: true }); } catch (e) { } }
    }
  }

  /* ---------- panelin kurulumu (ilk açışta) ---------- */
  function durdur(e) { e.stopPropagation(); }
  function kur() {
    if (panel) return;
    stilEkle();
    perde = document.createElement('div');
    perde.className = 'hb-perde';
    perde.setAttribute('aria-hidden', 'true');
    panel = document.createElement('aside');
    panel.className = 'panel yan hb-panel';
    panel.id = 'pHataBildir';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-hidden', 'true');
    panel.setAttribute('tabindex', '-1');
    panel.setAttribute('aria-labelledby', 'hbBaslik');
    panel.innerHTML = '<div class="pbas"><h2 id="hbBaslik">Sayfadaki hatayı bildir</h2>' +
      '<button type="button" class="kapat" data-hb-kapat aria-label="Kapat">&times;</button></div>' +
      '<div class="pgovde" id="hbIc"></div>';
    document.body.appendChild(perde);
    document.body.appendChild(panel);
    govde = $('#hbIc', panel);

    perde.addEventListener('click', function () { kapat(); });
    /* Tab panelin içinde döner (arkadaki düğmelere ve kitabın kısayollarına çıkmasın) */
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var o = [].filter.call(panel.querySelectorAll('button:not([disabled]), textarea, a[href]'), function (x) { return x.offsetParent !== null; });
      if (!o.length) { e.preventDefault(); return; }
      var ilk = o[0], son = o[o.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === ilk || a === panel || !panel.contains(a))) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && (a === son || !panel.contains(a))) { e.preventDefault(); ilk.focus(); }
    });
    document.addEventListener('focusin', function (e) {
      if (!D.ac || !panel || panel.contains(e.target)) return;
      try { panel.focus({ preventScroll: true }); } catch (x) { }
    });
    /* kitabın kısayolları (ok tuşları, K, I, P…) ve kaydırma/zoom hareketleri panelin içinden kitaba geçmesin */
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'touchstart', 'dblclick'].forEach(function (ad) {
      panel.addEventListener(ad, durdur);
    });
    panel.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var o = t.closest('[data-hb-kapat]');
      if (o) { kapat(); return; }
      o = t.closest('[data-hb-tur]');
      if (o) {
        D.tur = o.getAttribute('data-hb-tur');
        var hep = govde.querySelectorAll('.hb-tur');
        for (var i = 0; i < hep.length; i++) hep[i].setAttribute('aria-checked', hep[i] === o ? 'true' : 'false');
        uyar('');
        return;
      }
      o = t.closest('[data-hb-sayfa]');
      if (o) {
        var n = o.getAttribute('data-hb-sayfa'), i2 = D.secili.indexOf(n);
        if (i2 >= 0) {
          if (D.secili.length === 1) return;               /* en az biri seçili kalsın */
          D.secili.splice(i2, 1);
        } else D.secili.push(n);
        o.setAttribute('aria-pressed', i2 >= 0 ? 'false' : 'true');
        uyar('');
        return;
      }
      if (t.closest('[data-hb-gonder]')) { gonder(e); return; }
      if (t.closest('[data-hb-tekrar]')) { hesapIste(); return; }
      if (t.closest('[data-hb-yeni]')) {
        D.tur = ''; D.metin = ''; D.ref = null;
        D.bilgi = sayfaBilgisi(); D.secili = D.bilgi.sayfalar.slice();
        goster('form');
        return;
      }
    });
    panel.addEventListener('input', function (e) {
      if (!e.target || e.target.id !== 'hbMetin') return;
      D.metin = e.target.value;
      var c = $('#hbSay', govde); if (c) c.textContent = String(D.metin.length);
      uyar('');
    });
    /* başka bir kod paneli kapatırsa (kitabın kapatHepsi'si gibi) perde de insin */
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (D.ac && !panel.classList.contains('acik')) kapat(true);
      }).observe(panel, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* Esc: önce bu paneli kapat, kitabın kendi Esc işine (yakınlaştırmayı sıfırla) karışmasın */
  window.addEventListener('keydown', function (e) {
    if (!D.ac || (e.key !== 'Escape' && e.key !== 'Esc')) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    kapat();
  }, true);
  /* giriş yapıp bu sekmeye dönünce panel kendiliğinden yenilenir */
  function dondu() {
    if (D.ac && (D.goruntu === 'girissiz' || D.goruntu === 'kayitYok' || D.goruntu === 'ag')) hesapIste();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) dondu(); });
  window.addEventListener('focus', dondu);
  window.addEventListener('pageshow', dondu);

  /* ---------- biçim ---------- */
  function stilEkle() {
    if (document.getElementById('hbStil')) return;
    var st = document.createElement('style');
    st.id = 'hbStil';
    st.textContent = [
      /* düğme rengi: kitaptema.css'teki --tr/--trz düzeni (yan çubukta yazı + simge bu renkte,
         etkinken dolu; dar ekranda öbür .tus'lar gibi yalnız simge) */
      '.ust .araclar #tHataBildir{--tr:#DB2777;--trz:rgba(219,39,119,.11)}',
      /* telefonda (<520 px) üst şerit dolu: düğme alt şeritte, kaydırıcının sağında durur */
      '.alt #tHataBildir{--tr:#DB2777;--trz:rgba(219,39,119,.11);order:9;flex:0 0 38px;color:#DB2777}',
      '.alt #tHataBildir:hover{background:rgba(219,39,119,.11);color:#DB2777}',
      '.alt #tHataBildir.aktif{background:#DB2777;color:#fff}',
      /* perde ve panel */
      '.hb-perde{position:fixed;top:0;right:0;bottom:0;left:0;z-index:70;background:rgba(31,36,48,.42);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);opacity:0;pointer-events:none;transition:opacity .22s}',
      '.hb-perde.acik{opacity:1;pointer-events:auto}',
      '.hb-panel{width:min(460px,94vw)}',
      '.hb-panel .pgovde{display:flex;flex-direction:column;gap:16px;padding:18px}',
      '.hb-panel h2,.hb-panel h3{margin:0}',
      /* bağlam kartı */
      '.hb-ctx{display:grid;gap:9px;padding:13px 15px;border:1.5px solid var(--cizgi,#E3E8EF);border-radius:14px;background:#F8FAFC}',
      '.hb-ctx-s{display:flex;align-items:center;gap:10px;min-width:0;font-size:13.5px;color:var(--mur,#1F2430)}',
      '.hb-ctx-s>b{flex:0 0 52px;font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--gri,#5B6471)}',
      '.hb-ctx-d{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}',
      '.hb-ad{font-weight:800}',
      '.hb-sabit{display:inline-block;min-width:34px;padding:4px 12px;border-radius:99px;background:rgba(22,160,133,.12);color:var(--yesilK,#0E7C66);font-weight:800;text-align:center}',
      /* seçenekler */
      '.hb-blok{display:grid;gap:8px}',
      '.hb-et{font-size:12px;font-weight:800;letter-spacing:.02em;color:var(--gri,#5B6471)}',
      '.hb-chips{display:flex;flex-wrap:wrap;gap:8px}',
      '.hb-chip{min-height:44px;padding:8px 15px;border:1.5px solid var(--cizgi,#E3E8EF);border-radius:99px;background:#fff;color:var(--ink2,#2A3C63);font:inherit;font-size:13px;font-weight:700;line-height:1.25;text-align:left;cursor:pointer;transition:border-color .15s,background .15s,color .15s}',
      '.hb-sayfa{min-width:52px;text-align:center}',
      '.hb-chip:hover{border-color:var(--yesil,#16A085)}',
      '.hb-chip[aria-checked="true"],.hb-chip[aria-pressed="true"]{border-color:var(--yesil,#16A085);background:rgba(22,160,133,.12);color:var(--yesilK,#0E7C66)}',
      '.hb-metin{width:100%;min-height:118px;resize:vertical;padding:12px 14px;border:1.5px solid var(--cizgi,#E3E8EF);border-radius:12px;background:#fff;color:var(--mur,#1F2430);font:inherit;font-size:14.5px;line-height:1.5;outline:none}',
      '.hb-metin:focus{border-color:var(--yesil,#16A085)}',
      '.hb-say{text-align:right;font-size:11.5px;color:var(--soluk,#8A93A0);font-variant-numeric:tabular-nums}',
      '.hb-uyari{padding:10px 13px;border-radius:12px;background:#FDECEC;color:#9B1C1C;font-size:13px;font-weight:700;line-height:1.4}',
      '.hb-uyari[hidden]{display:none}',
      '.hb-gonder,.hb-ikinci{min-height:50px;padding:0 20px;border-radius:14px;font:inherit;font-size:15px;font-weight:800;cursor:pointer;transition:filter .15s,background .15s}',
      '.hb-gonder{border:0;background:var(--yesil,#16A085);color:#fff}',
      '.hb-gonder:hover{filter:brightness(.94)}',
      '.hb-gonder:disabled{opacity:.6;cursor:default}',
      '.hb-ikinci{border:1.5px solid var(--cizgi,#E3E8EF);background:#fff;color:var(--ink2,#2A3C63)}',
      '.hb-ikinci:hover{border-color:var(--yesil,#16A085)}',
      '.hb-not{margin:0;font-size:12px;line-height:1.5;color:var(--gri,#5B6471);overflow-wrap:anywhere}',
      '.hb-chip:focus-visible,.hb-gonder:focus-visible,.hb-ikinci:focus-visible{outline:2px solid var(--yesil,#16A085);outline-offset:2px}',
      /* durum ekranları */
      '.hb-durum{display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 8px;text-align:center;color:var(--mur,#1F2430)}',
      '.hb-durum svg{width:46px;height:46px;fill:none;stroke:var(--yesil,#16A085);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
      '.hb-uyar svg{stroke:#D97706}',
      '.hb-durum h3{font-size:17px;font-weight:800}',
      '.hb-durum p{margin:0;font-size:14px;line-height:1.55;color:var(--gri,#5B6471)}',
      '.hb-durum small{font-size:12px;line-height:1.5;color:var(--soluk,#8A93A0)}',
      '.hb-dugmeler{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;width:100%;margin-top:6px}',
      '.hb-dugmeler>button,.hb-dugmeler>a{flex:1 1 150px}',
      '.hb-bag{display:flex;align-items:center;justify-content:center;text-decoration:none;color:#fff;text-align:center}',
      '.hb-bag:hover{color:#fff}',
      '.hb-don{width:34px;height:34px;border-radius:50%;border:3px solid rgba(22,160,133,.2);border-top-color:var(--yesil,#16A085);animation:hbDon .8s linear infinite}',
      '@keyframes hbDon{to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){.hb-don{animation-duration:2.4s}.hb-perde{transition:none}}',
      '@media (max-width:420px){.hb-panel .pgovde{padding:14px}.hb-ctx-s>b{flex-basis:46px}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- yan çubuk düğmesi ---------- */
  function dugmeKur() {
    var ar = $('.ust .araclar');
    if (!ar || document.getElementById('tHataBildir')) return;
    stilEkle();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tus';
    b.id = 'tHataBildir';
    b.title = 'Bu sayfadaki hatayı yöneticiye bildir';
    b.setAttribute('aria-label', 'Hata bildir');
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = IK_BILDIR + '<span class="yan-et">Hata bildir</span>';
    ar.appendChild(b);
    dugme = b;
    /* telefonda üst şeritte yer yok (Kidef'te en sağdaki düğme ekran dışına düşüyordu):
       500 px altında düğme alt şeride, kaydırıcının yanına geçer; geniş ekranda yan çubukta */
    var kucuk = window.matchMedia ? window.matchMedia('(max-width: 519px)') : null;
    function yerles() {
      var alt = $('.alt');
      if (kucuk && kucuk.matches && alt) {
        if (b.parentNode !== alt) alt.appendChild(b);
      } else if (b.parentNode !== ar) ar.appendChild(b);
    }
    yerles();
    if (kucuk) { if (kucuk.addEventListener) kucuk.addEventListener('change', yerles); else if (kucuk.addListener) kucuk.addListener(yerles); }
    /* sonradan eklenen düğmeler (Ders, Yardım…) altına binmesin: yan çubukta bu en altta kalır */
    if (window.MutationObserver) {
      new MutationObserver(function () { if (b.parentNode === ar && ar.lastElementChild !== b) ar.appendChild(b); })
        .observe(ar, { childList: true });
    }
    b.addEventListener('click', function () { if (D.ac) kapat(); else ac(); });
    /* üstüne gelince / dokununca girişliyse SDK'yı önceden indir (ilk açılış hızlı olsun) */
    var onYuk = function () {
      oturumUid().then(function (u) { if (u) sdkYukle().then(null, function () { }); });
    };
    ['pointerenter', 'focus', 'touchstart'].forEach(function (ad) { b.addEventListener(ad, onYuk, { once: true, passive: true }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dugmeKur);
  else dugmeKur();
  window.addEventListener('load', dugmeKur);              /* çubuk geç kurulduysa bir kez daha dene */

  window.KitapHataBildir = { ac: ac, kapat: kapat };
})();

/* KİTAP KENARLARI (25.11.2026) — öğretmen: "sağ ve sol taraftaki fazla sayfa tasarımını daha profesyonel olsun, bu tasarımlar
   tüm flipbooklarda ortak olacak motora ekleyelim". Açık kitabın iki yanında sayfa destesi: okunan sayfalar bir yanda,
   kalanlar öbür yanda (sağdan sola kitapta okunan sağda). Kapakta / arka kapakta / tek sayfa görünümünde yok. */
(function () {
  if (window.__kitapKenar) return; window.__kitapKenar = 1;
  var bekle = 0;
  function kur() {
    var k = document.querySelector('.kitap'), r = document.getElementById('kaydiracInput');
    if (!k || !r) return;
    var el = {};
    ['sol', 'sag'].forEach(function (y) {
      var e = k.querySelector(':scope > .kk-kenar.' + y);
      if (!e) { e = document.createElement('div'); e.className = 'kk-kenar ' + y; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i>'; k.appendChild(e); }
      el[y] = e;
    });
    var mn = +r.min || 1, mx = +r.max || 1, v = +r.value || mn, n = Math.max(1, mx - mn);
    var o = Math.max(0, Math.min(1, (v - mn) / n));
    var M = Math.round(Math.max(6, Math.min(18, 4 + (mx - mn + 1) / 16)));   /* kalın kitap kalın deste */
    var rtl = (r.getAttribute('dir') || getComputedStyle(r).direction) === 'rtl';
    var kapak = v <= mn || v >= mx, tek = k.classList.contains('tekli');
    k.classList.toggle('kk-kapakta', kapak && !tek);                 /* KAPAKTA GÖLGE YOK (25.11.2026) */
    var okunan = kapak || tek ? 0 : Math.max(2, Math.round(M * o)), kalan = kapak || tek ? 0 : Math.max(2, Math.round(M * (1 - o)));
    el[rtl ? 'sag' : 'sol'].style.setProperty('--kw', okunan + 'px');
    el[rtl ? 'sol' : 'sag'].style.setProperty('--kw', kalan + 'px');
  }
  function sonra() { clearTimeout(bekle); bekle = setTimeout(kur, 60); }
  function bagla() {
    var r = document.getElementById('kaydiracInput'), s = document.getElementById('sayfaEt');
    if (!r || !document.querySelector('.kitap')) { setTimeout(bagla, 300); return; }
    r.addEventListener('input', sonra); r.addEventListener('change', sonra);
    try { if (s) new MutationObserver(sonra).observe(s, { childList: true, characterData: true, subtree: true }); } catch (e) { }
    try { new MutationObserver(sonra).observe(document.querySelector('.kitap'), { attributes: true, attributeFilter: ['class'] }); } catch (e) { }
    window.addEventListener('resize', sonra);
    kur(); setTimeout(kur, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bagla); else bagla();
})();

/* VİDEO OYNATICI (25.11.2026) — öğretmen: "videolarda scroll yapılabiliyor, çok saçma tüm video görünsün, ayrıca yeni sekmede
   açma özelliği olmasın, özel bi tuş vs özellikleri ekle, hatta videolar için ayar kısmı olsun". Video paneli kaymaz, video
   bütünüyle görünür; İndir / yeni sekme yok; kendi düğmeleri (oynat, ±10 sn, ilerleme, ses, hız, ayarlar, tam ekran) ve
   ayarlar (hız, tekrar oynat, otomatik başlat, kaldığı yerden devam, sığdır / doldur); tuşlar: boşluk, ←/→, ↑/↓, F, M. */
(function () {
  if (window.__kzVideo) return; window.__kzVideo = 1;
  var AN = 'kitap_video', YER = 'kitap_videoYer';
  function ayarOku() { var a = { hiz: 1, dongu: 0, oto: 1, devam: 1, dol: 0, ses: 1, sessiz: 0 }; try { var t = JSON.parse(localStorage.getItem(AN) || '{}'); for (var k in t) a[k] = t[k]; } catch (e) { } return a; }
  function ayarYaz(a) { try { localStorage.setItem(AN, JSON.stringify(a)); } catch (e) { } }
  function ik(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    oyn: ik('<path d="M8 5.5v13l10.5-6.5z" class="kv-dolu"/>'), dur: ik('<path d="M8 5v14M16 5v14"/>'),
    g10: ik('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4.5h4.5"/><text x="12.2" y="15.2" text-anchor="middle">10</text>'),
    i10: ik('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 4v4.5h-4.5"/><text x="11.8" y="15.2" text-anchor="middle">10</text>'),
    ses: ik('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" class="kv-dolu"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'),
    sessiz: ik('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" class="kv-dolu"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    ayar: ik('<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>'),
    tam: ik('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), cik: ik('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>')
  };
  function sure(s) { s = Math.max(0, Math.floor(s || 0)); var d = Math.floor(s / 60), n = s % 60; return d + ':' + (n < 10 ? '0' : '') + n; }
  function kur() {
    var P = document.getElementById('pVideo'), v = document.getElementById('videoOyn');
    if (!P || !v) return;
    var A = v.parentNode; if (!A || A.querySelector('.kv-bar')) return;
    var S = ayarOku();
    P.classList.add('kv-p');
    v.controls = false; v.removeAttribute('controls');
    v.setAttribute('disablepictureinpicture', ''); v.setAttribute('controlslist', 'nodownload noremoteplayback noplaybackrate');
    v.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var ind = document.getElementById('videoIndir'); if (ind) ind.setAttribute('aria-hidden', 'true');
    var H = '<button type="button" class="kv-buyuk" aria-label="Oynat">' + I.oyn + '</button>' +
      '<div class="kv-ayar" role="dialog" aria-label="Video ayarları" hidden>' +
        '<div class="kv-ay-bas"><b>Video ayarları</b></div>' +
        /* MOBİLDE AKORDİYON (21.12.2026, Geylani: «mobilde video arayüzü tam görünmeyebiliyor … hız arttırma azalma gibi; mobil için çok daha
           kompakt ve akordiyon sisteme benzer»): dar / alçak oynatıcıda (kv-mini) Hız ve Görüntü satırı başlık + seçili değer olarak kapalı durur,
           dokununca açılır; geniş ekranda her zaman açık. */
        '<div class="kv-ay-sat kv-ak" data-ak="hiz"><button type="button" class="kv-ak-bas" aria-expanded="false"><span>Hız</span><b class="kv-ak-d"></b><i aria-hidden="true"></i></button><span class="kv-cipler" data-ay="hiz">' + [0.5, 0.75, 1, 1.25, 1.5, 2].map(function (h) { return '<button type="button" data-d="' + h + '">' + String(h).replace('.', ',') + '×</button>'; }).join('') + '</span></div>' +
        '<div class="kv-ay-sat kv-ak" data-ak="dol"><button type="button" class="kv-ak-bas" aria-expanded="false"><span>Görüntü</span><b class="kv-ak-d"></b><i aria-hidden="true"></i></button><span class="kv-cipler" data-ay="dol"><button type="button" data-d="0">Sığdır</button><button type="button" data-d="1">Doldur</button></span></div>' +
        '<button type="button" class="kv-ay-sw" data-ay="dongu" role="switch"><span>Tekrar oynat<small>Bitince baştan başlar</small></span><i></i></button>' +
        '<button type="button" class="kv-ay-sw" data-ay="oto" role="switch"><span>Otomatik başlat<small>Açılınca kendiliğinden oynar</small></span><i></i></button>' +
        '<button type="button" class="kv-ay-sw" data-ay="devam" role="switch"><span>Kaldığı yerden devam<small>Videoyu yine açınca</small></span><i></i></button>' +
      '</div>' +
      '<div class="kv-bar">' +
        '<input type="range" class="kv-ilerle" min="0" max="1000" step="1" value="0" aria-label="Videoda ilerle">' +
        '<div class="kv-tuslar">' +
          '<button type="button" class="kv-t" data-kv="g10" title="10 sn geri (←)" aria-label="10 saniye geri">' + I.g10 + '</button>' +
          '<button type="button" class="kv-t kv-ana" data-kv="oyn" title="Oynat / duraklat (boşluk)" aria-label="Oynat">' + I.oyn + '</button>' +
          '<button type="button" class="kv-t" data-kv="i10" title="10 sn ileri (→)" aria-label="10 saniye ileri">' + I.i10 + '</button>' +
          '<span class="kv-sure">0:00 / 0:00</span><span class="kv-bosluk"></span>' +
          '<button type="button" class="kv-t" data-kv="ses" title="Sesi kapat / aç (M)" aria-label="Ses">' + I.ses + '</button>' +
          '<input type="range" class="kv-ses-r" min="0" max="1" step="0.05" aria-label="Ses düzeyi">' +
          '<button type="button" class="kv-t kv-hiz" data-kv="hiz" title="Hız" aria-label="Hız">1×</button>' +
          '<button type="button" class="kv-t" data-kv="ayar" title="Video ayarları" aria-label="Video ayarları">' + I.ayar + '</button>' +
          '<button type="button" class="kv-t" data-kv="tam" title="Tam ekran (F)" aria-label="Tam ekran">' + I.tam + '</button>' +
        '</div>' +
      '</div>';
    A.insertAdjacentHTML('beforeend', H);
    var bar = A.querySelector('.kv-bar'), ilr = A.querySelector('.kv-ilerle'), sr = A.querySelector('.kv-ses-r'), su = A.querySelector('.kv-sure'),
        oyn = A.querySelector('[data-kv="oyn"]'), byk = A.querySelector('.kv-buyuk'), hz = A.querySelector('[data-kv="hiz"]'), sesb = A.querySelector('[data-kv="ses"]'),
        ay = A.querySelector('.kv-ayar'), tamb = A.querySelector('[data-kv="tam"]'), surukle = false, gz = 0, ysak = 0;
    function uygula() {
      v.playbackRate = +S.hiz || 1; v.defaultPlaybackRate = +S.hiz || 1; v.loop = !!S.dongu; v.volume = Math.max(0, Math.min(1, +S.ses)); v.muted = !!S.sessiz;
      P.classList.toggle('kv-doldur', !!+S.dol);
      hz.textContent = String(+S.hiz || 1).replace('.', ',') + '×';
      [].forEach.call(ay.querySelectorAll('.kv-ak'), function (k) { var d = k.querySelector('.kv-ak-d'); d.textContent = k.getAttribute('data-ak') === 'hiz' ? hz.textContent : (+S.dol ? 'Doldur' : 'Sığdır'); });
      [].forEach.call(ay.querySelectorAll('.kv-cipler'), function (c) { var k = c.getAttribute('data-ay'); [].forEach.call(c.children, function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-d') === +S[k] ? 'true' : 'false'); }); });
      [].forEach.call(ay.querySelectorAll('.kv-ay-sw'), function (b) { b.setAttribute('aria-checked', S[b.getAttribute('data-ay')] ? 'true' : 'false'); });
      sr.value = v.muted ? 0 : v.volume; sesb.innerHTML = (v.muted || v.volume === 0) ? I.sessiz : I.ses;
    }
    function durum() {
      var d = v.duration || 0, c = v.currentTime || 0;
      if (!surukle) ilr.value = d ? Math.round(c / d * 1000) : 0;
      ilr.style.setProperty('--dolu', (d ? c / d * 100 : 0) + '%');
      su.textContent = sure(c) + ' / ' + sure(d);
      var dur = v.paused || v.ended;
      oyn.innerHTML = dur ? I.oyn : I.dur; oyn.setAttribute('aria-label', dur ? 'Oynat' : 'Duraklat');
      P.classList.toggle('kv-durdu', dur);
    }
    function akKapa() { [].forEach.call(ay.querySelectorAll('.kv-ak'), function (k) { k.classList.remove('acik'); k.firstChild.setAttribute('aria-expanded', 'false'); }); }
    function boyut() { var w = A.clientWidth, h = A.clientHeight; if (!w) return; P.classList.toggle('kv-mini', w < 560 || h < 430); P.classList.toggle('kv-alcak', h < 330); }   /* MOBİLDE AKORDİYON */
    try { new ResizeObserver(boyut).observe(A); } catch (e) { window.addEventListener('resize', boyut); }
    function goster() { P.classList.remove('kv-gizle'); clearTimeout(gz); gz = setTimeout(function () { if (!v.paused && ay.hidden) P.classList.add('kv-gizle'); }, 2600); }
    function oynat() { if (!P.classList.contains('acik') && !tamMi()) return;   /* KAPALI PENCERE ÇALMAZ (22.12.2026) */
      if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); goster(); }
    function atla(s) { if (v.duration) v.currentTime = Math.max(0, Math.min(v.duration - 0.1, v.currentTime + s)); goster(); }
    function tamMi() { return (document.fullscreenElement || document.webkitFullscreenElement) === A; }
    function tamEkran() {
      try {
        if (tamMi()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (A.requestFullscreen) A.requestFullscreen(); else if (A.webkitRequestFullscreen) A.webkitRequestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      } catch (e) { }
    }
    function yerYaz() {
      if (!S.devam || !v.currentSrc || !v.duration) return;
      try { var M = JSON.parse(localStorage.getItem(YER) || '{}'); var c = v.currentTime; if (c > 5 && c < v.duration - 5) M[v.currentSrc] = Math.round(c); else delete M[v.currentSrc]; localStorage.setItem(YER, JSON.stringify(M)); } catch (e) { }
    }
    A.addEventListener('click', function (e) {
      var b = e.target.closest('button'); 
      if (!b) { if (e.target === v) { if (!ay.hidden) { ay.hidden = true; return; } oynat(); } return; }
      e.stopPropagation();
      if (b === byk) return oynat();
      var k = b.getAttribute('data-kv');
      if (k === 'oyn') oynat(); else if (k === 'g10') atla(-10); else if (k === 'i10') atla(10);
      else if (k === 'ses') { S.sessiz = v.muted || v.volume === 0 ? 0 : 1; if (!S.sessiz && !(+S.ses)) S.ses = 0.8; ayarYaz(S); uygula(); }
      else if (k === 'hiz') { var L = [0.5, 0.75, 1, 1.25, 1.5, 2], i = L.indexOf(+S.hiz); S.hiz = L[(i + 1) % L.length]; ayarYaz(S); uygula(); }
      else if (k === 'ayar') { ay.hidden = !ay.hidden; akKapa(); goster(); }
      else if (b.classList.contains('kv-ak-bas')) { var ak = b.parentNode, ac = !ak.classList.contains('acik'); akKapa(); ak.classList.toggle('acik', ac); b.setAttribute('aria-expanded', ac ? 'true' : 'false'); }
      else if (k === 'tam') tamEkran();
      else if (b.parentNode && b.parentNode.classList.contains('kv-cipler')) { S[b.parentNode.getAttribute('data-ay')] = +b.getAttribute('data-d'); ayarYaz(S); uygula(); if (P.classList.contains('kv-mini')) akKapa(); }
      else if (b.classList.contains('kv-ay-sw')) { var a = b.getAttribute('data-ay'); S[a] = S[a] ? 0 : 1; ayarYaz(S); uygula(); if (a === 'devam' && !S.devam) try { localStorage.removeItem(YER); } catch (x) { } }
    });
    ilr.addEventListener('input', function () { surukle = true; if (v.duration) { v.currentTime = ilr.value / 1000 * v.duration; } durum(); goster(); });
    ilr.addEventListener('change', function () { surukle = false; });
    sr.addEventListener('input', function () { S.ses = +sr.value; S.sessiz = +sr.value === 0 ? 1 : 0; ayarYaz(S); uygula(); goster(); });
    ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'loadedmetadata'].forEach(function (o) { v.addEventListener(o, durum); });
    v.addEventListener('play', goster); v.addEventListener('pause', function () { goster(); yerYaz(); });
    v.addEventListener('timeupdate', function () { var t = Date.now(); if (t - ysak > 4000) { ysak = t; yerYaz(); } });
    v.addEventListener('ratechange', function () { if (Math.abs(v.playbackRate - (+S.hiz || 1)) > 0.01) { v.playbackRate = +S.hiz || 1; } });
    v.addEventListener('loadedmetadata', function () {
      uygula();
      /* YALNIZ SESLİ ŞARKI (19.12.2026, Geylani: «5. sınıf ilk ünite şarkısı video mu karanlık bi şey çıkıyor»): görüntüsü olmayan
         dosyada (mp3) siyah kutu yerine açık zemin, nota ve başlık */
      var sesli = !v.videoWidth && !v.getAttribute('poster'); P.classList.toggle('kv-sesli', sesli);
      if (sesli) { var b = document.getElementById('videoBaslik'); A.setAttribute('data-baslik', b ? b.textContent.replace(/\s*·\s*s\.\s*\d+\s*$/, '') : ''); }
      if (S.devam) try { var M = JSON.parse(localStorage.getItem(YER) || '{}'), c = M[v.currentSrc]; if (c > 5 && c < v.duration - 5) v.currentTime = c; } catch (e) { }
      /* KAPALI PENCEREDE BAŞLAMA (16.12.2026, Padlet 6/2 s.175 «şarkı kendiliğinden çaldı»): video yüklenirken pencere kapatıldıysa
         yükleme bitince görünmeden çalmaya başlıyordu */
      if (S.oto && P.classList.contains('acik')) { var p = v.play(); if (p && p.catch) p.catch(function () { }); }
      durum(); goster();
    });
    v.addEventListener('emptied', function () { ay.hidden = true; P.classList.remove('kv-sesli'); durum(); });
    A.addEventListener('pointermove', goster); A.addEventListener('pointerdown', goster);
    document.addEventListener('fullscreenchange', function () { tamb.innerHTML = tamMi() ? I.cik : I.tam; P.classList.toggle('kv-tamda', tamMi()); });
    document.addEventListener('webkitfullscreenchange', function () { tamb.innerHTML = tamMi() ? I.cik : I.tam; });
    window.addEventListener('keydown', function (e) {
      if (!P.classList.contains('acik') || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target; if (t && (t.tagName === 'INPUT' && t.type !== 'range' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      var k = e.key, ok = true;
      if (k === ' ' || k === 'k' || k === 'K') oynat();
      else if (k === 'ArrowLeft') atla(-5); else if (k === 'ArrowRight') atla(5);
      else if (k === 'ArrowUp') { S.ses = Math.min(1, (+S.ses || 0) + 0.1); S.sessiz = 0; ayarYaz(S); uygula(); goster(); }
      else if (k === 'ArrowDown') { S.ses = Math.max(0, (+S.ses || 0) - 0.1); ayarYaz(S); uygula(); goster(); }
      else if (k === 'f' || k === 'F') tamEkran();
      else if (k === 'm' || k === 'M') { S.sessiz = S.sessiz ? 0 : 1; ayarYaz(S); uygula(); }
      else ok = false;
      if (ok) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    uygula(); durum();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();

/* KALEM ÜSTTE (30.11.2026) — öğretmen: "kalem ayarları açılınca ipli yer, içindekiler ve flipbook ismi kapansın ve kalem menüsü en
   yukarıya çıksın, sayfa numaraları hiç kıpırdamasın veya yaklaştırma vs": sol menüde ayarlar açıkken üstteki düğmeler gizlenir,
   kalem en üste çıkar; alttaki düğmeler kapalıykenki yerinde kalır (ayarlar sığmazsa kendi içinde kayar). */
(function () {
  if (window.__kkIcte) return;                                    /* KALEM TEK YERDE (08.12.2026): yeni motorda kalem bölümünde */
  var H = document.documentElement, sabit = null, kur = false;
  /* KALEM ÜSTTE 2 (30.11.2026): sabit kalan yer ünite / sayfa çubuğu */
  function ilk() { var y = document.querySelector('header.ust .yan-ilerleme'); if (y && y.offsetHeight) return y; var a = document.querySelector('header.ust .araclar'); if (!a) return null; var k = a.querySelector('#tKalem'); if (!k) return null; var n = k.nextElementSibling; while (n && (n.classList.contains('kk-ayar') || n.offsetHeight === 0)) n = n.nextElementSibling; return n; }
  function ayar() { var a = document.querySelector('header.ust .araclar .kk-ayar.kk-ay-ic'); return a && a.offsetParent !== null && a.getBoundingClientRect().height > 0 ? a : null; }
  function guncelle() {
    if (kur) return; kur = true;
    try {
      var yan = H.classList.contains('yanli'), a = yan ? ayar() : null, n = ilk();
      if (!a) {
        if (H.classList.contains('kk-ay-ust')) { H.classList.remove('kk-ay-ust'); document.querySelectorAll('.kk-ayar.kk-ay-ic').forEach(function (e) { e.style.maxHeight = ''; e.style.marginBottom = ''; }); }
        if (yan && n) sabit = n.getBoundingClientRect().top;
        return;
      }
      if (!n || sabit == null) return;
      H.classList.add('kk-ay-ust');
      a.style.maxHeight = ''; a.style.marginBottom = '';
      var fark = n.getBoundingClientRect().top - sabit, h = a.getBoundingClientRect().height;
      if (fark > 0) a.style.maxHeight = Math.max(80, h - fark) + 'px';
      else if (fark < 0) a.style.marginBottom = (-fark) + 'px';
      var f2 = n.getBoundingClientRect().top - sabit;                 /* kenar payı farkı kaldıysa bir kez daha */
      if (Math.abs(f2) > 0.5) { if (a.style.maxHeight) a.style.maxHeight = (parseFloat(a.style.maxHeight) - f2) + 'px'; else a.style.marginBottom = ((parseFloat(a.style.marginBottom) || 0) - f2) + 'px'; }
    } catch (e) { } finally { kur = false; }
  }
  function bagla() {
    var a = document.querySelector('header.ust .araclar'); if (!a) return false;
    new MutationObserver(function () { requestAnimationFrame(guncelle); }).observe(a, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    new MutationObserver(function () { requestAnimationFrame(guncelle); }).observe(H, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', function () { if (!H.classList.contains('kk-ay-ust')) sabit = null; requestAnimationFrame(guncelle); });
    guncelle(); return true;
  }
  if (!bagla()) { var s = 0, t = setInterval(function () { if (bagla() || ++s > 40) clearInterval(t); }, 250); }
})();

/* KALEM AYARI DERSTE KAPANIR (30.11.2026) — öğretmen: "kalem araçları açıkken ders moduna geçilince popup kapansın" */
(function () {
  if (window.__kkIcte) return;                                    /* KALEM TEK YERDE (08.12.2026): yeni motorda kalem bölümünde */
  var H = document.documentElement, ders = H.classList.contains('ds-ders');
  new MutationObserver(function () {
    var d = H.classList.contains('ds-ders');
    if (d && !ders) {
      var a = document.querySelector('.kk-ayar'), x = a && a.querySelector('[data-kk="ayarx"]');
      if (x && a.getBoundingClientRect().height > 0) try { x.click(); } catch (e) { }
    }
    ders = d;
  }).observe(H, { attributes: true, attributeFilter: ['class'] });
})();

/* KALEM ÜST ÇARPI (30.11.2026) — öğretmen: "çarpı yukarda olsun kalem yazan yerde … kalem popup ı açıkken en sağda yine kırmızı
   dolgulu beyaz bi çarpı olsun": Kalem düğmesinin sağ ucunda ✕ → kalem ayarlarını kapatır (kalem açık kalır) */
(function () {
  if (window.__kkIcte) return;                                    /* KALEM TEK YERDE (08.12.2026): yeni motorda kalem bölümünde */
  function kur() {
    var t = document.querySelector('header.ust #tKalem'); if (!t) return false;
    if (t.querySelector('.kk-ust-x')) return true;
    var x = document.createElement('span');
    x.className = 'kk-ust-x'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Kalem ayarlarını kapat'); x.title = 'Kalem ayarlarını kapat';
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="7" y1="7" x2="17" y2="17"/><line x1="17" y1="7" x2="7" y2="17"/></svg>';
    var dur = function (e) { e.stopPropagation(); e.stopImmediatePropagation(); };
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (ev) { x.addEventListener(ev, dur, true); });
    x.addEventListener('click', function (e) {
      e.preventDefault(); dur(e);
      var k = document.querySelector('.kk-ayar [data-kk="ayarx"]'); if (k) try { k.click(); } catch (h) { }
    }, true);
    t.appendChild(x);
    return true;
  }
  if (!kur()) { var n = 0, z = setInterval(function () { if (kur() || ++n > 40) clearInterval(z); }, 250); }
})();

/* KALEM ARACI AYARI KAPATIR (30.11.2026) — öğretmen: "kalemde çarpıya basınca popup kaybolsun": şeritte araç seçilince açık kalem
   ayarları kutusu kapanır (kalem açık kalır) */
(function () {
  if (window.__kkIcte) return;                                    /* KALEM TEK YERDE (08.12.2026): yeni motorda kalem bölümünde */
  var KALIR = /^(tut|geri|ileri)$/;   /* KALEM KÜÇÜLÜNCE AYAR KAPANIR (30.11.2026): şeridi küçültmek de kapatır */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.kk-serit [data-kk]') : null;
    if (!b || KALIR.test(b.getAttribute('data-kk') || '')) return;
    setTimeout(function () {
      var a = document.querySelector('.kk-ayar'), x = a && a.querySelector('[data-kk="ayarx"]');
      if (x && !a.hidden && a.getBoundingClientRect().height > 0) try { x.click(); } catch (h) { }
    }, 0);
  }, true);
})();

/* SAYFA KUTUSU (30.11.2026) — öğretmen: "bir sayfaya gitmek için kullandığımız rakam girdiğimiz kutu biraz daha belirgin ve daha
   büyük olsun, oradaki rakam sayfa değiştirince güncellensin … hangi sayfadaysam o sayfa yazsın, indirme butonu da pasif olsun".
   Kutu hep bulunulan sayfayı gösterir (yazarken dokunulmaz); dokununca rakam seçilir, yenisi üstüne yazılır; vazgeçilirse
   yine bulunulan sayfa. Yanındaki düğme Enter'ın yaptığını yapar (dokunmatik tahta). «İndir» düğmesi pasif. */
(function () {
  function kur() {
    var g = document.getElementById('gitInput'); if (!g || g._sk) return; g._sk = 1;
    var et = document.getElementById('sayfaEt');
    function simdi() {                                                /* bulunulan sayfa: sayfa etiketindeki numara (iki sayfalıysa son yazılan, yoksa ilki) */
      var txt = et ? String(et.textContent || '') : '', N = /\//.test(txt) ? (txt.match(/\d+/) || []).slice(0, 1) : (txt.match(/\d+/g) || []);
      if (N.length) return g._son != null && N.indexOf(String(g._son)) >= 0 ? String(g._son) : N[0];
      try { var s = new URLSearchParams(location.search).get('s'); if (/^\d+$/.test(s || '')) return s; } catch (e) { }
      return '';
    }
    function yaz() {                                                  /* yazılmakta olan rakama dokunulmaz; odak kutuda olsa da sayfa değişince güncellenir */
      var od = document.activeElement === g; if (od && g._yaz) return;
      var v = simdi(); if (g.value !== v) g.value = v; g.placeholder = v || 'sayfa';
      if (od) { try { g.select(); } catch (e) { } }
    }
    g.setAttribute('autocomplete', 'off'); g.setAttribute('enterkeyhint', 'go'); g.setAttribute('aria-label', 'Sayfaya git: sayfa numarası');
    function sec() { if (g._yaz || document.activeElement !== g) return; try { g.select(); } catch (e) { } }
    g.addEventListener('input', function () { g._yaz = 1; });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var n = parseInt(g.value, 10); g._son = isNaN(n) ? null : n; g._yaz = 0; } }, true);
    g.addEventListener('focus', function () { setTimeout(sec, 0); });
    g.addEventListener('click', function () { sec(); setTimeout(sec, 0); setTimeout(sec, 60); });   /* dokunuş imleci koymasın: rakamın tamamı seçili, yenisi üstüne yazılır */
    document.addEventListener('pointerdown', function (e) {             /* kutunun dışına dokunuldu: yazmaktan vazgeçildi */
      if (document.activeElement !== g || !e.target || !e.target.closest || e.target.closest('.git')) return;
      try { g.blur(); } catch (x) { }
    }, true);
    g.addEventListener('blur', function () { g._yaz = 0; setTimeout(yaz, 60); setTimeout(yaz, 700); });
    if (et && window.MutationObserver) new MutationObserver(function () { yaz(); }).observe(et, { childList: true, characterData: true, subtree: true });
    window.addEventListener('popstate', yaz);
    if (g.parentNode && !g.parentNode.querySelector('.git-tus')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'git-tus'; b.title = 'Bu sayfaya git'; b.setAttribute('aria-label', 'Yazılan sayfaya git');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var ev; try { ev = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }); } catch (x) { return; }
        g.dispatchEvent(ev); try { g.blur(); } catch (x) { }
      });
      if (g.nextSibling) g.parentNode.insertBefore(b, g.nextSibling); else g.parentNode.appendChild(b);
    }
    yaz(); setTimeout(yaz, 800); setTimeout(yaz, 2500);
    var bi = document.getElementById('tIndir');                        /* İNDİR PASİF */
    if (bi) { bi.disabled = true; bi.setAttribute('aria-disabled', 'true'); bi.setAttribute('tabindex', '-1'); bi.classList.add('pasif'); bi.title = 'İndirme kapalı'; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();

/* MOBİL MENÜ BAŞ (10.12.2026) */
/* ============================================================
   MOBİL MENÜ (10.12.2026) — öğretmen: «Flipbookların menüsünü mobil için elden geçir, taşıyorlar daha kompakt
   ve akordiyon sistemi kullanabilirsin».
   Telefonda (dar ya da yatay-alçak ekran: kitapyan.js «genis» değilse) html'e «mobil» sınıfı konur:
     · üst çubuk: kitap adı · İçindekiler · Ders · Menü (≡)
     · Menü → çekmece, iki akordiyon bölümü: «Araçlar» (bütün araç düğmeleri, yazılı) ve
       «Ünite ve sayfa» (ünite düğmeleri, sayfaya git); biri açılınca öbürü kapanır
     · alt çubuk tek sıra: sayfa · kaydıraç · ileri / geri
   Düğmeler taşınır, kopyalanmaz (dinleyicileri yerinde); geniş ekrana dönünce eski yerlerine gider.
   Sonradan eklenen düğmeler (Ders, Kalem, Basit mod…) .araclar'a girdiği için çekmecede kendiliğinden görünür.
   ============================================================ */
(function () {
  'use strict';
  var H = document.documentElement;
  var SORGU = '(min-width: 760px) and (min-height: 521px)';
  var IK = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    kapat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arac: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    gez: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h6.5a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-6.5a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2H20z"/></svg>',
    ok: '<svg class="mm-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };
  var ANAHTAR = 'kitap_mmBolum';
  var M = null;                     /* kurulunca: {ust, araclar, cek, ort, hizli, dugme, yer:{}} */

  function yerTut(el) { return { el: el, anne: el.parentNode, komsu: el.nextSibling }; }
  function geriKoy(k) {
    if (!k || !k.el || !k.anne) return;
    if (k.el.parentNode === k.anne) return;
    if (k.komsu && k.komsu.parentNode === k.anne) k.anne.insertBefore(k.el, k.komsu); else k.anne.appendChild(k.el);
  }
  function bolum(ad, baslik, ik) {
    var s = document.createElement('section'); s.className = 'mm-bolum'; s.dataset.b = ad;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mm-bas'; b.setAttribute('aria-expanded', 'false');
    b.innerHTML = ik + '<span>' + baslik + '</span>' + IK.ok;
    var g = document.createElement('div'); g.className = 'mm-govde';
    s.appendChild(b); s.appendChild(g);
    b.addEventListener('click', function () { bolumAc(s.classList.contains('acik') ? null : ad, true); });
    return s;
  }
  function bolumAc(ad, kaydet) {
    if (!M) return;
    [].forEach.call(M.cek.querySelectorAll('.mm-bolum'), function (s) {
      var a = s.dataset.b === ad; s.classList.toggle('acik', a);
      s.querySelector('.mm-bas').setAttribute('aria-expanded', a ? 'true' : 'false');
    });
    if (kaydet) { try { localStorage.setItem(ANAHTAR, ad || ''); } catch (e) { } }
  }
  function cekmece(ac) {
    if (!M) return;
    H.classList.toggle('mm-acik', !!ac);
    M.dugme.setAttribute('aria-expanded', ac ? 'true' : 'false');
    M.dugme.innerHTML = (ac ? IK.kapat : IK.menu) + '<span>Menü</span>';
    if (ac) {
      var son = null; try { son = localStorage.getItem(ANAHTAR); } catch (e) { }
      if (son === null) son = 'arac';
      bolumAc(son || null, false);
      M.cek.scrollTop = 0;
    }
  }
  /* EKRANI ÇEVİR (21.12.2026) — öğretmen: «telefonu çevirme özelliğinden bağımsız olarak yatay veya dikey kullanabilelim».
     Telefonda düğme: tam ekrana geçip ekranı yatay / dikey kilitler (Screen Orientation API; Android Chrome, Samsung İnternet…).
     iPhone / iPad tarayıcıları kilidi desteklemediği için orada düğme yok. Tam ekrandan çıkınca kilit de kalkar. */
  function donVar() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return false;
    var el = document.documentElement;
    return !!(window.screen && screen.orientation && screen.orientation.lock && (el.requestFullscreen || el.webkitRequestFullscreen));
  }
  function donYatayMi() {
    try { if (screen.orientation && screen.orientation.type) return screen.orientation.type.indexOf('landscape') === 0; } catch (e) { }
    return window.innerWidth > window.innerHeight;
  }
  function donBilgi(t) {
    var b = document.querySelector('.mm-don-bilgi');
    if (!b) { b = document.createElement('div'); b.className = 'mm-don-bilgi'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.textContent = t; b.classList.add('gor'); clearTimeout(b._z); b._z = setTimeout(function () { b.classList.remove('gor'); }, 3200);
  }
  function donKur(ust) {
    if (!donVar()) return;
    var d = document.createElement('button'); d.type = 'button'; d.className = 'tus mm-don';
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7.5" y="3" width="9" height="15" rx="1.8" transform="rotate(-90 12 12)"/><path d="M4.5 8.5a8 8 0 0 1 6-5.2"/><path d="M8.6 2.2l1.9 1.1-1.1 1.9"/><path d="M19.5 15.5a8 8 0 0 1-6 5.2"/><path d="M15.4 21.8l-1.9-1.1 1.1-1.9"/></svg><span>Çevir</span>';
    function yazi() { var y = donYatayMi(); d.title = y ? 'Dikey kullan' : 'Yatay kullan'; d.setAttribute('aria-label', d.title); }
    yazi();
    window.addEventListener('resize', yazi);
    d.addEventListener('click', function () {
      var hedef = donYatayMi() ? 'portrait' : 'landscape', el = document.documentElement, tam = document.fullscreenElement || document.webkitFullscreenElement;
      var gir = tam ? Promise.resolve() : Promise.resolve((el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }));
      gir.then(function () { return screen.orientation.lock(hedef); })
        .then(function () { setTimeout(function () { yazi(); try { window.dispatchEvent(new Event('resize')); } catch (e) { } }, 300); })
        .catch(function () { donBilgi('Bu tarayıcı ekranı çeviremiyor. Telefonun «otomatik döndür» ayarını açıp telefonu çevirin.'); });
    });
    ust.appendChild(d);
  }
  function kur() {
    var ust = document.querySelector('.ust'), araclar = ust && ust.querySelector('.araclar');
    if (!ust || !araclar) return false;
    var hizli = document.createElement('div'); hizli.className = 'mm-hizli';
    var dugme = document.createElement('button'); dugme.type = 'button'; dugme.className = 'tus mm-dugme';
    dugme.setAttribute('aria-label', 'Menü'); dugme.title = 'Menü'; dugme.setAttribute('aria-expanded', 'false');
    dugme.innerHTML = IK.menu + '<span>Menü</span>';
    var cek = document.createElement('div'); cek.className = 'mm-cekmece'; cek.setAttribute('role', 'dialog'); cek.setAttribute('aria-label', 'Menü');
    cek.appendChild(bolum('arac', 'Araçlar', IK.arac));
    cek.appendChild(bolum('gez', 'Ünite ve sayfa', IK.gez));
    var ort = document.createElement('div'); ort.className = 'mm-ort';
    ust.appendChild(hizli); donKur(ust); ust.appendChild(dugme); ust.appendChild(cek);
    document.body.appendChild(ort);
    M = { ust: ust, araclar: araclar, cek: cek, ort: ort, hizli: hizli, dugme: dugme, yer: {} };
    dugme.addEventListener('click', function () { cekmece(!H.classList.contains('mm-acik')); });
    ort.addEventListener('click', function () { cekmece(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && H.classList.contains('mm-acik')) cekmece(false); });
    /* araç seçilince çekmece kapansın (yakınlaştırma ± açık kalır) */
    cek.addEventListener('click', function (e) {
      var b = e.target.closest('.tus, .kz-uniteler button, .git-tus');
      if (!b || b.classList.contains('mm-dugme') || b.closest('.yan-zoom')) return;
      setTimeout(function () { cekmece(false); }, 60);
    });
    var git = document.getElementById('gitInput');
    if (git) git.addEventListener('keydown', function (e) { if (e.key === 'Enter') setTimeout(function () { cekmece(false); }, 60); });
    return true;
  }
  /* taşınacaklar: [seçici, hedef] — hedef: 'hizli' | 'arac' | 'gez' */
  var TASI = [['#tIcindekiler', 'hizli'], ['#tDers', 'hizli'], ['.araclar', 'arac'], ['.kz-uniteler', 'gez'], ['.git', 'gez']];
  function govde(ad) { return M.cek.querySelector('.mm-bolum[data-b="' + ad + '"] .mm-govde'); }
  function yerlestir() {
    if (!M) return;
    var mob = H.classList.contains('mobil');
    TASI.forEach(function (t) {
      var el = t[0] === '.araclar' ? M.araclar : document.querySelector(t[0]);
      if (!el) return;
      var hedef = t[1] === 'hizli' ? M.hizli : govde(t[1]);
      if (mob) {
        if (el.parentNode === hedef) return;
        if (!M.yer[t[0]] || (el.parentNode !== M.yer[t[0]].anne)) M.yer[t[0]] = yerTut(el);   /* şimdiki (geniş) yeri */
        hedef.appendChild(el);
      } else if (el.parentNode === hedef) {
        geriKoy(M.yer[t[0]]);
      }
    });
    /* yazısı olmayan araç düğmesine (Kalem gibi) kısa ad */
    if (mob) [].forEach.call(M.araclar.querySelectorAll('.tus'), function (b) {
      /* «KALEM KALEM» (21.12.2026): kısa ad konduktan sonra düğmeye kendi yazısı geldiyse kısa ad kalkar */
      var et0 = b.querySelector('.mm-et');
      if (et0 && [].some.call(b.children, function (c) { return c !== et0 && c.tagName === 'SPAN' && !c.classList.contains('kk-ust-x') && c.textContent.trim(); })) { et0.parentNode.removeChild(et0); return; }
      if (b.querySelector('.mm-et') || [].some.call(b.children, function (c) { return c.tagName === 'SPAN' && !c.classList.contains('kk-ust-x') && c.textContent.trim(); })) return;
      var t = (b.getAttribute('aria-label') || b.getAttribute('title') || '').replace(/\s*\([^)]*\)\s*$/, '').split(/[—\-:,\/]/)[0].trim();
      if (!t) return;
      var s = document.createElement('span'); s.className = 'mm-et'; s.textContent = t.length > 18 ? t.slice(0, 17) + '…' : t; b.appendChild(s);
    });
    /* «Ünite ve sayfa» boşsa bölüm görünmesin */
    var g = govde('gez'); g.parentNode.hidden = !g.children.length;
  }
  function uygula(genis) {
    H.classList.toggle('mobil', !genis);
    if (genis) cekmece(false);
    yerlestir();
    /* YATAY TELEFON (21.12.2026): çubuklar yer değiştirince kitap yeniden ölçülsün (açılışta küçük kalıyordu) */
    requestAnimationFrame(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) { } });
  }
  function basla() {
    if (!kur()) return;
    var mq = window.matchMedia(SORGU);
    uygula(mq.matches);
    var d = function (e) { uygula(e.matches); };
    if (mq.addEventListener) mq.addEventListener('change', d); else mq.addListener(d);
    /* sonradan gelen parçalar (ünite düğmeleri, Ders düğmesi): yerine otursun */
    if (window.MutationObserver) {
      var bek = 0;
      new MutationObserver(function () {
        if (bek || !H.classList.contains('mobil')) return;
        bek = requestAnimationFrame(function () { bek = 0; yerlestir(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(basla, 0); });
  else setTimeout(basla, 0);
})();
/* MOBİL MENÜ SON */

/* ÜST ARAÇLAR BAŞ (11.12.2026) */
/* ============================================================
   ÜST ARAÇLAR (11.12.2026) — öğretmen: «sol menüden ileri geri tuşunu kaldıralım, kitabın üstüne bazı araçları alalım:
   tam ekran, düğmeler, ipli sayfaya git, indir, hata bildir». Biçim kitapyan.css'te.
   Düğmeler TAŞINIR (dinleyicileri yerinde); telefonda (html.mobil) .araclar'daki eski yerine döner ki mobil menü
   çekmecesi onları eskisi gibi göstersin. Sonradan gelen düğme (Hata bildir) gelince şeride alınır.
   ============================================================ */
(function () {
  'use strict';
  var H = document.documentElement;
  /* 11.12.2026 01:09 — öğretmen: «yukarı eklediklerimizi sol tarafa alalım, kitap küçük kalmış»: üst şerit kaldırıldı,
     düğmeler sol menüde (menü artık kendiliğinden daraldığı için kalabalık değil). Liste boş: hiçbir düğme taşınmaz. */
  var SIRA = [];
  var T0 = Date.now(), S = null, A = null, yer = {}, altYer = null, bek = 0;
  function serit() {
    if (S) return S;
    S = document.createElement('div'); S.className = 'ua-serit'; S.setAttribute('role', 'toolbar'); S.setAttribute('aria-label', 'Araçlar');
    document.body.appendChild(S); return S;
  }
  function altSerit() {
    if (A) return A;
    A = document.createElement('div'); A.className = 'ua-alt'; A.setAttribute('aria-label', 'Sayfa çubuğu');
    document.body.appendChild(A); return A;
  }
  /* SAYFA ÇUBUĞU KİTABIN ALTINDA (11.12.2026): sayaç + kaydıraç kutusu (.kz-alt) geniş ekranda alt şeride */
  function altYerles(g) {
    var se = document.getElementById('sayfaEt'), k = se && se.closest('.kz-alt'), a = altSerit();
    if (!k && a.firstElementChild) k = a.firstElementChild;
    if (!k) return false;
    if (g) {
      /* ilk / son uç düğmeleri (uygulama.js «HIZLI UÇLAR») .yan-ilerleme içinde kurulur: önce onlar gelsin */
      if (k.parentNode !== a && !k.querySelector('.kz-uc') && Date.now() - T0 < 6000) { setTimeout(zamanla, 300); return H.classList.contains('ua-alt-var'); }
      if (k.parentNode !== a) { altYer = { anne: k.parentNode, komsu: k.nextSibling }; a.appendChild(k); }
    } else if (k.parentNode === a && altYer && altYer.anne && altYer.anne.isConnected) {
      if (altYer.komsu && altYer.komsu.parentNode === altYer.anne) altYer.anne.insertBefore(k, altYer.komsu); else altYer.anne.appendChild(k);
    }
    return g;
  }
  /* SAYFAYA GİT ÇUBUKTA (16.12.2026) — öğretmen: «sayfaya gitme kısmı ilerleme çubuğunda olsun sol açılır menü değil» */
  var gitYer = null;
  function gitYerles(g) {
    var gt = document.querySelector('.git'), a = A; if (!gt || !a) return;
    if (g) { if (gt.parentNode !== a) { gitYer = { anne: gt.parentNode, komsu: gt.nextSibling }; a.appendChild(gt); } }
    else if (gt.parentNode === a && gitYer && gitYer.anne && gitYer.anne.isConnected) {
      if (gitYer.komsu && gitYer.komsu.parentNode === gitYer.anne) gitYer.anne.insertBefore(gt, gitYer.komsu); else gitYer.anne.appendChild(gt);
    }
  }
  function genis() { return H.classList.contains('yanli') && !H.classList.contains('mobil'); }
  function yerles() {
    bek = 0;
    var ar = document.querySelector('.ust .araclar'); if (!ar) return;
    var g = genis(), s = serit(), L = [];
    SIRA.forEach(function (id) { var b = document.getElementById(id); if (b) L.push(b); });
    if (g) {
      L.forEach(function (b) { if (b.parentNode !== s) yer[b.id] = { anne: b.parentNode, komsu: b.nextSibling }; });
      /* istenen dizi: düğmeler, Hata bildir'den önce ayırıcı — yalnız farklıysa yeniden diz (gözlemci döngüye girmesin) */
      var D = [];
      L.forEach(function (b) {
        if (b.id === 'tHataBildir' && D.length) { var a = s.querySelector('.ua-ayir'); if (!a) { a = document.createElement('i'); a.className = 'ua-ayir'; } D.push(a); }
        D.push(b);
      });
      var ayni = s.children.length === D.length && D.every(function (e, i) { return s.children[i] === e; });
      if (!ayni) { var es = s.querySelector('.ua-ayir'); if (es && D.indexOf(es) < 0) es.remove(); D.forEach(function (e) { s.appendChild(e); }); }
    } else {
      L.forEach(function (b) {
        if (b.parentNode !== s) return;
        var k = yer[b.id];
        if (k && k.anne && k.anne !== s && k.anne.isConnected) { if (k.komsu && k.komsu.parentNode === k.anne) k.anne.insertBefore(b, k.komsu); else k.anne.appendChild(b); }
        else ar.appendChild(b);
      });
    }
    kalemOk(); modDugme();
    var kb = document.getElementById('tKalem');      /* sol menüde Kalem'in de yazısı olsun */
    if (kb && !kb.querySelector('.yan-et')) { var ks = document.createElement('span'); ks.className = 'yan-et'; ks.textContent = 'Kalem'; var xx = kb.querySelector('.kk-ust-x'); if (xx) kb.insertBefore(ks, xx); else kb.appendChild(ks); }
    if (g) otoKur();
    if (H.classList.contains('kk-ay-ust') && g && H.classList.contains('dar')) gecAc();
    else if (!H.classList.contains('kk-ay-ust') && H.classList.contains('yan-gecici') && !ustte && !kz) sonra(300);
    if (!g && H.classList.contains('yan-gecici')) { H.classList.remove('yan-gecici'); H.classList.add('dar'); }
    var av = altYerles(g), v = g && L.length > 0, degisti = false;
    gitYerles(av);
    if (av) cizgiKur();
    if (H.classList.contains('ua-alt-var') !== av) { H.classList.toggle('ua-alt-var', av); degisti = true; }
    if (H.classList.contains('ua-var') !== v) { H.classList.toggle('ua-var', v); degisti = true; }
    if (degisti) setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 0);   /* kitap yeni sahne boyuna otursun */
  }
  /* KALEM ✕ (11.12.2026) — öğretmen: «menüden kalemi kapatınca ekranda kalem popup'ı kapansın»:
     sol menüdeki kırmızı ✕ artık yalnız ayarları değil kalemi de kapatır (yüzen kalem şeridi kalmaz) */
  document.addEventListener('click', function (e) {
    var x = e.target && e.target.closest ? e.target.closest('#tKalem .kk-ust-x') : null;
    if (!x) return;
    setTimeout(function () {
      var b = document.querySelector('[data-kk="bitti"]');
      if (H.classList.contains('kk-acik') && b) b.click();
    }, 0);
  }, true);
  /* OTOMATİK DARALAN SOL MENÜ (11.12.2026) — biçim kitapyan.css'te («yan-gecici»). Sabitleme: localStorage kitap_yanSabit */
  var SABIT = 'kitap_yanSabit', benim = false, kz = 0, ustte = false;
  function sabitMi() { try { return localStorage.getItem(SABIT) === '1'; } catch (e) { return false; } }
  function sabitYaz(v) { try { localStorage.setItem(SABIT, v ? '1' : '0'); localStorage.setItem('kitap_yanDar', v ? '0' : '1'); } catch (e) { } }
  function dugmeYazi(t) { var d = document.querySelector('.yan-kapat'); if (d && d.lastChild) d.lastChild.textContent = t; }
  function gecAc() {
    if (!genis() || !H.classList.contains('dar')) return;
    clearTimeout(kz); benim = true; H.classList.add('yan-gecici'); H.classList.remove('dar'); dugmeYazi('Açık tut');
  }
  function gecKapat() {
    clearTimeout(kz); kz = 0;
    if (!H.classList.contains('yan-gecici') || H.classList.contains('kk-ay-ust')) return;
    benim = true; H.classList.remove('yan-gecici'); H.classList.add('dar'); dugmeYazi('Daralt');
  }
  function sonra(ms) { clearTimeout(kz); kz = setTimeout(gecKapat, ms); }
  function otoKur() {
    var ust = document.querySelector('.ust'); if (!ust || ust.dataset.oto) return; ust.dataset.oto = '1';
    if (genis() && !sabitMi() && !H.classList.contains('dar')) { benim = true; H.classList.add('dar'); try { localStorage.setItem('kitap_yanDar', '1'); } catch (e) { } window.dispatchEvent(new Event('resize')); }
    ust.addEventListener('pointerenter', function (e) { ustte = true; if (e.pointerType !== 'touch') gecAc(); });
    ust.addEventListener('pointerleave', function (e) { ustte = false; if (e.pointerType !== 'touch') sonra(380); });
    /* dokunmatik: menünün boş yerine / kitap adına dokununca açılır; bir araç seçilince ya da dışarı dokununca kapanır */
    ust.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch' || !genis()) return;
      if (H.classList.contains('dar') && !e.target.closest('button, a, input, .kz-cubuk')) gecAc();
    });
    ust.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.tus, .kz-uniteler button, .git-tus');
      if (!b || !H.classList.contains('yan-gecici') || b.id === 'tKalem' || b.closest('.yan-zoom')) return;
      if (!ustte) sonra(250);
    });
    document.addEventListener('pointerdown', function (e) {
      if (H.classList.contains('yan-gecici') && !e.target.closest('.ust, .kk-serit, [class*="panel"], [role="dialog"]')) gecKapat();
    }, true);
    /* «Açık tut» / «Daralt» düğmesi */
    document.addEventListener('click', function (e) {
      var d = e.target.closest && e.target.closest('.yan-kapat'); if (!d || !genis()) return;
      if (H.classList.contains('yan-gecici')) {               /* açık tut: sabitle */
        e.stopPropagation(); e.preventDefault(); clearTimeout(kz);
        benim = true; H.classList.remove('yan-gecici'); H.classList.remove('dar'); dugmeYazi('Daralt'); sabitYaz(true);
        window.dispatchEvent(new Event('resize'));
      } else if (!H.classList.contains('dar')) sabitYaz(false);   /* sabitken Daralt → otomatiğe dön (kitapyan daraltır) */
    }, true);
  }
  /* SAYFA ÇİZGİSİ GELİŞTİ (11.12.2026): ünite bölgeleri, ders çentikleri, işaretler (ipli sayfa, ünite sonu değerlendirme,
     sözlük), uçlarda sayfa numaraları, fare tekerleğiyle sayfa sayfa. Yerler kaydıracın gerçek boyundan hesaplanır. */
  var RENK = ['#16A085', '#E3A02A', '#E5484D', '#7C3AED', '#2563EB', '#0E7490'];
  var IK_IP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.5h10v19l-5-4.2-5 4.2z" fill="#E5484D" stroke="#B4232A" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var IK_DEG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#0E7C66" stroke-width="2"/><path d="M7.6 12.4l3 3 5.8-6.2" fill="none" stroke="#0E7C66" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var IK_SOZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" fill="#fff" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" fill="none" stroke="#475569" stroke-width="1.8"/></svg>';
  var CZ = null;
  function veri() { return window.KITAP_VERI || window.KITAP6 || null; }
  function konum(i) {                 /* kaydıraç değeri → iz kutusu içinde x (px) */
    var inp = CZ.inp, mn = +inp.min || 1, mx = +inp.max || 1, w = CZ.iz.clientWidth, th = 32;
    var p = mx > mn ? (i - mn) / (mx - mn) : 0; if (CZ.rtl) p = 1 - p;
    return th / 2 + p * Math.max(0, w - th);
  }
  function git(i) { var inp = CZ.inp; inp.value = i; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
  function cizgiKur() {
    var inp = document.getElementById('kaydiracInput'), V = veri();
    if (!inp || !V || !inp.closest('.ua-alt')) return;
    if (!CZ) {
      var iz = document.createElement('div'); iz.className = 'ua-iz';
      inp.parentNode.insertBefore(iz, inp); iz.appendChild(inp);
      var b = document.createElement('div'); b.className = 'ua-bolgeler'; iz.appendChild(b);
      var s = document.createElement('div'); s.className = 'ua-isaretler'; iz.appendChild(s);
      var rtl = (inp.getAttribute('dir') || getComputedStyle(inp).direction) === 'rtl', F = +V.fark || 0;
      var sonNo = +V.sonBasili || 0;
      var nIlk = document.createElement('span'); nIlk.className = 'ua-uc-no'; nIlk.textContent = '1'; nIlk.title = 'İlk sayfa';
      var nSon = document.createElement('span'); nSon.className = 'ua-uc-no'; nSon.textContent = sonNo ? String(sonNo) : ''; nSon.title = 'Son sayfa';
      if (rtl) { iz.parentNode.insertBefore(nSon, iz); iz.parentNode.insertBefore(nIlk, iz.nextSibling); }
      else { iz.parentNode.insertBefore(nIlk, iz); iz.parentNode.insertBefore(nSon, iz.nextSibling); }
      CZ = { inp: inp, iz: iz, b: b, s: s, rtl: rtl, F: F, V: V };
      /* tekerlek: sayfa sayfa */
      var tk = 0;
      CZ.iz.parentNode.parentNode.addEventListener('wheel', function (e) {
        e.preventDefault(); if (Date.now() - tk < 220) return; tk = Date.now();
        var d = (e.deltaY || e.deltaX) > 0 ? 1 : -1, h = document.querySelector('.kz-dugmeler ' + (d > 0 ? '.kz-ileri' : '.kz-geri'));
        if (h && !h.disabled) h.click();
      }, { passive: false });
      window.addEventListener('resize', function () { setTimeout(cizgiCiz, 60); });
      try { new MutationObserver(function () { setTimeout(cizgiCiz, 0); }).observe(H, { attributes: true, attributeFilter: ['data-ip'] }); } catch (e) { }
      inp.addEventListener('input', bolgeIsaretle);
      /* ÇUBUK BÜYÜR (16.12.2026) — öğretmen: «ilerleme menüsünde ilerleyince biraz büyüsün»: tutunca / sürükleyince büyür, bırakınca küçülür */
      (function () {
        var al = inp.closest('.ua-alt'), tut = false, zb = 0;
        function buyu(a) { clearTimeout(zb); if (a) al.classList.add('ua-buyuk'); else zb = setTimeout(function () { al.classList.remove('ua-buyuk'); }, 500); }
        inp.addEventListener('pointerdown', function () { tut = true; buyu(true); });
        ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () { if (tut) { tut = false; buyu(false); } }, true); });
        inp.addEventListener('input', function () { if (!tut) { buyu(true); buyu(false); } });
      })();
      try { new MutationObserver(bolgeIsaretle).observe(document.getElementById('sayfaEt'), { childList: true, characterData: true, subtree: true }); } catch (e) { }
      setTimeout(cizgiCiz, 0); setTimeout(cizgiCiz, 600);     /* yalnız kurulunca; sonra boyut / ip değişince */
    }
  }
  function bolgeIsaretle() {
    if (!CZ) return; var v = +CZ.inp.value - CZ.F;
    var r = '';
    [].forEach.call(CZ.b.children, function (e) { var a = v >= +e.dataset.bas && v <= +e.dataset.son; e.classList.toggle('acik', a); if (a) r = e.style.getPropertyValue('--r'); });
    /* ÇUBUK ÜNİTE RENGİNDE (16.12.2026) — öğretmen: «2. üniteye geçildiğinde renk turuncuysa ilerleme çubuğu turuncuya dönüşsün» */
    var al = CZ.iz.closest('.ua-alt') || CZ.iz;
    if (r) al.style.setProperty('--ua-r', r); else al.style.removeProperty('--ua-r');
  }
  function cizgiCiz() {
    if (!CZ || !CZ.iz.isConnected || !CZ.iz.clientWidth) return;
    var V = CZ.V, F = CZ.F, b = CZ.b, s = CZ.s, ri = 0;
    b.innerHTML = ''; s.innerHTML = '';
    (V.uniteler || []).forEach(function (u) {
      if (!u || !(u.bas >= 1)) return;
      var soz = /s[öo]zl[üu]k/i.test(u.ad || '');
      if (!u.no && !soz) return;
      var x1 = konum(u.bas + F), x2 = konum(u.son + F + 1), sol = Math.min(x1, x2), en = Math.abs(x2 - x1);
      var e = document.createElement('button'); e.type = 'button'; e.className = 'ua-bolge';
      var r = u.no ? RENK[(ri++) % RENK.length] : '#64748B';
      e.style.setProperty('--r', r); e.style.left = sol + 'px'; e.style.width = Math.max(4, en - 2) + 'px';
      var ad = u.no ? u.no + '. Ünite · ' + u.ad : 'Sözlük';
      e.textContent = en > 150 ? ad : (u.no ? u.no + '. Ünite' : 'Sözlük'); if (en < 34) e.classList.add('dar');
      e.title = ad + ' (s. ' + u.bas + '–' + u.son + ')'; e.dataset.bas = u.bas; e.dataset.son = u.son;
      e.addEventListener('click', function () { git(u.bas + F); });
      b.appendChild(e);
    });
    /* ders başları: ince çentik */
    var IC = window.KITAP_ICINDEKILER;
    ((IC && IC.konular) || []).forEach(function (k) {
      if (!/Ders/i.test(k.ad || '') || !(k.s >= 1)) return;
      var c = document.createElement('i'); c.className = 'ua-cent'; c.style.left = konum(k.s + F) + 'px'; c.title = k.ad + ' (s. ' + k.s + ')';
      s.appendChild(c);
    });
    function isaret(i, ik, ad, fn) {
      var e = document.createElement('button'); e.type = 'button'; e.className = 'ua-isaret'; e.innerHTML = ik; e.title = ad; e.setAttribute('aria-label', ad);
      e.style.left = konum(i) + 'px'; e.addEventListener('click', fn); s.appendChild(e);
    }
    (V.kaynak || []).forEach(function (k) {
      if (k && /Ünite Sonu Değerlendirme/i.test(k.ad || '') && k.s >= 1) isaret(k.s + F, IK_DEG, k.ad + ' (s. ' + k.s + ')', function () { git(k.s + F); });
    });
    (V.uniteler || []).forEach(function (u) {
      if (false && u && !u.no && /s[öo]zl[üu]k/i.test(u.ad || '') && u.bas >= 1) isaret(u.bas + F, IK_SOZ,   /* SÖZLÜK İŞARETİ YOK (16.12.2026, öğretmen: «ilerleme çubuğunda aşağıdaki sözlük ikonu olmasın») */ 'Sözlük (s. ' + u.bas + ')', function () { git(u.bas + F); });
    });
    var ip = +H.getAttribute('data-ip');
    if (ip >= 1) isaret(ip, IK_IP, 'Ayraç (kaldığım yer)', function () { var t = document.getElementById('tIpGit'); if (t) t.click(); else git(ip); });
    bolgeIsaretle();
  }
  /* ŞERİT KÜÇÜLT = YÜZEN İMLEÇ (11.12.2026) — öğretmen: «daraltınca kalem popup yüzme moduna geçmeli ve yazmamalı»:
     küçült düğmesi motorun kendi işini yapar (küçük yuvarlak şerit + imleç); kalemi kapatmaz */
  /* KALEM İKİ ADIM (11.12.2026) — öğretmen: «ilk dokunuşta popup açılmalı, soldaki kaleme ikinci basınca menü açılmalı»:
     kalem kapalıyken sol menüdeki Kalem yalnız şeridi açar (ayarlar kapalı); altında aşağı ok belirir;
     ikinci basış (ya da ok) kalem ayarlarını açar */
  var kkOnce = null;
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#tKalem') : null;
    kkOnce = (t && !e.target.closest('.kk-ust-x')) ? H.classList.contains('kk-acik') : null;
  }, true);
  document.addEventListener('click', function (e) {
    var o = kkOnce; kkOnce = null;
    if (o !== false || !H.classList.contains('kk-acik')) return;
    var x = document.querySelector('.kk-ayar [data-kk="ayarx"]');
    if (x) x.click();
  }, false);
  function kalemOk() {
    var kb = document.getElementById('tKalem');
    if (!kb || kb.querySelector('.ua-kk-ok')) return;
    var s = document.createElement('span');
    s.className = 'ua-kk-ok'; s.setAttribute('aria-hidden', 'true'); s.title = 'Kalem ayarları';
    s.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>';
    kb.appendChild(s);
  }
  /* MOD DÜĞMESİ (11.12.2026) — öğretmen: «basit mod ve sunum modunu basınca birbirine dönüşen tuşa çevirelim, tıklayınca bir popup
     çıksın, öz açıklama ve animasyonlu olsun, farkı kitabı daha kullanmadan anlayabilsinler»: tBasit (motor) o anki modu yazar;
     basınca iki modu yan yana gösteren pencere açılır, «Bu moda geç» motorun kendi işini yapar (seçim + yenileme) */
  var modGec = false;
  var IK_SUNUM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 9h6M7 12h4"/></svg>';
  var IK_BASIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14.5 3v4.5H19"/><path d="M9.2 11.5h6.4M9.2 14.6h6.4M9.2 17.7h4"/></svg>';   /* sade sayfa (24.12.2026: içi çizgili kare «kapalı» gibi duruyordu) */
  function modBasit() { var b = document.getElementById('tBasit'); return !!(b && b.getAttribute('aria-pressed') === 'true'); }
  function modDugme() {
    var b = document.getElementById('tBasit'); if (!b) return;
    var basit = modBasit(), m = basit ? 'basit' : 'sunum';
    if (b.getAttribute('data-ua-mod') === m) return;
    b.setAttribute('data-ua-mod', m);
    b.innerHTML = (basit ? IK_BASIT : IK_SUNUM) + '<span>' + (basit ? 'Basit mod' : 'Sunum modu') + '</span>';
    b.title = basit ? 'Basit mod açık — sunum moduna geçmek ya da farkı görmek için dokun' : 'Sunum modu açık — basit moda geçmek ya da farkı görmek için dokun';
    b.setAttribute('aria-label', basit ? 'Basit mod (mod seç)' : 'Sunum modu (mod seç)');
  }
  /* SUNUM SAHNESİ AYRINTILI (11.12.2026) — öğretmen: «sunum modu için çıkan animasyon daha profesyonel ve detaylı olsun»:
     yönergeye dokunuş → etkinlik çerçevelenip yakınlaşır → ders çubuğu adım sayar → satırlar ses eşliğinde vurgulanır → cevaplar yazılır, tik */
  var SAHNE_SUNUM = '<svg viewBox="0 0 240 160" class="ua-sahne ua-s-sunum2" aria-hidden="true">' +
    '<g class="ua-ss-sayfa">' +
    '<rect class="ua-s-kagit" x="30" y="8" width="180" height="146" rx="8"/>' +
    '<rect class="ua-ss-yon" x="40" y="15" width="160" height="16" rx="5"/>' +
    '<circle class="ua-ss-no" cx="190" cy="23" r="5"/><rect class="ua-s-sat" x="104" y="20" width="76" height="6" rx="3"/><rect class="ua-s-sat ua-ss-ince" x="52" y="20" width="44" height="6" rx="3"/>' +
    '<rect class="ua-ss-v" x="44" y="45" width="152" height="12" rx="4"/>' +
    '<rect class="ua-s-sat" x="60" y="48" width="128" height="6" rx="3"/>' +
    '<rect class="ua-s-sat" x="76" y="62" width="112" height="6" rx="3"/>' +
    '<rect class="ua-s-sat" x="68" y="76" width="120" height="6" rx="3"/>' +
    '<rect class="ua-s-cevap" x="126" y="96" width="70" height="26" rx="6"/><rect class="ua-s-cevap" x="44" y="96" width="70" height="26" rx="6"/>' +
    '<rect class="ua-ss-c ua-ss-c1" x="136" y="106" width="40" height="6" rx="3"/><rect class="ua-ss-c ua-ss-c2" x="54" y="106" width="40" height="6" rx="3"/>' +
    '<path class="ua-ss-t ua-ss-t1" d="M180 108l4 4 8-8"/><path class="ua-ss-t ua-ss-t2" d="M98 108l4 4 8-8"/>' +
    '<rect class="ua-s-sat ua-ss-ince" x="60" y="134" width="120" height="5" rx="2.5"/>' +
    '<rect class="ua-ss-cer" x="38" y="38" width="164" height="92" rx="10"/>' +
    '</g>' +
    '<circle class="ua-ss-dokun" cx="150" cy="23" r="8"/>' +
    '<g class="ua-ss-bar"><rect x="152" y="140" width="84" height="18" rx="9"/>' +
    '<path class="ua-ss-hp" d="M160 146h3l4-3.5v11l-4-3.5h-3z"/><path class="ua-ss-hd" d="M170 145.5q2.5 3.5 0 7"/>' +
    '<text class="ua-ss-s ua-ss-s1" x="184" y="152.5">1 / 4</text><text class="ua-ss-s ua-ss-s2" x="184" y="152.5">2 / 4</text>' +
    '<text class="ua-ss-s ua-ss-s3" x="184" y="152.5">3 / 4</text><text class="ua-ss-s ua-ss-s4" x="184" y="152.5">4 / 4</text>' +
    '<path class="ua-ss-ok" d="M222 145l-4 4 4 4"/></g>' +
    '</svg>';
  var SAHNE_BASIT = '<svg viewBox="0 0 220 150" class="ua-sahne ua-s-basit" aria-hidden="true">' +
    '<g class="ua-s-buyu">' +
    '<rect class="ua-s-kagit" x="40" y="10" width="140" height="130" rx="8"/>' +
    '<rect class="ua-s-sat" x="56" y="28" width="108" height="6" rx="3"/><rect class="ua-s-sat" x="56" y="48" width="92" height="6" rx="3"/>' +
    '<rect class="ua-s-sat" x="56" y="68" width="100" height="6" rx="3"/>' +
    '<rect class="ua-s-cevap ua-s-bos" x="56" y="92" width="108" height="34" rx="6"/>' +
    '</g>' +
    '<circle class="ua-s-dokun" cx="110" cy="51" r="9"/>' +
    '<g class="ua-s-ses"><path d="M188 22h6l8-7v22l-8-7h-6z"/><path class="ua-s-dalga" d="M206 18q5 8 0 16"/><path class="ua-s-dalga ua-s-d2" d="M211 13q9 13 0 26"/></g>' +
    '</svg>';
  /* MOD BİR KEZ SORULUR (11.12.2026) — öğretmen: «kitaplar açılınca çıkan nasıl kullanılırı iptal edelim, onun yerine sunum modu ve
     basit mod tuşu vurgulu olsun · sunum modunda hata olabileceğini ifade eden cümle ekle · her tarayıcı veya hesap girilmişse kullanılan
     ayarlar hafızada tutulsun, sonrakilerde hiç sorulmasın, sadece bir kere sorulacak her kitap için · ilk kitap açıldığında tuş başta
     biraz vurgulansın sonra kapansın».
     Seçim: bu tarayıcıda localStorage «kzMod|<adres>» (motor bunu okur) + girişliyse hesapta kullanicilar/{uid}.kitapMod.<kitap>.
     Kitap ilk açılışta (ikisinde de seçim yoksa) düğme 3 sn vurgulanır, sonra pencere bir kez sorar. */
  var MOD_YOL = (function () { try { return location.pathname; } catch (e) { return ''; } })();
  var MOD_KOD = (function () { var m = /\/kitap\/([^\/]+)\//.exec(MOD_YOL); return m ? m[1].replace(/[.~*\/\[\]]/g, '_') : ''; })();
  var MOD_AN = 'kzMod|' + MOD_YOL;
  function modYerel() {
    try {
      var v = localStorage.getItem(MOD_AN);
      if (!v && MOD_KOD) {                                          /* index.html'li / index.html'siz adres aynı kitap */
        var alt = /\/index\.html$/.test(MOD_YOL) ? MOD_YOL.replace(/index\.html$/, '') : MOD_YOL.replace(/\/?$/, '/') + 'index.html';
        v = localStorage.getItem('kzMod|' + alt);
        if (v === 'basit' || v === 'sunum') localStorage.setItem(MOD_AN, v);
      }
      return v === 'basit' || v === 'sunum' ? v : '';
    } catch (e) { return ''; }
  }
  /* ---- hesap (Firebase; yalnız girişliyken ve gerektiğinde yüklenir) ---- */
  var FB_AYAR = { apiKey: 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w', authDomain: 'kidefarapca-98f9c.firebaseapp.com', projectId: 'kidefarapca-98f9c',
    storageBucket: 'kidefarapca-98f9c.firebasestorage.app', messagingSenderId: '503317118211', appId: '1:503317118211:web:a9c8cf15b854597e0b3d36' };
  var fbSoz = null;
  function girisIzi() {
    try {
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('firebase:authUser:') === 0) return Promise.resolve(true); }
      for (var j = 0; j < sessionStorage.length; j++) { var s = sessionStorage.key(j); if (s && s.indexOf('firebase:authUser:') === 0) return Promise.resolve(true); }
    } catch (e) { }
    if (!window.indexedDB) return Promise.resolve(false);
    return new Promise(function (coz) {
      var bitti = false; function son(v) { if (!bitti) { bitti = true; coz(v); } }
      setTimeout(function () { son(false); }, 2500);
      var r; try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return son(false); }
      r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) { } };
      r.onerror = function (e) { try { e.preventDefault(); } catch (x) { } son(false); };
      r.onsuccess = function () {
        var db = r.result;
        try {
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return son(false); }
          var c = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').openCursor();
          c.onsuccess = function () { var x = c.result; if (!x) { db.close(); return son(false); } var v = x.value || {}; if (String(v.fbase_key || x.key || '').indexOf('firebase:authUser:') === 0) { db.close(); return son(true); } x.continue(); };
          c.onerror = function () { db.close(); son(false); };
        } catch (e) { son(false); }
      };
    });
  }
  function fbKullanici() {
    if (location.protocol === 'file:' || !MOD_KOD) return Promise.resolve(null);
    if (fbSoz) return fbSoz;
    fbSoz = girisIzi().then(function (var_) {
      if (!var_) return null;
      return new Promise(function (coz) {
        var SDK = 'https://www.gstatic.com/firebasejs/8.10.1/', L = [['app', 'firebase-app.js'], ['auth', 'firebase-auth.js'], ['firestore', 'firebase-firestore.js']];
        var z = setTimeout(function () { coz(null); }, 15000);
        function hazir(ad) { var f = window.firebase; return !!f && (ad === 'app' ? typeof f.initializeApp === 'function' : typeof f[ad] === 'function'); }
        (function sonraki(i) {
          while (i < L.length && hazir(L[i][0])) i++;
          if (i >= L.length) {
            try { if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(FB_AYAR); } catch (e) { if (!(firebase.apps && firebase.apps.length)) { clearTimeout(z); return coz(null); } }
            var iptal = firebase.auth().onAuthStateChanged(function (u) { try { iptal(); } catch (e) { } clearTimeout(z); coz(u && !u.isAnonymous ? u : null); }, function () { clearTimeout(z); coz(null); });
            return;
          }
          var s = document.createElement('script'); s.src = SDK + L[i][1];
          s.onload = function () { sonraki(i + 1); }; s.onerror = function () { clearTimeout(z); coz(null); };
          (document.head || document.documentElement).appendChild(s);
        })(0);
      });
    });
    return fbSoz;
  }
  function modBulut() {
    return fbKullanici().then(function (u) {
      if (!u) return '';
      return firebase.firestore().collection('kullanicilar').doc(u.uid).get().then(function (d) {
        var v = d && d.exists ? d.data() : null, m = v && v.kitapMod && v.kitapMod[MOD_KOD];
        return m === 'basit' || m === 'sunum' ? m : '';
      }, function () { return ''; });
    }, function () { return ''; });
  }
  function modBulutYaz(m) {
    return fbKullanici().then(function (u) {
      if (!u) return;
      var o = {}; o[MOD_KOD] = m;
      return firebase.firestore().collection('kullanicilar').doc(u.uid).set({ kitapMod: o }, { merge: true })
        .catch(function (e) { console.warn('kitap modu (hesap):', e && (e.code || e.message)); });
    }, function () { });
  }
  function modSec(m) {                                              /* seçimi sakla; gerekirse motorun kendi düğmesiyle geç (yeniler) */
    try { localStorage.setItem(MOD_AN, m); } catch (e) { }
    var b = document.getElementById('tBasit'), gec = b && (m === 'basit') !== modBasit();
    var bulut = modBulutYaz(m);
    if (!gec) return;
    var t = setTimeout(git, 2500); bulut.then(git, git);
    function git() { clearTimeout(t); if (git.oldu) return; git.oldu = true; modGec = true; try { b.click(); } finally { modGec = false; } }
  }
  function modKart(m, acik, ilk) {
    var s = m === 'sunum';
    return '<div class="ua-mk' + (acik ? ' ua-mk-acik' : '') + '">' +
      '<div class="ua-mk-sahne">' + (s ? SAHNE_SUNUM : SAHNE_BASIT) + '</div>' +
      '<div class="ua-mk-bas">' + (s ? IK_SUNUM : IK_BASIT) + '<span>' + (s ? 'Sunum modu' : 'Basit mod') + '</span>' + (acik ? '<em>' + (ilk ? 'Önerilen' : 'Şu an açık') + '</em>' : '') + '</div>' +
      '<ul>' + (s
        ? '<li>Yönergeye dokun, etkinlik yaklaşır</li><li>Adım adım, sesle vurgu</li><li>Cevaplar tek tek açılır</li>'
        : '<li>Sade kitap, adım yok</li><li>Sesler çalar</li><li>Cevap için etkinlikte «Sunum»</li>') + '</ul>' +
      '<p>' + (s ? 'Ders anlatırken' : 'Öğrenci kendi çözerken') + '</p>' +
      (s ? '<div class="ua-mk-uyari">' + IK_UYARI + '<span>Yeni hazırlanıyor; hata görürseniz «Hata bildir».</span></div>' : '') +
      (!s && !ilk ? modAyarHtml(acik) : '') +
      (s && !ilk ? sunumAyarHtml(acik) : '') +                         /* MOD AYARLARI (21.12.2026) */                          /* BASİT MOD AYARLARI KARTIN İÇİNDE */
      (ilk ? '<button type="button" class="ua-mk-dg ua-mk-gec" data-m="' + m + '">' + (s ? 'Sunum moduyla başla' : 'Basit modla başla') + '</button>'
        : acik ? '<button type="button" class="ua-mk-dg" disabled>Açık</button>'
        : '<button type="button" class="ua-mk-dg ua-mk-gec" data-m="' + m + '">Bu moda geç</button>') +
      '</div>';
  }
  var IK_UYARI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.5"/><path d="M12 17.2v.1"/></svg>';
  /* BASİT MOD AYARLARI (11.12.2026) — öğretmen: «Tüm kitaplarda basit modlarda yönergeye basınca odak modunun açılıp kapanması
     manuel seçilebilsin, bunun gibi bi kaç ayar yapılabilsin, tüm motorlarda olsun»: Kitap modu penceresinde kartların altında.
     Seçim bu cihazdaki bütün kitaplarda geçerli, hemen uygulanır (yenileme yok); işi motor yapar (window.KitapBasitAyar). */
  /* BASİT MOD AYARLARI KARTIN İÇİNDE (11.12.2026) — öğretmen: «kompakt bi şekilde basit mod animasyonu olan kutunun içine ekle,
     oradaki anlatımları da daha az ve öz yap»: Basit mod kartında, düğmenin üstünde; açıklamalar yalnız title'da. */
  function modAyarHtml(basit) {
    var A = window.KitapBasitAyar; if (!A) return '';
    function sw(k, ad, ac) { return '<button type="button" class="ua-ba-sat" role="switch" data-ba="' + k + '" title="' + ac + '"><span>' + ad + '</span><i class="ua-ba-sw" aria-hidden="true"></i></button>'; }
    function sec(v, ad, ac) { return '<button type="button" class="ua-ba-sec" data-yon="' + v + '" title="' + ac + '">' + ad + '</button>'; }
    return '<div class="ua-ba' + (basit ? '' : ' ua-ba-pasif') + '">' +
      '<div class="ua-ba-alt">Yönergeye dokununca</div>' +
      '<div class="ua-ba-secler">' +
        sec('odak', 'Odak', 'Etkinliğe yaklaşır, gerisi gizlenir') +
        sec('yaklas', 'Yaklaş', 'Yalnız yaklaşır; sayfa serbest') +
        sec('yok', 'Hiçbiri', 'Hiçbir şey olmaz; yönerge vurgusu da görünmez') +
      '</div>' +
      '<div class="ua-ba-odak">' +
        sw('gizle', 'Etkinliğin dışı gizli', 'Kapalıysa sayfanın kalanı da görünür') +
        sw('dokun', 'Dokununca ilerle', 'Kapalıysa yalnız oklarla ilerler') +
        sw('elle', 'Elle yakınlaştır', 'İki parmak ve sürükleme serbest') +
      '</div>' +
      '<div class="ua-ba-alt">Cevaplar</div>' +                       /* MOD AYARLARI (21.12.2026) */
      '<div class="ua-ba-secler ua-ba-iki">' +
        '<button type="button" class="ua-ba-sec" data-bcv="yok" title="Cevap açılmaz; istenirse çubuktaki «Sunum» düğmesi">Açılmaz</button>' +
        '<button type="button" class="ua-ba-sec" data-bcv="son" title="Etkinliğin son adımında ileri: bütün cevaplar birden (ses sürer); yine ileri: sıradaki etkinlik">Etkinlik sonunda</button>' +
      '</div>' +
      '</div>';
  }
  /* MOD AYARLARI (21.12.2026): Sunum kartında «Cevaplar» (window.KitapSunumAyar) */
  function sunumAyarHtml(sunum) {
    var A = window.KitapSunumAyar; if (!A) return '';
    function sec(v, ad, ac) { return '<button type="button" class="ua-ba-sec" data-scv="' + v + '" title="' + ac + '">' + ad + '</button>'; }
    return '<div class="ua-ba ua-sa' + (sunum ? '' : ' ua-ba-pasif') + '">' +
      '<div class="ua-ba-alt">Cevaplar</div>' +
      '<div class="ua-ba-secler ua-ba-iki">' +
        sec('tur', 'Etkinliğe göre', 'Her etkinlikte hazırlanan biçim: adım adım, dokununca ya da birden') +
        sec('hepsi', 'Hepsi birden', 'Cevap adımında etkinliğin bütün cevapları birden') +
        sec('tek', 'Madde madde', 'Her ileri basışta sıradaki cevap') +
        sec('dok', 'Dokununca', 'Cevap, yerine dokununca açılır') +
      '</div>' +
      '</div>';
  }
  function modAyarGoster(p) {
    var S = window.KitapSunumAyar, ks = p && p.querySelector('.ua-sa');   /* MOD AYARLARI */
    if (S && ks) { var sa = S.oku(); [].forEach.call(ks.querySelectorAll('[data-scv]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-scv') === sa.cv ? 'true' : 'false'); }); }
    var A = window.KitapBasitAyar, k = p && p.querySelector('.ua-ba:not(.ua-sa)'); if (!A || !k) return;
    var a = A.oku();
    [].forEach.call(k.querySelectorAll('[data-bcv]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-bcv') === (a.cv || 'yok') ? 'true' : 'false'); });
    [].forEach.call(k.querySelectorAll('[data-yon]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-yon') === a.yon ? 'true' : 'false'); });
    [].forEach.call(k.querySelectorAll('[data-ba]'), function (b) { b.setAttribute('aria-checked', +a[b.getAttribute('data-ba')] ? 'true' : 'false'); });
    k.classList.toggle('ua-ba-odaksiz', a.yon !== 'odak');
  }
  function modAyarTik(e, p) {
    var A = window.KitapBasitAyar; if (!A || !e.target.closest) return false;
    var sc = e.target.closest('.ua-ba [data-scv]'), bc = e.target.closest('.ua-ba [data-bcv]');   /* MOD AYARLARI */
    if (sc && window.KitapSunumAyar) { window.KitapSunumAyar.yaz('cv', sc.getAttribute('data-scv')); modAyarGoster(p); return true; }
    if (bc) { A.yaz('cv', bc.getAttribute('data-bcv')); modAyarGoster(p); return true; }
    var y = e.target.closest('.ua-ba [data-yon]'), s = e.target.closest('.ua-ba [data-ba]');
    if (y) { A.yaz('yon', y.getAttribute('data-yon')); modAyarGoster(p); return true; }
    if (s) { var k = s.getAttribute('data-ba'); A.yaz(k, +A.oku()[k] ? 0 : 1); modAyarGoster(p); return true; }
    return !!e.target.closest('.ua-ba');
  }
  function modPencere(ilk) {
    var eski = document.querySelector('.ua-mod-pen'); if (eski) eski.parentNode.removeChild(eski);
    var basit = modBasit();
    var p = document.createElement('div');
    p.className = 'ua-mod-pen' + (ilk ? ' ua-mod-ilk' : ''); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Kitap modu');
    p.innerHTML = '<div class="ua-mod-kutu"><div class="ua-mod-ust"><span>' + (ilk ? 'Bu kitabı nasıl kullanmak istersiniz?' : 'Kitap modu') + '</span>' +
      '<button type="button" class="ua-mod-x" aria-label="Kapat" title="Kapat"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>' +
      '<div class="ua-mod-kartlar">' + modKart('basit', ilk ? true : basit, ilk) + modKart('sunum', ilk ? false : !basit, ilk) + '</div>' +   /* basit solda, sunum sağda (24.12.2026, öğretmen) */
      '<div class="ua-mod-alt">' + (ilk ? 'Seçiminiz bu kitap için hatırlanır (girişliyseniz hesabınızda da); bir daha sorulmaz. Pencereyi kapatırsanız basit modla açılır. Sol menüdeki mod düğmesinden istediğiniz zaman değiştirebilirsiniz.'
        : 'Mod bu kitapta hatırlanır; ayarlar bu cihazdaki bütün kitaplarda geçerli.') + '</div></div>';
    function kapat() { if (p.parentNode) p.parentNode.removeChild(p); document.removeEventListener('keydown', esc, true); }
    function esc(e) { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); kapat(); if (ilk) modSec('basit'); } }
    p.addEventListener('click', function (e) {
      if (e.target === p || (e.target.closest && e.target.closest('.ua-mod-x'))) { kapat(); if (ilk) modSec('basit'); return; }
      if (modAyarTik(e, p)) return;                                 /* BASİT MOD AYARLARI */   /* kapatmak da seçim: BASİT (öğretmen: «hızlıca kapanırsa varsayılan basit mod olsun; amaç ses ve verileri başka platforma gitmeden açabilmek») */
      var g = e.target.closest && e.target.closest('.ua-mk-gec');
      if (!g) return;
      kapat();
      modSec(g.getAttribute('data-m'));
    });
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(p);
    modAyarGoster(p);                                               /* BASİT MOD AYARLARI */
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#tBasit') : null;
    if (!b || modGec) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    b.classList.remove('ua-mod-vurgu');
    modPencere(false);
  }, true);
  /* ilk açılış: yerelde seçim yoksa hesaba bak; o da yoksa düğmeyi vurgula, sonra bir kez sor */
  (function modIlk() {
    if (/[?&]mod=(basit|sunum)(&|$)/.test(location.search || '')) return;
    var bas = Date.now();
    (function bekle() {
      var b = document.getElementById('tBasit');
      if (!b || b.hidden || !b.offsetParent) { if (Date.now() - bas < 12000) setTimeout(bekle, 400); return; }
      if (modYerel()) return;
      if (window.KitapTanitim && window.KitapTanitim.mesgul()) { bas = Date.now(); setTimeout(bekle, 500); return; }   /* önce «Kitabı tanıyın», kapanınca mod sorulur (24.12.2026) */
      modBulut().then(function (m) {
        if (m) {                                                    /* hesapta var: bu tarayıcıya da yaz, gerekirse geç */
          try { localStorage.setItem(MOD_AN, m); } catch (e) { }
          if ((m === 'basit') !== modBasit()) { modGec = true; try { b.click(); } finally { modGec = false; } }
          return;
        }
        if (modYerel()) return;
        if (document.querySelector('.ua-mod-pen')) return;
        H.classList.add('ua-mod-vurgu-var'); b.classList.add('ua-mod-vurgu');
        setTimeout(function () {
          b.classList.remove('ua-mod-vurgu'); H.classList.remove('ua-mod-vurgu-var');
          if (window.KitapTanitim && window.KitapTanitim.mesgul()) { bekle(); return; }
          if (!modYerel() && !document.querySelector('.ua-mod-pen')) modPencere(true);
        }, 3200);
      });
    })();
  })();
  /* RAKAM DÖNER (11.12.2026) — öğretmen: «rakamlar kısmı animasyonlu olsun, basılana kadar rakam değişme animasyonu olsun»:
     kalem şeridindeki rakam düğmesi, rakam aracı seçilene kadar ١ ٢ ٣ … diye döner; seçilince durur ve seçili rakamı gösterir */
  var RK = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'], rkI = 0, rkBitti = false;
  setInterval(function () {
    if (rkBitti || !H.classList.contains('kk-acik') || document.hidden) return;
    var b = document.querySelector('.kk-serit:not(.kk-kucuk) [data-kk="cn"]'); if (!b || !b.offsetWidth) return;
    if (b.getAttribute('aria-pressed') === 'true') {
      rkBitti = true;
      try { var z = window.KitapZoom && window.KitapZoom.son && window.KitapZoom.son.kalem; if (z && z.cevapla) z.cevapla.sayi(z.cevapla.sayi()); } catch (e) { }
      return;
    }
    var n = b.querySelector('.kk-ce-n'); if (!n) return;
    rkI = (rkI + 1) % RK.length;
    n.textContent = RK[rkI];
    n.classList.remove('ua-rk-don'); void n.offsetWidth; n.classList.add('ua-rk-don');
  }, 1100);
  /* TİK / ÇARPI ÇİZİLEREK (11.12.2026) — öğretmen: «tik atma ve çarpı koyma da animasyonlu olsun»: kalemle ✓ ya da ✗ konunca
     işaret kalemle çiziliyormuş gibi belirir (yalnız yeni konan; sayfa çevrilince eskiler yeniden oynamaz) */
  var ceGoz = null, ceSure = 0;
  function ceOynat(g) {
    var p = g.querySelector('path'); if (!p) return;
    p.setAttribute('pathLength', '1');
    g.classList.remove('ua-ce-ciz'); void g.getBoundingClientRect(); g.classList.add('ua-ce-ciz');
    setTimeout(function () { g.classList.remove('ua-ce-ciz'); }, 900);
  }
  function ceSon(M, ok) {
    var son = null;
    M.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        var L = (n.matches && n.matches('g.kk-ce')) ? [n] : (n.querySelectorAll ? [].slice.call(n.querySelectorAll('g.kk-ce')) : []);
        L.forEach(function (g) { if (!g.classList.contains('kk-ce-hayal') && (!ok || g.querySelector('.kk-kd'))) son = g; });
      });
    });
    return son;
  }
  var okSon = null, okGoz = null;
  document.addEventListener('pointerdown', function (e) {
    if (!H.classList.contains('kk-acik') || !e.target || !e.target.closest || e.target.closest('.kk-serit, .kk-ayar, header, .kz-klavye')) return;
    var a = ''; try { a = window.KitapZoom.son.kalem.arac().arac; } catch (x) { }
    var kok2 = document.querySelector('.kitap') || document.body;
    if (a === 'co' && window.MutationObserver) {                  /* OK: çizim bitince ucu ve başı canlanır */
      okSon = null; if (okGoz) okGoz.disconnect();
      okGoz = new MutationObserver(function (M) { var g = ceSon(M, true); if (g) okSon = g; });
      okGoz.observe(kok2, { childList: true, subtree: true });
      return;
    }
    if (a !== 'ct' && a !== 'cx') return;
    clearTimeout(ceSure);
    if (ceGoz) ceGoz.disconnect();
    if (!window.MutationObserver) return;
    ceGoz = new MutationObserver(function (M) {
      var g = ceSon(M, false);
      if (g) { ceOynat(g); ceGoz.disconnect(); ceGoz = null; clearTimeout(ceSure); }
    });
    ceGoz.observe(kok2, { childList: true, subtree: true });
    ceSure = setTimeout(function () { if (ceGoz) { ceGoz.disconnect(); ceGoz = null; } }, 4000);
  }, true);
  function okBitti() {
    if (!okGoz) return;
    setTimeout(function () {
      if (okGoz) { okGoz.disconnect(); okGoz = null; }
      var g = okSon; okSon = null;
      if (!g || !g.isConnected) return;
      g.classList.remove('ua-ok-ciz'); void g.getBoundingClientRect(); g.classList.add('ua-ok-ciz');
      setTimeout(function () { g.classList.remove('ua-ok-ciz'); }, 900);
    }, 80);
  }
  document.addEventListener('pointerup', okBitti, true);
  document.addEventListener('pointercancel', function () { if (okGoz) { okGoz.disconnect(); okGoz = null; } okSon = null; }, true);
  /* İŞARETÇİ (11.12.2026) — öğretmen: «ekranda sadece dikkat çekmek için bir işaretçi olsun»: kalem şeridinde işaretçi
     seçilince sayfada kırmızı, parlayan bir nokta ve kısa süren bir kuyruk; hiçbir şey kaydedilmez */
  var LZ = { cv: null, x: 0, y: 0, gor: false, iz: [], raf: 0, son: 0 };
  function lzKur() {
    if (LZ.cv) return LZ.cv;
    var c = LZ.cv = document.createElement('canvas'); c.className = 'ua-lazer'; document.body.appendChild(c);
    function boy() { var r = window.devicePixelRatio || 1; c.width = Math.round(innerWidth * r); c.height = Math.round(innerHeight * r); }
    boy(); window.addEventListener('resize', boy);
    return c;
  }
  function lzCiz() {
    LZ.raf = 0;
    var c = LZ.cv; if (!c) return;
    var g = c.getContext('2d'), r = window.devicePixelRatio || 1, t = performance.now();
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, c.width, c.height);
    LZ.iz = LZ.iz.filter(function (q) { return t - q.t < 380; });
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (var i = 1; i < LZ.iz.length; i++) {
      var a = LZ.iz[i - 1], b = LZ.iz[i], k = 1 - (t - b.t) / 380;
      g.strokeStyle = 'rgba(255, 45, 45,' + (0.55 * k).toFixed(3) + ')'; g.lineWidth = 2 + 7 * k;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    if (LZ.gor) {
      g.shadowColor = 'rgba(255, 30, 30, .9)'; g.shadowBlur = 22;
      g.fillStyle = 'rgba(255, 40, 40, .35)'; g.beginPath(); g.arc(LZ.x, LZ.y, 15, 0, 7); g.fill();
      g.shadowBlur = 10; g.fillStyle = '#FF2626'; g.beginPath(); g.arc(LZ.x, LZ.y, 7.5, 0, 7); g.fill();
      g.shadowBlur = 0; g.fillStyle = 'rgba(255, 235, 235, .95)'; g.beginPath(); g.arc(LZ.x - 2, LZ.y - 2, 2.4, 0, 7); g.fill();
    }
    if (LZ.gor || LZ.iz.length) LZ.raf = requestAnimationFrame(lzCiz);
  }
  function lzAcik() { var s = document.querySelector('.sahne'); return !!(s && s.classList.contains('kk-lazer')); }
  function lzHareket(e) {
    if (!lzAcik()) { if (LZ.gor || LZ.iz.length) { LZ.gor = false; LZ.iz = []; if (!LZ.raf && LZ.cv) LZ.raf = requestAnimationFrame(lzCiz); } return; }
    var s = document.querySelector('.sahne'), ic = e.target && e.target.closest && e.target.closest('.sahne') && !e.target.closest('.kk-serit, .kk-ayar, .ua-alt, .kz-klavye');
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons) ic = false;
    lzKur();
    if (!ic || e.type === 'pointerup' && e.pointerType !== 'mouse' || e.type === 'pointercancel' || e.type === 'pointerleave') { LZ.gor = false; }
    else {
      var L = (e.getCoalescedEvents && e.type === 'pointermove' && e.getCoalescedEvents()) || [e]; if (!L.length) L = [e];
      L.forEach(function (q) { LZ.iz.push({ x: q.clientX, y: q.clientY, t: performance.now() }); });
      if (LZ.iz.length > 80) LZ.iz.splice(0, LZ.iz.length - 80);
      LZ.x = e.clientX; LZ.y = e.clientY; LZ.gor = true;
    }
    if (!LZ.raf) LZ.raf = requestAnimationFrame(lzCiz);
  }
  ['pointermove', 'pointerdown', 'pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, lzHareket, { capture: true, passive: true }); });
  document.addEventListener('pointerleave', function (e) { if (LZ.gor) { LZ.gor = false; if (!LZ.raf) LZ.raf = requestAnimationFrame(lzCiz); } }, true);
  window.addEventListener('keydown', function (e) {                /* L: işaretçi aç / kapat (kalem açıkken) */
    if ((e.key !== 'l' && e.key !== 'L') || e.ctrlKey || e.metaKey || e.altKey || !H.classList.contains('kk-acik')) return;
    var h = e.target || {}; if (/^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName || '') || h.isContentEditable) return;
    var b = document.querySelector('.kk-serit [data-kk="lazer"]'); if (b) { e.preventDefault(); b.click(); }
  }, true);
  function zamanla() { if (!bek) bek = requestAnimationFrame(yerles); }
  function basla() {
    yerles(); kalemOk(); setTimeout(kalemOk, 1500);
    if (window.MutationObserver) {
      new MutationObserver(zamanla).observe(H, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(function () { if (genis()) zamanla(); }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('resize', zamanla);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(basla, 30); });
  else setTimeout(basla, 30);
  window.addEventListener('load', function () { setTimeout(zamanla, 50); });
})();
/* ÜST ARAÇLAR SON */
/* TANITIM BAŞ (16.12.2026) */
/* ============================================================
   FLİPBOOK TANITIMI (16.12.2026) — öğretmen: «sol menüye güzel bi flipbook tanıtma kısmı ekleyeceğiz, bu kısımda kitap arayüz
   ve sunum modları vs detaylarını çok güzel animasyonlu svg lerle göstermek istiyorum çok fazla yazı olmasın».
   Sol menüde «Tanıtım» (İçindekiler'in üstünde): sahne sahne animasyonlu pencere; her sahne kendi süresince oynar, sonra
   sıradakine geçer (⏸ durdurur). ← → sahne, boşluk dur/oynat, Esc kapat. İlk açılışa kadar düğmede turuncu nokta.
   KENDİLİĞİNDEN AÇILIR (24.12.2026) — öğretmen: «kitap ilk kez açıldığında kitabı Tanıyın kısmı açılsın … bi dahaki seferlerde açılması
   istenmiyorsa bi tıklamayla kapansın, ama sol menü de her zaman ulaşılabilir olsun, aşağıdaki başlıklar daha dikkat çekici olsun»:
   kitap açılınca (oturumda bir kez) gelir; «Bir daha açılmasın» kapatır ve bu cihazdaki bütün kitaplarda bir daha getirmez.
   Menüden açılınca aynı yerde «Kitap açılınca göster» anahtarı var. Sınıf Ekranı'nda (rol=izle) ve ?mod= bağlantısında açılmaz.
   ÜRETİLEN BLOK — elle düzenleme: _kaynak/uretici/flipbookTanitimKur.py --yaz (sahneler flipbookTanitimSvg.py).
   Siteye ait hiçbir şey yok: MEB kopyalarında da aynı çalışır. Aynı SVG'ler SVG Tezgâhı'nda «Flipbook tanıtımı».
   ============================================================ */
(function () {
  'use strict';
  if (window.KitapTanitim) return;
  var S = [{"id": "sayfa", "ad": "Sayfa çevir", "alt": "Sayfayı kenarından sürükleyin, oklara dokunun ya da ← → tuşlarına basın.", "sure": 8, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk1\" role=\"img\"><style>.ftk1-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk1-s{fill:#9AA6AC}.ftk1-s2{fill:#C9D1D6}.ftk1-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk1-tb{fill:#9FDCD3;opacity:0}.ftk1-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk1-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk1-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk1-kitap{animation:ftk1-kit 8s infinite}.ftk1-yp{transform-box:view-box;transform-origin:160px 95px;animation:ftk1-cev 8s cubic-bezier(.45,.05,.4,1) infinite}.ftk1-gol{fill:#0B1F2A;opacity:0;animation:ftk1-gol 8s infinite}.ftk1-el{animation:ftk1-el 8s ease-in-out infinite}.ftk1-na{animation:ftk1-na 8s infinite}.ftk1-nb{opacity:0;animation:ftk1-nb 8s infinite}.ftk1-no{font:500 9px Arakom,'Segoe UI',system-ui,sans-serif;fill:#7B878E;text-anchor:middle}.ftk1-ok rect{fill:#fff;stroke:#DCE3E6}.ftk1-ok path{fill:none;stroke:#5E6B72;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ftk1-okv{fill:#13897C;opacity:0;animation:ftk1-okv 8s infinite}.ftk1-res{fill:#DCEFEA;stroke:#9FD3C9}.ftk1-sar{fill:#FFF3C4;stroke:#F2C94C}@keyframes ftk1-cev{0%,18%{transform:scaleX(1) skewY(0deg)}32%{transform:scaleX(.32) skewY(-5deg)}46%,92%{transform:scaleX(-1) skewY(0deg)}93%,100%{transform:scaleX(1) skewY(0deg)}}@keyframes ftk1-gol{0%,18%,46%,100%{opacity:0}32%{opacity:.16}}@keyframes ftk1-kit{0%,84%,97%,100%{opacity:1}89%,93%{opacity:0}}@keyframes ftk1-el{0%,12%{opacity:0;transform:translate(0,0)}16%{opacity:1;transform:translate(0,0)}44%{opacity:1;transform:translate(-186px,6px)}50%,100%{opacity:0;transform:translate(-186px,6px)}}@keyframes ftk1-na{0%,38%,93%,100%{opacity:1}44%,90%{opacity:0}}@keyframes ftk1-nb{0%,38%,93%,100%{opacity:0}44%,90%{opacity:1}}@keyframes ftk1-okv{0%,12%,46%,100%{opacity:0}16%,40%{opacity:.16}}</style><defs><clipPath id=\"ftk1-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk1-c)\"><g class=\"ftk1-kitap\"><rect class=\"ftk1-k\" x=\"44\" y=\"20\" width=\"116\" height=\"148\" rx=\"5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"38\" width=\"88\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"51\" width=\"76\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"64\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"77\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"90\" width=\"88\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"103\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"116\" width=\"82\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"58\" y=\"129\" width=\"52\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-k\" x=\"160\" y=\"20\" width=\"116\" height=\"148\" rx=\"5\"/><rect class=\"ftk1-res\" x=\"174\" y=\"34\" width=\"88\" height=\"44\" rx=\"5\"/><circle cx=\"190\" cy=\"48\" r=\"6\" fill=\"#F6C451\"/><path d=\"M178 74l20-18 14 12 10-8 16 14z\" fill=\"#7CC4B4\"/><rect class=\"ftk1-s\" x=\"174\" y=\"92\" width=\"88\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"174\" y=\"105\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"174\" y=\"118\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"174\" y=\"131\" width=\"58\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"174\" y=\"144\" width=\"76\" height=\"5\" rx=\"2.5\"/><g class=\"ftk1-yp\"><rect class=\"ftk1-k\" x=\"160\" y=\"20\" width=\"116\" height=\"148\" rx=\"5\"/><rect class=\"ftk1-sar\" x=\"170\" y=\"32\" width=\"96\" height=\"16\" rx=\"5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"60\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"73\" width=\"72\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"86\" width=\"86\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"99\" width=\"64\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"112\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"125\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-s\" x=\"176\" y=\"138\" width=\"56\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk1-gol\" x=\"160\" y=\"20\" width=\"116\" height=\"148\" rx=\"5\"/></g><path d=\"M160 22v144\" stroke=\"#B9C3C8\" stroke-width=\"1.2\"/><g class=\"ftk1-na\"><text class=\"ftk1-no\" x=\"102\" y=\"182\">12</text><text class=\"ftk1-no\" x=\"218\" y=\"182\">13</text></g><g class=\"ftk1-nb\"><text class=\"ftk1-no\" x=\"102\" y=\"182\">14</text><text class=\"ftk1-no\" x=\"218\" y=\"182\">15</text></g></g><g class=\"ftk1-ok\"><rect x=\"8\" y=\"78\" width=\"24\" height=\"36\" rx=\"8\"/><path d=\"M23 88l-6 8 6 8\"/></g><g class=\"ftk1-ok\"><rect x=\"288\" y=\"78\" width=\"24\" height=\"36\" rx=\"8\"/><rect class=\"ftk1-okv\" x=\"288\" y=\"78\" width=\"24\" height=\"36\" rx=\"8\"/><path d=\"M297 88l6 8-6 8\"/></g><circle class=\"ftk1-el\" cx=\"262\" cy=\"132\" r=\"10\"/></g></svg>"}, {"id": "menu", "ad": "Sol menü", "alt": "Bütün araçlar sol menüdedir; menü Y tuşuyla açılır ve daralır.", "sure": 8, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk2\" role=\"img\"><style>.ftk2-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk2-s{fill:#9AA6AC}.ftk2-s2{fill:#C9D1D6}.ftk2-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk2-tb{fill:#9FDCD3;opacity:0}.ftk2-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk2-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk2-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk2-ekran{fill:#F4F7F8;stroke:#CDD5D8;stroke-width:1.5}.ftk2-yan{fill:#fff;stroke:#DCE3E6;stroke-width:1.2;transform-box:view-box;transform-origin:20px 0;animation:ftk2-yan 8s cubic-bezier(.5,0,.3,1) infinite}.ftk2-et{transform-box:view-box;transform-origin:52px 0;animation:ftk2-et 8s cubic-bezier(.5,0,.3,1) infinite}.ftk2-kt{transform-box:view-box;transform-origin:300px 100px;animation:ftk2-kt 8s cubic-bezier(.5,0,.3,1) infinite}.ftk2-sec{fill:rgba(19,137,124,.16);opacity:0;animation:ftk2-sec 8s infinite}.ftk2-ac{transform-box:view-box;transform-origin:35px 168px;animation:ftk2-ac 8s cubic-bezier(.5,0,.3,1) infinite}.ftk2-y .ftk2-tb{animation:ftk2-y 8s infinite}.ftk2-sar{fill:#FFF3C4;stroke:#F2C94C}@keyframes ftk2-yan{0%,12%,72%,100%{transform:scaleX(.28)}24%,60%{transform:scaleX(1)}}@keyframes ftk2-et{0%,14%,70%,100%{transform:scaleX(0);opacity:0}26%,58%{transform:scaleX(1);opacity:1}}@keyframes ftk2-kt{0%,12%,72%,100%{transform:translateX(0) scale(1)}24%,60%{transform:translateX(0) scale(.76)}}@keyframes ftk2-ac{0%,12%,72%,100%{transform:rotate(0deg)}24%,60%{transform:rotate(180deg)}}@keyframes ftk2-sec{0%,24%{opacity:0;transform:translateY(0)}28%,33%{opacity:1;transform:translateY(0)}36%,41%{opacity:1;transform:translateY(32px)}44%,49%{opacity:1;transform:translateY(48px)}52%,56%{opacity:1;transform:translateY(80px)}60%,100%{opacity:0;transform:translateY(80px)}}@keyframes ftk2-y{0%,100%{opacity:0}9%{opacity:0}10%,14%{opacity:1}15%{opacity:0}62%{opacity:0}63%,67%{opacity:1}68%{opacity:0}}</style><defs><clipPath id=\"ftk2-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk2-c)\"><rect class=\"ftk2-ekran\" x=\"8\" y=\"8\" width=\"304\" height=\"184\" rx=\"12\"/><g class=\"ftk2-kt\"><rect class=\"ftk2-k\" x=\"62\" y=\"26\" width=\"116\" height=\"148\" rx=\"5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"44\" width=\"88\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"57\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"70\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"83\" width=\"64\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"96\" width=\"88\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"109\" width=\"74\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"76\" y=\"122\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-k\" x=\"178\" y=\"26\" width=\"116\" height=\"148\" rx=\"5\"/><rect class=\"ftk2-sar\" x=\"188\" y=\"38\" width=\"96\" height=\"16\" rx=\"5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"66\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"79\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"92\" width=\"86\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"105\" width=\"62\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"118\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"194\" y=\"131\" width=\"68\" height=\"5\" rx=\"2.5\"/><path d=\"M178 28v144\" stroke=\"#B9C3C8\" stroke-width=\"1.2\"/></g><rect class=\"ftk2-yan\" x=\"20\" y=\"18\" width=\"104\" height=\"164\" rx=\"9\"/><rect class=\"ftk2-sec\" x=\"24\" y=\"41\" width=\"96\" height=\"16\" rx=\"6\"/><path class=\"ftk2-ik\" transform=\"translate(35 33)\" d=\"M-6 0l6-5.5L6 0M-4.2-1.2V5.5h8.4V-1.2\"/><path class=\"ftk2-ik\" transform=\"translate(35 49)\" d=\"M-6.5-4.5h5.5v9.5h-5.5zM1-4.5h5.5v9.5H1z\"/><path class=\"ftk2-ik\" transform=\"translate(35 65)\" d=\"M-6-4h1.5M-2-4h8M-6 0h1.5M-2 0h8M-6 4h1.5M-2 4h8\"/><path class=\"ftk2-ik\" transform=\"translate(35 81)\" d=\"M-5.5 5.5l1.2-4.2 7-7 3 3-7 7zM1-4l3 3\"/><path class=\"ftk2-ik\" transform=\"translate(35 97)\" d=\"M-1.5-1.5m-4.2 0a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M1.6 1.6l4.4 4.4\"/><path class=\"ftk2-ik\" transform=\"translate(35 113)\" d=\"M-5.5-5.5h4.2v4.2h-4.2zM1.3-5.5h4.2v4.2H1.3zM-5.5 1.3h4.2v4.2h-4.2zM1.3 1.3h4.2v4.2H1.3z\"/><path class=\"ftk2-ik\" transform=\"translate(35 129)\" d=\"M-6.5-5h13v8.5h-13zM0 3.5v3M-3.5 6.5h7\"/><path class=\"ftk2-ik\" transform=\"translate(35 145)\" d=\"M-6-2v-4h4M6-2v-4H2M-6 2v4h4M6 2v4H2\"/><g class=\"ftk2-et\"><rect class=\"ftk2-s\" x=\"52\" y=\"30.5\" width=\"50\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"46.5\" width=\"44\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"62.5\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"78.5\" width=\"36\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"94.5\" width=\"52\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"110.5\" width=\"48\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"126.5\" width=\"58\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk2-s\" x=\"52\" y=\"142.5\" width=\"46\" height=\"5\" rx=\"2.5\"/></g><path class=\"ftk2-ik ftk2-ac\" d=\"M32 163l5 5-5 5\"/><g class=\"ftk2-y\"><rect class=\"ftk2-tk\" x=\"272\" y=\"160\" width=\"28\" height=\"22\" rx=\"4\"/><rect class=\"ftk2-tb\" x=\"272\" y=\"160\" width=\"28\" height=\"22\" rx=\"4\"/><text class=\"ftk2-tx\" x=\"286.0\" y=\"175.32\" style=\"font-size:12px\">Y</text></g></g></svg>"}, {"id": "gezin", "ad": "Gezin", "alt": "İçindekiler, ünite şeridi ve “Sayfaya git” ile istediğiniz sayfaya ulaşın.", "sure": 9, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk3\" role=\"img\"><style>.ftk3-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk3-s{fill:#9AA6AC}.ftk3-s2{fill:#C9D1D6}.ftk3-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk3-tb{fill:#9FDCD3;opacity:0}.ftk3-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk3-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk3-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk3-pan{animation:ftk3-pan 9s cubic-bezier(.5,0,.3,1) infinite}.ftk3-panz{fill:#fff;stroke:#DCE3E6;stroke-width:1.2}.ftk3-sec{fill:rgba(19,137,124,.16);opacity:0;animation:ftk3-sec 9s infinite}.ftk3-el{animation:ftk3-el 9s infinite}.ftk3-ba{animation:ftk3-ba 9s infinite}.ftk3-bb{opacity:0;animation:ftk3-bb 9s infinite}.ftk3-bc{opacity:0;animation:ftk3-bc 9s infinite}.ftk3-dg{animation:ftk3-dg 9s cubic-bezier(.5,0,.3,1) infinite}.ftk3-dgc{fill:#fff;stroke:#13897C;stroke-width:3}.ftk3-git{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk3-gitv{fill:none;stroke:#13897C;stroke-width:2;opacity:0;animation:ftk3-gitv 9s infinite}.ftk3-n1{opacity:0;animation:ftk3-n1 9s infinite}.ftk3-n2{opacity:0;animation:ftk3-n2 9s infinite}.ftk3-nt{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#1F2937;text-anchor:middle}.ftk3-ent rect{fill:#13897C}.ftk3-ent path{fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.ftk3-entv{animation:ftk3-ent 9s infinite;transform-box:fill-box;transform-origin:center}@keyframes ftk3-pan{0%,6%,44%,100%{transform:translateX(-130px)}14%,36%{transform:translateX(0)}}@keyframes ftk3-sec{0%,22%,40%,100%{opacity:0}24%,37%{opacity:1}}@keyframes ftk3-el{0%,25%,34%,100%{opacity:0;transform:scale(1)}28%{opacity:1;transform:scale(1)}32%{opacity:.6;transform:scale(1.15)}}@keyframes ftk3-ba{0%,38%,96%,100%{opacity:1}42%,92%{opacity:0}}@keyframes ftk3-bb{0%,38%,72%,100%{opacity:0}42%,68%{opacity:1}}@keyframes ftk3-bc{0%,68%,96%,100%{opacity:0}72%,92%{opacity:1}}@keyframes ftk3-dg{0%,36%,96%,100%{transform:translateX(0)}44%,66%{transform:translateX(-88px)}74%,92%{transform:translateX(-128px)}}@keyframes ftk3-gitv{0%,48%,74%,100%{opacity:0}50%,72%{opacity:1}}@keyframes ftk3-n1{0%,53%,76%,100%{opacity:0}55%,74%{opacity:1}}@keyframes ftk3-n2{0%,59%,76%,100%{opacity:0}61%,74%{opacity:1}}@keyframes ftk3-ent{0%,66%,72%,100%{transform:scale(1)}69%{transform:scale(.86)}}</style><defs><clipPath id=\"ftk3-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk3-c)\"><g class=\"ftk3-ba\"><rect class=\"ftk3-k\" x=\"44\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect class=\"ftk3-k\" x=\"160\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"32\" width=\"86\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"45\" width=\"72\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"58\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"71\" width=\"66\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"84\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"97\" width=\"58\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"110\" width=\"76\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"32\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"45\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"58\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"71\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"84\" width=\"76\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"97\" width=\"82\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"110\" width=\"64\" height=\"5\" rx=\"2.5\"/><path d=\"M160 16v134\" stroke=\"#B9C3C8\" stroke-width=\"1.2\"/></g><g class=\"ftk3-bb\"><rect class=\"ftk3-k\" x=\"44\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect class=\"ftk3-k\" x=\"160\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect x=\"52\" y=\"22\" width=\"100\" height=\"14\" rx=\"4\" fill=\"#E05A4E\" opacity=\".85\"/><rect class=\"ftk3-s\" x=\"58\" y=\"46\" width=\"86\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"59\" width=\"72\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"72\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"85\" width=\"66\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"98\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"111\" width=\"58\" height=\"5\" rx=\"2.5\"/><rect x=\"170\" y=\"24\" width=\"96\" height=\"40\" rx=\"5\" fill=\"#E05A4E\" opacity=\".18\"/><rect class=\"ftk3-s\" x=\"174\" y=\"76\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"89\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"102\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"115\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"128\" width=\"76\" height=\"5\" rx=\"2.5\"/><path d=\"M160 16v134\" stroke=\"#B9C3C8\" stroke-width=\"1.2\"/></g><g class=\"ftk3-bc\"><rect class=\"ftk3-k\" x=\"44\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect class=\"ftk3-k\" x=\"160\" y=\"14\" width=\"116\" height=\"138\" rx=\"5\"/><rect x=\"52\" y=\"22\" width=\"100\" height=\"14\" rx=\"4\" fill=\"#7E57C2\" opacity=\".85\"/><rect class=\"ftk3-s\" x=\"58\" y=\"46\" width=\"86\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"59\" width=\"72\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"72\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"85\" width=\"66\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"98\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"58\" y=\"111\" width=\"58\" height=\"5\" rx=\"2.5\"/><rect x=\"170\" y=\"24\" width=\"96\" height=\"40\" rx=\"5\" fill=\"#7E57C2\" opacity=\".18\"/><rect class=\"ftk3-s\" x=\"174\" y=\"76\" width=\"84\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"89\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"102\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"115\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-s\" x=\"174\" y=\"128\" width=\"76\" height=\"5\" rx=\"2.5\"/><path d=\"M160 16v134\" stroke=\"#B9C3C8\" stroke-width=\"1.2\"/></g><rect x=\"28\" y=\"174\" width=\"264\" height=\"4\" rx=\"2\" fill=\"#DCE3E6\"/><rect x=\"236\" y=\"166\" width=\"38\" height=\"4\" rx=\"2\" fill=\"#1FA187\"/><rect x=\"192\" y=\"166\" width=\"38\" height=\"4\" rx=\"2\" fill=\"#E9A23B\"/><rect x=\"148\" y=\"166\" width=\"38\" height=\"4\" rx=\"2\" fill=\"#E05A4E\"/><rect x=\"104\" y=\"166\" width=\"38\" height=\"4\" rx=\"2\" fill=\"#7E57C2\"/><rect x=\"60\" y=\"166\" width=\"38\" height=\"4\" rx=\"2\" fill=\"#3F7FD8\"/><rect x=\"30\" y=\"166\" width=\"32\" height=\"4\" rx=\"2\" fill=\"#2F6F6A\"/><g class=\"ftk3-dg\"><circle class=\"ftk3-dgc\" cx=\"288\" cy=\"176\" r=\"7\"/></g><rect class=\"ftk3-git\" x=\"236\" y=\"120\" width=\"40\" height=\"22\" rx=\"6\"/><rect class=\"ftk3-gitv\" x=\"236\" y=\"120\" width=\"40\" height=\"22\" rx=\"6\"/><text class=\"ftk3-nt ftk3-n1\" x=\"252\" y=\"134.5\">4</text><text class=\"ftk3-nt ftk3-n2\" x=\"259\" y=\"134.5\">2</text><g class=\"ftk3-ent\"><g class=\"ftk3-entv\"><rect x=\"280\" y=\"120\" width=\"24\" height=\"22\" rx=\"6\"/><path d=\"M297 126v5h-9M291 128l-3 3 3 3\"/></g></g><g class=\"ftk3-pan\"><rect class=\"ftk3-panz\" x=\"14\" y=\"12\" width=\"112\" height=\"142\" rx=\"9\"/><path class=\"ftk3-ik\" transform=\"translate(28 26)\" d=\"M-6-4h1.5M-2-4h8M-6 0h1.5M-2 0h8M-6 4h1.5M-2 4h8\"/><rect class=\"ftk3-s\" x=\"38\" y=\"23.5\" width=\"46\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk3-sec\" x=\"18\" y=\"83\" width=\"104\" height=\"18\" rx=\"6\"/><rect x=\"24\" y=\"44\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1FA187\"/><rect class=\"ftk3-s\" x=\"40\" y=\"46.5\" width=\"62\" height=\"5\" rx=\"2.5\"/><rect x=\"24\" y=\"64\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#E9A23B\"/><rect class=\"ftk3-s\" x=\"40\" y=\"66.5\" width=\"54\" height=\"5\" rx=\"2.5\"/><rect x=\"24\" y=\"84\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#E05A4E\"/><rect class=\"ftk3-s\" x=\"40\" y=\"86.5\" width=\"70\" height=\"5\" rx=\"2.5\"/><rect x=\"24\" y=\"104\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#7E57C2\"/><rect class=\"ftk3-s\" x=\"40\" y=\"106.5\" width=\"50\" height=\"5\" rx=\"2.5\"/><rect x=\"24\" y=\"124\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#3F7FD8\"/><rect class=\"ftk3-s\" x=\"40\" y=\"126.5\" width=\"66\" height=\"5\" rx=\"2.5\"/><rect x=\"24\" y=\"144\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#2F6F6A\"/><rect class=\"ftk3-s\" x=\"40\" y=\"146.5\" width=\"58\" height=\"5\" rx=\"2.5\"/><circle class=\"ftk3-el\" cx=\"80\" cy=\"92\" r=\"9\"/></g></g></svg>"}, {"id": "yakin", "ad": "Yakınlaş", "alt": "+ ve − düğmeleriyle ya da sayfaya dokunarak yakınlaşın.", "sure": 9, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk4\" role=\"img\"><style>.ftk4-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk4-s{fill:#9AA6AC}.ftk4-s2{fill:#C9D1D6}.ftk4-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk4-tb{fill:#9FDCD3;opacity:0}.ftk4-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk4-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk4-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk4-z{transform-box:view-box;transform-origin:196px 66px;animation:ftk4-z 9s cubic-bezier(.5,0,.3,1) infinite}.ftk4-el{animation:ftk4-el 9s infinite;transform-box:fill-box;transform-origin:center}.ftk4-pil{fill:#fff;stroke:#DCE3E6;stroke-width:1.2}.ftk4-pk{fill:none;stroke:#33414A;stroke-width:2.2;stroke-linecap:round}.ftk4-art{fill:#13897C;opacity:0;animation:ftk4-art 9s infinite}.ftk4-eks{fill:#13897C;opacity:0;animation:ftk4-eks 9s infinite}.ftk4-yz{font:600 9px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk4-yz1{animation:ftk4-y1 9s infinite}.ftk4-yz2{opacity:0;animation:ftk4-y2 9s infinite}.ftk4-yz3{opacity:0;animation:ftk4-y3 9s infinite}.ftk4-ar{font:400 15px Arakom,'Geeza Pro','Noto Naskh Arabic','Times New Roman',serif;fill:#1F2937;text-anchor:end}@keyframes ftk4-z{0%,18%,78%,100%{transform:scale(1)}28%,58%{transform:scale(2.3)}68%{transform:scale(1)}84%,92%{transform:scale(1.35)}}@keyframes ftk4-el{0%,9%,20%,100%{opacity:0;transform:scale(.6)}12%{opacity:1;transform:scale(1)}17%{opacity:.4;transform:scale(1.5)}}@keyframes ftk4-art{0%,79%,87%,100%{opacity:0}80%,86%{opacity:.2}}@keyframes ftk4-eks{0%,59%,67%,100%{opacity:0}60%,66%{opacity:.2}}@keyframes ftk4-y1{0%,20%,79%,100%{opacity:1}24%,75%{opacity:0}}@keyframes ftk4-y2{0%,22%,62%,100%{opacity:0}26%,58%{opacity:1}}@keyframes ftk4-y3{0%,80%,96%,100%{opacity:0}84%,92%{opacity:1}}</style><defs><clipPath id=\"ftk4-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk4-c)\"><g class=\"ftk4-z\"><rect class=\"ftk4-k\" x=\"40\" y=\"10\" width=\"220\" height=\"180\" rx=\"6\"/><rect x=\"150\" y=\"28\" width=\"92\" height=\"64\" rx=\"6\" fill=\"#DCEFEA\" stroke=\"#9FD3C9\"/><circle cx=\"168\" cy=\"44\" r=\"7\" fill=\"#F6C451\"/><path d=\"M154 88l26-24 16 14 12-9 30 19z\" fill=\"#7CC4B4\"/><text class=\"ftk4-ar\" x=\"238\" y=\"110\">قَلَم</text><rect class=\"ftk4-s\" x=\"56\" y=\"30\" width=\"80\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"43\" width=\"66\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"56\" width=\"78\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"69\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"82\" width=\"74\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"124\" width=\"184\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"137\" width=\"160\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"150\" width=\"176\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"163\" width=\"140\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk4-s\" x=\"56\" y=\"176\" width=\"170\" height=\"5\" rx=\"2.5\"/></g><circle class=\"ftk4-el\" cx=\"196\" cy=\"66\" r=\"10\"/><rect class=\"ftk4-pil\" x=\"276\" y=\"62\" width=\"34\" height=\"78\" rx=\"12\"/><rect class=\"ftk4-art\" x=\"279\" y=\"65\" width=\"28\" height=\"26\" rx=\"9\"/><rect class=\"ftk4-eks\" x=\"279\" y=\"111\" width=\"28\" height=\"26\" rx=\"9\"/><path class=\"ftk4-pk\" d=\"M293 72v12M287 78h12\"/><path class=\"ftk4-pk\" d=\"M287 124h12\"/><text class=\"ftk4-yz ftk4-yz1\" x=\"293\" y=\"104\">%100</text><text class=\"ftk4-yz ftk4-yz2\" x=\"293\" y=\"104\">%230</text><text class=\"ftk4-yz ftk4-yz3\" x=\"293\" y=\"104\">%135</text></g></svg>"}, {"id": "sunum", "ad": "Sunum modu", "alt": "Yönergeye dokunun: Etkinlik yaklaşır, adım adım sesle ilerler ve cevaplar açılır.", "sure": 10, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk5\" role=\"img\"><style>.ftk5-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk5-s{fill:#9AA6AC}.ftk5-s2{fill:#C9D1D6}.ftk5-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk5-tb{fill:#9FDCD3;opacity:0}.ftk5-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk5-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk5-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk5-sy{transform-box:view-box;transform-origin:160px 92px;animation:ftk5-sy 10s cubic-bezier(.5,0,.3,1) infinite}.ftk5-yon{fill:#FFF3C4;stroke:#F2C94C;stroke-width:1.2}.ftk5-no{fill:#13897C}.ftk5-cer{fill:none;stroke:#F28C28;stroke-width:3;stroke-dasharray:620;stroke-dashoffset:620;animation:ftk5-cer 10s ease-in-out infinite}.ftk5-v{fill:#FFE082;opacity:0}.ftk5-v1{animation:ftk5-v1 10s infinite}.ftk5-v2{animation:ftk5-v2 10s infinite}.ftk5-v3{animation:ftk5-v3 10s infinite}.ftk5-cv{fill:#fff;stroke:#9AA6AC;stroke-width:1.5;stroke-dasharray:4 3}.ftk5-c{fill:#C62828;transform-box:fill-box;transform-origin:right center;transform:scaleX(0)}.ftk5-c1{animation:ftk5-c1 10s infinite}.ftk5-c2{animation:ftk5-c2 10s infinite}.ftk5-t{fill:none;stroke:#13897C;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24}.ftk5-t1{animation:ftk5-t1 10s infinite}.ftk5-t2{animation:ftk5-t2 10s infinite}.ftk5-el{animation:ftk5-el 10s infinite;transform-box:fill-box;transform-origin:center}.ftk5-bar{opacity:0;animation:ftk5-bar 10s infinite}.ftk5-bar>rect{fill:#1F2937}.ftk5-hp{fill:#fff}.ftk5-hd{fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;animation:ftk5-hd 1s ease-in-out infinite}.ftk5-okk{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ftk5-st{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#fff;text-anchor:middle;opacity:0}.ftk5-s1{animation:ftk5-s1 10s infinite}.ftk5-s2{animation:ftk5-s2 10s infinite}.ftk5-s3{animation:ftk5-s3 10s infinite}.ftk5-s4{animation:ftk5-s4 10s infinite}@keyframes ftk5-sy{0%,18%,90%,100%{transform:scale(1);opacity:1}26%,86%{transform:scale(1.26);opacity:1}88%{transform:scale(1.26);opacity:0}92%{transform:scale(1);opacity:0}}@keyframes ftk5-cer{0%,9%{stroke-dashoffset:620;opacity:1}18%,86%{stroke-dashoffset:0;opacity:1}90%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk5-el{0%,3%,12%,100%{opacity:0;transform:scale(.6)}6%{opacity:1;transform:scale(1)}10%{opacity:.4;transform:scale(1.6)}}@keyframes ftk5-v1{0%,28%,42%,100%{opacity:0}30%,40%{opacity:1}}@keyframes ftk5-v2{0%,42%,56%,100%{opacity:0}44%,54%{opacity:1}}@keyframes ftk5-v3{0%,56%,66%,100%{opacity:0}58%,64%{opacity:1}}@keyframes ftk5-c1{0%,64%{transform:scaleX(0)}69%,88%{transform:scaleX(1)}90%,100%{transform:scaleX(0)}}@keyframes ftk5-c2{0%,70%{transform:scaleX(0)}75%,88%{transform:scaleX(1)}90%,100%{transform:scaleX(0)}}@keyframes ftk5-t1{0%,76%{stroke-dashoffset:24}79%,88%{stroke-dashoffset:0}90%,100%{stroke-dashoffset:24}}@keyframes ftk5-t2{0%,79%{stroke-dashoffset:24}82%,88%{stroke-dashoffset:0}90%,100%{stroke-dashoffset:24}}@keyframes ftk5-bar{0%,22%,92%,100%{opacity:0;transform:translateY(8px)}26%,88%{opacity:1;transform:translateY(0)}}@keyframes ftk5-hd{0%,100%{opacity:.2}50%{opacity:1}}@keyframes ftk5-s1{0%,26%,42%,100%{opacity:0}27%,41%{opacity:1}}@keyframes ftk5-s2{0%,42%,56%,100%{opacity:0}43%,55%{opacity:1}}@keyframes ftk5-s3{0%,56%,66%,100%{opacity:0}57%,65%{opacity:1}}@keyframes ftk5-s4{0%,66%,92%,100%{opacity:0}67%,90%{opacity:1}}</style><defs><clipPath id=\"ftk5-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk5-c)\"><g class=\"ftk5-sy\"><rect class=\"ftk5-k\" x=\"56\" y=\"8\" width=\"208\" height=\"186\" rx=\"6\"/><rect class=\"ftk5-yon\" x=\"66\" y=\"18\" width=\"188\" height=\"22\" rx=\"6\"/><circle class=\"ftk5-no\" cx=\"242\" cy=\"29\" r=\"6\"/><rect class=\"ftk5-s\" x=\"140\" y=\"26.5\" width=\"92\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-s2\" x=\"78\" y=\"26.5\" width=\"52\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-v ftk5-v1\" x=\"72\" y=\"62\" width=\"176\" height=\"12\" rx=\"4\"/><rect class=\"ftk5-v ftk5-v2\" x=\"72\" y=\"80\" width=\"176\" height=\"12\" rx=\"4\"/><rect class=\"ftk5-v ftk5-v3\" x=\"72\" y=\"98\" width=\"176\" height=\"12\" rx=\"4\"/><rect class=\"ftk5-s\" x=\"96\" y=\"65.5\" width=\"144\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-s\" x=\"112\" y=\"83.5\" width=\"128\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-s\" x=\"104\" y=\"101.5\" width=\"136\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-cv\" x=\"166\" y=\"120\" width=\"80\" height=\"28\" rx=\"6\"/><rect class=\"ftk5-cv\" x=\"74\" y=\"120\" width=\"80\" height=\"28\" rx=\"6\"/><rect class=\"ftk5-c ftk5-c1\" x=\"178\" y=\"131\" width=\"46\" height=\"6\" rx=\"3\"/><rect class=\"ftk5-c ftk5-c2\" x=\"86\" y=\"131\" width=\"46\" height=\"6\" rx=\"3\"/><path class=\"ftk5-t ftk5-t1\" d=\"M228 133l5 5 9-10\"/><path class=\"ftk5-t ftk5-t2\" d=\"M136 133l5 5 9-10\"/><rect class=\"ftk5-s2\" x=\"80\" y=\"166\" width=\"160\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-s2\" x=\"80\" y=\"178\" width=\"120\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk5-cer\" x=\"64\" y=\"52\" width=\"192\" height=\"104\" rx=\"10\"/></g><circle class=\"ftk5-el\" cx=\"190\" cy=\"29\" r=\"9\"/><g class=\"ftk5-bar\"><rect x=\"196\" y=\"170\" width=\"112\" height=\"22\" rx=\"11\"/><path class=\"ftk5-hp\" d=\"M208 177.5h3.5l5-4.5v14l-5-4.5H208z\"/><path class=\"ftk5-hd\" d=\"M221 177q3 4 0 8\"/><text class=\"ftk5-st ftk5-s1\" x=\"252\" y=\"184.5\">1 / 4</text><text class=\"ftk5-st ftk5-s2\" x=\"252\" y=\"184.5\">2 / 4</text><text class=\"ftk5-st ftk5-s3\" x=\"252\" y=\"184.5\">3 / 4</text><text class=\"ftk5-st ftk5-s4\" x=\"252\" y=\"184.5\">4 / 4</text><path class=\"ftk5-okk\" d=\"M292 176l5 5-5 5\"/></g></g></svg>"}, {"id": "basit", "ad": "Basit mod", "alt": "Sade kitap: Sesler çalar, öğrenci etkinlikleri kendisi çözer.", "sure": 9, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk6\" role=\"img\"><style>.ftk6-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk6-s{fill:#9AA6AC}.ftk6-s2{fill:#C9D1D6}.ftk6-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk6-tb{fill:#9FDCD3;opacity:0}.ftk6-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk6-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk6-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk6-hb{fill:#13897C}.ftk6-hp{fill:#fff}.ftk6-dl{fill:none;stroke:#13897C;stroke-width:2.2;stroke-linecap:round;opacity:0}.ftk6-d1{animation:ftk6-d1 9s infinite}.ftk6-d2{animation:ftk6-d2 9s infinite}.ftk6-el{animation:ftk6-el 9s infinite;transform-box:fill-box;transform-origin:center}.ftk6-pr{fill:#DCE3E6}.ftk6-prv{fill:#13897C;transform-box:fill-box;transform-origin:left center;transform:scaleX(0);animation:ftk6-pr 9s linear infinite}.ftk6-cv{fill:#fff;stroke:#9AA6AC;stroke-width:1.5;stroke-dasharray:4 3}.ftk6-y{fill:none;stroke:#1565C0;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:150;stroke-dashoffset:150}.ftk6-y1{animation:ftk6-y1 9s infinite}.ftk6-y2{animation:ftk6-y2 9s infinite}.ftk6-kl{animation:ftk6-kl 9s ease-in-out infinite}@keyframes ftk6-el{0%,6%,16%,100%{opacity:0;transform:scale(.6)}9%{opacity:1;transform:scale(1)}14%{opacity:.4;transform:scale(1.6)}}@keyframes ftk6-d1{0%,10%,44%,100%{opacity:0}14%,18%,22%,26%,30%,34%,38%{opacity:1}16%,20%,24%,28%,32%,36%,40%{opacity:.25}}@keyframes ftk6-d2{0%,12%,44%,100%{opacity:0}16%,20%,24%,28%,32%,36%,40%{opacity:1}18%,22%,26%,30%,34%,38%,42%{opacity:.2}}@keyframes ftk6-pr{0%,10%{transform:scaleX(0)}44%{transform:scaleX(1)}90%{transform:scaleX(1)}96%,100%{transform:scaleX(0)}}@keyframes ftk6-y1{0%,50%{stroke-dashoffset:150;opacity:1}64%,90%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk6-y2{0%,66%{stroke-dashoffset:150;opacity:1}80%,90%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk6-kl{0%,46%{opacity:0;transform:translate(0,0)}50%{opacity:1;transform:translate(0,0)}56%{opacity:1;transform:translate(18px,-3px)}64%{opacity:1;transform:translate(44px,2px)}66%{opacity:1;transform:translate(92px,0)}72%{opacity:1;transform:translate(110px,-3px)}80%{opacity:1;transform:translate(136px,2px)}86%,100%{opacity:0;transform:translate(136px,2px)}}</style><defs><clipPath id=\"ftk6-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk6-c)\"><rect class=\"ftk6-k\" x=\"40\" y=\"10\" width=\"240\" height=\"180\" rx=\"6\"/><circle class=\"ftk6-hb\" cx=\"66\" cy=\"36\" r=\"12\"/><path class=\"ftk6-hp\" d=\"M60 32.5h3.5l5-4.5v16l-5-4.5H60z\"/><path class=\"ftk6-dl ftk6-d1\" d=\"M74 30q4 6 0 12\"/><path class=\"ftk6-dl ftk6-d2\" d=\"M79 25q8 11 0 22\"/><circle class=\"ftk6-el\" cx=\"66\" cy=\"36\" r=\"12\"/><rect class=\"ftk6-pr\" x=\"96\" y=\"34\" width=\"164\" height=\"4\" rx=\"2\"/><rect class=\"ftk6-prv\" x=\"96\" y=\"34\" width=\"164\" height=\"4\" rx=\"2\"/><rect class=\"ftk6-s\" x=\"60\" y=\"60\" width=\"200\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk6-s\" x=\"60\" y=\"73\" width=\"176\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk6-s\" x=\"60\" y=\"86\" width=\"190\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk6-s\" x=\"60\" y=\"99\" width=\"150\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk6-cv\" x=\"58\" y=\"118\" width=\"96\" height=\"36\" rx=\"6\"/><rect class=\"ftk6-cv\" x=\"166\" y=\"118\" width=\"96\" height=\"36\" rx=\"6\"/><path class=\"ftk6-y ftk6-y1\" d=\"M70 138c6-8 10 6 16-2s8 6 14-1 9 5 15-2 7 4 12 0\"/><path class=\"ftk6-y ftk6-y2\" d=\"M178 138c6-8 10 6 16-2s8 6 14-1 9 5 15-2 7 4 12 0\"/><rect class=\"ftk6-s2\" x=\"60\" y=\"168\" width=\"190\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk6-s2\" x=\"60\" y=\"179\" width=\"140\" height=\"5\" rx=\"2.5\"/><g class=\"ftk6-kl\"><g transform=\"translate(78 132) rotate(-35)\"><rect x=\"-3\" y=\"-30\" width=\"6\" height=\"26\" rx=\"1.5\" fill=\"#F2C94C\" stroke=\"#B8902A\" stroke-width=\".8\"/><path d=\"M-3-4h6l-3 6z\" fill=\"#E8D3A8\"/><path d=\"M-1.2-.2h2.4L0 2z\" fill=\"#33414A\"/></g></g></g></svg>"}, {"id": "kalem", "ad": "Kalem", "alt": "Kalem ve fosforlu kalemle beş renkte yazın, isterseniz geri alın.", "sure": 10, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk8\" role=\"img\"><style>.ftk8-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk8-s{fill:#9AA6AC}.ftk8-s2{fill:#C9D1D6}.ftk8-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk8-tb{fill:#9FDCD3;opacity:0}.ftk8-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk8-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk8-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk8-pil{fill:#fff;stroke:#DCE3E6;stroke-width:1.2}.ftk8-rt{fill:none;stroke:#13897C;stroke-width:2;animation:ftk8-rt 10s cubic-bezier(.5,0,.3,1) infinite}.ftk8-rr{fill:none;stroke:#13897C;stroke-width:2;animation:ftk8-rr 10s cubic-bezier(.5,0,.3,1) infinite}.ftk8-e{fill:none;stroke:#C62828;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:250;stroke-dashoffset:250;animation:ftk8-e 10s ease-in-out infinite}.ftk8-f{fill:none;stroke:#FFE45C;stroke-width:11;stroke-linecap:round;opacity:.6;stroke-dasharray:200;stroke-dashoffset:200;animation:ftk8-f 10s ease-in-out infinite}.ftk8-m{fill:none;stroke:#1565C0;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:120;stroke-dashoffset:120;animation:ftk8-m 10s ease-in-out infinite}.ftk8-gav{fill:#13897C;opacity:0;animation:ftk8-ga 10s infinite}.ftk8-gai{fill:none;stroke:#33414A;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}@keyframes ftk8-rt{0%,30%,58%,100%{transform:translateY(0)}34%,54%{transform:translateY(24px)}}@keyframes ftk8-rr{0%,4%{transform:translateY(0)}8%,30%{transform:translateY(18px)}34%,54%{transform:translateY(72px)}58%,92%{transform:translateY(36px)}96%,100%{transform:translateY(0)}}@keyframes ftk8-e{0%,9%{stroke-dashoffset:250;opacity:1}26%,90%{stroke-dashoffset:0;opacity:1}94%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk8-f{0%,36%{stroke-dashoffset:200;opacity:.6}52%,90%{stroke-dashoffset:0;opacity:.6}94%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk8-m{0%,60%{stroke-dashoffset:120;opacity:1}72%,77%{stroke-dashoffset:0;opacity:1}82%,100%{stroke-dashoffset:0;opacity:0}}@keyframes ftk8-ga{0%,76%,82%,100%{opacity:0}78%,80%{opacity:.22}}</style><defs><clipPath id=\"ftk8-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk8-c)\"><rect class=\"ftk8-k\" x=\"18\" y=\"10\" width=\"234\" height=\"180\" rx=\"6\"/><rect x=\"38\" y=\"28\" width=\"50\" height=\"7\" rx=\"3.5\" fill=\"#33414A\"/><rect class=\"ftk8-s\" x=\"96\" y=\"29\" width=\"136\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"52\" width=\"196\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"65\" width=\"170\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"78\" width=\"186\" height=\"5\" rx=\"2.5\"/><path class=\"ftk8-f\" d=\"M40 96H220\"/><rect class=\"ftk8-s\" x=\"38\" y=\"93.5\" width=\"180\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"118\" width=\"190\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"131\" width=\"150\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"144\" width=\"176\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk8-s\" x=\"38\" y=\"157\" width=\"120\" height=\"5\" rx=\"2.5\"/><path class=\"ftk8-e\" d=\"M63 31.5c-2-6 14-9 25-7.5s19 6 13 11-24 7-35 4-6-9 6-10.5\"/><path class=\"ftk8-m\" d=\"M190 150l8 9 18-22\"/><rect class=\"ftk8-pil\" x=\"262\" y=\"10\" width=\"44\" height=\"180\" rx=\"14\"/><path class=\"ftk8-ik\" transform=\"translate(284 30)\" d=\"M-5.5 5.5l1.2-4.2 7-7 3 3-7 7zM1-4l3 3\"/><g transform=\"translate(284 54)\"><rect x=\"-3\" y=\"-7\" width=\"6\" height=\"11\" rx=\"1.5\" fill=\"#FFE45C\" stroke=\"#5E6B72\" stroke-width=\"1.3\"/><path d=\"M-3 4h6l-1.5 4h-3z\" fill=\"none\" stroke=\"#5E6B72\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/></g><rect class=\"ftk8-rt\" x=\"272\" y=\"20\" width=\"24\" height=\"20\" rx=\"7\"/><circle cx=\"284\" cy=\"76\" r=\"6.5\" fill=\"#1F2937\"/><circle cx=\"284\" cy=\"94\" r=\"6.5\" fill=\"#D32F2F\"/><circle cx=\"284\" cy=\"112\" r=\"6.5\" fill=\"#1565C0\"/><circle cx=\"284\" cy=\"130\" r=\"6.5\" fill=\"#2E7D32\"/><circle cx=\"284\" cy=\"148\" r=\"6.5\" fill=\"#F9A825\"/><circle class=\"ftk8-rr\" cx=\"284\" cy=\"76\" r=\"9.5\"/><rect class=\"ftk8-gav\" x=\"272\" y=\"160\" width=\"24\" height=\"22\" rx=\"7\"/><path class=\"ftk8-gai\" d=\"M279 168h9a4 4 0 0 1 0 8h-4M282 164.5l-3.5 3.5 3.5 3.5\"/></g></svg>"}, {"id": "klavye", "ad": "Klavye", "alt": "Sayfaya klavyeyle yazın.", "sure": 9, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk9\" role=\"img\"><style>.ftk9-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk9-s{fill:#9AA6AC}.ftk9-s2{fill:#C9D1D6}.ftk9-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk9-tb{fill:#9FDCD3;opacity:0}.ftk9-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk9-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk9-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk9-kut{fill:#fff;stroke:#13897C;stroke-width:1.6;stroke-dasharray:5 3}.ftk9-ar{font:400 34px Arakom,'Geeza Pro','Noto Naskh Arabic','Times New Roman',serif;fill:#1F2937;text-anchor:end}.ftk9-ort{fill:#fff;transform-box:view-box;transform-origin:172px 0;animation:ftk9-ort 9s steps(1,end) infinite}.ftk9-im{fill:#13897C;animation:ftk9-im 9s steps(1,end) infinite,ftk9-yan .7s steps(1,end) infinite}.ftk9-kl{fill:#EEF2F4;stroke:#CDD5D8;stroke-width:1.2}.ftk9-tu{fill:#fff;stroke:#C9D1D6;stroke-width:1}.ftk9-tv{fill:#13897C;opacity:0}.ftk9-aa{font:400 9px Arakom,'Geeza Pro','Noto Naskh Arabic','Times New Roman',serif;fill:#5E6B72;text-anchor:middle}@keyframes ftk9-ort{0%{transform:scaleX(1)}16%{transform:scaleX(0.750)}28%{transform:scaleX(0.500)}40%{transform:scaleX(0.250)}52%{transform:scaleX(0.000)}88%{transform:scaleX(1)}}@keyframes ftk9-im{0%{transform:translateX(0)}16%{transform:translateX(-19.5px)}28%{transform:translateX(-39.0px)}40%{transform:translateX(-58.5px)}52%{transform:translateX(-78.0px)}88%{transform:translateX(0)}}@keyframes ftk9-yan{0%{opacity:1}50%{opacity:0}}@keyframes ftk9-b0{0%,14%,20%,100%{opacity:0}15%,19%{opacity:.85}}.ftk9-b0{animation:ftk9-b0 9s infinite}@keyframes ftk9-b1{0%,26%,32%,100%{opacity:0}27%,31%{opacity:.85}}.ftk9-b1{animation:ftk9-b1 9s infinite}@keyframes ftk9-b2{0%,38%,44%,100%{opacity:0}39%,43%{opacity:.85}}.ftk9-b2{animation:ftk9-b2 9s infinite}@keyframes ftk9-b3{0%,50%,56%,100%{opacity:0}51%,55%{opacity:.85}}.ftk9-b3{animation:ftk9-b3 9s infinite}</style><defs><clipPath id=\"ftk9-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk9-c)\"><rect class=\"ftk9-k\" x=\"30\" y=\"8\" width=\"260\" height=\"104\" rx=\"6\"/><rect class=\"ftk9-s\" x=\"46\" y=\"24\" width=\"60\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-s\" x=\"46\" y=\"37\" width=\"46\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-s\" x=\"46\" y=\"50\" width=\"56\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-s\" x=\"46\" y=\"63\" width=\"40\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-s\" x=\"46\" y=\"76\" width=\"52\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-s\" x=\"46\" y=\"89\" width=\"44\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk9-kut\" x=\"114\" y=\"34\" width=\"160\" height=\"50\" rx=\"8\"/><text class=\"ftk9-ar\" x=\"250\" y=\"70\">مَكْتَب</text><rect class=\"ftk9-ort\" x=\"172\" y=\"37\" width=\"78\" height=\"45\"/><rect class=\"ftk9-im\" x=\"250\" y=\"44\" width=\"2\" height=\"32\" rx=\"1\"/><rect class=\"ftk9-kl\" x=\"30\" y=\"116\" width=\"260\" height=\"80\" rx=\"10\"/><rect class=\"ftk9-tu\" x=\"253.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"263.5\" y=\"133.5\">ض</text><rect class=\"ftk9-tu\" x=\"230.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"240.5\" y=\"133.5\">ص</text><rect class=\"ftk9-tu\" x=\"207.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"217.5\" y=\"133.5\">ث</text><rect class=\"ftk9-tu\" x=\"184.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"194.5\" y=\"133.5\">ق</text><rect class=\"ftk9-tu\" x=\"161.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"171.5\" y=\"133.5\">ف</text><rect class=\"ftk9-tu\" x=\"138.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"148.5\" y=\"133.5\">غ</text><rect class=\"ftk9-tu\" x=\"115.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"125.5\" y=\"133.5\">ع</text><rect class=\"ftk9-tu\" x=\"92.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"102.5\" y=\"133.5\">ه</text><rect class=\"ftk9-tu\" x=\"69.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"79.5\" y=\"133.5\">خ</text><rect class=\"ftk9-tu\" x=\"46.5\" y=\"122\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"56.5\" y=\"133.5\">ح</text><rect class=\"ftk9-tu\" x=\"265.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"275.0\" y=\"153.5\">ش</text><rect class=\"ftk9-tu\" x=\"242.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"252.0\" y=\"153.5\">س</text><rect class=\"ftk9-tu\" x=\"219.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"229.0\" y=\"153.5\">ي</text><rect class=\"ftk9-tu\" x=\"196.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><rect class=\"ftk9-tv ftk9-b3\" x=\"196.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"206.0\" y=\"153.5\">ب</text><rect class=\"ftk9-tu\" x=\"173.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"183.0\" y=\"153.5\">ل</text><rect class=\"ftk9-tu\" x=\"150.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"160.0\" y=\"153.5\">ا</text><rect class=\"ftk9-tu\" x=\"127.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><rect class=\"ftk9-tv ftk9-b2\" x=\"127.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"137.0\" y=\"153.5\">ت</text><rect class=\"ftk9-tu\" x=\"104.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"114.0\" y=\"153.5\">ن</text><rect class=\"ftk9-tu\" x=\"81.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><rect class=\"ftk9-tv ftk9-b0\" x=\"81.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"91.0\" y=\"153.5\">م</text><rect class=\"ftk9-tu\" x=\"58.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><rect class=\"ftk9-tv ftk9-b1\" x=\"58.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"68.0\" y=\"153.5\">ك</text><rect class=\"ftk9-tu\" x=\"35.0\" y=\"142\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"45.0\" y=\"153.5\">ط</text><rect class=\"ftk9-tu\" x=\"242.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"252.0\" y=\"173.5\">ئ</text><rect class=\"ftk9-tu\" x=\"219.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"229.0\" y=\"173.5\">ء</text><rect class=\"ftk9-tu\" x=\"196.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"206.0\" y=\"173.5\">ؤ</text><rect class=\"ftk9-tu\" x=\"173.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"183.0\" y=\"173.5\">ر</text><rect class=\"ftk9-tu\" x=\"150.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"160.0\" y=\"173.5\">ى</text><rect class=\"ftk9-tu\" x=\"127.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"137.0\" y=\"173.5\">ة</text><rect class=\"ftk9-tu\" x=\"104.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"114.0\" y=\"173.5\">و</text><rect class=\"ftk9-tu\" x=\"81.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"91.0\" y=\"173.5\">ز</text><rect class=\"ftk9-tu\" x=\"58.0\" y=\"162\" width=\"20\" height=\"16\" rx=\"3\"/><text class=\"ftk9-aa\" x=\"68.0\" y=\"173.5\">ظ</text><rect class=\"ftk9-tu\" x=\"110\" y=\"182\" width=\"100\" height=\"10\" rx=\"3\"/></g></svg>"}, {"id": "tam", "ad": "Tam ekran", "alt": "Akıllı tahtada kitap bütün ekranı kaplar.", "sure": 8, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk10\" role=\"img\"><style>.ftk10-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk10-s{fill:#9AA6AC}.ftk10-s2{fill:#C9D1D6}.ftk10-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk10-tb{fill:#9FDCD3;opacity:0}.ftk10-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk10-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk10-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk10-tah{fill:#26323B}.ftk10-ek{fill:#E9EEF0}.ftk10-pen{transform-box:view-box;transform-origin:160px 92px;animation:ftk10-pen 8s cubic-bezier(.5,0,.3,1) infinite}.ftk10-pz{fill:#F7F9FA;stroke:#CDD5D8;stroke-width:1}.ftk10-ust{animation:ftk10-ust 8s infinite}.ftk10-ko{fill:none;stroke:#E35D5D;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;animation:ftk10-ko 8s cubic-bezier(.5,0,.3,1) infinite}.ftk10-k1{--x:-28px;--y:-14px}.ftk10-k2{--x:28px;--y:-14px}.ftk10-k3{--x:-28px;--y:14px}.ftk10-k4{--x:28px;--y:14px}.ftk10-f .ftk10-tb{animation:ftk10-f 8s infinite}@keyframes ftk10-pen{0%,16%,74%,100%{transform:scale(1,1)}28%,62%{transform:scale(1.47,1.47)}}@keyframes ftk10-ust{0%,18%,70%,100%{opacity:1}26%,64%{opacity:0}}@keyframes ftk10-ko{0%,10%,76%,100%{opacity:0;transform:translate(0,0)}14%{opacity:1;transform:translate(0,0)}28%,58%{opacity:1;transform:translate(var(--x),var(--y))}64%,70%{opacity:0;transform:translate(var(--x),var(--y))}}@keyframes ftk10-f{0%,100%{opacity:0}10%{opacity:0}11%,15%{opacity:1}16%{opacity:0}64%{opacity:0}65%,69%{opacity:1}70%{opacity:0}}</style><defs><clipPath id=\"ftk10-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk10-c)\"><rect x=\"146\" y=\"170\" width=\"28\" height=\"16\" fill=\"#4A5560\"/><rect x=\"112\" y=\"184\" width=\"96\" height=\"8\" rx=\"4\" fill=\"#4A5560\"/><rect class=\"ftk10-tah\" x=\"12\" y=\"6\" width=\"296\" height=\"168\" rx=\"10\"/><rect class=\"ftk10-ek\" x=\"22\" y=\"16\" width=\"276\" height=\"148\" rx=\"4\"/><g class=\"ftk10-pen\"><rect class=\"ftk10-pz\" x=\"70\" y=\"44\" width=\"180\" height=\"96\" rx=\"5\"/><g class=\"ftk10-ust\"><rect x=\"70\" y=\"44\" width=\"180\" height=\"12\" rx=\"5\" fill=\"#DCE3E6\"/><circle cx=\"78\" cy=\"50\" r=\"2\" fill=\"#E35D5D\"/><circle cx=\"85\" cy=\"50\" r=\"2\" fill=\"#F2C94C\"/><circle cx=\"92\" cy=\"50\" r=\"2\" fill=\"#4CAF7A\"/><rect x=\"110\" y=\"47.5\" width=\"90\" height=\"5\" rx=\"2.5\" fill=\"#fff\"/></g><rect class=\"ftk10-k\" x=\"104\" y=\"62\" width=\"56\" height=\"72\" rx=\"3\"/><rect class=\"ftk10-k\" x=\"160\" y=\"62\" width=\"56\" height=\"72\" rx=\"3\"/><rect class=\"ftk10-s\" x=\"111\" y=\"72\" width=\"42\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"111\" y=\"81\" width=\"34\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"111\" y=\"90\" width=\"40\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"111\" y=\"99\" width=\"30\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"111\" y=\"108\" width=\"38\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"111\" y=\"117\" width=\"28\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"72\" width=\"40\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"81\" width=\"30\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"90\" width=\"42\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"99\" width=\"34\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"108\" width=\"26\" height=\"5\" rx=\"2.5\"/><rect class=\"ftk10-s\" x=\"167\" y=\"117\" width=\"38\" height=\"5\" rx=\"2.5\"/></g><path class=\"ftk10-ko ftk10-k1\" d=\"M76 70v-10h10\"/><path class=\"ftk10-ko ftk10-k2\" d=\"M244 70v-10h-10\"/><path class=\"ftk10-ko ftk10-k3\" d=\"M76 114v10h10\"/><path class=\"ftk10-ko ftk10-k4\" d=\"M244 114v10h-10\"/><g class=\"ftk10-f\"><rect class=\"ftk10-tk\" x=\"270\" y=\"136\" width=\"24\" height=\"20\" rx=\"4\"/><rect class=\"ftk10-tb\" x=\"270\" y=\"136\" width=\"24\" height=\"20\" rx=\"4\"/><text class=\"ftk10-tx\" x=\"282.0\" y=\"149.96\" style=\"font-size:11px\">F</text></g></g></svg>"}, {"id": "kisayol", "ad": "Kısayollar", "alt": "Klavye kısayollarıyla daha hızlı çalışın.", "sure": 12, "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 200\" class=\"ftk ftk-ftk11\" role=\"img\"><style>.ftk11-k{fill:#fff;stroke:#CDD5D8;stroke-width:1.5}.ftk11-s{fill:#9AA6AC}.ftk11-s2{fill:#C9D1D6}.ftk11-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk11-tb{fill:#9FDCD3;opacity:0}.ftk11-tx{font:600 10px Arakom,'Segoe UI',system-ui,sans-serif;fill:#33414A;text-anchor:middle}.ftk11-el{fill:rgba(19,137,124,.25);stroke:#13897C;stroke-width:2;opacity:0}.ftk11-ik{fill:none;stroke:#5E6B72;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ftk11-ad{font:500 9.5px Arakom,'Segoe UI',system-ui,sans-serif;fill:#5E6B72;text-anchor:middle}.ftk11-tk{fill:#fff;stroke:#B8C2C8;stroke-width:1.2}.ftk11-tb{fill:#13897C}.ftk11-tx{font:600 15px Arakom,'Segoe UI',system-ui,sans-serif}.ftk11-g{transform-box:fill-box;transform-origin:center bottom}@keyframes ftk11-a0{0%,0.0%,12.5%,100%{opacity:0}1.5%,11.0%{opacity:.95}}@keyframes ftk11-g0{0%,0.0%,12.5%,100%{transform:translateY(0)}1.5%,4.0%{transform:translateY(2px)}6.0%,11.0%{transform:translateY(0)}}@keyframes ftk11-y0{0%,0.0%,12.5%,100%{fill:#33414A}1.5%,11.0%{fill:#fff}}@keyframes ftk11-n0{0%,0.0%,12.5%,100%{fill:#5E6B72}1.5%,11.0%{fill:#13897C}}.ftk11-c0 .ftk11-tb{opacity:0;animation:ftk11-a0 12s infinite}.ftk11-c0 .ftk11-g{animation:ftk11-g0 12s infinite}.ftk11-c0 .ftk11-tx{animation:ftk11-y0 12s infinite}.ftk11-c0 .ftk11-ad{animation:ftk11-n0 12s infinite}@keyframes ftk11-a1{0%,12.5%,25.0%,100%{opacity:0}14.0%,23.5%{opacity:.95}}@keyframes ftk11-g1{0%,12.5%,25.0%,100%{transform:translateY(0)}14.0%,16.5%{transform:translateY(2px)}18.5%,23.5%{transform:translateY(0)}}@keyframes ftk11-y1{0%,12.5%,25.0%,100%{fill:#33414A}14.0%,23.5%{fill:#fff}}@keyframes ftk11-n1{0%,12.5%,25.0%,100%{fill:#5E6B72}14.0%,23.5%{fill:#13897C}}.ftk11-c1 .ftk11-tb{opacity:0;animation:ftk11-a1 12s infinite}.ftk11-c1 .ftk11-g{animation:ftk11-g1 12s infinite}.ftk11-c1 .ftk11-tx{animation:ftk11-y1 12s infinite}.ftk11-c1 .ftk11-ad{animation:ftk11-n1 12s infinite}@keyframes ftk11-a2{0%,25.0%,37.5%,100%{opacity:0}26.5%,36.0%{opacity:.95}}@keyframes ftk11-g2{0%,25.0%,37.5%,100%{transform:translateY(0)}26.5%,29.0%{transform:translateY(2px)}31.0%,36.0%{transform:translateY(0)}}@keyframes ftk11-y2{0%,25.0%,37.5%,100%{fill:#33414A}26.5%,36.0%{fill:#fff}}@keyframes ftk11-n2{0%,25.0%,37.5%,100%{fill:#5E6B72}26.5%,36.0%{fill:#13897C}}.ftk11-c2 .ftk11-tb{opacity:0;animation:ftk11-a2 12s infinite}.ftk11-c2 .ftk11-g{animation:ftk11-g2 12s infinite}.ftk11-c2 .ftk11-tx{animation:ftk11-y2 12s infinite}.ftk11-c2 .ftk11-ad{animation:ftk11-n2 12s infinite}@keyframes ftk11-a3{0%,37.5%,50.0%,100%{opacity:0}39.0%,48.5%{opacity:.95}}@keyframes ftk11-g3{0%,37.5%,50.0%,100%{transform:translateY(0)}39.0%,41.5%{transform:translateY(2px)}43.5%,48.5%{transform:translateY(0)}}@keyframes ftk11-y3{0%,37.5%,50.0%,100%{fill:#33414A}39.0%,48.5%{fill:#fff}}@keyframes ftk11-n3{0%,37.5%,50.0%,100%{fill:#5E6B72}39.0%,48.5%{fill:#13897C}}.ftk11-c3 .ftk11-tb{opacity:0;animation:ftk11-a3 12s infinite}.ftk11-c3 .ftk11-g{animation:ftk11-g3 12s infinite}.ftk11-c3 .ftk11-tx{animation:ftk11-y3 12s infinite}.ftk11-c3 .ftk11-ad{animation:ftk11-n3 12s infinite}@keyframes ftk11-a4{0%,50.0%,62.5%,100%{opacity:0}51.5%,61.0%{opacity:.95}}@keyframes ftk11-g4{0%,50.0%,62.5%,100%{transform:translateY(0)}51.5%,54.0%{transform:translateY(2px)}56.0%,61.0%{transform:translateY(0)}}@keyframes ftk11-y4{0%,50.0%,62.5%,100%{fill:#33414A}51.5%,61.0%{fill:#fff}}@keyframes ftk11-n4{0%,50.0%,62.5%,100%{fill:#5E6B72}51.5%,61.0%{fill:#13897C}}.ftk11-c4 .ftk11-tb{opacity:0;animation:ftk11-a4 12s infinite}.ftk11-c4 .ftk11-g{animation:ftk11-g4 12s infinite}.ftk11-c4 .ftk11-tx{animation:ftk11-y4 12s infinite}.ftk11-c4 .ftk11-ad{animation:ftk11-n4 12s infinite}@keyframes ftk11-a5{0%,62.5%,75.0%,100%{opacity:0}64.0%,73.5%{opacity:.95}}@keyframes ftk11-g5{0%,62.5%,75.0%,100%{transform:translateY(0)}64.0%,66.5%{transform:translateY(2px)}68.5%,73.5%{transform:translateY(0)}}@keyframes ftk11-y5{0%,62.5%,75.0%,100%{fill:#33414A}64.0%,73.5%{fill:#fff}}@keyframes ftk11-n5{0%,62.5%,75.0%,100%{fill:#5E6B72}64.0%,73.5%{fill:#13897C}}.ftk11-c5 .ftk11-tb{opacity:0;animation:ftk11-a5 12s infinite}.ftk11-c5 .ftk11-g{animation:ftk11-g5 12s infinite}.ftk11-c5 .ftk11-tx{animation:ftk11-y5 12s infinite}.ftk11-c5 .ftk11-ad{animation:ftk11-n5 12s infinite}@keyframes ftk11-a6{0%,75.0%,87.5%,100%{opacity:0}76.5%,86.0%{opacity:.95}}@keyframes ftk11-g6{0%,75.0%,87.5%,100%{transform:translateY(0)}76.5%,79.0%{transform:translateY(2px)}81.0%,86.0%{transform:translateY(0)}}@keyframes ftk11-y6{0%,75.0%,87.5%,100%{fill:#33414A}76.5%,86.0%{fill:#fff}}@keyframes ftk11-n6{0%,75.0%,87.5%,100%{fill:#5E6B72}76.5%,86.0%{fill:#13897C}}.ftk11-c6 .ftk11-tb{opacity:0;animation:ftk11-a6 12s infinite}.ftk11-c6 .ftk11-g{animation:ftk11-g6 12s infinite}.ftk11-c6 .ftk11-tx{animation:ftk11-y6 12s infinite}.ftk11-c6 .ftk11-ad{animation:ftk11-n6 12s infinite}@keyframes ftk11-a7{0%,87.5%,100.0%,100%{opacity:0}89.0%,98.5%{opacity:.95}}@keyframes ftk11-g7{0%,87.5%,100.0%,100%{transform:translateY(0)}89.0%,91.5%{transform:translateY(2px)}93.5%,98.5%{transform:translateY(0)}}@keyframes ftk11-y7{0%,87.5%,100.0%,100%{fill:#33414A}89.0%,98.5%{fill:#fff}}@keyframes ftk11-n7{0%,87.5%,100.0%,100%{fill:#5E6B72}89.0%,98.5%{fill:#13897C}}.ftk11-c7 .ftk11-tb{opacity:0;animation:ftk11-a7 12s infinite}.ftk11-c7 .ftk11-g{animation:ftk11-g7 12s infinite}.ftk11-c7 .ftk11-tx{animation:ftk11-y7 12s infinite}.ftk11-c7 .ftk11-ad{animation:ftk11-n7 12s infinite}</style><defs><clipPath id=\"ftk11-c\"><rect width=\"320\" height=\"200\" rx=\"12\"/></clipPath></defs><g clip-path=\"url(#ftk11-c)\"><g class=\"ftk11-c0\"><g class=\"ftk11-g\"><rect x=\"22\" y=\"29\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"22\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"22\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"52.0\" y=\"52.5\" text-anchor=\"middle\">← →</text></g><text class=\"ftk11-ad\" x=\"52.0\" y=\"86\">Sayfa</text></g><g class=\"ftk11-c1\"><g class=\"ftk11-g\"><rect x=\"94\" y=\"29\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"94\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"94\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"124.0\" y=\"52.5\" text-anchor=\"middle\">+ / −</text></g><text class=\"ftk11-ad\" x=\"124.0\" y=\"86\">Yakınlık</text></g><g class=\"ftk11-c2\"><g class=\"ftk11-g\"><rect x=\"166\" y=\"29\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"166\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"166\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"196.0\" y=\"52.5\" text-anchor=\"middle\">P</text></g><text class=\"ftk11-ad\" x=\"196.0\" y=\"86\">Kalem</text></g><g class=\"ftk11-c3\"><g class=\"ftk11-g\"><rect x=\"238\" y=\"29\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"238\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"238\" y=\"26\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"268.0\" y=\"52.5\" text-anchor=\"middle\">H</text></g><text class=\"ftk11-ad\" x=\"268.0\" y=\"86\">Düğmeler</text></g><g class=\"ftk11-c4\"><g class=\"ftk11-g\"><rect x=\"22\" y=\"113\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"22\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"22\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"52.0\" y=\"136.5\" text-anchor=\"middle\">F</text></g><text class=\"ftk11-ad\" x=\"52.0\" y=\"170\">Tam ekran</text></g><g class=\"ftk11-c5\"><g class=\"ftk11-g\"><rect x=\"94\" y=\"113\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"94\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"94\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"124.0\" y=\"136.5\" text-anchor=\"middle\">Y</text></g><text class=\"ftk11-ad\" x=\"124.0\" y=\"170\">Menü</text></g><g class=\"ftk11-c6\"><g class=\"ftk11-g\"><rect x=\"166\" y=\"113\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"166\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"166\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"196.0\" y=\"136.5\" text-anchor=\"middle\">I</text></g><text class=\"ftk11-ad\" x=\"196.0\" y=\"170\">İçindekiler</text></g><g class=\"ftk11-c7\"><g class=\"ftk11-g\"><rect x=\"238\" y=\"113\" width=\"60\" height=\"42\" rx=\"8\" fill=\"#DCE3E6\"/><rect class=\"ftk11-tk\" x=\"238\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><rect class=\"ftk11-tb\" x=\"238\" y=\"110\" width=\"60\" height=\"42\" rx=\"8\"/><text class=\"ftk11-tx\" x=\"268.0\" y=\"136.5\" text-anchor=\"middle\">Esc</text></g><text class=\"ftk11-ad\" x=\"268.0\" y=\"170\">Kapat</text></g></g></svg>"}];
  var CSS = ".ftk-tus .ftk-yeni{position:absolute;top:6px;left:24px;width:8px;height:8px;border-radius:50%;background:#F28C28;box-shadow:0 0 0 2px #fff}\n.ftk-tus{position:relative}\n.ftk-ik{overflow:visible}\n.ftk-ik-s{transform-box:fill-box;transform-origin:50% 85%;animation:ftkSoru 2.6s ease-in-out infinite}\n.ftk-ik-u{transform-box:fill-box;transform-origin:50% 100%;animation:ftkUnlem 2.6s ease-in-out infinite}\nhtml.yanli .ust .araclar > #tTanitim,html.yanli .ust .araclar > #tBasit{order:-3}\n.ftk-pen{position:fixed;inset:0;z-index:2147483000;background:rgba(20,28,34,.5);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Arakom,serif;animation:ftkGir .2s ease-out}\n@keyframes ftkGir{from{opacity:0}to{opacity:1}}\n.ftk-kutu{background:#fff;border-radius:20px;box-shadow:0 22px 60px rgba(0,0,0,.3);width:min(880px,100%);max-height:calc(100vh - 28px);overflow:auto;padding:16px 20px 16px;color:#1F2430;display:flex;flex-direction:column;gap:12px;animation:ftkKutu .25s cubic-bezier(.2,.9,.3,1.2)}\n@keyframes ftkKutu{from{transform:translateY(10px) scale(.98)}to{transform:none}}\n.ftk-ust{display:flex;align-items:center;gap:10px}\n.ftk-ust b{font-size:21px;font-weight:600;flex:1}\n.ftk-x{width:40px;height:40px;border-radius:50%;border:0;background:#EEF2F3;cursor:pointer;display:grid;place-items:center;flex:none}\n.ftk-x:hover{background:#E1E8EA}\n.ftk-x svg{width:20px;height:20px;fill:none;stroke:#33414A;stroke-width:2.2;stroke-linecap:round}\n.ftk-sahne{position:relative;background:#E9EEF0;border-radius:16px;aspect-ratio:16/10;max-height:calc(100vh - 372px);min-height:190px;flex:none;overflow:hidden}\n.ftk-sahne svg{position:absolute;inset:0;width:100%;height:100%;display:block}\n.ftk-sahne .ftk-dg{position:absolute;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:50%;border:0;background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.12);cursor:pointer;display:grid;place-items:center;opacity:0;transition:opacity .2s}\n.ftk-sahne:hover .ftk-dg,.ftk-sahne .ftk-dg:focus-visible{opacity:1}\n.ftk-sahne .ftk-dg svg{position:static;width:22px;height:22px;fill:none;stroke:#13897C;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}\n.ftk-geri{left:10px}.ftk-ileri{right:10px}\n.ftk-sayac{font-size:14px;color:#8A969C;margin-right:4px}\n.ftk-kutu:focus,.ftk-kutu button:focus:not(:focus-visible){outline:none}\n.ftk-cubuk{height:4px;border-radius:2px;background:#E3E8E7;overflow:hidden;margin-top:-4px}\n.ftk-cubuk i{display:block;height:100%;width:100%;background:#13897C;transform-origin:left center;transform:scaleX(0)}\n.ftk-cubuk.ftk-ak i{animation:ftkCubuk var(--sure,8s) linear forwards}\n.ftk-cubuk.ftk-dur i{animation-play-state:paused}\n@keyframes ftkCubuk{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n.ftk-yazi{display:flex;align-items:center;gap:14px;min-height:52px}\n.ftk-yazi div{flex:1;min-width:0}\n.ftk-yazi h3{margin:0;font-size:22px;font-weight:600;color:#13897C}\n.ftk-yazi p{margin:2px 0 0;font-size:16px;color:#50605C;line-height:1.35}\n.ftk-oy{width:44px;height:44px;border-radius:50%;border:2px solid #CFE3DF;background:#fff;cursor:pointer;display:grid;place-items:center;flex:none}\n.ftk-oy svg{width:18px;height:18px;fill:#13897C}\n.ftk-oy:hover{background:#F1F8F6}\n.ftk-liste{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}\n.ftk-liste button{--r:#13897C;--z:#E3F4F0;min-width:0;min-height:46px;border:2px solid transparent;background:var(--z);border-radius:13px;padding:5px 8px 5px 6px;font:inherit;font-size:16px;font-weight:700;color:#1F2430;cursor:pointer;display:flex;align-items:center;gap:8px;text-align:left;line-height:1.1;transition:transform .15s,box-shadow .15s,background .15s}\n.ftk-liste button svg{flex:none;width:32px;height:32px;padding:6px;box-sizing:border-box;border-radius:9px;background:var(--r);fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}\n.ftk-liste button:hover{border-color:var(--r);transform:translateY(-1px)}\n.ftk-liste button[aria-current=\"true\"]{background:var(--r);color:#fff;box-shadow:0 5px 14px -4px var(--r)}\n.ftk-liste button[aria-current=\"true\"] svg{background:#fff;stroke:var(--r)}\n.ftk-alt{display:flex;align-items:center;justify-content:flex-end}\n.ftk-alt button{font:inherit;font-size:16px;cursor:pointer;min-height:42px;border-radius:12px}\n.ftk-bir{border:0;background:#33414A;color:#fff;font-weight:600;padding:0 18px;display:inline-flex;align-items:center;gap:9px}\n.ftk-bir:hover{background:#1F2A31}\n.ftk-bir svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}\n.ftk-kend{border:0;background:none;color:#50605C;padding:0 4px;display:inline-flex;align-items:center;gap:10px}\n.ftk-kend i{width:38px;height:22px;border-radius:11px;background:#C2CCCF;position:relative;transition:background .15s}\n.ftk-kend i::after{content:\"\";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}\n.ftk-kend[aria-checked=\"true\"] i{background:#13897C}.ftk-kend[aria-checked=\"true\"] i::after{transform:translateX(16px)}\n@media (max-width:640px){\n  .ftk-pen{padding:0;align-items:flex-end}\n  .ftk-kutu{border-radius:18px 18px 0 0;padding:12px 12px 14px;gap:10px;max-height:100vh}\n  .ftk-ust b{font-size:18px}\n  .ftk-yazi h3{font-size:19px}.ftk-yazi p{font-size:14.5px}\n  .ftk-sahne{max-height:none;min-height:0}\n  .ftk-liste{grid-template-columns:repeat(3,1fr);gap:6px}\n  .ftk-liste button{font-size:13.5px;min-height:42px;gap:6px;padding:4px 5px 4px 4px}\n  .ftk-liste button svg{width:26px;height:26px;padding:4.5px}\n  .ftk-alt{justify-content:center}\n  .ftk-sahne .ftk-dg{display:none}\n}\n.ftk-isaret{display:inline-block;vertical-align:-8px;margin-left:6px}\n.ftk-isaret svg{width:46px;height:34px;display:block;overflow:visible}\n.ftk-isaret text{font:800 30px 'Segoe UI',system-ui,sans-serif;text-anchor:middle}\n.ftk-is-s{fill:#13897C;transform-box:fill-box;transform-origin:50% 85%;animation:ftkSoru 2.6s ease-in-out infinite}\n.ftk-is-u{fill:#F28C28;transform-box:fill-box;transform-origin:50% 100%;animation:ftkUnlem 2.6s ease-in-out infinite}\n.ftk-is-k{fill:#F2C94C;transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:ftkKivilcim 2.6s ease-out infinite}\n@keyframes ftkSoru{0%,100%{transform:rotate(0)}8%{transform:rotate(-16deg)}16%{transform:rotate(13deg)}24%{transform:rotate(-8deg)}32%{transform:rotate(4deg)}40%{transform:rotate(0)}}\n@keyframes ftkUnlem{0%,46%{transform:translateY(0) scale(1,1)}54%{transform:translateY(0) scale(1.18,.8)}66%{transform:translateY(-8px) scale(.9,1.12)}78%{transform:translateY(0) scale(1.12,.88)}86%,100%{transform:translateY(0) scale(1,1)}}\n@keyframes ftkKivilcim{0%,60%{opacity:0;transform:scale(.3)}68%{opacity:1;transform:scale(1)}82%,100%{opacity:0;transform:scale(1.3)}}\n@media (prefers-reduced-motion:reduce){.ftk-sahne svg *{animation-duration:0s!important}.ftk-cubuk i{animation:none!important}.ftk-isaret *{animation:none!important;opacity:1}.ftk-ik *{animation:none!important}.ftk-is-k{opacity:0!important}}\n.ftk-sahne-ic svg,.ftk-sahne-ic svg *{animation-play-state:var(--ftk-oyna,running)!important}";
  var IK_TUS = "<svg viewBox=\"0 0 24 24\" class=\"ftk-ik\"><g class=\"ftk-ik-s\"><path d=\"M4.6 8.4a3.6 3.6 0 1 1 5.2 3.2c-1.1.6-1.6 1.3-1.6 2.5v.6\" style=\"stroke:#13897C;stroke-width:2.4;fill:none\"/><circle cx=\"8.2\" cy=\"18.6\" r=\"1.45\" style=\"fill:#13897C;stroke:none\"/></g><g class=\"ftk-ik-u\"><path d=\"M17.2 4.8v9.4\" style=\"stroke:#F28C28;stroke-width:2.6;fill:none\"/><circle cx=\"17.2\" cy=\"18.6\" r=\"1.55\" style=\"fill:#F28C28;stroke:none\"/></g></svg>";
  /* ANİMASYONLU ? ! (20.12.2026) — öğretmen: «kitabı tanıyın kısmında animasyonlu ünlem ve soru işareti olsun» */
  var ISARET = "<span class=\"ftk-isaret\" aria-hidden=\"true\"><svg viewBox=\"0 0 38 28\" preserveAspectRatio=\"xMinYMid meet\"><text class=\"ftk-is-s\" x=\"10\" y=\"26\">?</text><text class=\"ftk-is-u\" x=\"26\" y=\"26\">!</text><path class=\"ftk-is-k\" d=\"M34 2l1.2 2.6L38 5.8l-2.8 1.2L34 9.6l-1.2-2.6L30 5.8l2.8-1.2z\"/></svg></span>";
  var GORDU = 'kitap_tanitimGordu';
  var ACMA = 'kitap_tanitimAcma', OTURUM = 'kitap_tanitimOturum', bekler = false;
  /* başlıkların simgesi ve rengi: [çizim, renk, açık zemin] */
  var BAS = {
    sayfa: ['<path d="M12 6c-2-1.6-4.6-2-8-2v14c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2V4c-3.4 0-6 .4-8 2zM12 6v14"/>', '#13897C', '#E0F3EF'],
    menu: ['<path d="M4 6h16M4 12h16M4 18h16"/>', '#C2410C', '#FDEBDD'],
    gezin: ['<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', '#1E5BD8', '#E4EDFD'],
    yakin: ['<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>', '#7C3AED', '#EFE7FD'],
    sunum: ['<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M7 9h6M7 12h4"/>', '#0E7C66', '#DDF2EC'],
    basit: ['<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M9.2 11.5h6.4M9.2 14.6h6.4M9.2 17.7h4"/>', '#1E5BD8', '#E4EDFD'],
    kalem: ['<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/>', '#B45309', '#FDF0D3'],
    klavye: ['<rect x="2.6" y="6" width="18.8" height="12" rx="2"/><path d="M6.5 10h.1M10 10h.1M13.5 10h.1M17 10h.1M8 14h8"/>', '#0369A1', '#DFF1FB'],
    tam: ['<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', '#D93025', '#FDE7E5'],
    kisayol: ['<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', '#4D7C0F', '#EBF5D9']
  };
  var pen = null, no = 0, oto = true, zam = 0, eskiOdak = null;
  function stil() {
    if (document.getElementById('ftkStil')) return;
    var s = document.createElement('style'); s.id = 'ftkStil'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function el(s) { return pen && pen.querySelector(s); }
  function goster(n) {
    no = (n + S.length) % S.length;
    var s = S[no];
    el('.ftk-sahne-ic').innerHTML = s.svg;
    el('.ftk-yazi h3').textContent = s.ad;
    el('.ftk-yazi p').textContent = s.alt;
    el('.ftk-sayac').textContent = (no + 1) + ' / ' + S.length;
    [].forEach.call(pen.querySelectorAll('.ftk-liste button'), function (b, i) { b.setAttribute('aria-current', i === no ? 'true' : 'false'); });
    var cur = pen.querySelector('.ftk-liste [aria-current="true"]');
    if (cur && cur.scrollIntoView && window.innerWidth <= 640) try { cur.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) { }
    var c = el('.ftk-cubuk'); c.style.setProperty('--sure', s.sure + 's');
    c.classList.remove('ftk-ak'); void c.offsetWidth; c.classList.add('ftk-ak');
    zamanla();
  }
  function zamanla() {
    clearTimeout(zam);
    var c = el('.ftk-cubuk'); if (c) c.classList.toggle('ftk-dur', !oto);
    oynatSimge();
    if (oto) zam = setTimeout(function () { goster(no + 1); }, S[no].sure * 1000 + 300);
  }
  function oynatSimge() {
    var b = el('.ftk-oy'); if (!b) return;
    b.innerHTML = oto ? '<svg viewBox="0 0 20 20"><rect x="4.5" y="3.5" width="4" height="13" rx="1.2"/><rect x="11.5" y="3.5" width="4" height="13" rx="1.2"/></svg>'
      : '<svg viewBox="0 0 20 20"><path d="M6 3.5v13l11-6.5z"/></svg>';
    b.title = oto ? 'Durdur (boşluk)' : 'Oynat (boşluk)'; b.setAttribute('aria-label', b.title);
    var ic = el('.ftk-sahne-ic'); if (ic) ic.style.setProperty('--ftk-oyna', oto ? 'running' : 'paused');
  }
  function tus(e) {
    if (!pen) return;
    var k = e.key;
    if (k === 'Escape' || k === 'Esc') { kapat(); }
    else if (k === 'ArrowRight' || k === 'PageDown') { goster(no + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { goster(no - 1); }
    else if (k === ' ' || k === 'Spacebar') { oto = !oto; zamanla(); }
    else if (k === 'Tab') return;
    else return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }
  function kapat() {
    if (!pen) return;
    clearTimeout(zam);
    document.removeEventListener('keydown', tus, true);
    pen.parentNode && pen.parentNode.removeChild(pen); pen = null;
    if (eskiOdak && eskiOdak.focus) try { eskiOdak.focus(); } catch (e) { }
  }
  function acma() { try { return localStorage.getItem(ACMA) === '1'; } catch (e) { return false; } }
  function acmaYaz(v) { try { if (v) localStorage.setItem(ACMA, '1'); else localStorage.removeItem(ACMA); } catch (e) { } }
  function ac(n, kendi) {
    stil(); kapat();
    eskiOdak = document.activeElement;
    try { localStorage.setItem(GORDU, '1'); } catch (e) { }
    var y = document.querySelector('#tTanitim .ftk-yeni'); if (y) y.parentNode.removeChild(y);
    pen = document.createElement('div');
    pen.className = 'ftk-pen'; pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true'); pen.setAttribute('aria-label', 'Kitabı tanıyın');
    var ok = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; };
    pen.innerHTML = '<div class="ftk-kutu">' +
      '<div class="ftk-ust"><b>Kitabı tanıyın' + ISARET + '</b><span class="ftk-sayac"></span><button type="button" class="ftk-x" aria-label="Kapat" title="Kapat (Esc)">' + ok('M7 7l10 10M17 7L7 17') + '</button></div>' +
      '<div class="ftk-sahne"><div class="ftk-sahne-ic"></div>' +
      '<button type="button" class="ftk-dg ftk-geri" aria-label="Önceki" title="Önceki (←)">' + ok('M14.5 6l-6 6 6 6') + '</button>' +
      '<button type="button" class="ftk-dg ftk-ileri" aria-label="Sonraki" title="Sonraki (→)">' + ok('M9.5 6l6 6-6 6') + '</button>' +
      '</div>' +
      '<div class="ftk-cubuk"><i></i></div>' +
      '<div class="ftk-yazi"><div><h3></h3><p></p></div><button type="button" class="ftk-oy"></button></div>' +
      '<div class="ftk-liste">' + S.map(function (s, i) {
        var B = BAS[s.id] || BAS.sayfa;
        return '<button type="button" data-n="' + i + '" style="--r:' + B[1] + ';--z:' + B[2] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + B[0] + '</svg><span>' + s.ad + '</span></button>';
      }).join('') + '</div>' +
      '<div class="ftk-alt">' + (kendi ? '<button type="button" class="ftk-bir" title="Bir daha kendiliğinden açılmaz; sol menüdeki «Tanıtım»dan her zaman açabilirsiniz">' + ok('M7 7l10 10M17 7L7 17') + 'Bir daha açılmasın</button>'
        : '<button type="button" class="ftk-kend" role="switch" aria-checked="' + (acma() ? 'false' : 'true') + '">Kitap açılınca göster<i></i></button>') + '</div>' +
      '</div>';
    document.body.appendChild(pen);
    pen.addEventListener('click', function (e) {
      var t = e.target;
      if (t === pen || t.closest('.ftk-x')) return kapat();
      if (t.closest('.ftk-bir')) { acmaYaz(true); return kapat(); }
      var kd = t.closest('.ftk-kend'); if (kd) { acmaYaz(!acma()); kd.setAttribute('aria-checked', acma() ? 'false' : 'true'); return; }
      if (t.closest('.ftk-geri')) { goster(no - 1); return; }
      if (t.closest('.ftk-ileri')) { goster(no + 1); return; }
      if (t.closest('.ftk-oy')) { oto = !oto; zamanla(); return; }
      var b = t.closest('.ftk-liste button'); if (b) { goster(+b.getAttribute('data-n')); return; }
    });
    /* kaydırarak sahne değiştir (dokunmatik) */
    var sx = null, sh = el('.ftk-sahne');
    sh.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    sh.addEventListener('pointerup', function (e) { if (sx === null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) goster(no + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', tus, true);
    oto = true;
    goster(typeof n === 'number' ? n : 0);
    var k = el('.ftk-kutu'); k.tabIndex = -1; try { k.focus({ preventScroll: true }); } catch (e) { }
  }
  /* kitap açılınca: bu sekmede bir kez (mod değişince sayfa yenilenir, yeniden gelmesin) */
  function izleyen() { try { return window.parent !== window && /[?&]rol=izle\b/.test(window.parent.location.search); } catch (e) { return false; } }
  function kendiliginden() {
    var gor = false; try { gor = sessionStorage.getItem(OTURUM) === '1'; } catch (e) { }
    if (gor || acma() || izleyen() || /[?&]mod=(basit|sunum)(&|$)/.test(location.search || '')) return;
    bekler = true;
    setTimeout(function () {
      bekler = false;
      if (pen || document.querySelector('.ua-mod-pen') || /\bds-(acik|ders)\b/.test(document.documentElement.className)) return;
      try { sessionStorage.setItem(OTURUM, '1'); } catch (e) { }
      ac(0, true);
    }, 1300);
  }
  window.KitapTanitim = { ac: ac, kapat: kapat, sahneler: S, mesgul: function () { return !!pen || bekler; } };
  kendiliginden();

  /* sol menüdeki düğme: İçindekiler'in üstüne (öğretmen 16.12.2026: «içindekilerden önce»); İçindekiler araçlarda değilse
     (telefon üst çubuğu) Tam ekran'ın altına; menü sonradan kurulursa bekler */
  var deneme = 0;
  function tak() {
    if (document.getElementById('tTanitim')) return;
    var tam = document.getElementById('tTamEkran'), kap = tam ? tam.parentNode : document.querySelector('header .araclar, .araclar');
    if (!kap) { if (++deneme < 40) setTimeout(tak, 250); return; }
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'tTanitim'; b.className = 'tus etiketli ftk-tus';
    b.title = 'Kitabı tanıyın: arayüz, modlar ve araçlar'; b.setAttribute('aria-label', 'Tanıtım');
    b.innerHTML = IK_TUS + '<span class="yan-et">Tanıtım</span>';
    var gordu = false; try { gordu = !!localStorage.getItem(GORDU); } catch (e) { }
    if (!gordu) { var n = document.createElement('i'); n.className = 'ftk-yeni'; n.setAttribute('aria-hidden', 'true'); b.appendChild(n); }
    b.addEventListener('click', function (e) { e.preventDefault(); ac(0); });
    var ic = document.getElementById('tIcindekiler');
    if (ic && ic.parentNode === kap) kap.insertBefore(b, ic);
    else if (tam && tam.parentNode === kap) kap.insertBefore(b, tam.nextSibling); else kap.appendChild(b);
    stil(); modAlta(0);
  }
  /* MOD DÜĞMESİ TANITIMIN ALTINDA (16.12.2026) — öğretmen: «basit mod ile sunum modu tanıtımın aşağısında olsun» */
  function modAlta(n) {
    var t = document.getElementById('tTanitim'), m = document.getElementById('tBasit');
    if (!t || !m) { if (n < 40) setTimeout(function () { modAlta(n + 1); }, 250); return; }
    if (m.parentNode === t.parentNode && t.nextSibling !== m) t.parentNode.insertBefore(m, t.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tak, 60); });
  else setTimeout(tak, 60);
})();
/* TANITIM SON */
