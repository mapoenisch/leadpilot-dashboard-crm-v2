# Abnahme-Screenshots Auftrag 182b (Chart-Paletten & Rohfarben)

**Auftrag:** 182b – Welle 3, Teil b: Chart-Paletten & letzte Rohfarben
**Vorher-Stand:** `cdfe8ad0` (Basis dieses Branches) · **Nachher-Stand:** aktueller Branch-Head
**Viewports:** 1440 × 900 (Desktop), 768 × 1024 (Tablet), 375 × 812 (Mobil)
**Farbschemata:** Dunkel (Standard) und Hell
**Horizontales Überlauf-Kriterium:** 0 px Pflicht auf allen Viewports
**Szenarien:** lokal renderbare Einstiege (Login und Dashboard-Vorschau). Die geschützten App-Views benötigen eine echte Supabase-Sitzung (G45) – sie werden über die Linux-Visual-Baselines geprüft (update-visual-baselines.yml).
**Hash-Hinweis:** Die Palette übernimmt im Dark-Theme die bisherigen Rohwerte; abgeleitete Schattierungen (z. B. 3D-Quader) sind jetzt color-mix statt vorgerechneter Hex-Werte und können sich minimal unterscheiden. Hash-Abweichungen werden einzeln geprüft, maßgeblich für Lesbarkeit ist der axe-Scan.

## Szenarien

1. **Login** – `/login`
2. **Dashboard-Vorschau: Kachelgalerie** – `/dashboard-vorschau.html`
3. **Dashboard-Vorschau: Arbeitsbereich (v1)** – `/dashboard-vorschau.html?bereich=editor`
4. **Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap)** – `/dashboard-vorschau.html?bereich=editor_v2&vergleich=1`
5. **Dashboard-Vorschau: Designmuster (Charts)** – `/dashboard-vorschau.html?bereich=muster`
6. **Dashboard-Vorschau: Kiosk** – `/dashboard-vorschau.html?bereich=kiosk`
7. **Dashboard-Vorschau: Umstellung vorbereiten (Admin)** – `/dashboard-vorschau.html?bereich=umstellung`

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
| Dashboard-Vorschau: Arbeitsbereich (v1) | 1440 | dunkel | 0 px | `3a4e283ca091` | `3a4e283ca091` | gleich |
| Dashboard-Vorschau: Arbeitsbereich (v1) | 1440 | hell | 0 px | `681a71ed9b61` | `681a71ed9b61` | gleich |
| Dashboard-Vorschau: Arbeitsbereich (v1) | 768 | dunkel | 0 px | `e5d5fd0e82dd` | `e5d5fd0e82dd` | gleich |
| Dashboard-Vorschau: Arbeitsbereich (v1) | 768 | hell | 0 px | `1d51e61b860f` | `1d51e61b860f` | gleich |
| Dashboard-Vorschau: Arbeitsbereich (v1) | 375 | dunkel | 0 px | `0638092d3774` | `0638092d3774` | gleich |
| Dashboard-Vorschau: Arbeitsbereich (v1) | 375 | hell | 0 px | `3b5f811c3c25` | `3b5f811c3c25` | gleich |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 1440 | dunkel | 0 px | `dbd394cb6721` | `c39cb83c5836` | anders |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 1440 | hell | 0 px | `144e6d54d431` | `51c7ce648ce1` | anders |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 768 | dunkel | 0 px | `674e5e412ce3` | `6f55fd984fd9` | anders |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 768 | hell | 0 px | `20058d0b70cc` | `1177eb70857a` | anders |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 375 | dunkel | 0 px | `0f4d94fe5b2f` | `9898ed8446eb` | anders |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | 375 | hell | 0 px | `c93d40fbecef` | `c2d70ff0aef2` | anders |
| Dashboard-Vorschau: Designmuster (Charts) | 1440 | dunkel | 0 px | `af7f83ee67db` | `1f9cc3e0a5df` | anders |
| Dashboard-Vorschau: Designmuster (Charts) | 1440 | hell | 0 px | `c7219aeba3ba` | `d5ebeb37ad28` | anders |
| Dashboard-Vorschau: Designmuster (Charts) | 768 | dunkel | 0 px | `02931a3dc436` | `02931a3dc436` | gleich |
| Dashboard-Vorschau: Designmuster (Charts) | 768 | hell | 0 px | `2207cb8eafaf` | `2207cb8eafaf` | gleich |
| Dashboard-Vorschau: Designmuster (Charts) | 375 | dunkel | 0 px | `c46e3bc5870f` | `c46e3bc5870f` | gleich |
| Dashboard-Vorschau: Designmuster (Charts) | 375 | hell | 0 px | `c1d51f2c7e1a` | `c1d51f2c7e1a` | gleich |
| Dashboard-Vorschau: Kiosk | 1440 | dunkel | 0 px | `7649051875d3` | `1363dacf9c3d` | anders |
| Dashboard-Vorschau: Kiosk | 1440 | hell | 0 px | `0396066103ea` | `5b2ee630e1d1` | anders |
| Dashboard-Vorschau: Kiosk | 768 | dunkel | 0 px | `2da28658c798` | `6af6723fabbc` | anders |
| Dashboard-Vorschau: Kiosk | 768 | hell | 0 px | `c37a25c5324d` | `591f7b5a456b` | anders |
| Dashboard-Vorschau: Kiosk | 375 | dunkel | 0 px | `2b41de53e3bf` | `151b63508eba` | anders |
| Dashboard-Vorschau: Kiosk | 375 | hell | 0 px | `fc318209b597` | `00e0f8f05731` | anders |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 1440 | dunkel | 0 px | `f6637011686e` | `f6637011686e` | gleich |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 1440 | hell | 0 px | `c59f4e9994e6` | `c59f4e9994e6` | gleich |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 768 | dunkel | 0 px | `a1477bc25311` | `a1477bc25311` | gleich |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 768 | hell | 0 px | `64243ddb587b` | `64243ddb587b` | gleich |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 375 | dunkel | 0 px | `8d77ca0cd363` | `8d77ca0cd363` | gleich |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | 375 | hell | 0 px | `21545bb04396` | `21545bb04396` | gleich |

## a11y-Scan (axe, WCAG A/AA, 1440 px)

| Szenario | Thema | Verstöße |
|---|---|---|
| Login | dunkel | – |
| Login | hell | – |
| Dashboard-Vorschau: Kachelgalerie | dunkel | – |
| Dashboard-Vorschau: Kachelgalerie | hell | color-contrast (1×) |
| Dashboard-Vorschau: Arbeitsbereich (v1) | dunkel | – |
| Dashboard-Vorschau: Arbeitsbereich (v1) | hell | – |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | dunkel | – |
| Dashboard-Vorschau: Editor v2 (Vergleich, Heatmap) | hell | color-contrast (5×) |
| Dashboard-Vorschau: Designmuster (Charts) | dunkel | – |
| Dashboard-Vorschau: Designmuster (Charts) | hell | – |
| Dashboard-Vorschau: Kiosk | dunkel | – |
| Dashboard-Vorschau: Kiosk | hell | – |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | dunkel | color-contrast (1×) |
| Dashboard-Vorschau: Umstellung vorbereiten (Admin) | hell | – |

**Neue Verstöße gegenüber Vorher:** keine

## Zusammenfassung
- Gesamt-Screenshots: 42 (7 Szenarien × 3 Viewports × 2 Farbschemata) je Lauf
- Horizontaler Überlauf: **0 px** über alle Durchläufe (Kriterium 0 px: eingehalten)
- Hash-Vergleich Vorher/Nachher: dunkel 11/21 unverändert, hell 11/21 unverändert
- axe (1440 px): 0 neue(r) Verstoß/Verstöße · Vorher-Verstöße gesamt: 3 · Nachher-Verstöße gesamt: 3
