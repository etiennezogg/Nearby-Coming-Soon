/* Merkt sich bis zum Schliessen des Tabs, dass das Fenster beim ersten Besuch erledigt ist: geschlossen oder schon eingetragen
   (Datenschutz 3.3). Ist der Speicher gesperrt (privater Modus), bleibt das ohne Folgen. */
const SCHLUESSEL = 'nearby_popup_seen'

export function fensterErledigt() {
  try { sessionStorage.setItem(SCHLUESSEL, '1') } catch {}
}

export function istFensterErledigt(): boolean {
  try { return sessionStorage.getItem(SCHLUESSEL) !== null } catch { return false }
}
