/* MALA Immobilien · Objektübersicht – rendert Blätter aus objekte-data.js */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const objekte = Array.isArray(window.MALA_OBJEKTE) ? window.MALA_OBJEKTE : [];

  const list = $('[data-listing]');
  const bar = $('[data-listing-bar]');
  const count = $('[data-count]');
  const empty = $('[data-empty]');
  const noMatch = $('[data-nomatch]');
  const muster = $('[data-muster]');
  const musterList = $('[data-muster-list]');

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  };
  /* Sprache: Texte für Deutsch und Englisch */
  const LANG = (document.documentElement.lang || 'de').startsWith('en') ? 'en' : 'de';
  // Bildpfade aus objekte-data.js gelten ab der Website-Wurzel – auch für Seiten in /en/
  const SITE_ROOT = new URL('../../', document.currentScript.src);
  const T = {
    de: {
      sheet: 'Blatt', rent: 'Zur Miete', sale: 'Zum Kauf', photoSoon: 'Foto folgt', photoSample: 'Objektfoto, Querformat 4:3',
      ort: 'Ort', art: 'Art', zimmer: 'Zimmer', wohnflaeche: 'Wohnfläche', grundstueck: 'Grundstück', kaltmiete: 'Kaltmiete', kaufpreis: 'Kaufpreis',
      enquire: 'Objekt anfragen', plural: (n) => `${n} ${n === 1 ? 'Objekt' : 'Objekte'}`,
      sample: { titel: 'Titel des Objekts', ort: 'Stadtteil / Gemeinde', art: 'Objektart' },
      types: {}
    },
    en: {
      sheet: 'Sheet', rent: 'For rent', sale: 'For sale', photoSoon: 'Photo to follow', photoSample: 'Property photo, landscape 4:3',
      ort: 'Location', art: 'Type', zimmer: 'Rooms', wohnflaeche: 'Living space', grundstueck: 'Plot size', kaltmiete: 'Rent (excl. utilities)', kaufpreis: 'Purchase price',
      enquire: 'Enquire about this property', plural: (n) => `${n} ${n === 1 ? 'property' : 'properties'}`,
      sample: { titel: 'Property title', ort: 'District / municipality', art: 'Property type' },
      types: { Wohnung: 'Apartment', Haus: 'House', Mehrfamilienhaus: 'Apartment building', 'Grundstück': 'Plot of land', Reihenhaus: 'Terraced house', Doppelhaushälfte: 'Semi-detached house', Gewerbe: 'Commercial property' }
    }
  }[LANG];
  // Englische Felder (titel_en, preis_en, bildAlt_en) nutzen, wenn vorhanden – sonst Deutsch
  const pick = (o, key) => (LANG === 'en' && o[`${key}_en`]) || o[key];
  const fmtNum = (v) => new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : 'de-DE').format(v);
  const plural = T.plural;

  const drawing = () => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '180 150 890 612');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.classList.add('blatt__placeholder');
    [['M385 757V403L495 333V165L768 323V421M625 757V338L847 467V757M192 757H1055', ''],
     ['M510 757V410L622 342M628 443L708 490V757', 'cu']].forEach(([d, c]) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      if (c) p.setAttribute('class', c);
      svg.appendChild(p);
    });
    return svg;
  };

  /* Ein Objekt = ein Blatt: Foto, Titel, Schriftfeld mit Eckdaten, Anfrage */
  function blatt(o, index, isMuster = false) {
    const li = el('li', 'blatt' + (isMuster ? ' blatt--muster' : ''));
    li.dataset.vermarktung = o.vermarktung || '';

    const art = el('article');
    const titleId = `objekt-${o.id || index}`;
    art.setAttribute('aria-labelledby', titleId);

    const head = el('div', 'blatt__head');
    head.append(el('span', null, `${T.sheet} ${String(index + 1).padStart(2, '0')}`));
    const badge = el('span', 'blatt__badge', o.vermarktung === 'mieten' ? T.rent : o.vermarktung === 'kaufen' ? T.sale : o.vermarktungText || '');
    head.append(badge);
    if (o.status) head.append(el('span', 'blatt__status', o.status));

    const media = el('div', 'blatt__media');
    if (o.bild) {
      const img = el('img');
      img.src = new URL(o.bild, SITE_ROOT).href;
      img.alt = pick(o, 'bildAlt') || '';
      img.width = 1200; img.height = 900;
      img.loading = index < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      media.append(img);
    } else {
      media.append(drawing());
      media.append(el('span', 'blatt__media-note' + (isMuster ? ' todo todo--tag' : ''), isMuster ? T.photoSample : T.photoSoon));
    }

    const body = el('div', 'blatt__body');
    const titel = pick(o, 'titel');
    const h = el('h3', 'blatt__title', titel);
    h.id = titleId;
    body.append(h);

    const facts = el('dl', 'plankopf blatt__facts');
    const addFact = (label, value) => {
      if (value === undefined || value === null || value === '') return;
      const cell = el('div', 'plankopf__cell');
      cell.append(el('dt', null, label), el('dd', null, value));
      facts.append(cell);
    };
    addFact(T.ort, o.ort);
    addFact(T.art, T.types[o.art] || o.art);
    addFact(T.zimmer, typeof o.zimmer === 'number' ? fmtNum(o.zimmer) : o.zimmer);
    addFact(o.art === 'Grundstück' ? T.grundstueck : T.wohnflaeche, typeof o.flaeche === 'number' ? `${fmtNum(o.flaeche)} m²` : o.flaeche);
    addFact(o.vermarktung === 'mieten' ? T.kaltmiete : T.kaufpreis, pick(o, 'preis'));
    body.append(facts);

    if (isMuster) {
      body.append(el('span', 'arrow-link blatt__cta is-inert', T.enquire));
    } else {
      const cta = el('a', 'arrow-link blatt__cta', T.enquire);
      const params = new URLSearchParams({ anliegen: 'suchen', objekt: `${titel}${o.id ? ' (' + o.id + ')' : ''}` });
      cta.href = `index.html?${params.toString()}#anfrage`;
      cta.setAttribute('aria-label', `${T.enquire}: ${titel}`);
      body.append(cta);
    }

    art.append(head, media, body);
    li.append(art);
    return li;
  }

  /* Objekte vorhanden → Liste + Filter */
  if (objekte.length) {
    objekte.forEach((o, i) => list.append(blatt(o, i)));
    list.hidden = false;
    bar.hidden = false;

    const apply = (value) => {
      let visible = 0;
      [...list.children].forEach((li) => {
        const show = value === 'alle' || li.dataset.vermarktung === value;
        li.hidden = !show;
        if (show) visible++;
      });
      count.textContent = plural(visible);
      noMatch.hidden = visible > 0;
    };
    bar.addEventListener('change', (e) => { if (e.target.name === 'filter') apply(e.target.value); });
    $('[data-reset]').addEventListener('click', () => {
      const all = $('input[name="filter"][value="alle"]', bar);
      all.checked = true; apply('alle'); all.focus();
    });
    apply('alle');
    return;
  }

  /* Keine Objekte → ehrlicher Leerzustand + Musterblatt */
  empty.hidden = false;
  $('[data-suchwunsch]').hidden = true; // Leerzustand enthält den Suchwunsch bereits
  if (!muster) return; // Live-Version: ohne Musterblatt
  muster.hidden = false;
  musterList.append(blatt({
    id: 'muster',
    vermarktung: 'kaufen',
    titel: T.sample.titel,
    ort: T.sample.ort,
    art: T.sample.art,
    zimmer: '–',
    flaeche: '– m²',
    preis: '–'
  }, 0, true));
})();
