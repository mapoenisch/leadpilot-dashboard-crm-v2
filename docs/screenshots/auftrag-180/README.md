# Screenshot-Nachweis – Auftrag 180 (Welle 1: Barrierefreiheit)

Geprüft wurden die Vorschaupfade `/dashboard-vorschau.html?bereich=editor_v2`, `/dashboard-vorschau.html?bereich=testkachel` (inkl. Live-Hinweis-Zuständen) sowie `/login` in headless Chromium mit zwei `VITE_DASHBOARD_PREVIEW=true`-Builds gegen Ausgangsstand `d8db2232`.

## 1. `/dashboard-vorschau.html?bereich=editor_v2`

| Breite | SHA-256 vorher | SHA-256 nachher | Horizontaler Überlauf vorher / nachher | Axe-Verletzungen vorher / nachher |
|---:|---|---|---:|---|
| 1440 px | `ce40b8c7d27297a5e123368387dc3d3dcd45dd6aa999ae5f63fd63855ff58db7` | `ce40b8c7d27297a5e123368387dc3d3dcd45dd6aa999ae5f63fd63855ff58db7` | 0 / 0 px | 0 / 0 |
| 768 px | `c5de65dc6ed53904f8504e57581b79e73d0eec1e4f711d717e2ffeb240f43544` | `05a896064534232f5049a60671bd430235fae240903e55ee5d25a54cd86a7601` | 0 / 0 px | 0 / 0 |
| 375 px | `f8d147fa158d70aba7a17b9488517a818fccd864b2c2e4c92b7b66080a920495` | `f8d147fa158d70aba7a17b9488517a818fccd864b2c2e4c92b7b66080a920495` | 0 / 0 px | 0 / 0 |

## 2. `/dashboard-vorschau.html?bereich=testkachel` & `/login`

| Route / Breite | SHA-256 vorher | SHA-256 nachher | Horizontaler Überlauf vorher / nachher | Axe `landmark-unique` vorher / nachher |
|---:|---|---|---:|---|
| `testkachel` · 1440 px | `835ce925a66b7781b1fdac8735eceb65263af1b9584ab7e8c489fbbc55379a15` | `835ce925a66b7781b1fdac8735eceb65263af1b9584ab7e8c489fbbc55379a15` | 0 / 0 px | 3 Knoten → 2 Knoten (`Hinweise zur Datenqualität` behoben; verbliebene 2 betreffen zwei identische `MRR nach Paket`-Vorschaukacheln in `ScrollableChart`/`TileBody`) |
| `testkachel` · 768 px | `7bb76f7dba17f38c0b6648d61a2a14d23ba7a8c41bf9306464917c6292f73c56` | `7bb76f7dba17f38c0b6648d61a2a14d23ba7a8c41bf9306464917c6292f73c56` | 0 / 0 px | 3 Knoten → 2 Knoten |
| `testkachel` · 375 px | `47906b437bc68dac4ec3c629663cf51b6cfba67a300342c8c95dda52e701c8f1` | `47906b437bc68dac4ec3c629663cf51b6cfba67a300342c8c95dda52e701c8f1` | 0 / 0 px | 3 Knoten → 2 Knoten |
| `/login` · 1440 px | — | — | 0 / 0 px | 0 / 0 (`h1Count: 1`) |

Die Änderungen sind rein semantisch und fokus-/formularbezogen (ohne Layout-/Pixelregressionen).
