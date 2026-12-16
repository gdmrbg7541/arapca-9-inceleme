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
      try { new MutationObserver(bolgeIsaretle).observe(document.getElementById('sayfaEt'), { childList: true, characterData: true, subtree: true }); } catch (e) { }
      setTimeout(cizgiCiz, 0); setTimeout(cizgiCiz, 600);     /* yalnız kurulunca; sonra boyut / ip değişince */
    }
  }
  function bolgeIsaretle() {
    if (!CZ) return; var v = +CZ.inp.value - CZ.F;
    [].forEach.call(CZ.b.children, function (e) { e.classList.toggle('acik', v >= +e.dataset.bas && v <= +e.dataset.son); });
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
      if (u && !u.no && /s[öo]zl[üu]k/i.test(u.ad || '') && u.bas >= 1) isaret(u.bas + F, IK_SOZ, 'Sözlük (s. ' + u.bas + ')', function () { git(u.bas + F); });
    });
    var ip = +H.getAttribute('data-ip');
    if (ip >= 1) isaret(ip, IK_IP, 'İpli sayfa (kaldığım yer)', function () { var t = document.getElementById('tIpGit'); if (t) t.click(); else git(ip); });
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
  var IK_BASIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8"/></svg>';
  function modBasit() { var b = document.getElementById('tBasit'); return !!(b && b.getAttribute('aria-pressed') === 'true'); }
  function modDugme() {
    var b = document.getElementById('tBasit'); if (!b) return;
    var basit = modBasit(), m = basit ? 'basit' : 'sunum';
    if (b.getAttribute('data-ua-mod') === m) return;
    b.setAttribute('data-ua-mod', m);
    b.innerHTML = (basit ? IK_BASIT : IK_SUNUM) + '<span>' + (basit ? 'Basit mod' : 'Sunum modu') + '</span><i class="ua-mod-anah" aria-hidden="true"><b></b></i>';
    b.title = basit ? 'Basit mod açık — sunum moduna geçmek ya da farkı görmek için dokun' : 'Sunum modu açık — basit moda geçmek ya da farkı görmek için dokun';
    b.setAttribute('aria-label', basit ? 'Basit mod (mod seç)' : 'Sunum modu (mod seç)');
  }
  var SAHNE_SUNUM = '<svg viewBox="0 0 220 150" class="ua-sahne ua-s-sunum" aria-hidden="true">' +
    '<rect class="ua-s-kagit" x="40" y="10" width="140" height="130" rx="8"/>' +
    '<rect class="ua-s-vurgu" x="52" y="24" width="116" height="14" rx="4"/>' +
    '<rect class="ua-s-sat" x="56" y="28" width="108" height="6" rx="3"/><rect class="ua-s-sat" x="56" y="48" width="92" height="6" rx="3"/>' +
    '<rect class="ua-s-sat" x="56" y="68" width="100" height="6" rx="3"/>' +
    '<rect class="ua-s-cevap" x="56" y="92" width="108" height="34" rx="6"/>' +
    '<rect class="ua-s-cevyazi" x="66" y="106" width="62" height="6" rx="3"/>' +
    '<path class="ua-s-tik" d="M140 109l6 6 12-12"/>' +
    '<g class="ua-s-ses"><path d="M188 22h6l8-7v22l-8-7h-6z"/><path class="ua-s-dalga" d="M206 18q5 8 0 16"/><path class="ua-s-dalga ua-s-d2" d="M211 13q9 13 0 26"/></g>' +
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
  function modKart(m, acik) {
    var s = m === 'sunum';
    return '<div class="ua-mk' + (acik ? ' ua-mk-acik' : '') + '">' +
      '<div class="ua-mk-sahne">' + (s ? SAHNE_SUNUM : SAHNE_BASIT) + '</div>' +
      '<div class="ua-mk-bas">' + (s ? IK_SUNUM : IK_BASIT) + '<span>' + (s ? 'Sunum modu' : 'Basit mod') + '</span>' + (acik ? '<em>Şu an açık</em>' : '') + '</div>' +
      '<ul>' + (s
        ? '<li>Etkinlikler adım adım ilerler</li><li>Satırlar sırayla vurgulanır, ses metni takip eder</li><li>Cevaplar tek tek açılır</li>'
        : '<li>Kitap sade açılır, adım yoktur</li><li>Dokunduğun bölge büyür, sesler çalar</li><li>Vurgu ve cevaplar açılmaz</li>') + '</ul>' +
      '<p>' + (s ? 'Dersi tahtada anlatırken' : 'Öğrenciler kendi çözsün diye') + '</p>' +
      (acik ? '<button type="button" class="ua-mk-dg" disabled>Açık</button>'
            : '<button type="button" class="ua-mk-dg ua-mk-gec" data-m="' + m + '">Bu moda geç</button>') +
      '</div>';
  }
  function modPencere() {
    var eski = document.querySelector('.ua-mod-pen'); if (eski) eski.parentNode.removeChild(eski);
    var basit = modBasit();
    var p = document.createElement('div');
    p.className = 'ua-mod-pen'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Kitap modu');
    p.innerHTML = '<div class="ua-mod-kutu"><div class="ua-mod-ust"><span>Kitap modu</span>' +
      '<button type="button" class="ua-mod-x" aria-label="Kapat" title="Kapat"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>' +
      '<div class="ua-mod-kartlar">' + modKart('sunum', !basit) + modKart('basit', basit) + '</div>' +
      '<div class="ua-mod-alt">Seçim bu cihazda saklanır; geçince kitap yeniden yüklenir.</div></div>';
    function kapat() { if (p.parentNode) p.parentNode.removeChild(p); document.removeEventListener('keydown', esc, true); }
    function esc(e) { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); kapat(); } }
    p.addEventListener('click', function (e) {
      if (e.target === p || (e.target.closest && e.target.closest('.ua-mod-x'))) { kapat(); return; }
      var g = e.target.closest && e.target.closest('.ua-mk-gec');
      if (!g) return;
      kapat();
      var b = document.getElementById('tBasit');
      if (b && (g.getAttribute('data-m') === 'basit') !== modBasit()) { modGec = true; try { b.click(); } finally { modGec = false; } }
    });
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(p);
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#tBasit') : null;
    if (!b || modGec) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    modPencere();
  }, true);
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
