/* MALA Immobilien · Konzept „Aufriss“ – ohne Abhängigkeiten */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Sprache: Texte für Deutsch und Englisch ---------- */
  const LANG = (document.documentElement.lang || 'de').startsWith('en') ? 'en' : 'de';
  // Wurzel der Website, egal ob die Seite in / oder in /en/ liegt (Skript liegt in assets/js/)
  const SITE_ROOT = new URL('../../', document.currentScript.src);
  const TEXT = {
    de: {
      messages: {
        anliegen: 'Bitte wählen Sie Ihr Anliegen.',
        name: 'Bitte geben Sie Ihren Namen an.',
        email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
        telefon: 'Bitte prüfen Sie die Telefonnummer – sie sollte nur aus Ziffern bestehen.',
        datenschutz: 'Bitte bestätigen Sie die Einwilligung zur Datenverarbeitung.'
      },
      summary: (n) => `Bitte prüfen Sie ${n === 1 ? 'eine Angabe' : n + ' Angaben'}:`,
      interest: (o) => `Ich interessiere mich für das Objekt „${o}“.`,
      mail: { subject: 'Anfrage', anliegen: 'Anliegen', objektart: 'Art der Immobilie', ort: 'Ort', name: 'Name', email: 'E-Mail', telefon: 'Telefon' },
      count: (all, kauf, miete) => (all
        ? `Aktuell ${all} ${all === 1 ? 'Objekt' : 'Objekte'} – ${kauf} zum Kauf, ${miete} zur Miete.`
        : 'Die ersten Objekte erscheinen in Kürze. Hinterlassen Sie gern schon jetzt Ihren Suchwunsch.')
    },
    en: {
      messages: {
        anliegen: 'Please choose what you would like to do.',
        name: 'Please enter your name.',
        email: 'Please enter a valid email address.',
        telefon: 'Please check the phone number – it should contain digits only.',
        datenschutz: 'Please confirm your consent to data processing.'
      },
      summary: (n) => `Please check ${n === 1 ? 'one entry' : n + ' entries'}:`,
      interest: (o) => `I am interested in the property “${o}”.`,
      mail: { subject: 'Enquiry', anliegen: 'Request', objektart: 'Type of property', ort: 'Location', name: 'Name', email: 'Email', telefon: 'Phone' },
      count: (all, kauf, miete) => (all
        ? `Currently ${all} ${all === 1 ? 'property' : 'properties'} – ${kauf} for sale, ${miete} for rent.`
        : 'Our first properties will appear soon. Feel free to tell us now what you are looking for.')
    }
  }[LANG];

  /* ---------- Header: Linie beim Scrollen, Klappmenü ---------- */
  const header = $('[data-header]');
  const nav = $('[data-nav]');
  const toggle = $('[data-nav-toggle]');

  const onScrollHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  const closeNav = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) $('a', nav).focus();
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeNav(); toggle.focus(); }
  });

  /* ---------- Signature: Aufriss, an die Scrollposition gekoppelt ---------- */
  const aufriss = $('[data-aufriss]');
  if (aufriss) {
    const sheet = $('.aufriss__sheet', aufriss);
    const svg = $('svg', sheet);
    const steps = $$('.step', aufriss);
    const segs = { 1: $$('[data-seg="1"]', svg), 2: $$('[data-seg="2"]', svg), 3: $$('[data-seg="3"]', svg) };
    const notes = { haus: $('.note--haus', sheet), einheit: $('.note--einheit', sheet), weiter: $('.note--weiter', sheet) };
    const compact = window.matchMedia('(max-width: 860px)');
    let ticking = false;
    let running = false;

    const setSeg = (n, t) => segs[n].forEach((p) => p.style.setProperty('--o', (1 - t).toFixed(4)));

    const render = () => {
      ticking = false;
      const vh = window.innerHeight;
      // Jeder Schritt steuert „seinen“ Zeichenabschnitt: zeichnet, während er von 80 % auf 35 % der Höhe wandert.
      // Mobil sind die Schritte kompakt: Der Abschnitt richtet sich dort nach der Höhe des Schritts,
      // damit die drei Teile weiterhin nacheinander gezeichnet werden.
      const t = steps.map((s) => {
        const r = s.getBoundingClientRect();
        return compact.matches
          ? clamp((vh * 0.66 - r.top) / (r.height * 0.85))
          : clamp((vh * 0.8 - r.top) / (vh * 0.45));
      });
      const [t1, t2, t3] = t;

      setSeg(1, t1); setSeg(2, t2); setSeg(3, t3);
      svg.style.setProperty('--ink-o', (1 - 0.6 * t2).toFixed(3));
      svg.style.setProperty('--unit-o', t2.toFixed(3));
      notes.haus.classList.toggle('is-on', t1 > 0.6 && t2 < 0.5);
      notes.einheit.classList.toggle('is-on', t2 > 0.6);
      notes.weiter.classList.toggle('is-on', t3 > 0.6);

      let active = 0;
      t.forEach((v, i) => { if (v > 0.35) active = i; });
      steps.forEach((s, i) => s.classList.toggle('is-active', i === active));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };

    const enable = () => {
      if (running) return;
      running = true;
      aufriss.classList.add('is-scrub');
      render();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
    };
    const disable = () => {
      running = false;
      aufriss.classList.remove('is-scrub');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    const sync = () => (reduceMotion.matches ? disable() : enable());
    sync();
    reduceMotion.addEventListener?.('change', sync);
  }

  /* ---------- Formular: Vorauswahl aus Links ---------- */
  const form = $('[data-form]');
  const status = $('[data-status]');
  // Vorauswahl über data-key – unabhängig von der Sprache der Beschriftung
  const anliegenRadio = (key) => form && $(`input[name="anliegen"][data-key="${key}"]`, form);

  $$('[data-preset]').forEach((a) => {
    a.addEventListener('click', () => {
      const radio = anliegenRadio(a.dataset.preset);
      if (radio) {
        radio.checked = true;
        clearError(radio.closest('[data-field]'));
        if (!summary.hidden) renderSummary(openKeys());
      }
    });
  });

  /* Vorauswahl über die Adresse, z. B. von der Objektübersicht:
     index.html?anliegen=suchen&objekt=Titel#anfrage */
  if (form) {
    const params = new URLSearchParams(window.location.search);
    const radio = params.get('anliegen') && anliegenRadio(params.get('anliegen'));
    if (radio) radio.checked = true;
    const objekt = (params.get('objekt') || '').slice(0, 160);
    if (objekt) $('#f-nachricht', form).value = TEXT.interest(objekt);
  }

  /* ---------- Formular: Validierung & Versand an kontakt.php ---------- */
  const summary = $('[data-error-summary]');
  const statusError = $('[data-status-error]');
  const ENDPOINT = new URL('kontakt.php', SITE_ROOT).href;
  const messages = TEXT.messages;

  function setError(fieldEl, msg) {
    fieldEl.classList.add('is-invalid');
    const err = $('[data-error]', fieldEl);
    if (err) err.textContent = msg;
    $$('input, textarea', fieldEl).forEach((i) => i.setAttribute('aria-invalid', 'true'));
  }
  function clearError(fieldEl) {
    if (!fieldEl) return;
    fieldEl.classList.remove('is-invalid');
    const err = $('[data-error]', fieldEl);
    if (err) err.textContent = '';
    $$('input, textarea', fieldEl).forEach((i) => i.removeAttribute('aria-invalid'));
  }

  /* Telefon mit Ländervorwahl */
  const vorwahl = $('[data-vorwahl]');
  const vorwahlShown = $('[data-vorwahl-shown]');
  const telInput = $('#f-tel');
  const dialOf = (opt) => opt?.dataset.dial || '';
  // Flaggen-Emoji aus dem Ländercode („DE“ → 🇩🇪) – nur für die aufgeklappte Länderliste,
  // denn in <option> sind keine Bilder möglich
  const flagOf = (iso) => String.fromCodePoint(...[...iso].map((c) => 0x1F1A5 + c.charCodeAt(0)));
  // Windows zeigt Flaggen-Emojis nur als zwei Buchstaben – dann in der Liste weglassen
  const supportsFlagEmoji = (() => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 24;
      const x = c.getContext('2d');
      x.textBaseline = 'top';
      x.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      x.fillText(flagOf('DE'), 0, 0);
      const d = x.getImageData(0, 0, 24, 24).data;
      for (let i = 0; i < d.length; i += 4) {               // farbiges Pixel gefunden = echte Flagge
        if (d[i + 3] > 128 && d[i] - d[i + 2] > 80) return true;
      }
    } catch (e) { /* ohne Canvas: wie „nicht unterstützt“ behandeln */ }
    return false;
  })();
  if (vorwahl && !supportsFlagEmoji) {
    $$('option[data-dial]', vorwahl).forEach((o) => { o.textContent = o.textContent.replace(/^[\u{1F1E6}-\u{1F1FF}]{2}\s*/u, ''); });
  }
  // Neben der Vorwahl: Flagge als Grafik (flag-icons, MIT) – auf allen Systemen gleich
  const showVorwahl = () => {
    const opt = vorwahl.selectedOptions[0];
    const iso = opt.value;
    vorwahlShown.innerHTML = `<img class="tel__flag" src="${new URL(`assets/img/flags/${iso.toLowerCase()}.svg`, SITE_ROOT)}" alt="" width="20" height="15"><span class="tel__iso">${iso}</span> ${dialOf(opt)}`;
    const img = $('img', vorwahlShown);
    img.addEventListener('error', () => vorwahlShown.classList.add('is-noflag'), { once: true });
    vorwahlShown.classList.remove('is-noflag');
  };
  // Gibt die Nummer international zurück, z. B. „+49 151 23456789“
  function fullPhone() {
    const raw = (telInput?.value || '').trim();
    if (!raw) return '';
    if (/^(\+|00)/.test(raw)) return raw.replace(/^00/, '+');   // bereits international eingegeben
    const dial = dialOf(vorwahl.selectedOptions[0]);
    const national = dial === '+39' ? raw : raw.replace(/^0+/, ''); // Italien behält die 0
    return `${dial} ${national}`;
  }
  function phoneIsValid() {
    const raw = (telInput?.value || '').trim();
    if (!raw) return true;                                   // optionales Feld
    if (!/^[+0-9\s()\/.-]+$/.test(raw)) return false;
    const digits = fullPhone().replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;         // E.164: max. 15 Ziffern
  }
  if (vorwahl && telInput) {
    showVorwahl();
    vorwahl.addEventListener('change', showVorwahl);

    // Schnellauswahl per Tastatur: Die Optionen beginnen mit der Flagge, deshalb findet
    // die eingebaute Suche des Browsers „Österreich“ nicht mehr über „ö“. Hier nach dem Namen suchen.
    let typed = '';
    let typedTimer;
    const nameOf = (o) => o.textContent.replace(/^[\u{1F1E6}-\u{1F1FF}]{2}\s*/u, '');
    vorwahl.addEventListener('keydown', (e) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || !/\p{L}/u.test(e.key)) return;
      e.preventDefault();
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; }, 700);
      typed += e.key;
      const opts = $$('option[data-dial]', vorwahl);
      const hit = opts.find((o) => nameOf(o).slice(0, typed.length).localeCompare(typed, LANG, { sensitivity: 'base' }) === 0);
      if (hit && !hit.selected) {
        hit.selected = true;
        vorwahl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    // Wer „+43 …“ oder „0043 …“ selbst eintippt, bekommt die passende Vorwahl angezeigt
    telInput.addEventListener('input', () => {
      const m = telInput.value.trim().replace(/^00/, '+').match(/^\+(\d{1,3})/);
      if (!m) return;
      const opts = $$('option[data-dial]', vorwahl);
      for (let len = Math.min(3, m[1].length); len >= 1; len--) {
        const dial = `+${m[1].slice(0, len)}`;
        if (dialOf(vorwahl.selectedOptions[0]) === dial) break;       // passt schon (z. B. +1 USA/Kanada)
        const matches = opts.filter((o) => o.dataset.dial === dial);
        const hit = matches.find((o) => 'primary' in o.dataset) || matches[0];   // +1 → USA vor Kanada
        if (hit) { if (!hit.selected) { hit.selected = true; showVorwahl(); } break; }
      }
    });
  }

  // Eine Regel pro geprüftem Feld – gilt für Absenden und Live-Korrektur gleichermaßen
  const rules = {
    anliegen: (d) => !!d.get('anliegen'),
    name: (d) => (d.get('name') || '').trim().length > 1,
    email: (d) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.get('email') || '').trim()),
    telefon: () => phoneIsValid(),
    datenschutz: (d) => d.get('datenschutz') === 'on'
  };
  const focusTarget = (key) => (key === 'anliegen'
    ? $('input[name="anliegen"]', form)
    : $(`[data-field="${key}"] input`, form));

  function validate() {
    const d = new FormData(form);
    return Object.keys(rules).filter((key) => {
      const f = $(`[data-field="${key}"]`, form);
      if (rules[key](d)) { clearError(f); return false; }
      setError(f, messages[key]);
      return true;
    });
  }

  // Fehlerliste zeigt immer nur die Angaben, die aktuell noch fehlen
  function renderSummary(keys) {
    if (!keys.length) { summary.hidden = true; summary.innerHTML = ''; return; }
    summary.hidden = false;
    summary.innerHTML = `<strong>${TEXT.summary(keys.length)}</strong><ul>${
      keys.map((k) => `<li><a href="#${focusTarget(k).id || 'anfrageformular'}" data-jump="${k}">${messages[k]}</a></li>`).join('')
    }</ul>`;
  }
  const openKeys = () => $$('[data-field].is-invalid', form).map((f) => f.dataset.field);

  function buildMailto() {
    const d = new FormData(form);
    const val = (k) => (d.get(k) || '').toString().trim();
    // Abschnitte ohne Inhalt entfallen, damit keine Leerzeilen-Blöcke entstehen
    const L = TEXT.mail;
    const sections = [
      [`${L.anliegen}: ${val('anliegen')}`,
        val('objektart') && `${L.objektart}: ${val('objektart')}`,
        val('ort') && `${L.ort}: ${val('ort')}`],
      [val('nachricht')],
      [`${L.name}: ${val('name')}`, `${L.email}: ${val('email')}`, fullPhone() && `${L.telefon}: ${fullPhone()}`]
    ].map((lines) => lines.filter(Boolean).join('\n')).filter(Boolean);
    const subject = `${L.subject}: ${val('anliegen')}${val('ort') ? ' – ' + val('ort') : ''}`;
    return `mailto:info@mala-immobilien.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(sections.join('\n\n'))}`;
  }

  let lastType = null;
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const problems = validate();
      renderSummary(problems);
      if (problems.length) {
        focusTarget(problems[0]).focus();
        return;
      }
      // Hosting ohne PHP (GitHub-Version): E-Mail-Programm mit fertigem Text öffnen
      if (form.dataset.versand === 'mail') {
        const link = $('[data-mailto]', statusError);
        link.href = buildMailto();
        form.hidden = true;
        statusError.hidden = false;
        statusError.focus();
        link.click();
        return;
      }
      const btn = $('button[type="submit"]', form);
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      const data = new FormData(form);
      data.set('telefon', fullPhone());
      fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then((r) => r.json().then((j) => r.ok && j.ok === true, () => false))
        .catch(() => false)
        .then((ok) => {
          btn.removeAttribute('aria-busy');
          btn.disabled = false;
          form.hidden = true;
          if (ok) {
            form.reset();
            lastType = null;
            status.hidden = false;
            status.focus();
          } else {
            $('[data-mailto]', statusError).href = buildMailto();
            statusError.hidden = false;
            statusError.focus();
          }
        });
    });

    summary.addEventListener('click', (e) => {
      const a = e.target.closest('[data-jump]');
      if (!a) return;
      e.preventDefault();
      focusTarget(a.dataset.jump)?.focus();
    });

    // Fehler entfernen, sobald korrigiert – und die Fehlerliste mitführen
    form.addEventListener('input', (e) => {
      const f = e.target.closest('[data-field]');
      if (!f || !f.classList.contains('is-invalid')) return;
      if (rules[f.dataset.field](new FormData(form))) {
        // Die Fehlerliste steht über dem Feld: Schrumpft sie, würde alles nach oben springen.
        // Deshalb die Scrollposition so ausgleichen, dass das bearbeitete Feld stehen bleibt.
        const before = f.getBoundingClientRect().top;
        clearError(f);
        if (!summary.hidden) renderSummary(openKeys());
        const shift = f.getBoundingClientRect().top - before;
        if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
      }
    });

    // Optionale Objektart: erneuter Klick hebt die Auswahl wieder auf
    form.addEventListener('click', (e) => {
      const r = e.target.closest('input[name="objektart"]');
      if (!r) return;
      if (lastType === r.value) { r.checked = false; lastType = null; }
      else lastType = r.value;
    });

    $('[data-edit]', statusError).addEventListener('click', () => {
      statusError.hidden = true;
      form.hidden = false;
      $('#f-name').focus();
    });
  }

  /* ---------- Mobile Dock: erst nach dem Seitenkopf, nie über Formular oder Footer ---------- */
  const dock = $('[data-dock]');
  const hiders = $$('.hero, [data-anfrage], [data-dock-hide]');
  if (dock && hiders.length && 'IntersectionObserver' in window) {
    const visible = new Set(hiders.slice(0, 1)); // Seitenkopf gilt beim Laden als sichtbar
    const apply = () => {
      const show = visible.size === 0;
      dock.classList.toggle('is-visible', show);
      dock.setAttribute('aria-hidden', String(!show));
      $$('a', dock).forEach((a) => (show ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      apply();
    }, { rootMargin: '0px 0px -15% 0px' });
    hiders.forEach((el) => io.observe(el));
  }

  /* ---------- Startseite: Anzahl veröffentlichter Objekte ---------- */
  const countEl = $('[data-objekte-count]');
  if (countEl && Array.isArray(window.MALA_OBJEKTE)) {
    const all = window.MALA_OBJEKTE;
    const kauf = all.filter((o) => o.vermarktung === 'kaufen').length;
    const miete = all.filter((o) => o.vermarktung === 'mieten').length;
    countEl.textContent = TEXT.count(all.length, kauf, miete);
  }

  /* ---------- Navigation: aktuelle Scene markieren ---------- */
  const navLinks = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        if (!map.has(en.target.id)) return;
        const hit = navLinks.find((a) => a.getAttribute('href') === `#${en.target.id}`);
        if (hit) hit.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'wege', 'aufriss', 'objekte', 'anfrage'].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
