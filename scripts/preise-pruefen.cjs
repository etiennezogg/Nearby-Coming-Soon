#!/usr/bin/env node
/* Preise und Versprechen: überall dieselben.
   Etienne, 10.12.2026: «schaue, dass die Preise immer die selben sind, mit ebenfalls dem was versprochen ist».

   Die Quelle ist src/lib/plaene.ts (Pläne, Posts, Preise, Jahrespreise, Funktionen je Plan). Die Preistabelle, die Abo-Ansicht, die
   Kasse und die Rückfragen lesen daraus; dieses Skript prüft die Stellen, an denen dieselben Zahlen oder Aussagen von Hand stehen:
   die AGB, die Werbetexte, den Katalog und die Regeln der Datenbank (supabase/*.sql), die PayPal-Anleitung und die Übersetzungen.

   Aufruf im Repo (vor jedem Push, der Pläne, Preise oder Werbetexte berührt):   node scripts/preise-pruefen.cjs
   Ohne Abweichung endet es mit «ALLES GLEICH» (Exit-Code 0), sonst nennt es die Stelle und endet mit Exit-Code 1.
   Braucht nur das Paket «typescript» aus node_modules. Dieselbe Datei liegt in nearby, nearby-launch und der Coming-Soon-Seite:
   Was es in einem Repo nicht gibt (AGB, Datenbank, Übersetzungen), wird dort übersprungen.

   Die Coming-Soon-Seite kopiert plaene.ts aus nearby-launch. Damit auch die Kopie stimmt, gibt man die Quelle an:
     PLAENE_QUELLE=/pfad/zu/nearby-launch node scripts/preise-pruefen.cjs
   Verglichen wird dann nicht der Wortlaut, sondern was die Datei sagt (Pläne, Funktionen, Rabatt, Antworten der Rechenhilfen). */

const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const repo = path.resolve(__dirname, '..')
const lies = rel => fs.readFileSync(path.join(repo, rel), 'utf8')
const existiert = rel => fs.existsSync(path.join(repo, rel))

/* Eine TypeScript-Datei ohne Importe auswerten (plaene.ts, die Wörterbücher). */
function laden(rel) {
  const js = ts.transpileModule(lies(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  const m = { exports: {} }
  new Function('module', 'exports', js)(m, m.exports)
  return m.exports
}

let fehler = 0
let geprueft = 0
function pruefe(name, ok, detail) {
  geprueft++
  console.log((ok ? '  OK    ' : '  FEHLT ') + name + (detail ? '  →  ' + detail : ''))
  if (!ok) fehler++
}

const P = laden('src/lib/plaene.ts')
const { PLAENE, FUNKTIONEN } = P
const plan = id => PLAENE.find(p => p.id === id)
const buchbar = PLAENE.filter(p => p.aktiv && p.preis !== null)          // Free, Starter, Pro
const bezahlt = buchbar.filter(p => p.preis > 0)
const funktion = id => FUNKTIONEN.find(f => f.id === id)
const ZAHLWORT = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 }
const zahl = s => (/^\d+$/.test(s) ? Number(s) : ZAHLWORT[s.toLowerCase()])
const name = id => plan(id).name

if (process.env.PLAENE_QUELLE) {
  console.log('0. Die Kopie der Pläne stimmt mit der Quelle überein (PLAENE_QUELLE)')
  const Q = (() => {
    const js = ts.transpileModule(fs.readFileSync(path.join(process.env.PLAENE_QUELLE, 'src/lib/plaene.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
    const m = { exports: {} }
    new Function('module', 'exports', js)(m, m.exports)
    return m.exports
  })()
  // Was ein Kunde zu sehen bekommt. Einzelne Rechenhilfen (limitText, MwSt, Anfrage-Adresse) gibt es in der Kopie bewusst nicht.
  const auszug = M => {
    const o = { PLAENE: M.PLAENE, FUNKTIONEN: M.FUNKTIONEN, MAX: M.MAX_ERSPARNIS_PROZENT, FUSSNOTE: M.PREIS_FUSSNOTE, rechnen: {} }
    for (const p of M.PLAENE) for (const i of ['monat', 'jahr']) {
      o.rechnen[`${p.id}/${i}`] = ['preisText', 'betrag', 'preisProMonat', 'jahresErsparnis', 'hatJahrespreis'].map(f => M[f](p, i))
    }
    for (const f of M.FUNKTIONEN) for (const p of M.PLAENE) o.rechnen[`hat:${f.id}:${p.id}`] = M.hatFunktion(p, f)
    return o
  }
  const a = auszug(P), b = auszug(Q)
  for (const k of Object.keys(a)) pruefe(`Quelle und Kopie sagen dasselbe: ${k === 'rechnen' ? 'Preise, Rabatt und Funktionen je Plan (Rechenhilfen)' : k}`, JSON.stringify(a[k]) === JSON.stringify(b[k]))
}

console.log('1. Die Quelle in sich (src/lib/plaene.ts)')
{
  const ok = bezahlt.filter(p => p.preisJahr !== null).every(p => p.preisJahr < p.preis * 12 && p.preisJahr > p.preis * 12 * 0.75 && p.preisJahr % 12 === 0)
  pruefe('Jahrespreise: günstiger als zwölf Monate, höchstens 25 % Rabatt, durch zwölf teilbar (der Monatspreis ist eine ganze Zahl)', ok)
  const max = Math.max(...bezahlt.filter(p => p.preisJahr !== null).map(p => Math.floor((100 * P.jahresErsparnis(p)) / (p.preis * 12))))
  pruefe('«Bis zu {n} % sparen» ist der höchste Rabatt, abgerundet', P.MAX_ERSPARNIS_PROZENT === max, `${P.MAX_ERSPARNIS_PROZENT} % (gerechnet ${max} %)`)
  pruefe('Jede Funktion beginnt bei einem Plan, den es gibt', FUNKTIONEN.every(f => !!plan(f.ab)))
  pruefe('Die Pläne wachsen mit: Posts und Preis steigen von Plan zu Plan', buchbar.every((p, i) => i === 0 || (p.limit > buchbar[i - 1].limit && p.preis > buchbar[i - 1].preis)))
}

if (existiert('src/lib/agb.ts')) {
  console.log('2. AGB (src/lib/agb.ts): Posts, Preise und Funktionsumfang')
  const agb = lies('src/lib/agb.ts')
  const erwartet = buchbar.map(p => (p.preis === 0
    ? `${p.name} ${p.limit} Posts (kostenlos)`
    : `${p.name} ${p.limit} Posts (CHF ${p.preis}.00 pro Monat${p.preisJahr !== null ? ` oder CHF ${p.preisJahr}.00 pro Jahr` : ''})`)).join(', ')
  pruefe('Posts und Preise je Plan stehen so in den AGB', agb.includes(erwartet), erwartet)
  // Funktionsumfang: «Free umfasst …, Starter zusätzlich …, Pro zusätzlich …»
  const satz = (agb.match(/Der Plan bestimmt ausserdem den Funktionsumfang: ([^']*?)\. Enterprise/) || [])[1] || ''
  const teile = {}
  for (const p of buchbar) {
    const m = satz.match(new RegExp(`${p.name} (?:umfasst|zusätzlich) ([\\s\\S]*?)(?=, (?:Free|Starter|Pro|Business) (?:umfasst|zusätzlich)|$)`))
    teile[p.id] = m ? m[1] : ''
  }
  const BEGRIFF = { karte: 'Eintrag auf der Karte', zeiten: 'Öffnungszeiten', gefunden: 'Auffindbarkeit', auswertung: 'Auswertung' }
  for (const f of FUNKTIONEN.filter(x => !x.bald)) {
    const wo = buchbar.filter(p => teile[p.id].includes(BEGRIFF[f.id]))
    pruefe(`AGB: «${f.text}» beginnt bei ${name(f.ab)}`, wo.length === 1 && wo[0].id === f.ab, wo.length ? `steht bei ${wo.map(p => p.name).join(', ')}` : 'steht nirgends')
  }
  const bald = FUNKTIONEN.filter(x => x.bald)
  pruefe('Was es noch nicht gibt («bald»), versprechen die AGB nicht', bald.every(f => !/Kundenkarte|Gutschein/.test(satz)), bald.map(f => f.text).join(', '))
}

console.log('3. Werbetexte und Hinweise im Code (Posts und «ab dem Plan …»)')
{
  const dateien = (dir, out = []) => {
    for (const f of fs.readdirSync(path.join(repo, dir))) {
      const rel = path.join(dir, f)
      if (fs.statSync(path.join(repo, rel)).isDirectory()) dateien(rel, out)
      else if (/\.(ts|tsx)$/.test(f)) out.push(rel)
    }
    return out
  }
  const quellen = dateien('src').filter(f => !/lib[\\/]plaene\.ts$|lib[\\/]agb\.ts$|uebersetzungen[\\/]/.test(f))
  const ohneKommentar = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/^\s*\/\/.*$/gm, '')
  const stelle = (text, i) => text.slice(0, i).split('\n').length
  const treffer = { frei: [], leiter: [], ab: [] }
  for (const rel of quellen) {
    const t = ohneKommentar(lies(rel))
    for (const m of t.matchAll(/(?:ersten|erste)\s+(\d+|ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:Produktposts|Posts|Produkte)/g)) treffer.frei.push({ rel, z: stelle(t, m.index), n: zahl(m[1]) })
    for (const m of t.matchAll(/(\d+|fünf)\s+Produkte\s+hochladen/g)) treffer.frei.push({ rel, z: stelle(t, m.index), n: zahl(m[1]) })
    for (const m of t.matchAll(/(\d+)\s+oder\s+(\d+)\s+(?:Produkte|Posts|Produktposts)/g)) treffer.leiter.push({ rel, z: stelle(t, m.index), n: [Number(m[1]), Number(m[2])] })
    for (const m of t.matchAll(/\bab (?:dem Plan )?(Starter|Pro|Free|Business)\b/g)) {
      // Welche Funktion ist gemeint? Das letzte Stichwort vor dem «ab» (Suche ab Starter, Auswertung ab Pro); fehlt es, das erste danach.
      const STICH = { auswertung: /Auswertung|Statistik|Reichweite|Routen/g, gefunden: /Suche|gefunden|Auffindbar|Produkt, Name und Ort/g }
      const vor = t.slice(Math.max(0, m.index - 70), m.index), nach = t.slice(m.index, m.index + 140)
      const naechste = (text, erste) => Object.entries(STICH).map(([f, re]) => { const all = [...text.matchAll(re)]; const x = erste ? all[0] : all[all.length - 1]; return x ? { f, i: x.index } : null }).filter(Boolean).sort((a, b) => (erste ? a.i - b.i : b.i - a.i))[0]
      const w = naechste(vor, false) || naechste(nach, true)
      if (w) treffer.ab.push({ rel, z: stelle(t, m.index), plan: m[1], f: w.f })
    }
  }
  const frei = plan('free').limit
  const schlecht = treffer.frei.filter(x => x.n !== frei)
  pruefe(`Gratis-Posts in Texten: überall ${frei} (${treffer.frei.length} Stellen)`, schlecht.length === 0, schlecht.map(x => `${x.rel}:${x.z} sagt ${x.n}`).join('; '))
  const staffel = [plan('starter').limit, plan('pro').limit]
  const schlecht2 = treffer.leiter.filter(x => x.n[0] !== staffel[0] || x.n[1] !== staffel[1])
  pruefe(`«${staffel[0]} oder ${staffel[1]} Produkte gleichzeitig» in Texten (${treffer.leiter.length} Stellen)`, schlecht2.length === 0, schlecht2.map(x => `${x.rel}:${x.z} sagt ${x.n.join(' oder ')}`).join('; '))
  const schlecht3 = treffer.ab.filter(x => x.plan !== name(funktion(x.f).ab))
  pruefe(`«ab dem Plan …» bei Auswertung und Auffindbarkeit stimmt mit FUNKTIONEN überein (${treffer.ab.length} Stellen)`, schlecht3.length === 0, schlecht3.map(x => `${x.rel}:${x.z} sagt «ab ${x.plan}» zu ${x.f}`).join('; '))
}

if (existiert('supabase')) {
  console.log('4. Datenbank: Katalog und Regeln (supabase/*.sql)')
  if (existiert('supabase/plan_katalog_migration.sql')) {
    const sql = lies('supabase/plan_katalog_migration.sql')
    const zeilen = [...sql.matchAll(/\(\s*'(\w+)',\s*'([^']+)',\s*(\d+|null),\s*(\d+|null),\s*(true|false),\s*(true|false),\s*(\d+)\s*\)/g)]
    const kat = zeilen.map(m => ({ id: m[1], name: m[2], limit: m[3] === 'null' ? null : Number(m[3]), preis: m[4] === 'null' ? null : Number(m[4]), aktiv: m[6] === 'true', sortierung: Number(m[7]) }))
    pruefe('Der Katalog kennt dieselben Pläne in derselben Reihenfolge', kat.map(k => k.id).join() === PLAENE.map(p => p.id).join(), kat.map(k => k.id).join(', '))
    for (const p of PLAENE) {
      const k = kat.find(x => x.id === p.id)
      pruefe(`Katalog «${p.name}»: ${p.limit ?? 'unbegrenzt'} Posts, ${p.preis ?? 'auf Anfrage'} Franken, ${p.aktiv ? 'aktiv' : 'abgelöst'}`,
        !!k && k.name === p.name && k.limit === p.limit && k.preis === p.preis && k.aktiv === p.aktiv, k ? JSON.stringify(k) : 'fehlt')
    }
  }
  if (existiert('supabase/suche_nach_plan_migration.sql')) {
    const sql = lies('supabase/suche_nach_plan_migration.sql')
    const ab = PLAENE[PLAENE.findIndex(p => p.id === 'free') + 1].id
    pruefe(`Suche: Die Datenbank findet Geschäfte, die nicht im Plan Free sind; FUNKTIONEN sagt «gefunden» ab ${name(funktion('gefunden').ab)}`, /<> 'free'/.test(sql) && funktion('gefunden').ab === ab)
  }
  if (existiert('supabase/rechte_nach_plan_migration.sql')) {
    const sql = lies('supabase/rechte_nach_plan_migration.sql')
    pruefe(`Auswertung: Die Datenbank gibt sie ab dem Plan «pro» frei; FUNKTIONEN sagt «auswertung» ab ${name(funktion('auswertung').ab)}`, /id = 'pro'/.test(sql) && funktion('auswertung').ab === 'pro')
  }
}

if (existiert('PAYPAL-EINRICHTEN.md')) {
  console.log('5. PayPal-Anleitung (PAYPAL-EINRICHTEN.md): Beträge je Plan und Zahlungsweise')
  if (existiert('PAYPAL-EINRICHTEN.md')) {
    const md = lies('PAYPAL-EINRICHTEN.md')
    const zeilen = [...md.matchAll(/\|\s*Nearby (Starter|Pro)( \(jährlich\))?\s*\|\s*CHF\s*([\d.]+)\s*\|/g)].map(m => ({ plan: m[1], jahr: !!m[2], betrag: m[3] }))
    for (const p of bezahlt) {
      for (const i of ['monat', 'jahr']) {
        if (i === 'jahr' && p.preisJahr === null) continue
        const z = zeilen.find(x => x.plan === p.name && x.jahr === (i === 'jahr'))
        const soll = (i === 'jahr' ? p.preisJahr : p.preis).toFixed(2)
        pruefe(`PayPal-Plan «${p.name}» ${i === 'jahr' ? 'jährlich' : 'monatlich'}: CHF ${soll}`, !!z && z.betrag === soll, z ? 'steht CHF ' + z.betrag : 'fehlt')
      }
    }
  }
}

if (existiert('src/lib/uebersetzungen')) {
  console.log('6. Übersetzungen (fr, it, rm): dieselben Zahlen wie im deutschen Text')
  const ZAHL_IN = { fr: { 5: 'cinq' }, it: { 5: 'cinque' }, rm: { 5: 'tschintg' } }
  for (const s of ['fr', 'it', 'rm']) {
    const w = laden(`src/lib/uebersetzungen/${s}.ts`)[s]
    const mitZahl = Object.entries(w).filter(([k]) => /\b(Posts|Produkte|Produktposts|gratis|kosten|Plan|CHF|Prozent|sparen|Jahr|Monat)\b|%/.test(k) && (/\d/.test(k.replace(/\{\w+\}/g, '')) || /\bfünf\b/.test(k)))
    const schlecht = []
    for (const [k, v] of mitZahl) {
      const ziffern = (k.replace(/\{\w+\}/g, '').match(/\d+/g) || [])
      for (const z of ziffern) if (!new RegExp(`(^|\\D)${z}(\\D|$)`).test(v.replace(/\{\w+\}/g, ''))) schlecht.push(`«${k.slice(0, 60)}…» ohne ${z}`)
      if (/\bfünf\b/.test(k) && !new RegExp(ZAHL_IN[s][5], 'i').test(v) && !/(^|\D)5(\D|$)/.test(v)) schlecht.push(`«${k.slice(0, 60)}…» ohne ${ZAHL_IN[s][5]}`)
    }
    pruefe(`${s.toUpperCase()}: ${mitZahl.length} Texte mit Zahlen zu Posts, Preisen und Rabatt sagen dasselbe wie das Deutsche`, schlecht.length === 0, schlecht.join('; '))
  }
}

console.log(fehler === 0 ? `\nALLES GLEICH (${geprueft} Punkte geprüft)` : `\n${fehler} PUNKT(E) WEICHEN AB (${geprueft} geprüft)`)
process.exit(fehler ? 1 : 0)
