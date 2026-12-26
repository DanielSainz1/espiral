// Espiral · widget para la pantalla de inicio del iPhone (Scriptable)
// 1) Guarda este script en Scriptable con el nombre «Espiral».
// 2) En la app Espiral: Widgets → «Conectar datos».
// 3) Añade un widget de Scriptable y elige el script «Espiral».
// Los datos se guardan solo en tu iPhone. Las fechas se calculan cada día.

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DATA_FILE = 'espiral-widget.json';

// ---------- Pure logic (also unit-tested in the Espiral repo) ----------

function daysInMonth(y, m) {
  return new Date(y, m + 1, 0).getDate();
}

function addMonths(y, m, n) {
  const t = y * 12 + m + n;
  return { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
}

function chargesForMonth(subs, y, m) {
  const dim = daysInMonth(y, m);
  return subs
    .filter((s) => !s.paused && (s.cycle === 'monthly' || s.month === m))
    .map((s) => ({ sub: s, y, m, d: Math.min(Math.max(1, s.day), dim), cents: s.amountCents }))
    .sort((a, b) => a.d - b.d || b.cents - a.cents);
}

function nextCharges(subs, today, limit) {
  const out = [];
  for (let i = 0; i < 25 && out.length < limit; i++) {
    const { y, m } = addMonths(today.y, today.m, i);
    for (const c of chargesForMonth(subs, y, m)) {
      if (i > 0 || c.d >= today.d) out.push(c);
      if (out.length >= limit) break;
    }
  }
  return out;
}

function pendingThisMonth(subs, today) {
  const all = chargesForMonth(subs, today.y, today.m);
  const pending = all.filter((c) => c.d >= today.d);
  return { cents: pending.reduce((a, c) => a + c.cents, 0), count: pending.length, all };
}

function formatCents(cents) {
  const neg = cents < 0;
  const abs = Math.round(Math.abs(cents));
  let int = String(Math.floor(abs / 100));
  const dec = String(abs % 100).padStart(2, '0');
  if (int.length >= 5) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${neg ? '-' : ''}${int},${dec} €`;
}

function daysBetween(a, b) {
  return Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / 86400000);
}

function relativeDay(today, c) {
  const n = daysBetween(today, c);
  if (n === 0) return 'Hoy';
  if (n === 1) return 'Mañana';
  return `En ${n} días`;
}

function shortDate(c) {
  return `${c.d} ${MONTHS_SHORT[c.m]}`;
}

function weekdayMon(y, m, d) {
  return (new Date(y, m, d).getDay() + 6) % 7;
}

function parsePayload(text) {
  const j = JSON.parse(text);
  if (!j || j.app !== 'espiral-widget' || !Array.isArray(j.subs)) throw new Error('No son datos de Espiral');
  return j;
}

if (typeof module !== 'undefined') {
  module.exports = { daysInMonth, chargesForMonth, nextCharges, pendingThisMonth, formatCents, relativeDay, parsePayload, addMonths };
}

// ---------- Scriptable rendering ----------

async function main() {
  const fm = FileManager.local();
  const dataPath = fm.joinPath(fm.documentsDirectory(), DATA_FILE);
  const logoDir = fm.joinPath(fm.cacheDirectory(), 'espiral-logos');
  if (!fm.fileExists(logoDir)) fm.createDirectory(logoDir, true);

  const now = new Date();
  const today = { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
  const dark = Device.isUsingDarkAppearance();
  const C = dark
    ? { bg: '#1C1C1E', ink: '#F5F5F7', ink2: '#98989F', ink3: '#48484A', badge: '#2C2C2E', ring: '#3A3A3C' }
    : { bg: '#FFFFFF', ink: '#0A0A0B', ink2: '#6E6E73', ink3: '#C7C7CC', badge: '#FFFFFF', ring: '#D9D9DE' };
  const col = (hex, a = 1) => new Color(hex, a);

  function load() {
    if (!fm.fileExists(dataPath)) return null;
    try {
      return parsePayload(fm.readString(dataPath));
    } catch (e) {
      return null;
    }
  }

  async function logoImage(sub, base) {
    if (!sub.logo) return null;
    const file = fm.joinPath(logoDir, sub.logo.split('/').pop());
    if (fm.fileExists(file)) return fm.readImage(file);
    try {
      const req = new Request(base + sub.logo);
      req.timeoutInterval = 8;
      const img = await req.loadImage();
      fm.writeImage(file, img);
      return img;
    } catch (e) {
      return null;
    }
  }

  function sizes() {
    const w = Device.screenSize().width;
    if (w >= 428) return { small: 170, medium: [364, 170], large: [364, 382] };
    if (w >= 414) return { small: 169, medium: [360, 169], large: [360, 379] };
    if (w >= 390) return { small: 158, medium: [338, 158], large: [338, 354] };
    if (w >= 375) return { small: 155, medium: [329, 155], large: [329, 345] };
    return { small: 141, medium: [292, 141], large: [292, 311] };
  }

  function roundRect(dc, x, y, w, h, r, color) {
    const p = new Path();
    p.addRoundedRect(new Rect(x, y, w, h), r, r);
    dc.addPath(p);
    dc.setFillColor(color);
    dc.fillPath();
  }

  function text(dc, str, x, y, w, h, font, color, align) {
    dc.setFont(font);
    dc.setTextColor(color);
    if (align === 'center') dc.setTextAlignedCenter();
    else if (align === 'right') dc.setTextAlignedRight();
    else dc.setTextAlignedLeft();
    dc.drawTextInRect(str, new Rect(x, y, w, h));
  }

  function drawIcon(dc, sub, img, x, y, s) {
    roundRect(dc, x - 0.5, y - 0.5, s + 1, s + 1, s * 0.27, col(C.ring));
    if (img) {
      dc.drawImageInRect(img, new Rect(x, y, s, s));
      return;
    }
    roundRect(dc, x, y, s, s, s * 0.26, col(sub.bg || '#6E6E73'));
    const label = sub.mono || (sub.name || '?').slice(0, 1).toUpperCase();
    const fs = s * (label.length > 1 ? 0.38 : 0.46);
    text(dc, label, x, y + (s - fs * 1.2) / 2, s, fs * 1.3, Font.boldSystemFont(fs), col(sub.fg || '#FFFFFF'), 'center');
  }

  function badge(dc, label, cx, cy, h, inverted) {
    const fs = h * 0.66;
    const w = Math.max(h, label.length * fs * 0.62 + h * 0.55);
    roundRect(dc, cx - w / 2 - 0.75, cy - h / 2 - 0.75, w + 1.5, h + 1.5, (h + 1.5) / 2, col(C.ring));
    roundRect(dc, cx - w / 2, cy - h / 2, w, h, h / 2, col(inverted ? C.ink : C.badge));
    text(dc, label, cx - w / 2, cy - fs * 0.62, w, fs * 1.3, Font.boldSystemFont(fs), col(inverted ? C.bg : C.ink), 'center');
  }

  function amountBlock(dc, x, y, w, cents, big) {
    text(dc, 'Queda este mes', x, y, w, 16, Font.mediumSystemFont(big ? 12 : 11), col(C.ink2), 'left');
    text(dc, formatCents(cents), x, y + 14, w, big + 8, Font.boldRoundedSystemFont ? Font.boldRoundedSystemFont(big) : Font.boldSystemFont(big), col(C.ink), 'left');
  }

  async function render(family, data) {
    const S = sizes();
    const subs = data.subs;
    const base = data.base || '';
    const [W, H] = family === 'small' ? [S.small, S.small] : family === 'medium' ? S.medium : S.large;
    const dc = new DrawContext();
    dc.size = new Size(W, H);
    dc.opaque = true;
    dc.respectScreenScale = true;
    dc.setFillColor(col(C.bg));
    dc.fillRect(new Rect(0, 0, W, H));

    const pend = pendingThisMonth(subs, today);
    const next = nextCharges(subs, today, 3);
    const imgs = new Map();
    for (const s of subs) if (s.logo && !imgs.has(s.logo)) imgs.set(s.logo, await logoImage(s, base));
    const img = (s) => (s.logo ? imgs.get(s.logo) : null);
    const P = 15;

    if (family === 'small') {
      amountBlock(dc, P, P, W - 2 * P, pend.cents, 22);
      text(dc, `${pend.count} ${pend.count === 1 ? 'pendiente' : 'pendientes'}`, P, P + 42, W - 2 * P, 14, Font.systemFont(10.5), col(C.ink2), 'left');
      const n = next[0];
      if (n) {
        const s = 28;
        drawIcon(dc, n.sub, img(n.sub), P, H - P - s, s);
        text(dc, n.sub.name, P + s + 8, H - P - s - 1, W - 2 * P - s - 8, 16, Font.semiboldSystemFont(12), col(C.ink), 'left');
        text(dc, `${relativeDay(today, n)} · ${formatCents(n.cents)}`, P + s + 8, H - P - 13, W - 2 * P - s - 8, 14, Font.systemFont(10.5), col(C.ink2), 'left');
      } else {
        text(dc, 'Sin cargos previstos', P, H - P - 14, W - 2 * P, 14, Font.systemFont(11), col(C.ink2), 'left');
      }
      return dc.getImage();
    }

    if (family === 'medium') {
      const leftW = W * 0.42;
      amountBlock(dc, P, P, leftW, pend.cents, 26);
      text(dc, `${pend.count} ${pend.count === 1 ? 'cargo pendiente' : 'cargos pendientes'}`, P, P + 48, leftW, 14, Font.systemFont(10.5), col(C.ink2), 'left');
      text(dc, MONTHS[today.m].charAt(0).toUpperCase() + MONTHS[today.m].slice(1), P, H - P - 15, leftW, 16, Font.semiboldSystemFont(12), col(C.ink2), 'left');
      const x0 = leftW + 8;
      const rowH = (H - 2 * P) / 3;
      next.forEach((c, i) => {
        const y = P + i * rowH;
        const s = Math.min(26, rowH - 8);
        drawIcon(dc, c.sub, img(c.sub), x0, y + (rowH - s) / 2, s);
        const tx = x0 + s + 8;
        const tw = W - P - tx - 62;
        text(dc, c.sub.name, tx, y + rowH / 2 - 15, tw, 16, Font.semiboldSystemFont(12.5), col(C.ink), 'left');
        text(dc, `${relativeDay(today, c)} · ${shortDate(c)}`, tx, y + rowH / 2 + 1, tw, 14, Font.systemFont(10.5), col(C.ink2), 'left');
        text(dc, formatCents(c.cents), W - P - 70, y + rowH / 2 - 8, 70, 16, Font.semiboldSystemFont(12.5), col(C.ink), 'right');
      });
      if (!next.length) text(dc, 'Sin cargos previstos', x0, H / 2 - 8, W - x0 - P, 16, Font.systemFont(12), col(C.ink2), 'left');
      return dc.getImage();
    }

    // Large: the spiral calendar month.
    amountBlock(dc, P, P - 2, W * 0.6, pend.cents, 24);
    const monthName = MONTHS[today.m].charAt(0).toUpperCase() + MONTHS[today.m].slice(1);
    text(dc, monthName, W * 0.45, P, W * 0.55 - P, 18, Font.boldSystemFont(14), col(C.ink), 'right');
    text(dc, String(today.y), W * 0.45, P + 17, W * 0.55 - P, 16, Font.mediumSystemFont(12), col(C.ink3), 'right');

    const gridTop = P + 50;
    const cellW = (W - 2 * P + 4) / 7;
    const gx = P - 2;
    WEEK.forEach((w, i) => text(dc, w, gx + i * cellW, gridTop, cellW, 14, Font.mediumSystemFont(10), col(C.ink2), 'center'));

    const lead = weekdayMon(today.y, today.m, 1);
    const dim = daysInMonth(today.y, today.m);
    const rows = Math.ceil((lead + dim) / 7);
    const top = gridTop + 18;
    const rowH = Math.min(44, (H - top - 24 - P + 4) / rows);
    const byDay = new Map();
    for (const c of pend.all) (byDay.get(c.d) || byDay.set(c.d, []).get(c.d)).push(c);
    const prev = addMonths(today.y, today.m, -1);
    const prevDim = daysInMonth(prev.y, prev.m);

    for (let i = 0; i < rows * 7; i++) {
      const cx = gx + (i % 7) * cellW + cellW / 2;
      const cy = top + Math.floor(i / 7) * rowH + rowH / 2;
      const d = i - lead + 1;
      if (d < 1 || d > dim) {
        const label = d < 1 ? prevDim + d : d - dim;
        text(dc, String(label), cx - cellW / 2, cy - 8, cellW, 16, Font.systemFont(12.5), col(C.ink3), 'center');
        continue;
      }
      const list = byDay.get(d) || [];
      const isToday = d === today.d;
      if (!list.length) {
        if (isToday) {
          const r = Math.min(rowH - 8, 26);
          dc.setFillColor(col(C.ink));
          dc.fillEllipse(new Rect(cx - r / 2, cy - r / 2, r, r));
        }
        text(dc, String(d), cx - cellW / 2, cy - 8, cellW, 16, isToday ? Font.boldSystemFont(12.5) : Font.systemFont(12.5), col(isToday ? C.bg : d < today.d ? C.ink2 : C.ink), 'center');
        continue;
      }
      const s = Math.min(rowH - 8, cellW - 14, 28);
      if (list[1]) drawIcon(dc, list[1].sub, img(list[1].sub), cx - s / 2 + s * 0.22, cy - s / 2 - s * 0.16, s * 0.86);
      drawIcon(dc, list[0].sub, img(list[0].sub), cx - s / 2, cy - s / 2, s);
      badge(dc, (d < today.d ? '✓' : '') + d, cx + s / 2 - 1, cy + s / 2 - 2, 11, isToday);
      if (list.length > 2) badge(dc, `+${list.length - 2}`, cx + s / 2, cy - s / 2 + 1, 10, true);
    }

    const gridBottom = top + rows * rowH + 4;
    const lineH = 19;
    const fit = Math.max(1, Math.min(3, Math.floor((H - P - gridBottom) / lineH)));
    const lines = next.slice(0, fit);
    let fy = H - P - lines.length * lineH + 3;
    if (!lines.length) text(dc, 'Sin cargos previstos', P, H - P - 14, W - 2 * P, 16, Font.mediumSystemFont(11), col(C.ink2), 'left');
    for (const c of lines) {
      drawIcon(dc, c.sub, img(c.sub), P, fy, 15);
      text(dc, c.sub.name, P + 22, fy + 1, W * 0.45, 16, Font.semiboldSystemFont(11.5), col(C.ink), 'left');
      text(dc, relativeDay(today, c), W * 0.45, fy + 1, W * 0.3, 16, Font.systemFont(11), col(C.ink2), 'right');
      text(dc, formatCents(c.cents), W * 0.7, fy + 1, W * 0.3 - P, 16, Font.semiboldSystemFont(11.5), col(C.ink), 'right');
      fy += lineH;
    }
    return dc.getImage();
  }

  async function buildWidget(family, data) {
    const w = new ListWidget();
    w.backgroundColor = col(C.bg);
    if (!data) {
      w.addSpacer();
      const t = w.addText('Abre Espiral → Widgets → «Conectar datos»');
      t.font = Font.mediumSystemFont(13);
      t.textColor = col(C.ink2);
      t.centerAlignText();
      w.addSpacer();
      return w;
    }
    w.backgroundImage = await render(family, data);
    if (data.base) w.url = data.base;
    const midnight = new Date(today.y, today.m, today.d + 1, 0, 1);
    w.refreshAfterDate = new Date(Math.min(midnight.getTime(), Date.now() + 6 * 3600 * 1000));
    return w;
  }

  if (config.runsInWidget) {
    const family = config.widgetFamily === 'small' || config.widgetFamily === 'medium' ? config.widgetFamily : 'large';
    Script.setWidget(await buildWidget(family, load()));
    Script.complete();
    return;
  }

  // Opened from the Espiral app: import the data it put on the clipboard.
  let imported = null;
  try {
    const clip = Pasteboard.paste();
    if (clip && clip.indexOf('espiral-widget') !== -1) {
      imported = parsePayload(clip);
      fm.writeString(dataPath, clip);
      Pasteboard.copy('');
    }
  } catch (e) {
    const a = new Alert();
    a.title = 'No se pudieron leer los datos';
    a.message = 'Vuelve a Espiral y pulsa «Conectar datos» otra vez.';
    a.addAction('Vale');
    await a.present();
  }

  const data = imported || load();
  if (!data) {
    const a = new Alert();
    a.title = 'Falta conectar Espiral';
    a.message = 'Abre Espiral → Widgets → «Conectar datos». Después añade un widget de Scriptable y elige este script.';
    a.addAction('Vale');
    await a.present();
    Script.complete();
    return;
  }
  if (imported) {
    for (const s of data.subs) await logoImage(s, data.base || '');
    const a = new Alert();
    a.title = 'Widget conectado';
    a.message = `${data.subs.length} suscripciones guardadas en este iPhone. Mantén pulsada la pantalla de inicio → + → Scriptable, y elige el script «Espiral».`;
    a.addAction('Ver widget');
    await a.present();
  }
  const w = await buildWidget('large', data);
  await w.presentLarge();
  Script.complete();
}

if (typeof config !== 'undefined') main();
