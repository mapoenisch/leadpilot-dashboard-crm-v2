# Abnahme-Screenshots Auftrag 182b (Chart-Paletten & Rohfarben)

**Auftrag:** 182b – Welle 3, Teil b: Chart-Paletten & letzte Rohfarben
**Vorher-Stand:** `cdfe8ad0` (Basis dieses Branches) · **Nachher-Stand:** aktueller Branch-Head
**Viewports:** 1440 × 900 (Desktop), 768 × 1024 (Tablet), 375 × 812 (Mobil)
**Farbschemata:** Dunkel (Standard) und Hell
**Horizontales Überlauf-Kriterium:** 0 px Pflicht auf allen Viewports
**Erwartung:** Dunkle Hashes bleiben gleich (Palette = bisherige Dark-Werte, reine Indirektion über Tokens); helle Hashes dürfen sich unterscheiden (abgedunkelte Light-Ableitungen). Abweichungen in Dunkel wären ein unbeabsichtigter Sichtwechsel.

## Szenarien

1. **Login** – `/login`
2. **Dashboard-Vorschau: Kachelgalerie** – `/dashboard-vorschau.html`
3. **Dashboard-Vorschau: Editor (Vergleich, Heatmap)** – `/dashboard-vorschau.html?bereich=editor_v2&vergleich=1`

## Nachweismatrix (Hash gekürzt auf 12 Zeichen)

| Szenario | Viewport | Thema | Überlauf | Vorher | Nachher | Status |
|---|---|---|---|---|---|---|
| Login | 1440 | dunkel | 0 px | `38608dbe15b4` | `38608dbe15b4` | gleich |
| Login | 1440 | hell | 0 px | `104c6e5126f0` | `104c6e5126f0` | gleich |
| Login | 768 | dunkel | 0 px | `758a45cbc985` | `758a45cbc985` | gleich |
| Login | 768 | hell | 0 px | `ba4670cda532` | `ba4670cda532` | gleich |
| Login | 375 | dunkel | 0 px | `521e9f44867b` | `521e9f44867b` | gleich |
| Login | 375 | hell | 0 px | `3db015cd6df7` | `3db015cd6df7` | gleich |
| Dashboard-Vorschau: Kachelgalerie | 1440 | dunkel | 0 px | `aa57e468893f` | `75ef199c08b3` | anders |
| Dashboard-Vorschau: Kachelgalerie | 1440 | hell | 0 px | `c61b4f57b6fb` | `630cbf8f826e` | anders |
| Dashboard-Vorschau: Kachelgalerie | 768 | dunkel | 0 px | `6105b6eb848f` | `a1a64a29572c` | anders |
| Dashboard-Vorschau: Kachelgalerie | 768 | hell | 0 px | `d7a45fd1be31` | `5cbf4d804ff7` | anders |
| Dashboard-Vorschau: Kachelgalerie | 375 | dunkel | 0 px | `ffcc0620c46f` | `8beb253020b2` | anders |
| Dashboard-Vorschau: Kachelgalerie | 375 | hell | 0 px | `2754cb58355e` | `ad9566a23194` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 1440 | dunkel | 0 px | `f79be71ccbf8` | `28f5dbbb9509` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 1440 | hell | 0 px | `ee9d4111f9f7` | `7061ee31400f` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 768 | dunkel | 0 px | `fa064cdccfba` | `24397d48ce41` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 768 | hell | 0 px | `b0d6d0a5cb72` | `676e79f5a020` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 375 | dunkel | 0 px | `102da872b755` | `631da2099e98` | anders |
| Dashboard-Vorschau: Editor (Vergleich, Heatmap) | 375 | hell | 0 px | `d68b1ccb8d4f` | `2775b3fef976` | anders |

## Zusammenfassung
- Gesamt-Screenshots: 18 (3 Szenarien × 3 Viewports × 2 Farbschemata) je Lauf
- Horizontaler Überlauf: **0 px** über alle Durchläufe (Kriterium 0 px: eingehalten)
- Hash-Vergleich Vorher/Nachher: dunkel 3/9 unverändert, hell 3/9 unverändert
