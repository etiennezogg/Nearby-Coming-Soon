#!/usr/bin/env node
/* Handy-Prüfung: Seiten in typischen Handygrössen auf Formatfehler prüfen und Bilder zum Ansehen ablegen.

   Warum: Etienne prüft jede Änderung zuerst auf dem Handy («Prüfe auch immer die Form für das Handy, damit es keine Fehler im
   Format gibt», 02.12.2026). Dieses Skript ist die feste Prüfung dafür: Es läuft vor jedem Push, wenn sich etwas an der Oberfläche ändert,
   und ersetzt nicht den Blick auf die Bilder.

   Aufruf:   NODE_PATH=$(npm root -g) node scripts/handy-pruefen.cjs <Adresse> [Pfad …] [Optionen]
   Beispiel: NODE_PATH=$(npm root -g) node scripts/handy-pruefen.cjs http://localhost:3000 / /impressum "/in-deiner-naehe?app=1" --warte=16000
   Schriften: DM Sans und Plus Jakarta Sans kommen von Google Fonts (alles andere von aussen bleibt gesperrt). Fehlen sie, meldet die Prüfung einen Fehler:
              mit der Ersatzschrift gemessen, übersieht sie Umbrüche und Überstände, die auf dem echten Handy da sind.
   Optionen: --bilder=<Ordner>   wohin die Bilder kommen (Standard: ./handy-bilder; mit --ohne-bilder gibt es keine)
             --warte=<ms>        so lange nach dem Laden warten, bevor geprüft wird (Fenster, die nach einer Zeit erscheinen)
             --grossen=a,b,c     nur diese Grössen (Namen aus der Liste unten, z. B. klein,iphone)
             --kontext=<js-Datei>  JavaScript-Datei, die vor dem Laden auf den Browser-Kontext angewandt wird (Anmeldung vortäuschen, Antworten der
                                 Datenbank ersetzen): module.exports = async (ctx, g) => { await ctx.addInitScript(…); await ctx.route(…) }.
                                 Fertiges Beispiel in den App-Repos: scripts/handy-kontext-konto.cjs (KONTO=verkaeufer | kaeufer | admin)
             --ls=k=v,k=v        localStorage vor dem Laden setzen, z. B. die Sprache: --ls=nearby-sprache=fr (so prüft man FR, IT, RM:
                                 französische und rätoromanische Beschriftungen sind länger und sprengen Menüs und Knöpfe)
             --vor=<js-Datei>    JavaScript-Datei, die vor dem Prüfen auf der Seite läuft (z. B. ein Menü öffnen);
                                 sie bekommt «page» (Playwright) und gibt nichts zurück: module.exports = async (page) => { await page.click('…') }
                                 Fertige Beispiele in den App-Repos: scripts/handy-vor-menue.cjs (Menü samt «Informationen»),
                                 handy-vor-standort.cjs (Standort-Auswahl), handy-vor-anmelden.cjs (Anmelde-Fenster; AUTH=login|wahl|kunde|geschaeft1),
                                 handy-vor-fenster.cjs (App-Fenster; PANEL=tipps|gespeichert|zuletzt), handy-vor-geschaeft.cjs (ein Geschäft auf der
                                 Karte öffnen; braucht die Datenbank-Nachbildung: node scripts/handy-datenbank.cjs)
   Braucht Playwright (global installiert: NODE_PATH=$(npm root -g)). Der Server muss laufen, am besten ein Produktions-Build
   (`next build`, `next start`; vorher `pkill -f "next start"; pkill -f next-server`, sonst bedient ein alter Server veraltete Dateien).

   Was geprüft wird (Fehler zählen, Hinweise nicht):
   - FEHLER  Die Seite ist breiter als der Bildschirm (waagrechtes Scrollen), oder ein Element ragt über den Rand hinaus
             (ausserhalb von Behältern, die selbst scrollen oder abschneiden).
   - FEHLER  Text ist abgeschnitten (Behälter mit overflow hidden, ohne «…» und ohne Zeilenbegrenzung).
   - FEHLER  Text ist durch eine Zeilenbegrenzung («…» nach n Zeilen) gekürzt: Der Rest ist nicht zu lesen.
             Bewusste Ausnahme (z. B. Produktnamen auf kleinen Karten, zweizeilig mit «…»; ein Blatt, das unten nur herausschaut): im Code das
             Attribut data-handy-ok="Begründung" setzen.
   - FEHLER  Tippfläche kleiner als 24 × 24 px (WCAG 2.2, 2.5.8), ausser Links mitten im Fliesstext. Eine unsichtbare Fläche zählt mit:
             ein absolut positioniertes ::before/::after (Tailwind: «relative after:absolute after:-inset-2 after:content-['']»).
   - FEHLER  Ein Fenster oder Menü (fixiert) ist höher oder breiter als der Bildschirm und lässt sich nicht scrollen.
   - FEHLER  Ein runder Knopf oder Link mit Fläche ragt in den Innenabstand seines Behälters und klebt dadurch am Bildschirmrand
             (typisch: zwei Spalten nebeneinander, die zusammen zu breit sind).
   - FEHLER  Die erste Überschrift liegt ganz oben unter einer fixierten Leiste.
   - FEHLER  Eine Karte, ein Bild, ein Feld oder ein Text beginnt am Seitenanfang unter der fixierten Leiste (Logo, «ZOGG», Menü).
   - Hinweis Texte mit einem einzelnen Wort in der letzten Zeile («… Name und / Ort»); Inhalt unter 16 px unter der Leiste.
   - FEHLER  Eingabefeld mit Schrift unter 16 px: iPhone-Safari zoomt beim Antippen die Seite heran und lässt sie verschoben zurück.
   - FEHLER  Fehler in der Konsole.
   - FEHLER  Schrift praktisch nicht zu lesen: Kontrast gegen ihren Grund unter 1.6 : 1 (Etienne, 10.12.2026: im Bestätigungs-Dialog stand
             «Abbrechen» weiss auf Hellgrau, ein «wichtiges Detail»). Gemessen wie bei WCAG, mit dem Grund, auf dem der Text wirklich steht
             (halbdurchsichtige Flächen werden gemischt). Nicht gemessen wird Text auf Bild, Karte oder Verlauf. Bewusste Ausnahme: data-handy-ok.
   - Hinweis Tippfläche unter 44 px (Apple), Schrift unter 11 px, Inhalt breiter als sein Behälter (Text läuft über),
             Kontrast unter 3 : 1 (WCAG verlangt 4.5 : 1, für grosse Schrift 3 : 1).
   Grössen: Klein 320 × 568 (iPhone SE alt, kleine Androids), Android 360 × 740, iPhone SE 375 × 667, iPhone 390 × 844,
   Gross 430 × 932 (Pro Max), Quer 667 × 375. */
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright fehlt. Aufruf mit: NODE_PATH=$(npm root -g) node scripts/handy-pruefen.cjs …'); process.exit(2); }

const GROESSEN = [
  { id: 'klein',   name: 'Klein 320×568',        b: 320, h: 568 },
  { id: 'android', name: 'Android 360×740',      b: 360, h: 740 },
  { id: 'se',      name: 'iPhone SE 375×667',    b: 375, h: 667 },
  { id: 'iphone',  name: 'iPhone 390×844',       b: 390, h: 844 },
  { id: 'gross',   name: 'Gross 430×932',        b: 430, h: 932 },
  { id: 'quer',    name: 'Quer 667×375',         b: 667, h: 375 },
];

const args = process.argv.slice(2);
const opt = {};
const pos = [];
for (const a of args) { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); if (m) opt[m[1]] = m[2] === undefined ? true : m[2]; else pos.push(a); }
const BASIS = (pos[0] || '').replace(/\/$/, '');
const PFADE = pos.slice(1).length ? pos.slice(1) : ['/'];
if (!BASIS) { console.error('Aufruf: node scripts/handy-pruefen.cjs <Adresse> [Pfad …] [--bilder=<Ordner>] [--warte=<ms>] [--grossen=klein,iphone] [--vor=<js>]'); process.exit(2); }
const BILDER = opt['ohne-bilder'] ? null : path.resolve(typeof opt.bilder === 'string' ? opt.bilder : 'handy-bilder');
const WARTE = Number(opt.warte || 0);
const WAHL = typeof opt.grossen === 'string' ? opt.grossen.split(',') : GROESSEN.map(g => g.id);
const VOR = typeof opt.vor === 'string' ? require(path.resolve(opt.vor)) : null;
const KONTEXT = typeof opt.kontext === 'string' ? require(path.resolve(opt.kontext)) : null;
const LS = typeof opt.ls === 'string' ? opt.ls.split(',').map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }) : [];
if (BILDER) fs.mkdirSync(BILDER, { recursive: true });

const IGN = /Failed to load resource|net::ERR|favicon|ERR_FAILED|ERR_ABORTED|tile\.openstreetmap|ERR_NAME_NOT_RESOLVED|Failed to fetch|vercel-scripts|_vercel/i;
const warte = ms => new Promise(r => setTimeout(r, ms));

/* Läuft auf der Seite. Gibt Fehler und Hinweise zurück. */
function aufDerSeite() {
  // Ist die Seite breiter als der Bildschirm, vergrössert der Handy-Browser die Fläche und blendet verkleinert ein (innerWidth steigt).
  // Gemessen wird darum gegen die Breite des Bildschirms selbst.
  const B = Math.min(window.innerWidth, window.screen.width), H = window.innerHeight;
  const out = { fehler: [], hinweise: [] };
  const kurz = el => {
    const t = ((el.innerText || el.value || el.getAttribute('aria-label') || '') + '').replace(/\s+/g, ' ').trim().slice(0, 42);
    const k = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
    return `<${el.tagName.toLowerCase()}${k ? '.' + k : ''}>${t ? ' «' + t + '»' : ''}`;
  };
  const sichtbar = el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05;
  };
  const clipt = (el, achse, ohneBody) => {  // schneidet ein Vorfahr in dieser Richtung ab oder scrollt er? (ohneBody: «body {overflow: hidden}» zählt nicht, das schneidet nur am Bildschirmrand ab)
    for (let p = el.parentElement; p && p !== document.documentElement && !(ohneBody && p === document.body); p = p.parentElement) {
      const o = getComputedStyle(p)[achse === 'x' ? 'overflowX' : 'overflowY'];
      if (/(auto|scroll|hidden|clip)/.test(o)) return p;
    }
    return null;
  };
  const alle = [...document.querySelectorAll('body *')].filter(sichtbar);
  // Fläche, die man beim Antippen trifft: der Knopf selbst plus ein unsichtbares ::before/::after, das absolut über ihn hinausragt
  // (Muster «relative after:absolute after:-inset-2 after:content-['']»). So wird die Trefferfläche grösser, ohne dass sich das Aussehen ändert.
  const flaeche = el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    let l = r.left, t = r.top, rr = r.right, b = r.bottom;
    if (cs.position !== 'static') {
      for (const ps of ['::before', '::after']) {
        const p = getComputedStyle(el, ps);
        if (p.content === 'none' || p.content === 'normal' || p.position !== 'absolute') continue;
        const w = parseFloat(p.width), h = parseFloat(p.height);
        if (!(w > 0) || !(h > 0)) continue;
        const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
        const x0 = p.left !== 'auto' ? r.left + bl + parseFloat(p.left) : r.right - br - parseFloat(p.right) - w;
        const y0 = p.top !== 'auto' ? r.top + bt + parseFloat(p.top) : r.bottom - bb - parseFloat(p.bottom) - h;
        l = Math.min(l, x0); t = Math.min(t, y0); rr = Math.max(rr, x0 + w); b = Math.max(b, y0 + h);
      }
    }
    return { width: rr - l, height: b - t };
  };

  // 1. Seite breiter als der Bildschirm (mit Namen der Verursacher: das Element, dessen Inhalt über den Rand reicht, innerstes zuerst)
  const de = document.documentElement;
  if (de.scrollWidth > B + 1) {
    const kand = alle.filter(el => {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (cs.position === 'fixed') return false;
      const reicht = Math.max(r.right, cs.overflowX === 'visible' && cs.display !== 'inline' ? r.left + el.scrollWidth : 0);
      return reicht > B + 1 && !clipt(el, 'x');
    });
    const schuld = kand.filter(el => !kand.some(a => a !== el && el.contains(a))).slice(0, 3)
      .map(el => `${kurz(el)} (reicht bis ${Math.round(Math.max(el.getBoundingClientRect().right, el.getBoundingClientRect().left + el.scrollWidth))} px)`);
    out.fehler.push({ art: 'waagrecht', text: `Die Seite ist ${de.scrollWidth} px breit, der Bildschirm ${B} px: Es lässt sich seitwärts scrollen.${schuld.length ? ' Schuld: ' + schuld.join('; ') + '.' : ''}` });
  }

  // 2. Elemente, die über den Rand hinausragen, ohne dass ein Behälter sie abschneidet oder scrollt
  const ragt = [];
  for (const el of alle) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (cs.position === 'fixed') continue;  // fixierte Elemente prüft Punkt 5
    if ((r.right > B + 1 || r.left < -1) && !clipt(el, 'x')) {
      // nur das äusserste Element melden, nicht jedes Kind davon
      if (!ragt.some(a => a.contains(el))) ragt.push(el);
    }
  }
  for (const el of ragt.slice(0, 6)) { const r = el.getBoundingClientRect(); out.fehler.push({ art: 'ragt-hinaus', text: `${kurz(el)} ragt über den Rand (von ${Math.round(r.left)} bis ${Math.round(r.right)} px bei ${B} px Breite).` }); }

  // 3. Abgeschnittener Text
  const hat = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
  const geschnitten = [];
  for (const el of alle) {
    if (!hat(el)) continue;
    const cs = getComputedStyle(el);
    const klammer = cs.webkitLineClamp && cs.webkitLineClamp !== 'none';
    if (/(hidden|clip)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && cs.textOverflow !== 'ellipsis' && !klammer)
      geschnitten.push([el, `Text ist seitlich abgeschnitten (${el.scrollWidth} px Inhalt in ${el.clientWidth} px).`]);
    else if (/(hidden|clip)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2 && !klammer && cs.maxHeight !== 'none')
      geschnitten.push([el, `Text ist unten abgeschnitten (${el.scrollHeight} px Inhalt in ${el.clientHeight} px).`]);
    else if (cs.overflowX === 'visible' && cs.display !== 'inline' && cs.display !== 'contents' && el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 0 && !/flex|grid/.test(cs.display))
      out.hinweise.push({ art: 'ueberlauf', text: `${kurz(el)}: Inhalt ist breiter (${el.scrollWidth} px) als der Behälter (${el.clientWidth} px).` });
  }
  for (const [el, t] of geschnitten.slice(0, 6)) out.fehler.push({ art: 'abgeschnitten', text: `${kurz(el)}: ${t}` });
  // Zeilenbegrenzung («…» nach n Zeilen), die wirklich etwas abschneidet: Der Rest des Textes ist auf dem Handy nicht zu lesen
  for (const el of alle) {
    const cs = getComputedStyle(el);
    if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && el.scrollHeight > el.clientHeight + 2 && hat(el) && !el.closest('[data-handy-ok]'))
      out.fehler.push({ art: 'gekuerzt', text: `${kurz(el)}: Text ist nach ${cs.webkitLineClamp} Zeilen gekürzt (${el.scrollHeight} px Inhalt in ${el.clientHeight} px): «${(el.textContent || '').replace(/\s+/g, ' ').trim().slice(-40)}» ist nicht zu lesen.` });
  }

  // 4. Tippflächen und Eingabefelder
  const klein = [], kleinHinweis = [], zoom = [];
  for (const el of document.querySelectorAll('a[href], button, [role="button"], [role="radio"], [role="tab"], summary, input:not([type="hidden"]), select, textarea, label')) {
    if (!sichtbar(el)) continue;
    const r = flaeche(el), cs = getComputedStyle(el);
    if (el.matches('label') && !el.querySelector('input, select, textarea')) continue;
    if (el.matches('input[type="checkbox"], input[type="radio"]') && el.labels && el.labels.length) continue;   // das Label ist die Tippfläche (und wird selbst geprüft)
    if (el.closest('[data-handy-ok]')) continue;   // bewusste Ausnahme, im Code begründet
    if (r.width <= 2 || r.height <= 2) continue;  // «nur für Screenreader» und Ähnliches
    if (r.bottom < -5 || r.top > 1e6) continue;
    // Link mitten im Satz (WCAG 2.5.8: Ausnahme «Inline»): Der Text des umgebenden Blocks ist deutlich länger als der Link selbst.
    // Hüllen ohne eigene Fläche («display: contents», «inline») zählen nicht als Block.
    let blockEltern = el.parentElement;
    while (blockEltern && /^(contents|inline)$/.test(getComputedStyle(blockEltern).display)) blockEltern = blockEltern.parentElement;
    const mitten = (cs.display === 'inline' || cs.display === 'inline-block') && blockEltern && (blockEltern.innerText || '').replace(/\s+/g, ' ').length > (el.innerText || '').replace(/\s+/g, ' ').length + 12;
    if (!mitten) {
      const kl = Math.min(r.width, r.height);
      if (kl < 24) klein.push(el); else if (kl < 44) kleinHinweis.push(el);
    }
    if (el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="submit"]):not([type="button"]), select, textarea') && parseFloat(cs.fontSize) < 16 && !(parseFloat(cs.opacity) === 0))
      zoom.push(el);
  }
  for (const el of klein.slice(0, 8)) { const r = flaeche(el); out.fehler.push({ art: 'tippflaeche', text: `${kurz(el)}: Tippfläche nur ${Math.round(r.width)} × ${Math.round(r.height)} px (mindestens 24 × 24).` }); }
  if (kleinHinweis.length) out.hinweise.push({ art: 'tippflaeche44', text: `${kleinHinweis.length} Tippflächen unter 44 px, z. B. ${kleinHinweis.slice(0, 3).map(kurz).join('; ')}` });
  for (const el of zoom.slice(0, 6)) out.fehler.push({ art: 'ios-zoom', text: `${kurz(el)}: Schrift ${getComputedStyle(el).fontSize} im Eingabefeld, unter 16 px: iPhone-Safari zoomt beim Antippen.` });

  // 5. Fenster, Menüs und Leisten (fixiert), die über den Bildschirm ragen
  const fixiert = alle.filter(el => getComputedStyle(el).position === 'fixed');
  const scrollbar = el => { for (let p = el; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (/(auto|scroll)/.test(o) && p.scrollHeight > p.clientHeight + 1) return true; } return false; };
  const meldet = [];
  for (const el of fixiert) {
    if (el.closest('[data-handy-ok]')) continue;   // bewusste Ausnahme, im Code begründet (z. B. Blatt, das unten nur herausschaut)
    const r = el.getBoundingClientRect();
    // Kinder von fixierten Flächen: die Karte im Fenster
    const kandidaten = [el, ...el.querySelectorAll(':scope > *, :scope > * > *')].filter(sichtbar);
    for (const k of kandidaten) {
      const kr = k.getBoundingClientRect();
      if (k.closest('[data-handy-ok]')) continue;   // bewusste Ausnahme, im Code begründet
      if (kr.width < B * 0.45 && kr.height < H * 0.3) continue;  // kleine Dinge gehören nicht hierher
      // reine Dekoration (Leuchtfläche im Hintergrund): ohne Text, ohne Knopf, nicht antippbar. Dass sie über den Rand ragt, stört nicht
      if (getComputedStyle(k).pointerEvents === 'none' && !(k.innerText || '').trim() && !k.querySelector('a, button, input, select, textarea')) continue;
      const aussen = kr.bottom > H + 1 || kr.top < -1 || kr.right > B + 1 || kr.left < -1;
      if (aussen && !scrollbar(k) && !(getComputedStyle(k).position === 'fixed' && kr.height >= H - 1 && kr.width >= B - 1 && !el.contains(k.parentElement === el ? null : k) )) {
        if (!meldet.some(m => m.contains(k) || k.contains(m))) meldet.push(k);
      }
    }
  }
  for (const el of meldet.slice(0, 4)) { const kr = el.getBoundingClientRect(); out.fehler.push({ art: 'fenster', text: `${kurz(el)} (fixiert) ragt über den Bildschirm: oben ${Math.round(kr.top)}, unten ${Math.round(kr.bottom)} bei ${H} px Höhe, und es lässt sich nicht scrollen.` }); }

  // 6. Die erste Überschrift ganz oben nicht von einer fixierten Leiste verdeckt
  if (window.scrollY < 5) {
    const h = [...document.querySelectorAll('h1')].find(sichtbar);
    if (h) {
      const r = h.getBoundingClientRect();
      if (r.top >= 0 && r.top < H) {
        const x = Math.min(B - 2, Math.max(2, r.left + Math.min(r.width / 2, 40))), y = Math.min(H - 2, r.top + Math.min(r.height / 2, 12));
        const oben = document.elementFromPoint(x, y);
        if (oben && !h.contains(oben) && !oben.contains(h) && getComputedStyle(oben).position === 'fixed') out.fehler.push({ art: 'verdeckt', text: `Die Überschrift «${(h.innerText || '').trim().slice(0, 40)}» liegt unter ${kurz(oben)} (fixiert).` });
      }
    }
  }

  // 6b. Inhalt, der am Seitenanfang unter oder dicht an der fixierten Leiste beginnt (Logo, «ZOGG», Menü): Karten, Bilder, Felder und
  //     Texte. Ganzseitige Hintergründe dürfen unter der Leiste beginnen. Fehler seit 03.12.2026: Auf der Startseite stiess das Logo mit
  //     «ZOGG» an die Karte, und die Karte lag 9 px unter der Leiste; die Prüfung sah nur Überschriften.
  if (window.scrollY < 5) {
    const leiste = alle.find(el => { if (getComputedStyle(el).position !== 'fixed') return false; const r = el.getBoundingClientRect(); return r.top >= -1 && r.top <= 1 && r.width >= B * 0.9 && r.height >= 24 && r.height <= 140; });
    if (leiste) {
      const lr = leiste.getBoundingClientRect();
      const inFixiert = el => { for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') return true; return false; };
      const eigenerText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
      const deckend = c => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return false; const p = m[1].split(',').map(Number); return p[3] === undefined || p[3] >= 0.5; };
      // Was man wirklich sieht: das Element, zugeschnitten auf alle Eltern mit «overflow» (Kacheln in einer Karte ragen nach oben weg, sieht man aber nicht)
      const zugeschnitten = el => {
        const r = el.getBoundingClientRect();
        let top = r.top, bottom = r.bottom, left = r.left, right = r.right;
        for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
          const c = getComputedStyle(p);
          if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
          const pr = p.getBoundingClientRect();
          top = Math.max(top, pr.top); bottom = Math.min(bottom, pr.bottom); left = Math.max(left, pr.left); right = Math.min(right, pr.right);
        }
        return { top, bottom, left, right, width: right - left, height: bottom - top };
      };
      const unter = [], dicht = [];
      for (const el of alle) {
        if (leiste.contains(el) || el.contains(leiste) || inFixiert(el) || el.closest('[data-handy-ok]')) continue;
        const r = zugeschnitten(el);
        if (r.width < 8 || r.height < 8) continue;
        const cs = getComputedStyle(el);
        const voll = r.width >= B - 2 && r.left <= 1;
        const rahmen = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && deckend(cs.borderTopColor);
        const kasten = /^(IMG|SVG|CANVAS|VIDEO|INPUT|BUTTON|SELECT|TEXTAREA)$/i.test(el.tagName)
          || rahmen || cs.boxShadow !== 'none'
          || (deckend(cs.backgroundColor) && parseFloat(cs.borderTopLeftRadius) >= 8 && r.width >= 100 && r.height >= 28);
        if (!(eigenerText(el) || (kasten && !voll))) continue;
        if (r.top < lr.bottom - 1 && r.bottom > lr.top + 1) unter.push(el);
        else if (r.top >= lr.bottom - 1 && r.top < lr.bottom + 16) dicht.push(el);
      }
      const aussen = unter.filter(el => !unter.some(o => o !== el && o.contains(el)));   // nur das äusserste Element, nicht dessen Inhalt (Kacheln in der Karte)
      for (const el of aussen.slice(0, 3)) { const r = zugeschnitten(el); out.fehler.push({ art: 'unter-leiste', text: `${kurz(el)} beginnt bei ${Math.round(r.top)} px, die fixierte Leiste reicht bis ${Math.round(lr.bottom)} px: Der Inhalt liegt unter dem Logo oder dem Menü.` }); }
      if (!unter.length && dicht.length) out.hinweise.push({ art: 'dicht-an-leiste', text: `${kurz(dicht[0])} beginnt nur ${Math.round(zugeschnitten(dicht[0]).top - lr.bottom)} px unter der Leiste (unter 16 px: wirkt gedrängt; die Kontoseiten beginnen 47 px darunter).` });
    }
  }

  // 6c. Waisen (Hinweis): Texte über mehrere Zeilen, deren letzte Zeile nur ein einzelnes Wort trägt («… Name und / Ort»).
  {
    const waisen = [];
    for (const el of alle) {
      if (!/^(P|LI|DD|DT|H1|H2|H3|H4|SPAN|A|DIV)$/.test(el.tagName)) continue;
      if ([...el.children].some(k => !/^(SPAN|B|STRONG|EM|I|BR)$/.test(k.tagName))) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'inline' || cs.whiteSpace === 'nowrap') continue;
      const txt = (el.innerText || '').trim().replace(/\s+/g, ' ');
      if (txt.length < 24 || txt.split(' ').length < 4) continue;
      // Wörter mit ihrer Zeile (Oberkante) einsammeln
      const zeilen = [];
      const lauf = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
        if (n.parentElement && n.parentElement.closest('.sr-only')) continue;
        const re = /\S+/g; let m; let erstes = true;
        while ((m = re.exec(n.textContent))) {
          const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
          const r = rg.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
          // Steht vor dem Wort ein <br>, ist die Zeile gewollt (Adresse: «6330 Cham» / «Schweiz»), keine Waise
          const nachBr = erstes && !!n.previousSibling && n.previousSibling.nodeName === 'BR'; erstes = false;
          const z = zeilen.find(z => Math.abs(z.t - r.top) < 5);
          if (z) z.w.push(m[0]); else zeilen.push({ t: r.top, w: [m[0]], br: nachBr });
        }
      }
      if (zeilen.length < 2) continue;
      zeilen.sort((a, b) => a.t - b.t);
      const last = zeilen[zeilen.length - 1];
      if (last.w.length === 1 && last.w[0].length <= 14 && !last.br) waisen.push(`«… ${zeilen[zeilen.length - 2].w.slice(-3).join(' ')} / ${last.w[0]}»`);
    }
    if (waisen.length) out.hinweise.push({ art: 'waisen', text: `${waisen.length} Texte enden mit einem einzelnen Wort in der letzten Zeile, z. B. ${waisen.slice(0, 3).join('; ')}` });
  }

  // 7. Kleine Schrift (Hinweis)
  const winzig = alle.filter(el => hat(el) && parseFloat(getComputedStyle(el).fontSize) < 11 && !/sr-only/.test(typeof el.className === 'string' ? el.className : ''));
  if (winzig.length) out.hinweise.push({ art: 'schrift', text: `${winzig.length} Textstellen unter 11 px, z. B. ${winzig.slice(0, 3).map(el => `«${(el.innerText || '').trim().slice(0, 24)}» (${getComputedStyle(el).fontSize})`).join('; ')}` });

  // 8. Knöpfe, die in den Innenabstand ihres Behälters hineinragen und am Bildschirmrand kleben (zwei Spalten, die nicht nebeneinander passen)
  const klebend = [];
  for (const el of alle) {
    if (!/^(A|BUTTON)$/.test(el.tagName)) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width >= B * 0.9 || r.width < 24 || clipt(el, 'x', true)) continue;
    const flaecheda = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderTopWidth) > 0;
    if (!flaecheda || !(parseFloat(cs.borderTopLeftRadius) >= 8)) continue;
    // der nächste Vorfahr mit Innenabstand auf der Seite, an der der Knopf klebt
    const rechts = r.right > B - 8, links = r.left < 8;
    if (!rechts && !links) continue;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const ac = getComputedStyle(a), ar = a.getBoundingClientRect();
      const pad = parseFloat(rechts ? ac.paddingRight : ac.paddingLeft);
      if (!(pad >= 8)) continue;
      const innen = rechts ? ar.right - pad - parseFloat(ac.borderRightWidth) : ar.left + pad + parseFloat(ac.borderLeftWidth);
      if (rechts ? r.right > innen + 1 : r.left < innen - 1) klebend.push(el);
      break;
    }
  }
  // nur die äussersten melden (ein Knopf je Spalte reicht)
  for (const el of klebend.slice(0, 3)) { const r = el.getBoundingClientRect(); out.fehler.push({ art: 'klebt-am-rand', text: `${kurz(el)} klebt am Bildschirmrand (von ${Math.round(r.left)} bis ${Math.round(r.right)} px bei ${B} px Breite): Er ragt in den Innenabstand seines Behälters.` }); }

  // 9. Lesbarkeit: Schrift gegen den Grund, auf dem sie steht (WCAG-Kontrast). Fehler unter 1.6 : 1 (praktisch unleserlich), Hinweis unter 3 : 1.
  {
    const parse = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const mixe = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const eigenerText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
    const fehlerK = [], schwach = [];
    for (const el of alle) {
      if (!eigenerText(el) || /^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE|CANVAS|SVG|IMG)$/i.test(el.tagName)) continue;
      if (el.closest('[data-handy-ok], [inert]') || (typeof el.className === 'string' && /sr-only/.test(el.className))) continue;
      const cs = getComputedStyle(el);
      let deck = 1;
      for (let a = el; a && a !== document.documentElement; a = a.parentElement) deck *= parseFloat(getComputedStyle(a).opacity);
      if (deck < 0.5) continue;   // blendet gerade ein oder aus, oder ist ausgegraut gemeint
      const fg0 = parse(cs.color);
      if (!fg0 || fg0.a * deck < 0.3) continue;
      // Text über Bild, Karte oder Verlauf: Der Grund lässt sich nicht aus Farben lesen.
      const r = el.getBoundingClientRect();
      const stapel = document.elementsFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1), Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1));
      if (r.top < 0 || r.bottom > window.innerHeight + 4000) { /* ausserhalb des Bildschirms: nur die Elternkette zählt */ }
      else if (stapel.some(e => /^(IMG|VIDEO|CANVAS|PICTURE)$/i.test(e.tagName) || (e !== document.documentElement && e !== document.body && getComputedStyle(e).backgroundImage !== 'none'))) continue;
      const schichten = []; let bildImWeg = false;
      for (let a = el; a; a = a.parentElement) {
        const ac = getComputedStyle(a);
        if (ac.backgroundImage !== 'none') { bildImWeg = true; break; }
        const bg = parse(ac.backgroundColor);
        if (bg && bg.a > 0) { schichten.push(bg); if (bg.a >= 0.99) break; }
      }
      if (bildImWeg) continue;
      let grund = { r: 255, g: 255, b: 255, a: 1 };
      for (const sch of schichten.reverse()) grund = mixe(sch, grund);
      const fg = mixe({ r: fg0.r, g: fg0.g, b: fg0.b, a: fg0.a * deck }, grund);
      const l1 = lum(fg), l2 = lum(grund);
      const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize), gross = px >= 24 || (px >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
      const text = `${kurz(el)}: ${Math.round(k * 10) / 10} : 1 (Schrift rgb(${Math.round(fg.r)}, ${Math.round(fg.g)}, ${Math.round(fg.b)}) auf rgb(${Math.round(grund.r)}, ${Math.round(grund.g)}, ${Math.round(grund.b)}))`;
      if (k < 1.6) fehlerK.push(text);
      else if (k < (gross ? 2 : 3)) schwach.push(text);
    }
    for (const t of fehlerK.slice(0, 4)) out.fehler.push({ art: 'kontrast', text: `Schrift kaum zu lesen, Kontrast ${t}` });
    if (schwach.length) out.hinweise.push({ art: 'kontrast-schwach', text: `${schwach.length} Texte mit Kontrast unter 3 : 1, z. B. ${schwach.slice(0, 2).join('; ')}` });
  }

  out.mass = { seite: de.scrollWidth, fenster: B, hoehe: de.scrollHeight };
  return out;
}

(async () => {
  const browser = await chromium.launch();
  let fehlerGesamt = 0, hinweiseGesamt = 0, seiten = 0;
  for (const pfad of PFADE) {
    for (const g of GROESSEN.filter(x => WAHL.includes(x.id))) {
      const ctx = await browser.newContext({ viewport: { width: g.b, height: g.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      if (LS.length) await ctx.addInitScript(paare => { for (const [k, v] of paare) { try { localStorage.setItem(k, v); } catch (e) {} } }, LS);
      /* Nichts von aussen laden (Karten, Statistik) — ausser den Schriften: Ohne sie misst die Prüfung mit der schmaleren Ersatzschrift
         (Arial) statt mit DM Sans und Plus Jakarta Sans, und übersieht Umbrüche und Überstände, die auf dem echten Handy da sind
         (Fehler vom 03.12.2026: Etienne sah auf dem iPhone viele Unstimmigkeiten, die diese Prüfung nicht gemeldet hatte). */
      await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1|fonts\.googleapis\.com|fonts\.gstatic\.com)/, route => route.abort());
      if (KONTEXT) await KONTEXT(ctx, g);
      const page = await ctx.newPage();
      const konsole = [];
      page.on('pageerror', e => konsole.push('pageerror: ' + e.message));
      page.on('console', m => { if (m.type() === 'error' && !IGN.test(m.text())) konsole.push(m.text()); });
      const start = Date.now();
      try {
        await page.goto(BASIS + pfad, { waitUntil: 'networkidle', timeout: 45000 });
      } catch (e) {
        console.log(`  FEHLER ${pfad} · ${g.name}: Seite lässt sich nicht laden (${String(e.message).split('\n')[0]})`); fehlerGesamt++; await ctx.close(); continue;
      }
      await warte(1200);
      // einmal durchscrollen, damit alles erscheint, was beim Hinschauen einblendet
      const hoehe = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < hoehe; y += Math.round(g.h * 0.7)) { await page.evaluate(v => window.scrollTo(0, v), y); await warte(140); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await warte(500);
      if (WARTE > Date.now() - start) await warte(WARTE - (Date.now() - start));
      if (VOR) { try { await VOR(page, g); } catch (e) { console.log(`  FEHLER ${pfad} · ${g.name}: Vorbereitung (--vor) schlug fehl: ${String(e.message).split('\n')[0]}`); fehlerGesamt++; } await warte(600); }
      /* Schriften: warten, bis sie da sind, und prüfen, ob die echten geladen wurden. Sonst gilt die ganze Messung nicht. */
      const schriftenFehlen = await page.evaluate(async () => {
        try { await document.fonts.ready; } catch (e) {}
        const fam = f => String(f.family).replace(/["']/g, '');
        return ['DM Sans', 'Plus Jakarta Sans'].filter(n => ![...document.fonts].some(f => fam(f) === n && f.status === 'loaded'));
      });
      const r = await page.evaluate(aufDerSeite);
      if (schriftenFehlen.length) r.fehler.push({ art: 'schriften', text: `Schrift nicht geladen: ${schriftenFehlen.join(', ')}. Die Messung gilt dann für eine Ersatzschrift und sagt nichts darüber, wie es auf dem Handy aussieht (Netz zu fonts.googleapis.com und fonts.gstatic.com nötig).` });
      if (konsole.length) r.fehler.push({ art: 'konsole', text: 'Fehler in der Konsole: ' + konsole.slice(0, 2).join(' | ').slice(0, 220) });
      if (BILDER) {
        const stem = (pfad.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'start') + '_' + g.id;
        await page.screenshot({ path: path.join(BILDER, stem + '.png'), fullPage: true, animations: 'disabled' }).catch(() => {});
      }
      seiten++;
      const kopf = `${pfad} · ${g.name}`;
      if (!r.fehler.length) console.log(`  OK     ${kopf}${r.hinweise.length ? '  (' + r.hinweise.length + ' Hinweis' + (r.hinweise.length > 1 ? 'e' : '') + ')' : ''}`);
      for (const f of r.fehler) { console.log(`  FEHLER ${kopf}  →  ${f.text}`); fehlerGesamt++; }
      for (const h of r.hinweise) { console.log(`         Hinweis ${kopf}  →  ${h.text}`); hinweiseGesamt++; }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(`\n${seiten} Ansichten geprüft: ${fehlerGesamt} Fehler, ${hinweiseGesamt} Hinweise.` + (BILDER ? ` Bilder in ${BILDER}` : ''));
  console.log(fehlerGesamt === 0 ? 'HANDY IN ORDNUNG' : 'HANDY: FEHLER BEHEBEN');
  process.exit(fehlerGesamt ? 1 : 0);
})().catch(e => { console.error('ABBRUCH:', e); process.exit(2); });
