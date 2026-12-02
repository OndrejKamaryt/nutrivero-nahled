/* Nutrivero – chování stránky (menu, plynulá navigace, FAQ, reference, O mně, kontaktní formulář, přihláška
   na workshop, formulář pro Vánoční survival guide, pruh s pozvánkou, květinový slider).
   Bez závislostí; bezpečné pro defer i pro podstránky, kde některé prvky chybí. */
(function () {
  'use strict';

  var doc = document;
  var WIDE_MQ = '(min-width: 1100px)';

  // JavaScript běží: zobrazit prvky .js-only (bez JS je skrývá site.css).
  if (doc.documentElement.classList) doc.documentElement.classList.add('js');

  /* Signály konverzí pro consent.js: document → CustomEvent "nv:lead" (zpráva z kontaktního formuláře
     odeslána), "nv:registration" (přihláška na workshop odeslána) a "nv:booking" (klik na tlačítko vedoucí
     na rezervaci, na „Souhlasím, načíst kalendář“ nebo na „Otevřít rezervaci v novém okně“).
     consent.js je předá Google Analytics / Meta pixelu jen se souhlasem. V detailu je jen zdroj události,
     nikdy obsah formuláře ani jiné osobní údaje. */
  function signal(name, source) {
    var detail = { source: source };
    var ev;
    try {
      ev = new CustomEvent(name, { detail: detail });
    } catch (err) {
      try {
        ev = doc.createEvent('CustomEvent');
        ev.initCustomEvent(name, false, false, detail);
      } catch (err2) { return; }
    }
    doc.dispatchEvent(ev);
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function onMqChange(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  /* ───────── Mobilní menu ───────── */
  var toggle = doc.querySelector('[data-menu-toggle]');
  var panel = doc.getElementById('mobilni-menu');
  var backdrop = doc.querySelector('[data-menu-backdrop]');

  function menuIsOpen() {
    return !!toggle && toggle.getAttribute('aria-expanded') === 'true';
  }
  function setMenu(open, returnFocus) {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
    panel.hidden = !open;
    if (backdrop) backdrop.hidden = !open;
    if (doc.documentElement.classList) doc.documentElement.classList.toggle('nv-menu-open', open);
    if (!open && returnFocus) toggle.focus();
  }

  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      setMenu(!menuIsOpen(), false);
    });
    if (backdrop) {
      backdrop.addEventListener('click', function () { setMenu(false, false); });
    }
    doc.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && menuIsOpen()) {
        setMenu(false, true);
      }
    });
    panel.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a') : null;
      if (link) setMenu(false, false);
    });
    // Klávesnice: když fokus odejde z otevřeného menu jinam než na přepínač, menu zavřít.
    panel.addEventListener('focusout', function (e) {
      var to = e.relatedTarget;
      if (menuIsOpen() && to && !panel.contains(to) && to !== toggle) setMenu(false, false);
    });
    if (window.matchMedia) {
      var wideMq = window.matchMedia(WIDE_MQ);
      onMqChange(wideMq, function () { if (wideMq.matches) setMenu(false, false); });
    }
  }

  /* ───────── Plynulá navigace na stránce ─────────
     Stejná matematika jako v prototypu:
     – #rezervace (goBook) a #vanocni-guide (goGuide): horní hrana sekce − 72 px,
     – ostatní kotvy (onNav): horní hrana + padding-top − výška hlavičky − 32 px. */
  function scrollTargetTop(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset;
    if (el.id === 'rezervace' || el.id === 'vanocni-guide') return top - 72;
    var head = doc.querySelector('header');
    var pt = parseFloat(window.getComputedStyle(el).paddingTop) || 0;
    return top + pt - (head ? head.offsetHeight : 72) - 32;
  }

  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href.length < 2) return;
    var id;
    try { id = decodeURIComponent(href.slice(1)); } catch (err) { id = href.slice(1); }
    var el = doc.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (menuIsOpen()) setMenu(false, false);
    window.scrollTo({ top: Math.max(0, scrollTargetTop(el)), behavior: reducedMotion() ? 'auto' : 'smooth' });
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', '#' + id); } catch (err) { /* ignore */ }
    }
    // Klávesnice: přesunout fokus do cílové sekce bez dalšího posunu.
    if (!el.hasAttribute('tabindex')) {
      el.setAttribute('tabindex', '-1');
      el.setAttribute('data-nv-target', '');
    }
    try { el.focus({ preventScroll: true }); } catch (err) { /* starší prohlížeče */ }
  });

  /* ───────── FAQ ───────── */
  var faqButtons = doc.querySelectorAll('.faq-btn[aria-controls]');
  Array.prototype.forEach.call(faqButtons, function (btn) {
    btn.addEventListener('click', function () {
      var answer = doc.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (answer) answer.hidden = !open;
    });
  });

  var faqMore = doc.querySelector('[data-faq-more]');
  if (faqMore) {
    faqMore.addEventListener('click', function () {
      var extra = doc.querySelectorAll('[data-faq-extra]');
      Array.prototype.forEach.call(extra, function (item) { item.hidden = false; });
      var first = extra.length ? extra[0].querySelector('.faq-btn') : null;
      if (faqMore.parentNode) faqMore.parentNode.removeChild(faqMore);
      if (first) first.focus();
    });
  }

  /* ───────── Reference (karusel) ───────── */
  var refTrack = doc.querySelector('[data-ref-track]');
  function refMove(dir) {
    if (!refTrack) return;
    var f = refTrack.querySelector('figure');
    var step = f ? f.offsetWidth + parseFloat(window.getComputedStyle(refTrack).columnGap || 16) : refTrack.clientWidth * 0.8;
    if (refTrack.scrollBy) refTrack.scrollBy({ left: dir * step, behavior: reducedMotion() ? 'auto' : 'smooth' });
    else refTrack.scrollLeft += dir * step;
  }
  var refPrev = doc.querySelector('[data-ref-prev]');
  var refNext = doc.querySelector('[data-ref-next]');
  if (refTrack && refPrev) refPrev.addEventListener('click', function () { refMove(-1); });
  if (refTrack && refNext) refNext.addEventListener('click', function () { refMove(1); });

  /* ───────── O mně: „Víc o mém přístupu“ ─────────
     Bez JavaScriptu je text vidět celý (noscript v hlavičce) a tlačítko je skryté (.js-only). */
  var omToggle = doc.querySelector('[data-om-toggle]');
  var omMore = doc.getElementById('o-mne-vic');
  if (omToggle && omMore) {
    var omLabel = omToggle.querySelector('[data-om-label]');
    var omSign = omToggle.querySelector('[data-om-sign]');
    var omLabelClosed = omLabel ? omLabel.textContent : '';
    omToggle.addEventListener('click', function () {
      var open = omToggle.getAttribute('aria-expanded') !== 'true';
      omToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      omMore.hidden = !open;
      if (omLabel) omLabel.textContent = open ? 'Méně' : omLabelClosed;
      if (omSign) omSign.textContent = open ? '\u2212' : '+';
    });
  }

  /* ───────── Proč změny nevydrží: postupné zobrazení řádků ─────────
     Stejně jako v návrhu: řádek se ukáže, když je z 25 % ve viewportu. Prohlížeč bez IntersectionObserver
     a bez JavaScriptu ukáže všechno hned (viz [data-nv-ready] v site.css). */
  var revealItems = doc.querySelectorAll('[data-nv-reveal]');
  if (revealItems.length && 'IntersectionObserver' in window) {
    doc.documentElement.setAttribute('data-nv-ready', '');
    var revealObserver = new window.IntersectionObserver(function (entries) {
      Array.prototype.forEach.call(entries, function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-nv-in', '');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(revealItems, function (item) { revealObserver.observe(item); });
  }

  /* ───────── Kontaktní formulář (Netlify Forms) ─────────
     Bez JavaScriptu (nebo bez fetch/FormData/URLSearchParams) se formulář odešle klasicky: POST na action
     (/dekujeme/), Netlify zprávu uloží a zobrazí stránku s poděkováním. S JavaScriptem se odešle AJAXem
     na kořen webu (data-base + "/") jako application/x-www-form-urlencoded (JSON Netlify nepřijímá)
     a výsledek se ukáže přímo na stránce; úspěch = odpověď 2xx. Odesílají se všechna pole formuláře
     včetně skrytých form-name a subject i pasti na roboty bot-field (Netlify podle ní spam zahodí).
     Vyplněnou past se tváříme jako úspěch, ale nic se neodešle. */
  var kForm = doc.querySelector('[data-kontakt-form]');

  // Tlačítko „Rezervovat konzultaci“ v ceníku: předvybere zájem a případně předvyplní zprávu.
  // Posun na #kontakt obstará společná obsluha kotev výše (posluchač na dokumentu běží až po tomto).
  Array.prototype.forEach.call(doc.querySelectorAll('[data-kontakt-zajem]'), function (link) {
    link.addEventListener('click', function () {
      if (!kForm) return;
      var select = kForm.elements.zajem;
      var message = kForm.elements.zprava;
      var value = link.getAttribute('data-kontakt-zajem');
      if (select && select.options && value) {
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].value === value) { select.selectedIndex = i; break; }
        }
      }
      var text = link.getAttribute('data-kontakt-zprava');
      if (message && text && !message.value.trim()) message.value = text;
    });
  });

  if (kForm && window.fetch && window.FormData && window.URLSearchParams) {
    var kButton = kForm.querySelector('[data-kontakt-submit]');
    var kButtonLabel = kButton ? kButton.textContent : '';
    var kDone = doc.querySelector('[data-kontakt-hotovo]');
    var kError = doc.querySelector('[data-kontakt-chyba]');
    var kSending = false;
    // Statický web na Netlify: formulář se posílá na kořen webu (v podsložce s BASE_PATH z data-base).
    var kEndpoint = (doc.documentElement.getAttribute('data-base') || '') + '/';

    var kValue = function (name) {
      var f = kForm.elements[name];
      return f && typeof f.value === 'string' ? f.value.trim() : '';
    };
    var kSetSending = function (on) {
      kSending = on;
      kForm.setAttribute('aria-busy', on ? 'true' : 'false');
      if (!kButton) return;
      kButton.textContent = on ? 'Odesílám…' : kButtonLabel;
      // aria-disabled místo disabled: tlačítko si během odesílání ponechá fokus.
      if (on) kButton.setAttribute('aria-disabled', 'true');
      else kButton.removeAttribute('aria-disabled');
    };
    var kShowDone = function () {
      if (kError) kError.hidden = true;
      kForm.hidden = true;
      if (kDone) {
        kDone.hidden = false;
        try { kDone.focus(); } catch (err) { /* starší prohlížeče */ }
      }
    };
    var kShowError = function () {
      if (kError) kError.hidden = false;
    };

    kForm.addEventListener('submit', function (e) {
      // Událost submit přichází až po úspěšné nativní kontrole polí (required, type=email).
      var body = '';
      try {
        body = new window.URLSearchParams(new window.FormData(kForm)).toString();
      } catch (err) { body = ''; }
      // Prohlížeč, který neumí převést FormData na URLSearchParams: nechat klasické odeslání (action).
      if (body.indexOf('form-name=') === -1) return;
      e.preventDefault();
      if (kSending) return;
      if (kError) kError.hidden = true;

      if (kValue('bot-field')) { kForm.reset(); kShowDone(); return; }

      kSetSending(true);
      var ctrl = window.AbortController ? new window.AbortController() : null;
      var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 20000) : null;
      var opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      };
      if (ctrl) opts.signal = ctrl.signal;

      window.fetch(kEndpoint, opts)
        .then(function (r) {
          if (r.ok) {
            kForm.reset();
            kShowDone();
            signal('nv:lead', 'kontaktni-formular');
          } else {
            kShowError();
          }
        })
        .catch(kShowError)
        .then(function () {
          if (timer) window.clearTimeout(timer);
          kSetSending(false);
        });
    });
  }

  /* ───────── Rezervace: signál nv:booking ─────────
     Signál se pošle jen při vědomém kroku návštěvníka: klik na tlačítko vedoucí na rezervaci (odkaz
     na #rezervace, např. „Domluvit nezávazný hovor“), na „Souhlasím, načíst kalendář“ v bloku rezervace
     nebo na odkaz „Otevřít rezervaci v novém okně“ (data-booking-link). Samotné načtení kalendáře se
     nepočítá – kdo už souhlas dal, tomu se kalendář načte sám při posunu stránky. Tlačítko „Rezervovat
     konzultaci“ vede na kontaktní formulář (#kontakt), proto se nepočítá; odeslání formuláře je nv:lead.
     Dokončenou rezervaci uvnitř kalendáře Googlu web zjistit nemůže.
     Posluchač běží ve fázi zachycení, tedy dřív, než consent.js tlačítko nahradí kalendářem. */
  function onBookingIntent(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    if (e.type === 'click' && e.button !== 0) return; // starší Firefox posílal click i pro prostřední tlačítko
    var t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    if (t.closest('a[data-booking-link]')) signal('nv:booking', 'odkaz');
    else if (t.closest('a[href$="#rezervace"]')) signal('nv:booking', 'tlacitko');
    else if (e.type === 'click' && t.closest('[data-consent-embed] [data-consent-accept]')) signal('nv:booking', 'kalendar');
  }
  doc.addEventListener('click', onBookingIntent, true);
  doc.addEventListener('auxclick', onBookingIntent, true);

  /* ───────── Tabulky v právních textech: posuvný obal na mobilu ───────── */
  Array.prototype.forEach.call(doc.querySelectorAll('.legal table'), function (table) {
    var parent = table.parentNode;
    if (!parent) return;
    var wrap = parent;
    if (!(parent.classList && parent.classList.contains('table-wrap'))) {
      wrap = doc.createElement('div');
      wrap.className = 'table-wrap';
      parent.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
    // Posuvná oblast musí být dosažitelná klávesnicí a pojmenovaná.
    if (!wrap.hasAttribute('tabindex')) wrap.setAttribute('tabindex', '0');
    if (!wrap.hasAttribute('role')) wrap.setAttribute('role', 'region');
    if (!wrap.hasAttribute('aria-label') && !wrap.hasAttribute('aria-labelledby')) {
      var cap = table.querySelector('caption');
      wrap.setAttribute('aria-label', cap && cap.textContent ? cap.textContent.trim() : 'Tabulka');
    }
  });

  /* ───────── Květinový slider (všechny šířky) ─────────
     Stejná logika jako v prototypu: postup p podle polohy řádku ve viewportu (0 → 1 na 70 % výšky okna).
     ≥ 760 px tlačítko jede s postupem zleva doprava, pod 760 px stojí vpravo (translateX = celý rozsah)
     a květiny i tak rostou s postupem. Omezený pohyb (prefers-reduced-motion) = rovnou konečný stav. */
  var track = doc.querySelector('[data-kvetiny-track]');
  var flowersBox = track ? track.querySelector('[data-kvetiny]') : null;
  var slideBtn = track ? track.querySelector('[data-kvetiny-btn]') : null;

  function el(styles, attrs) {
    var d = doc.createElement('div');
    var k;
    if (attrs) for (k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) d.setAttribute(k, attrs[k]);
    for (k in styles) if (Object.prototype.hasOwnProperty.call(styles, k)) d.style[k] = styles[k];
    return d;
  }

  function buildFlowers() {
    var N = 16;
    var frag = doc.createDocumentFragment();
    for (var i = 0; i < N; i++) {
      var f = (i + 0.3) / N;
      var hgt = 40 + ((i * 37) % 5) * 13;
      var type = i % 3;
      var stem = el({
        position: 'relative', width: '2px', height: hgt + 'px', backgroundColor: 'var(--color-accent)',
        borderRadius: '2px', transformOrigin: '50% 100%', transform: 'scaleY(0)'
      }, { 'data-nv-stem': '' });
      stem.appendChild(el({ position: 'absolute', right: '2px', bottom: (hgt * 0.32) + 'px', width: '14px', height: '14px', borderRadius: '100% 0 100% 0', backgroundColor: '#A5BA8F' }));
      stem.appendChild(el({ position: 'absolute', left: '2px', bottom: (hgt * 0.55) + 'px', width: '12px', height: '12px', borderRadius: '0 100% 0 100%', backgroundColor: '#A5BA8F' }));
      var bloomBase = { transform: 'scale(0)', transition: 'transform .35s cubic-bezier(.3,1.6,.5,1)', position: 'absolute' };
      var bloom;
      if (type === 0) {
        bloom = el(Object.assign({}, bloomBase, { top: '-13px', left: '-12px', width: '26px', height: '26px' }), { 'data-nv-bloom': '' });
        for (var k = 0; k < 6; k++) {
          bloom.appendChild(el({ position: 'absolute', left: '8px', top: '6px', width: '10px', height: '14px', borderRadius: '50%', backgroundColor: '#FDFBF7', transform: 'rotate(' + (k * 60) + 'deg) translateY(-8px)' }));
        }
        bloom.appendChild(el({ position: 'absolute', left: '7px', top: '7px', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#E1C243' }));
      } else if (type === 1) {
        bloom = el(Object.assign({}, bloomBase, { top: '-8px', left: '-6px', width: '14px', height: '16px', borderRadius: '50% 50% 45% 45%', backgroundColor: '#E1C243' }), { 'data-nv-bloom': '' });
      } else {
        bloom = el(Object.assign({}, bloomBase, { top: '-6px', left: '-1px', width: '16px', height: '16px', borderRadius: '0 100% 0 100%', backgroundColor: 'var(--color-accent)' }), { 'data-nv-bloom': '' });
      }
      stem.appendChild(bloom);
      var flower = el({
        position: 'absolute', bottom: '0px', left: (f * 100) + '%', transformOrigin: '50% 100%',
        animation: 'nv-sway 4s ease-in-out ' + (-i * 0.5) + 's infinite'
      }, { 'data-nv-flower': String(f), 'data-nv-anim': '' });
      flower.appendChild(stem);
      frag.appendChild(flower);
    }
    flowersBox.appendChild(frag);
  }

  if (track && flowersBox && slideBtn) {
    buildFlowers();
    // Prvky květin si připravit jednou, ne při každém snímku.
    var flowers = Array.prototype.map.call(flowersBox.querySelectorAll('[data-nv-flower]'), function (fl) {
      return {
        f: parseFloat(fl.getAttribute('data-nv-flower')),
        stem: fl.querySelector('[data-nv-stem]'),
        bloom: fl.querySelector('[data-nv-bloom]')
      };
    });
    var raf = null;
    var lastState = '';
    var slide = function () {
      raf = null;
      var r = track.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = reducedMotion() ? 1 : (vh - r.top) / (vh * 0.7);
      p = Math.max(0, Math.min(1, p));
      var range = Math.max(0, r.width - slideBtn.offsetWidth);
      var mobile = window.innerWidth < 760;
      // Mimo viewport je p trvale 0 nebo 1 – stejný stav znovu nezapisovat.
      var state = p + '|' + r.width + '|' + range + '|' + mobile;
      if (state === lastState) return;
      lastState = state;
      var x = p * range;
      slideBtn.style.transform = 'translateX(' + (mobile ? range : x) + 'px)';
      for (var i = 0; i < flowers.length; i++) {
        var fx = flowers[i].f * r.width;
        var g = Math.max(0, Math.min(1, (x - fx + 4) / 70));
        if (flowers[i].stem) flowers[i].stem.style.transform = 'scaleY(' + g + ')';
        if (flowers[i].bloom) flowers[i].bloom.style.transform = 'scale(' + (g > 0.85 ? 1 : 0) + ')';
      }
    };
    var onSlideScroll = function () { if (!raf) raf = window.requestAnimationFrame(slide); };
    window.addEventListener('scroll', onSlideScroll, { passive: true });
    window.addEventListener('resize', onSlideScroll);
    if (window.matchMedia) {
      onMqChange(window.matchMedia('(prefers-reduced-motion: reduce)'), onSlideScroll);
    }
    // Šířka tlačítka se změní po načtení písma (DM Sans) – přepočítat rozsah.
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(onSlideScroll);
    window.setTimeout(onSlideScroll, 50);
  }

  /* ───────── Přihláška na workshop (/workshop/, Netlify Forms, formulář „workshop“) ─────────
     Jako kontaktní formulář: s JavaScriptem POST na kořen webu (application/x-www-form-urlencoded) včetně
     skrytých polí form-name, subject a akce i pasti bot-field. Po úspěchu pošle signál nv:registration
     a přesměruje na stránku z atributu action (/workshop/dekujeme/ s odkazem na Google Meet); krátká prodleva
     nechá měřicím nástrojům čas konverzi odeslat. Při chybě nebo po 20 s bez odpovědi ukáže výzvu napsat
     e-mail. Vyplněná past se tváří jako úspěch, ale nic se neodešle. Bez JavaScriptu (nebo ve starém
     prohlížeči) se formulář odešle klasicky na action. */
  var wForm = doc.querySelector('[data-workshop-form]');
  if (wForm && window.fetch && window.FormData && window.URLSearchParams) {
    var wButton = wForm.querySelector('[data-workshop-submit]');
    var wButtonLabel = wButton ? wButton.textContent : '';
    var wError = doc.querySelector('[data-workshop-chyba]');
    var wSending = false;
    var wEndpoint = (doc.documentElement.getAttribute('data-base') || '') + '/';
    var wSetSending = function (on) {
      wSending = on;
      wForm.setAttribute('aria-busy', on ? 'true' : 'false');
      if (!wButton) return;
      wButton.textContent = on ? 'Odesílám…' : wButtonLabel;
      if (on) wButton.setAttribute('aria-disabled', 'true');
      else wButton.removeAttribute('aria-disabled');
    };
    var wDone = function () {
      window.location.assign(wForm.getAttribute('action') || '/workshop/dekujeme/');
    };
    var wFail = function () {
      if (wError) wError.hidden = false;
      wSetSending(false);
    };
    // Návrat tlačítkem Zpět z děkovací stránky (stránka z mezipaměti): formulář znovu odemknout.
    window.addEventListener('pageshow', function (e) { if (e.persisted) wSetSending(false); });

    wForm.addEventListener('submit', function (e) {
      var body = '';
      try {
        body = new window.URLSearchParams(new window.FormData(wForm)).toString();
      } catch (err) { body = ''; }
      if (body.indexOf('form-name=') === -1) return;
      e.preventDefault();
      if (wSending) return;
      if (wError) wError.hidden = true;

      var bot = wForm.elements['bot-field'];
      if (bot && typeof bot.value === 'string' && bot.value.trim()) { wDone(); return; }

      wSetSending(true);
      var ctrl = window.AbortController ? new window.AbortController() : null;
      var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 20000) : null;
      var opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      };
      if (ctrl) opts.signal = ctrl.signal;

      window.fetch(wEndpoint, opts)
        .then(function (r) {
          if (timer) window.clearTimeout(timer);
          if (!r.ok) { wFail(); return; }
          signal('nv:registration', 'workshop');
          // Vyprázdnit pole: po návratu tlačítkem Zpět z děkovací stránky nesvádí k druhému odeslání.
          wForm.reset();
          window.setTimeout(wDone, 400);
        })
        .catch(function () {
          if (timer) window.clearTimeout(timer);
          wFail();
        });
    });
  }

  /* ───────── Vánoční survival guide (hlavní stránka, Netlify Forms, formulář „guide“) ─────────
     Událost submit přichází až po nativní kontrole polí (povinný e-mail). Guide se otevře hned v nové záložce,
     ještě během obsluhy kliknutí (později by okno zastavil blokátor), a žádost se uloží AJAXem na kořen webu
     (application/x-www-form-urlencoded, včetně form-name, subject, material a pasti bot-field). Po úspěchu se
     formulář skryje a ukáže se poděkování s odkazem na guide (pro případ, že se záložka neotevřela). Při chybě
     nebo po 20 s bez odpovědi se ukáže výzva zkusit to znovu (guide se podruhé neotevírá). Vyplněná past se tváří
     jako úspěch, ale nic se neodešle. Signál konverze se neposílá – zásady cookies ho nepopisují; kdyby se měření
     doplnilo, upravte i je. Bez JavaScriptu (nebo ve starém prohlížeči) se formulář odešle klasicky na action
     (/vanocni-guide/, tam je odkaz na guide). */
  var gForm = doc.querySelector('[data-guide-form]');
  if (gForm && window.fetch && window.FormData && window.URLSearchParams) {
    var gButton = gForm.querySelector('[data-guide-submit]');
    var gButtonLabel = gButton ? gButton.textContent : '';
    var gDone = doc.querySelector('[data-guide-hotovo]');
    var gError = doc.querySelector('[data-guide-chyba]');
    var gUrl = gForm.getAttribute('data-guide-url') || '';
    var gOpened = false;
    var gSending = false;
    var gEndpoint = (doc.documentElement.getAttribute('data-base') || '') + '/';
    var gSetSending = function (on) {
      gSending = on;
      gForm.setAttribute('aria-busy', on ? 'true' : 'false');
      if (!gButton) return;
      gButton.textContent = on ? 'Odesílám…' : gButtonLabel;
      if (on) gButton.setAttribute('aria-disabled', 'true');
      else gButton.removeAttribute('aria-disabled');
    };
    var gOpen = function () {
      if (gOpened || !gUrl) return;
      gOpened = true;
      // noopener: otevřená stránka nedostane přístup k této záložce (window.open pak vrací null).
      try { window.open(gUrl, '_blank', 'noopener'); } catch (err) { /* zbývá odkaz v poděkování */ }
    };
    var gShowDone = function () {
      if (gError) gError.hidden = true;
      gForm.hidden = true;
      if (gDone) {
        gDone.hidden = false;
        try { gDone.focus(); } catch (err) { /* starší prohlížeče */ }
      }
    };
    var gShowError = function () {
      if (gError) gError.hidden = false;
    };

    gForm.addEventListener('submit', function (e) {
      var body = '';
      try {
        body = new window.URLSearchParams(new window.FormData(gForm)).toString();
      } catch (err) { body = ''; }
      if (body.indexOf('form-name=') === -1) return;
      e.preventDefault();
      if (gSending) return;
      if (gError) gError.hidden = true;

      var bot = gForm.elements['bot-field'];
      if (bot && typeof bot.value === 'string' && bot.value.trim()) { gForm.reset(); gShowDone(); return; }

      gOpen();
      gSetSending(true);
      var ctrl = window.AbortController ? new window.AbortController() : null;
      var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 20000) : null;
      var opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      };
      if (ctrl) opts.signal = ctrl.signal;

      window.fetch(gEndpoint, opts)
        .then(function (r) {
          if (r.ok) {
            gForm.reset();
            gShowDone();
          } else {
            gShowError();
          }
        })
        .catch(gShowError)
        .then(function () {
          if (timer) window.clearTimeout(timer);
          gSetSending(false);
        });
    });
  }

  /* ───────── Pruh s pozvánkou na akci: po termínu skrýt ─────────
     Prvek s data-skryt-po="2026-11-19T19:45:00+01:00" (ISO 8601 s časovým pásmem) se po tomto okamžiku skryje,
     aby web nezval na akci, která už proběhla. Neplatné datum se ignoruje (prvek zůstane vidět). */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-skryt-po]'), function (node) {
    var until = Date.parse(node.getAttribute('data-skryt-po') || '');
    if (!isNaN(until) && Date.now() >= until) node.hidden = true;
  });
})();
