/**
 * REEL Admin Office — Apartment Availability List Workspace & Engine
 * Integrates the REEL Apartment Availability List template with Admin Cloud
 * Firestore backups (`availability_lists`), PDF/WhatsApp PNG export, and history.
 */
(function () {
  'use strict';

  const ICON = {
    Electricity: 'M13 2L4 14h6l-1 8 9-12h-6z',
    Water: 'M12 2C8 8 5 11 5 15a7 7 0 0014 0c0-4-3-7-7-13z',
    Maintenance: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
    Internet: 'M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z',
    Parking: 'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z'
  };
  const PIN = 'M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.800 7-13a7 7 0 00-7-7zm0 9.500a2.500 2.500 0 110-5 2.500 2.500 0 010 5z';
  const PLAY = 'M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2zm6 3.500v7l6-3.500z';
  const TICK = 'M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z';

  const ITEMS = Object.keys(ICON);
  const ST = ['Available', 'Booked', 'Reserved', 'Rented'];
  const FLOORS = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor', 'Fifth floor'];
  const FILE_KIND = 'reel-availability-v1';
  const DRAFT_KEY = 'reel-availability-admin-draft-v1';
  const LOCAL_BACKUP_KEY = 'reel_availability_backups_v1';
  const TOP = ['title', 'tag', 'loc', 'cur', 'date', 'extra', 'incn', 'note', 'tel'];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  };
  const showDate = (d) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || '');
    return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  };
  const money = (s) => {
    const t = String(s).replace(/[,\s]/g, '');
    return /^\d+(\.\d+)?$/.test(t) ? (+t).toLocaleString('en-GB') : String(s).trim();
  };
  const pad = (n) => String(n).padStart(2, '0');
  const unit = (no, type = 'Studio', p = [], m = '', st = ST[0], video = '') => ({
    no,
    type,
    video,
    p: [0, 1, 2, 3].map((i) => p[i] || ''),
    m,
    st
  });
  const zone = (n, a = 1) => ({
    name: 'Zone ' + n,
    place: '',
    map: '',
    video: '',
    n: 4,
    m: true,
    floors: [0, 1].map((f) => ({
      name: FLOORS[f],
      units: [0, 1, 2, 3].map((i) => unit(pad(a + f * 4 + i)))
    }))
  });
  const fresh = () => ({
    v: 1,
    title: 'REEL PROPERTIES',
    tag: '',
    loc: '',
    cur: '₦',
    date: today(),
    inc: [...ITEMS],
    extra: '',
    incn: '',
    note: '',
    tel: '+234 806 702 9444 / +234 811 116 6543 / +971 561 347 581',
    zones: [zone(1), zone(2)]
  });

  const example = () => {
    const s = fresh();
    Object.assign(s, {
      loc: 'Example location',
      tag: 'Brand new villa, be the first tenant',
      note: 'Example only. The units, prices and bookings on this list are not real.'
    });
    const r = (a, st, step = 5e4) => [
      [0, 1, 2, 3].map((i) => money(a + i * step)),
      money(Math.round((a * 1.12) / 12 / 1e3) * 1e3),
      st
    ];
    let k = 0;
    const pr = [18e5, 26e5, 17e5, 18e5, 19e5, 28e5, 18e5, 2e6];
    const bk = [1, 3, 6, 8, 9, 13];
    s.zones.forEach((z, i) => {
      z.place = 'Example villa ' + (i + 1);
      z.map = 'Ibeju-Lekki, Lagos';
      z.video = 'https://www.youtube.com/@ReelHolding';
      for (const f of z.floors) {
        for (const u of f.units) {
          const a = pr[k % 8];
          const [p, m] = r(a);
          Object.assign(u, {
            type: a > 25e5 ? '1 bedroom' : 'Studio',
            p,
            m,
            st: bk.includes(k) ? 'Booked' : ST[0],
            video: 'https://www.youtube.com/@ReelHolding'
          });
          k++;
        }
      }
    });
    return s;
  };

  const link = (x) => (typeof x === 'string' ? x.slice(0, 3000) : '');
  const url = (t) => {
    t = String(t || '').trim();
    if (!t || /\s/.test(t)) return '';
    try {
      const u = new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t);
      return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) ? u.href : '';
    } catch {
      return '';
    }
  };
  const mapUrl = (z) => {
    const t = (z.map || '').trim();
    return t ? url(t) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t) : '';
  };
  const videoUrl = (z) => {
    const u = url(z.video);
    return /^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(u) ? u : '';
  };
  const brief = (u) => {
    const m = /(?:[?&]v=|youtu\.be\/|\/(?:shorts|live|embed)\/)([\w-]{11})(?![\w-])/.exec(u);
    return m ? 'youtu.be/' + m[1] : u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  };

  const clean = (d) => {
    const t = (x) => (typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, 600) : '');
    const a = (x) => (Array.isArray(x) ? x : []);
    const s = { v: 1 };
    for (const k of TOP) s[k] = t(d?.[k]);
    s.inc = ITEMS.filter((i) => a(d?.inc).includes(i));
    s.zones = a(d?.zones).map((z) => ({
      name: t(z?.name),
      place: t(z?.place),
      map: link(z?.map),
      video: link(z?.video),
      n: Math.min(4, Math.max(1, (z?.n | 0) || 4)),
      m: z?.m !== false,
      floors: a(z?.floors).map((f) => ({
        name: t(f?.name),
        units: a(f?.units).map((u) => unit(
          t(u?.no),
          t(u?.type),
          a(u?.p).map(t),
          t(u?.m),
          ST.includes(u?.st) ? u.st : ST[0],
          link(u?.video)
        ))
      }))
    }));
    if (!s.zones.length) s.zones = fresh().zones;
    return s;
  };

  // Register embedded @font-face rules from REEL_AVAIL_FONT (once per document)
  let assetsPromise = null;
  let cachedLogoImg = null;
  function ensureAssets() {
    if (assetsPromise) return assetsPromise;
    assetsPromise = (async () => {
      const F = window.REEL_AVAIL_FONT || {};
      if (!document.getElementById('reel-avail-font-style') && F.normal && F.bold && F.title) {
        const st = document.createElement('style');
        st.id = 'reel-avail-font-style';
        st.textContent =
          `@font-face{font-family:R;font-weight:400;src:url(data:font/ttf;base64,${F.normal}) format('truetype')}` +
          `@font-face{font-family:R;font-weight:700;src:url(data:font/ttf;base64,${F.bold}) format('truetype')}` +
          `@font-face{font-family:T;font-weight:700;src:url(data:font/ttf;base64,${F.title}) format('truetype')}`;
        document.head.appendChild(st);
      }
      await Promise.all([
        document.fonts.load('400 20px R', 'A₦'),
        document.fonts.load('700 20px R', 'A₦'),
        document.fonts.load('700 20px T', 'A₦')
      ]).catch(() => {});
      if (!cachedLogoImg && window.REEL_AVAIL_LOGO) {
        cachedLogoImg = new Image();
        cachedLogoImg.src = window.REEL_AVAIL_LOGO;
        await cachedLogoImg.decode().catch(() => {});
      }
      return cachedLogoImg;
    })();
    return assetsPromise;
  }

  // Shared print/export layout engine (exact replica of EDF template)
  const K = '#000000', G = '#D4AF37', GL = '#E4C772', TI = '#F7EBC8', LN = '#DED4B8', WH = '#FFFFFF', MU = '#4F4A3E', PT = 0.3528;
  const cx = document.createElement('canvas').getContext('2d');
  const css = (f) => (f === 'title' ? '700 100px T' : f === 'bold' ? '700 100px R' : '400 100px R');
  const wide = (t, s, f) => { cx.font = css(f); return (cx.measureText(t).width * s * PT) / 100; };
  const payLabel = (i) => i + (i > 1 ? ' payments' : ' payment');

  function buildLayout(state, zones, H, rh) {
    const L = 12, W = 186, pages = [];
    let o, y;
    const B = H - 14;
    const R = (x, yy, w, h, c) => o.push(['r', x, yy, w, h, c]);
    const X = (t, x, w, yy, h, s, f, c, al = 'center') => {
      t = String(t || '').trim();
      if (!t) return;
      while (s > 6 && wide(t, s, f) > w - 2) s -= 0.25;
      if (wide(t, s, f) > w - 2) {
        while (t && wide(t + '…', s, f) > w - 2) t = t.slice(0, -1);
        t += '…';
      }
      o.push(['t', t, al === 'left' ? x : x + w / 2, yy + h / 2 + s * PT * (f === 'title' ? 0.31 : 0.355), s, f, c, al]);
    };
    const wrap = (t, w, s) =>
      t.split('\n').flatMap((q) => {
        const r = [];
        let c = '';
        for (const k of q.split(/\s+/)) {
          const n = c ? c + ' ' + k : k;
          if (wide(n, s, 'normal') > w && c) { r.push(c); c = k; }
          else c = n;
        }
        r.push(c);
        return r;
      });
    const page = (first) => {
      o = [];
      pages.push(o);
      y = 12;
      if (!first) {
        R(L, y, W, 9, K);
        X([state.title, state.loc].filter(Boolean).join('  •  '), L, W, y, 9, 11, 'bold', GL);
        y += 11;
      }
    };

    page(1);
    R(L, y, W, 36, K);
    o.push(['g', L + 2, y + 2, 32]);
    const tx = L + 35, tw = W - 70;
    X(state.title, tx, tw, y + (state.tag.trim() ? 5 : 9), 17, 32, 'title', GL);
    X(state.tag, tx, tw, y + 22, 8, 13, 'bold', WH);
    y += 36;
    if (state.loc.trim()) { R(L, y, W, 11, GL); X(state.loc, L, W, y, 11, 18, 'bold', K); y += 11; }
    const cur = state.cur.trim();
    X([
      `Payment columns show the total yearly rent${cur ? ' in ' + cur : ''}.`,
      zones.some((z) => z.m) && 'Monthly is the rent per month.',
      showDate(state.date) && 'Updated ' + showDate(state.date) + '.'
    ].filter(Boolean).join(' '), L, W, y, 8, 9, 'normal', MU);
    y += 8;

    for (const z of zones) {
      const fl = z.floors
        .map((f) => ({ ...f, units: f.units.filter((u) => u.no.trim() || u.type.trim()) }))
        .filter((f) => f.units.length);
      if (!fl.length) continue;
      const lk = [
        [mapUrl(z), PIN, 'Open location map', 'Map: ', url(z.map) ? brief(mapUrl(z)) : z.map.trim()],
        [videoUrl(z), PLAY, 'Watch video on YouTube', 'Video: ', brief(videoUrl(z))]
      ].filter((t) => t[0]);
      const need = 12 + (lk.length ? 11 : 0) + fl.reduce((a, f) => a + rh * (2 + f.units.length), 0);
      if (y + need > B && (need < B - 25 || y + 12 + rh * 4 > B) && y > 70) page();
      const n = z.n + (z.m ? 1 : 0), a = 20, im = H > 1e5;
      const hv = fl.some((f) => f.units.some((u) => u.st === ST[0] && videoUrl(u)));
      const vw = hv ? (im ? 32 : 24) : 0, b = hv ? 30 : 36, cw = (W - a - b - vw) / n;
      const col = (i) => L + a + b + i * cw;

      R(L, y, W, 10, K);
      X([z.name, z.place].map((t) => t.trim()).filter(Boolean).join('  •  '), L, W, y, 10, 15, 'bold', GL);
      y += 10;

      if (lk.length) {
        const bw = (W - 4) / lk.length;
        R(L, y - 0.1, W, 11.1, K);
        lk.forEach(([u, ic, t, a1, a2], i) => {
          const x = L + 2 + i * bw + 1, w = bw - 2, c = im ? K : GL;
          const s = im ? a1 + (a2.length > 70 ? 'link sent with this image' : a2) : t;
          const tw2 = Math.min(w - 12, wide(s, 11, 'bold') + 3);
          const x0 = x + (w - tw2 - 7) / 2;
          if (!im) { R(x, y + 0.5, w, 8.5, GL); o.push(['u', x, y + 0.5, w, 8.5, u]); }
          o.push(['i', ic, x0, y + 2, 5.5, c, im ? G : K]);
          X(s, x0 + 6.5, tw2, y + 0.5, 8.5, 11, 'bold', im ? WH : K, 'left');
        });
        y += 11;
      }

      const head = (f, c) => {
        R(L, y, W, rh, G);
        X((f.name + (c ? ' (continued)' : '')).toUpperCase(), L, W, y, rh, 11.5, 'bold', K);
        y += rh;
        R(L, y, W, rh, '#1D1A12');
        ['Unit', 'Type'].forEach((t, i) => X(t, i ? L + a : L, i ? b : a, y, rh, 10.5, 'bold', WH));
        for (let i = 0; i < n; i++) X(i < z.n ? payLabel(i + 1).replace('p', 'P') : 'Monthly', col(i), cw, y, rh, 10.5, 'bold', WH);
        if (hv) X('Video', L + W - vw, vw, y, rh, 10.5, 'bold', WH);
        y += rh;
      };

      for (const f of fl) {
        if (y + rh * 3 > B) page();
        head(f);
        for (const u of f.units) {
          if (y + rh > B) { page(); head(f, 1); }
          const off = u.st !== ST[0];
          if (off) R(L, y, W, rh, G);
          else if (z.m) R(col(n - 1), y, cw, rh, TI);
          R(L, y + rh - 0.15, W, 0.15, off ? '#B8952A' : LN);
          X(u.no, L, a, y, rh, 11.5, off ? 'bold' : 'normal', K);
          X(u.type, L + a, b, y, rh, 11.5, 'normal', K);
          if (off) X(u.st.toUpperCase(), L + a + b, W - a - b, y, rh, 12.5, 'bold', K);
          else {
            for (let i = 0; i < n; i++) {
              const m = i === z.n;
              X((m ? u.m : u.p[i]) || '–', col(i), cw, y, rh, 11.5, m || !i ? 'bold' : 'normal', K);
            }
          }
          const v = !off && videoUrl(u);
          if (v) {
            const x = L + W - vw, t = brief(v);
            if (im) X(/^youtu\.be\/[\w-]{11}$/.test(t) ? t : 'See message', x, vw, y, rh, 8.5, 'normal', K);
            else {
              R(x + 1.5, y + 0.8, vw - 3, rh - 1.6, K);
              o.push(['u', x + 1.5, y + 0.8, vw - 3, rh - 1.6, v], ['i', PLAY, x + 3, y + rh / 2 - 2.1, 4.2]);
              X('Watch', x + 8.2, 14, y, rh, 9.5, 'bold', WH, 'left');
            }
          }
          y += rh;
        }
      }
      y += 2;
    }

    const it = [...state.inc, ...state.extra.split(',').map((t) => t.trim()).filter(Boolean)];
    const rows = [[]];
    let rw = 0;
    for (const t of it) {
      const w = Math.min(W - 10, wide(t, 11.5, 'bold') + 14);
      if (rw + w > W - 6) { rows.push([]); rw = 0; }
      rows.at(-1).push([t, w]);
      rw += w;
    }
    const nl = state.note.trim() ? wrap(state.note.trim(), W - 8, 9.5) : [];
    const ih = it.length ? 11 + rows.length * 8 + (state.incn.trim() ? 7 : 0) + 2 : 0;
    const nh = nl.length ? nl.length * 4.4 + 4 : 0;
    const ch = state.tel.trim() ? 19 : 0;
    if (y + ih + nh + ch + 13 > B) page();
    if (ih) {
      R(L, y, W, ih, K);
      X('Rent includes', L, W, y + 1, 10, 15, 'bold', GL);
      let q = y + 11;
      for (const r of rows) {
        let x = L + (W - r.reduce((s, t) => s + t[1], 0)) / 2;
        for (const [t, w] of r) {
          o.push(['i', ICON[t] || TICK, x + 2, q + 1, 5.5]);
          X(t, x + 8.5, w - 7, q, 7.5, 11.5, 'bold', WH, 'left');
          x += w;
        }
        q += 8;
      }
      const c = state.incn.trim().replace(/^\((.*)\)$/, '$1');
      if (c) X('(' + c + ')', L, W, q - 0.5, 7, 11, 'normal', WH);
      y += ih;
    }
    if (nh) { y += 2; for (const l of nl) { X(l, L, W, y, 4.4, 9.5, 'normal', K); y += 4.4; } y += 2; }
    if (ch) {
      R(L, y, W, 8, '#1D1A12');
      X('CONTACT AND BOOKING', L, W, y, 8, 11, 'bold', WH);
      R(L, y + 8, W, 11, G);
      X(state.tel.replace(/\s+/g, ' '), L, W, y + 8, 11, 16, 'bold', K);
      y += ch;
    }
    X('Royalty Executive Empire Limited  |  Building Empires, Shaping Futures, Leading Innovation.', L, W, y + 2, 5, 8.5, 'bold', K);
    X('admin@royaltyexecutiveempire.com  |  reelholding.com.ng', L, W, y + 6.5, 5, 8.5, 'normal', MU);
    y += 13;
    pages.end = y;
    if (H < 1e5 && pages.length > 1) {
      pages.forEach((p, i) => { o = p; X(`Page ${i + 1} of ${pages.length}`, L, W, H - 11, 5, 8, 'normal', MU); });
    }
    return pages;
  }

  const bestLayout = (state, z) => [8.4, 7.6, 6.9].map((r) => buildLayout(state, z, 297, r)).reduce((a, b) => (b.length < a.length ? b : a));
  const iconCanvas = (d, s, bg = K, fg = G) => {
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, s, s);
    g.scale(s / 24, s / 24);
    g.fillStyle = fg;
    g.fill(new Path2D(d));
    return c;
  };

  async function renderPdfBlob(rawState, zonesSubset) {
    const state = clean(rawState);
    const zones = zonesSubset || state.zones;
    if (!zones.some((z) => z.floors.some((f) => f.units.length))) throw new Error('Add at least one unit first.');
    const logoImg = await ensureAssets();
    const D = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    D.setProperties({ title: 'Apartment availability list', author: 'Royalty Executive Empire Limited' });
    const FONT = window.REEL_AVAIL_FONT || {};
    for (const k in FONT) {
      D.addFileToVFS(k + '.ttf', FONT[k]);
      D.addFont(k + '.ttf', 'F' + k, 'normal');
    }
    bestLayout(state, zones).forEach((p, i) => {
      if (i) D.addPage();
      for (const q of p) {
        const [t, a, b, c, d, e, f, g] = q;
        if (t === 'r') { D.setFillColor(e); D.rect(a, b, c, d, 'F'); }
        else if (t === 't') { D.setFont('F' + e, 'normal'); D.setFontSize(d); D.setTextColor(f); D.text(a, b, c, { align: g }); }
        else if (t === 'g' && logoImg) D.addImage(logoImg, 'PNG', a, b, c, c, 'logo', 'FAST');
        else if (t === 'u') D.link(a, b, c, d, { url: e });
        else if (t === 'i') D.addImage(iconCanvas(a, 120, e, f), 'PNG', b, c, d, d, 'ic' + a.length + (e || ''), 'FAST');
      }
    });
    return D.output('blob');
  }

  async function renderPngBlob(rawState, zonesSubset) {
    const state = clean(rawState);
    const zones = zonesSubset || state.zones;
    if (!zones.some((z) => z.floors.some((f) => f.units.length))) throw new Error('Add at least one unit first.');
    const logoImg = await ensureAssets();
    const laid = buildLayout(state, zones, 1e6, 8.4);
    const [p] = laid;
    const H = laid.end + 8;
    const k = Math.min(1600 / 210, Math.sqrt(16e6 / (210 * H)), 16000 / H);
    const c = document.createElement('canvas');
    c.width = 210 * k;
    c.height = H * k;
    const x = c.getContext('2d');
    x.scale(k, k);
    x.fillStyle = WH;
    x.fillRect(0, 0, 210, H);
    for (const [t, a, b, z, d, e, f, g] of p) {
      if (t === 'r') { x.fillStyle = e; x.fillRect(a, b, z, d); }
      else if (t === 't') {
        x.save();
        x.translate(b, z);
        x.scale((d * PT) / 100, (d * PT) / 100);
        x.font = css(e);
        x.fillStyle = f;
        x.textAlign = g;
        x.fillText(a, 0, 0);
        x.restore();
      }
      else if (t === 'g' && logoImg) x.drawImage(logoImg, a, b, z, z);
      else if (t === 'i') x.drawImage(iconCanvas(a, 120, e, f), b, z, d, d);
    }
    return new Promise((r) => c.toBlob(r, 'image/png'));
  }

  function makeFileName(state, ext, zoneName) {
    return ['REEL_Availability', zoneName, state.date].filter(Boolean).join('_').replace(/[^\w-]+/g, '_') + '.' + ext;
  }

  function downloadBlob(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }

  // Expose reusable engine for unified Document Backups page (`documents.html`)
  window.REELAvailabilityEngine = {
    clean,
    ensureAssets,
    renderPdfBlob,
    renderPngBlob,
    makeFileName,
    downloadBlob,
    summarize(rawState) {
      const s = clean(rawState);
      let total = 0, avail = 0;
      const zNames = [];
      for (const z of s.zones) {
        if (z.name) zNames.push(z.name);
        for (const f of z.floors) {
          for (const u of f.units) {
            if ((u.no || '').trim() || (u.type || '').trim()) {
              total++;
              if (u.st === ST[0]) avail++;
            }
          }
        }
      }
      return {
        zonesCount: s.zones.length,
        totalUnits: total,
        availableUnits: avail,
        zonesSummary: zNames.join(', ')
      };
    }
  };

  // Stop here if not on availability.html
  if (!$('av-zones')) return;

  let S;
  let last = '';
  let hist = [];
  let currentDocId = null;
  let currentListCode = '';
  let currentStatus = 'Published';
  let cloudLists = [];

  const say = (t) => { if ($('av-msg')) $('av-msg').textContent = t || ''; };

  function generateNextListCode() {
    const t = today().replace(/-/g, '');
    const prefix = 'AVAIL-' + t + '-';
    let maxSeq = 0;
    cloudLists.forEach((c) => {
      const code = String(c.listCode || '');
      if (code.startsWith(prefix)) {
        const tail = parseInt(code.slice(prefix.length), 10);
        if (!isNaN(tail) && tail > maxSeq) maxSeq = tail;
      }
    });
    return prefix + String(maxSeq + 1).padStart(3, '0');
  }

  function updateStatusUI() {
    const sel = $('av-status-select');
    const pill = $('av-status-pill');
    const syncLbl = $('av-sync-label');
    if (sel) sel.value = currentStatus;
    if (pill) {
      pill.textContent = currentStatus;
      pill.className = 'contract-status-badge status-' + currentStatus.toLowerCase().replace(/\s+/g, '-');
    }
    if (syncLbl) {
      const codeTag = currentListCode ? currentListCode + ' · ' : '';
      syncLbl.textContent = currentDocId ? `${codeTag}Backed up in Admin Cloud` : `${codeTag}Unsaved working draft`;
    }
  }

  function storeLocalDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        docId: currentDocId,
        listCode: currentListCode,
        status: currentStatus,
        state: S
      }));
    } catch (_) {}
  }

  function keep() {
    const j = JSON.stringify(S);
    if (last && j !== last) {
      hist.push(last);
      if (hist.length > 60) hist.shift();
    }
    last = j;
    if ($('av-undo')) $('av-undo').disabled = !hist.length;
    storeLocalDraft();
  }

  const inp = (id, v, l, x = '') => `<input id="${id}" data-f value="${esc(v)}" aria-label="${esc(l)}" ${x}>`;
  const row = (u, p, z) => {
    const c = z.n + (z.m ? 1 : 0);
    const off = u.st !== ST[0];
    const w = 'Unit ' + u.no + ' ';
    return (
      `<tr class="${off ? 'off' : ''}"><td>${inp(p + '.no', u.no, 'Unit number')}</td><td>${inp(p + '.type', u.type, w + 'type', 'list="av-types" autocomplete="off"')}</td>` +
      (off
        ? `<td class="w" colspan="${c}">${u.st}</td>`
        : Array.from({ length: z.n }, (_, i) => `<td class="${i ? '' : 'one'}">${inp(p + '.p.' + i, u.p[i], w + payLabel(i + 1), 'data-m inputmode="decimal" placeholder="Price"')}</td>`).join('') +
          (z.m ? `<td class="m">${inp(p + '.m', u.m, w + 'monthly', 'data-m inputmode="decimal" placeholder="Price"')}</td>` : '')) +
      `<td class="v"><div>${inp(p + '.video', u.video, w + 'YouTube video link', 'data-l inputmode="url" placeholder="Paste link"')}<a id="${p}.videoa" target="_blank" rel="noopener" aria-label="Watch ${esc(w)}video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PLAY}"/></svg></a></div></td>` +
      `<td><select id="${p}.st" data-f data-r aria-label="${esc(w)}status">${ST.map((s) => `<option${s === u.st ? ' selected' : ''}>${s}</option>`).join('')}</select></td>` +
      `<td><button type="button" class="x" data-a="delunit" data-p="${p}" aria-label="Remove ${esc(w)}">&times;</button></td></tr>`
    );
  };

  const links = (p, z) =>
    `<div class="lk">` +
    `<div><label for="${p}.map">Location map</label>${inp(p + '.map', z.map, 'Location map link or address', 'data-l placeholder="Paste a Google Maps link or type the address"')}<a id="${p}.mapa" target="_blank" rel="noopener">Open map</a></div>` +
    `<div><label for="${p}.video">YouTube video</label>${inp(p + '.video', z.video, 'YouTube video link', 'data-l inputmode="url" placeholder="Paste the YouTube link"')}<a id="${p}.videoa" target="_blank" rel="noopener">Watch video</a><i id="${p}.videoe" hidden>This is not a YouTube link, so it will not be shown on the list.</i></div>` +
    `</div>`;

  function wire() {
    S.zones.forEach((z, i) => {
      for (const [k, u] of [['map', mapUrl(z)], ['video', videoUrl(z)]]) {
        const a = $(`zones.${i}.${k}a`);
        if (!a) continue;
        a.hidden = !u;
        if (u) a.href = u;
        else a.removeAttribute('href');
      }
      const ve = $(`zones.${i}.videoe`);
      if (ve) ve.hidden = !z.video.trim() || !!videoUrl(z);
      z.floors.forEach((f, j) => f.units.forEach((u, k) => {
        const p = `zones.${i}.floors.${j}.units.${k}.video`;
        const h = videoUrl(u);
        const a = $(p + 'a');
        if (a) {
          a.hidden = !h;
          if (h) a.href = h;
          else a.removeAttribute('href');
        }
        if ($(p)) $(p).setAttribute('aria-invalid', !!u.video.trim() && !h);
      }));
    });
  }

  function draw() {
    for (const k of TOP) {
      const el = $('av-' + k);
      if (el) el.value = S[k];
    }
    $('av-tog').innerHTML = ITEMS.map((i) =>
      `<button type="button" data-a="inc" data-p="${i}" id="inc-${i}" aria-pressed="${S.inc.includes(i)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg>${i}</button>`
    ).join('');
    $('av-zones').innerHTML =
      '<datalist id="av-types"><option>Studio<option>1 bedroom<option>2 bedroom<option>3 bedroom<option>Self-contained<option>Penthouse<option>Shop<option>Office</datalist>' +
      S.zones.map((z, i) => {
        const p = 'zones.' + i;
        const us = z.floors.flatMap((f) => f.units);
        return (
          `<section class="zone"><div class="zh">${inp(p + '.name', z.name, 'Zone name', 'placeholder="Zone name"')}${inp(p + '.place', z.place, 'Building or street', 'placeholder="Building or street (optional)"')}</div>` +
          `<div class="set"><label>Payment options <select id="${p}.n" data-f data-r>${[1, 2, 3, 4].map((n) => `<option value="${n}"${n === z.n ? ' selected' : ''}>${n === 1 ? '1 payment' : 'Up to ' + n}</option>`).join('')}</select></label>` +
          `<label><input type="checkbox" id="${p}.m" data-f data-r${z.m ? ' checked' : ''}> Monthly column</label>` +
          `<span>${us.filter((u) => u.st === ST[0]).length} of ${us.length} available</span>` +
          `<button type="button" class="b" data-a="png" data-p="${i}">Image of this zone</button>` +
          `<button type="button" class="b" data-a="copyzone" data-p="${i}">Copy zone</button>` +
          `<button type="button" class="b" data-a="delzone" data-p="${i}">Remove zone</button></div>${links(p, z)}` +
          z.floors.map((f, j) => {
            const q = p + '.floors.' + j;
            return (
              `<div class="fh"><span></span>${inp(q + '.name', f.name, 'Floor name', 'placeholder="Floor or section name"')}<button type="button" class="x" data-a="delfloor" data-p="${q}" aria-label="Remove ${esc(f.name)}">&times;</button></div>` +
              `<div class="scroll"><table><thead><tr><th>Unit</th><th>Type</th>${Array.from({ length: z.n }, (_, k) => '<th>' + payLabel(k + 1) + '</th>').join('')}${z.m ? '<th>Monthly</th>' : ''}<th class="v">Video</th><th class="s">Status</th><th class="k"></th></tr></thead>` +
              `<tbody>${f.units.map((u, k) => row(u, q + '.units.' + k, z)).join('')}</tbody></table></div>` +
              `<div class="add"><button type="button" class="b" data-a="unit" data-p="${q}">+ Add unit</button></div>`
            );
          }).join('') +
          `<div class="add"><button type="button" class="b" data-a="floor" data-p="${i}">+ Add floor to ${esc(z.name || 'this zone')}</button></div></section>`
        );
      }).join('');
    wire();
    updateStatusUI();
  }

  const at = (p) => p.split('.').reduce((o, k) => o[k], S);
  const nextNo = (us) => {
    const n = us.map((u) => u.no).filter(Boolean).at(-1) || '00';
    const m = /^(.*?)(\d+)(\D*)$/.exec(n);
    return m ? m[1] + String(+m[2] + 1).padStart(m[2].length, '0') + m[3] : '';
  };
  const redo = (f) => {
    const a = f || document.activeElement?.id;
    const xs = [...document.querySelectorAll('.avail-sheet .scroll')].map((e) => e.scrollLeft);
    draw();
    document.querySelectorAll('.avail-sheet .scroll').forEach((e, i) => { e.scrollLeft = xs[i] || 0; });
    if (a) $(a)?.focus({ preventScroll: !f });
  };

  function take(e) {
    const i = e.id;
    if (i.startsWith('av-') && TOP.includes(i.slice(3))) S[i.slice(3)] = e.value;
    else if (e.dataset.f !== undefined) {
      const c = i.split('.');
      const k = c.pop();
      at(c.join('.'))[k] = e.type === 'checkbox' ? e.checked : k === 'n' ? +e.value : e.value;
    } else return false;
    return true;
  }

  // Cloud + Local Backup Management
  function syncLocalBackupsCache(list) {
    try { localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function updateCounters() {
    const total = cloudLists.length;
    const active = cloudLists.filter((c) => ['Published', 'Active'].includes(c.status)).length;
    const availSum = cloudLists.reduce((acc, c) => acc + (Number(c.availableUnits) || 0), 0);
    if ($('av-count-badge')) $('av-count-badge').textContent = total;
    if ($('sb-count-availability')) $('sb-count-availability').textContent = total;
    if ($('av-stat-total')) $('av-stat-total').textContent = total;
    if ($('av-stat-active')) $('av-stat-active').textContent = active;
    if ($('av-stat-units')) $('av-stat-units').textContent = availSum;
  }

  async function loadCloudLists() {
    if (!window.db) return;
    try {
      const snap = await window.db.collection('availability_lists').orderBy('updatedAtMs', 'desc').get();
      cloudLists = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      syncLocalBackupsCache(cloudLists);
    } catch (err) {
      console.warn('Firestore availability load fallback:', err);
      try { cloudLists = JSON.parse(localStorage.getItem(LOCAL_BACKUP_KEY) || '[]'); } catch { cloudLists = []; }
    }
    updateCounters();
    renderHistoryList();
  }

  async function saveListToCloud(silent) {
    if (!currentListCode) currentListCode = generateNextListCode();
    const existingByCode = !currentDocId ? cloudLists.find((c) => c.listCode === currentListCode) : null;
    const targetId = currentDocId || (existingByCode ? existingByCode.id : 'avail_' + Date.now());
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();
    const summary = window.REELAvailabilityEngine.summarize(S);

    const payload = {
      listCode: currentListCode,
      title: (S.title || 'REEL PROPERTIES').trim(),
      location: (S.loc || '').trim(),
      tag: (S.tag || '').trim(),
      currency: (S.cur || '₦').trim(),
      listDate: (S.date || today()).trim(),
      status: currentStatus || 'Published',
      zonesCount: summary.zonesCount,
      totalUnits: summary.totalUnits,
      availableUnits: summary.availableUnits,
      zonesSummary: summary.zonesSummary,
      updatedAt: nowIso,
      updatedAtMs: nowMs,
      createdAt: existingByCode?.createdAt || nowIso,
      data: { kind: FILE_KIND, ...JSON.parse(JSON.stringify(S)) }
    };

    if (window.db) {
      try {
        await window.db.collection('availability_lists').doc(targetId).set(payload, { merge: true });
        currentDocId = targetId;
        const idx = cloudLists.findIndex((c) => c.id === targetId);
        const rec = { id: targetId, ...payload };
        if (idx !== -1) cloudLists[idx] = rec;
        else cloudLists.unshift(rec);
        syncLocalBackupsCache(cloudLists);
        updateCounters();
        updateStatusUI();
        storeLocalDraft();
        if (window.refreshSidebarBadges) window.refreshSidebarBadges();
        if (!silent) window.showToast('Backup Saved', `Availability list ${currentListCode} stored in Admin Cloud.`);
        say(`Availability list ${currentListCode} backed up (${currentStatus}).`);
        return true;
      } catch (err) {
        console.error('Save availability list failed:', err);
        if (!silent) window.showToast('Cloud Error', 'Could not save to Firestore. Local draft kept.', 'delete');
        return false;
      }
    }
    return false;
  }

  function loadRecordIntoEditor(rec, isClone) {
    if (!rec || !rec.data) return;
    S = clean(rec.data);
    last = JSON.stringify(S);
    hist = [];
    if ($('av-undo')) $('av-undo').disabled = true;
    if (isClone) {
      currentDocId = null;
      currentStatus = 'Draft';
      currentListCode = generateNextListCode();
      S.date = today();
      say(`Cloned from ${rec.listCode || rec.location || 'saved list'} as ${currentListCode}.`);
    } else {
      currentDocId = rec.id;
      currentListCode = rec.listCode || generateNextListCode();
      currentStatus = rec.status || 'Published';
      say(`Loaded ${currentListCode} (${rec.location || rec.title || 'Availability List'}) for editing.`);
    }
    draw();
    storeLocalDraft();
    $('av-hist-overlay')?.classList.remove('open');
  }

  function renderHistoryList() {
    const list = $('av-hist-list');
    if (!list) return;
    updateCounters();
    const q = ($('av-hist-search')?.value || '').trim().toLowerCase();
    const sf = $('av-hist-filter')?.value || 'ALL';

    const filtered = cloudLists.filter((c) => {
      if (sf !== 'ALL' && c.status !== sf) return false;
      if (!q) return true;
      return (c.listCode || '').toLowerCase().includes(q) ||
        (c.title || '').toLowerCase().includes(q) ||
        (c.location || '').toLowerCase().includes(q) ||
        (c.zonesSummary || '').toLowerCase().includes(q) ||
        (c.status || '').toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="hist-empty"><b>No Saved Availability Lists Yet</b>Save a list or download a PDF/Image to store an Admin Cloud backup here.</div>`;
      return;
    }

    list.innerHTML = filtered.map((c) => {
      const isGood = ['Published', 'Active'].includes(c.status);
      const isBad = c.status === 'Archived';
      const badgeCls = isGood ? 'rec' : (isBad ? '' : 'inv');
      const badgeStyle = isBad ? 'background:var(--danger-soft);color:var(--danger);' : '';
      const unitInfo = `${c.availableUnits ?? 0}/${c.totalUnits ?? 0} avail`;
      const subParts = [c.location || 'No Location', c.zonesSummary || `${c.zonesCount || 0} zones`, c.listDate || ''].filter(Boolean).join(' · ');
      return `
        <div class="hist-item">
          <span class="hist-item-badge ${badgeCls}" style="${badgeStyle}">${esc(c.status || 'Published')}</span>
          <div class="hist-item-info">
            <div class="hist-item-no">${esc(c.listCode || c.title || 'Availability List')}</div>
            <div class="hist-item-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(subParts)}</div>
          </div>
          <span class="hist-item-amt" style="font-size:11px;">${esc(unitInfo)}</span>
          <div class="hist-item-actions">
            <button type="button" class="hist-btn" data-act="edit" data-id="${esc(c.id)}">Edit</button>
            <button type="button" class="hist-btn" data-act="clone" data-id="${esc(c.id)}">Clone</button>
            <button type="button" class="hist-btn" data-act="pdf" data-id="${esc(c.id)}">PDF</button>
            <button type="button" class="hist-btn" data-act="png" data-id="${esc(c.id)}">PNG</button>
            <button type="button" class="hist-btn" data-act="del" data-id="${esc(c.id)}" style="color:var(--danger);">Del</button>
          </div>
        </div>
      `;
    }).join('');
  }

  async function runExport(kind, zonesSubset, silentBackup) {
    const zones = zonesSubset || S.zones;
    if (!zones.some((z) => z.floors.some((f) => f.units.length))) {
      say('Add at least one unit first.');
      window.showToast('Empty List', 'Add at least one unit first.', 'delete');
      return;
    }
    say('Preparing your file…');
    try {
      if (!silentBackup) await saveListToCloud(true);
      const blob = kind === 'pdf'
        ? await renderPdfBlob(S, zones)
        : await renderPngBlob(S, zones);
      const zoneSuffix = zones.length === 1 && S.zones.length > 1 ? zones[0].name : '';
      const name = makeFileName(S, kind, zoneSuffix);
      downloadBlob(name, blob);
      const msg = kind === 'pdf' ? 'A4 PDF downloaded and backed up to Admin Cloud.' : 'WhatsApp PNG image downloaded and backed up to Admin Cloud.';
      say(msg);
      window.showToast(kind === 'pdf' ? 'PDF Ready' : 'Image Ready', msg);
    } catch (err) {
      console.error(err);
      say('Could not generate file: ' + err.message);
      window.showToast('Export Error', err.message, 'delete');
    }
  }

  async function copyWhatsAppText() {
    const L = [[S.title, S.loc].map((t) => t.trim()).filter(Boolean).join(', '), S.tag.trim(), ''];
    for (const z of S.zones) {
      const us = z.floors.flatMap((f) => f.units);
      if (!us.length) continue;
      const n = us.filter((u) => u.st === ST[0]).length;
      L.push(`*${[z.name, z.place].map((t) => t.trim()).filter(Boolean).join(', ')}*: ${n} of ${us.length} units available`);
      if (mapUrl(z)) L.push('Location map: ' + mapUrl(z));
      if (videoUrl(z)) L.push('Video: ' + videoUrl(z));
      for (const u of us) {
        if (u.st === ST[0] && videoUrl(u)) {
          L.push(`Unit ${[u.no.trim(), u.type.trim()].filter(Boolean).join(', ')} video: ${videoUrl(u)}`);
        }
      }
      L.push('');
    }
    if (S.tel.trim()) L.push('Contact and booking: ' + S.tel.trim());
    const t = L.filter((x, i) => x || L[i - 1]).join('\n').trim();
    try {
      await navigator.clipboard.writeText(t);
      say('Text copied. Paste it in WhatsApp with your image, so clients can tap the links.');
      window.showToast('Copied', 'WhatsApp availability summary copied to clipboard.');
    } catch {
      say('Your browser did not allow copying. Please try again.');
    }
  }

  // Event listeners
  document.addEventListener('input', (e) => {
    if (!e.target.closest('#avail-sheet')) return;
    if (take(e.target)) storeLocalDraft();
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.closest('#avail-sheet')) return;
    if (t.dataset.m !== undefined) t.value = money(t.value);
    if (!take(t)) return;
    keep();
    if (t.dataset.l !== undefined) {
      wire();
      if (t.closest('td')) say(t.getAttribute('aria-invalid') === 'true' ? 'That is not a YouTube link, so it will not be shown on the list.' : '');
    }
    if (t.dataset.r !== undefined) redo();
  });

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (e.key !== 'Enter' || t.tagName !== 'INPUT' || !t.closest('#avail-sheet td')) return;
    e.preventDefault();
    const c = t.id.replace(/units\.(\d+)/, (_, n) => 'units.' + (+n + 1));
    const x = $(c);
    x ? x.focus() : t.blur();
  });

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.a;
    const p = b.dataset.p;
    const act = b.dataset.act;
    const id = b.dataset.id;
    let f;

    if (b.closest('#avail-sheet')) {
      if (a === 'png') return runExport('png', [S.zones[p]]);
      if (a === 'inc') S.inc = ITEMS.filter((i) => (i === p) !== S.inc.includes(i));
      else if (a === 'unit') {
        const us = at(p).units;
        us.push(unit(nextNo(us.length ? us : S.zones[p.split('.')[1]].floors.flatMap((x) => x.units)), us.at(-1)?.type));
        f = p + '.units.' + (us.length - 1) + '.type';
      } else if (a === 'floor') {
        const z = S.zones[p];
        const n = z.floors.length;
        z.floors.push({ name: FLOORS[n] || 'Floor ' + n, units: [unit(nextNo(z.floors.flatMap((x) => x.units)))] });
        f = `zones.${p}.floors.${n}.name`;
      } else if (a === 'zone') {
        S.zones.push(zone(S.zones.length + 1));
        f = `zones.${S.zones.length - 1}.name`;
      } else if (a === 'copyzone') {
        const z = JSON.parse(JSON.stringify(S.zones[p]));
        z.name = 'Zone ' + (S.zones.length + 1);
        S.zones.push(z);
        f = `zones.${S.zones.length - 1}.name`;
        say('Zone copied to the end of the list.');
      } else if (a === 'delzone') {
        if (S.zones.length <= 1) return say('Keep at least one zone in the list.');
        S.zones.splice(p, 1);
        say('Zone removed. Press Undo to bring it back.');
      } else if (a === 'delfloor' || a === 'delunit') {
        const c = p.split('.');
        const i = c.pop();
        at(c.join('.')).splice(i, 1);
        say('Removed. Press Undo to bring it back.');
      } else return;
      keep();
      redo(f);
      return;
    }

    if (b.id === 'av-btn-copy') return copyWhatsAppText();
    if (b.id === 'av-undo') {
      if (!hist.length) return;
      S = JSON.parse((last = hist.pop()));
      storeLocalDraft();
      b.disabled = !hist.length;
      say('');
      return redo();
    }
    if (b.id === 'av-btn-new') {
      if (!confirm('Start a fresh Apartment Availability List?')) return;
      currentDocId = null;
      currentStatus = 'Published';
      currentListCode = generateNextListCode();
      S = fresh();
      keep();
      draw();
      say('Started a fresh Apartment Availability List.');
      return;
    }
    if (b.id === 'av-btn-eg') {
      S = example();
      keep();
      draw();
      say('Loaded an example with sample prices. Press Undo to go back.');
      return;
    }
    if (b.id === 'av-btn-pdf') return runExport('pdf');
    if (b.id === 'av-btn-png') return runExport('png');
    if (b.id === 'av-btn-save-file') {
      downloadBlob(makeFileName(S, 'json'), new Blob([JSON.stringify({ kind: FILE_KIND, ...S }, null, 2)], { type: 'application/json' }));
      say('Draft .json file downloaded.');
      return;
    }
    if (b.id === 'av-btn-open-file') return $('av-file-input')?.click();
    if (b.id === 'av-btn-save-cloud') return saveListToCloud(false);
    if (b.id === 'av-btn-history') {
      renderHistoryList();
      $('av-hist-overlay')?.classList.add('open');
      return;
    }
    if (b.id === 'av-hist-close-btn') {
      $('av-hist-overlay')?.classList.remove('open');
      return;
    }
    if (b.id === 'av-btn-export-all') {
      downloadBlob('REEL-Availability-Lists-Backup-' + today() + '.json', new Blob([JSON.stringify(cloudLists, null, 2)], { type: 'application/json' }));
      window.showToast('Exported', 'Downloaded all saved availability lists backup (.json).');
      return;
    }

    if (act && id) {
      const rec = cloudLists.find((c) => c.id === id);
      if (!rec) return;
      if (act === 'edit') {
        if (confirm(`Load ${rec.listCode || rec.location || 'this list'} into the editor?`)) loadRecordIntoEditor(rec, false);
      } else if (act === 'clone') {
        if (confirm(`Create a new list cloned from ${rec.listCode || rec.location || 'this list'}?`)) loadRecordIntoEditor(rec, true);
      } else if (act === 'pdf' || act === 'png') {
        loadRecordIntoEditor(rec, false);
        await runExport(act, null, true);
      } else if (act === 'del') {
        if (!confirm(`Permanently delete ${rec.listCode || rec.location || 'this list'} from cloud backups?`)) return;
        try {
          if (window.db) await window.db.collection('availability_lists').doc(rec.id).delete();
          cloudLists = cloudLists.filter((c) => c.id !== rec.id);
          if (currentDocId === rec.id) { currentDocId = null; updateStatusUI(); }
          syncLocalBackupsCache(cloudLists);
          renderHistoryList();
          if (window.refreshSidebarBadges) window.refreshSidebarBadges();
          window.showToast('Deleted', `Removed ${rec.listCode || 'availability list'}.`, 'delete');
        } catch (err) {
          console.error(err);
          window.showToast('Error', 'Could not delete availability list.', 'delete');
        }
      }
    }
  });

  $('av-status-select')?.addEventListener('change', () => {
    currentStatus = $('av-status-select').value;
    updateStatusUI();
    storeLocalDraft();
  });

  $('av-hist-overlay')?.addEventListener('click', (e) => {
    if (e.target === $('av-hist-overlay')) $('av-hist-overlay').classList.remove('open');
  });
  $('av-hist-search')?.addEventListener('input', renderHistoryList);
  $('av-hist-filter')?.addEventListener('change', renderHistoryList);

  $('av-file-input')?.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.kind !== FILE_KIND) throw new Error('Invalid format');
      currentDocId = null;
      currentStatus = 'Draft';
      currentListCode = generateNextListCode();
      S = clean(d);
      keep();
      draw();
      say('Draft file opened. Click "Save Backup" to store it in the Admin Cloud.');
    } catch {
      say('That file is not a valid REEL availability draft (.json).');
    }
  });

  // Boot
  ensureAssets().catch(() => {});
  if (window.REEL_AVAIL_LOGO && $('av-logo')) $('av-logo').src = window.REEL_AVAIL_LOGO;

  let restored = null;
  try { restored = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) {}
  if (restored && restored.state && restored.state.v) {
    currentDocId = restored.docId || null;
    currentListCode = restored.listCode || '';
    currentStatus = restored.status || 'Published';
    S = clean(restored.state);
  } else {
    S = fresh();
  }
  last = JSON.stringify(S);
  draw();

  window.initOfficePage(async () => {
    await loadCloudLists();
    const params = new URLSearchParams(window.location.search);
    const reqId = params.get('id');
    const reqDl = params.get('dl');
    if (reqId) {
      const match = cloudLists.find((c) => c.id === reqId);
      if (match) {
        loadRecordIntoEditor(match, false);
        if (reqDl === 'pdf' || reqDl === 'png') {
          await runExport(reqDl, null, true);
        }
        return;
      }
    }
    if (!currentListCode) {
      currentListCode = generateNextListCode();
      updateStatusUI();
    }
  });
})();
