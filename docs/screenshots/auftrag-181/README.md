# Screenshot-Nachweis – Auftrag 181 (Welle 2: Motion, Micro-Interactions & Touch-Sicherheit)

Geprüft wurden die Vorschaupfade `/dashboard-vorschau.html?bereich=editor_v2`, `/dashboard-vorschau.html?bereich=testkachel` sowie `/login` in headless Chromium mit zwei `VITE_DASHBOARD_PREVIEW=true`-Builds gegen Ausgangsstand `1d326702`.

## 1. Vorher/Nachher-Matrix (`1440 / 768 / 375 px`, `reducedMotion: 'reduce'`)

| Route / Breite | SHA-256 vorher | SHA-256 nachher | Überlauf vorher / nachher | `touch-action` / Transition vorher → nachher |
|---:|---|---|---:|---|
| `editor_v2` · 1440 px | `ce40b8c7d27297a5e123368387dc3d3dcd45dd6aa999ae5f63fd63855ff58db7` | `ce40b8c7d27297a5e123368387dc3d3dcd45dd6aa999ae5f63fd63855ff58db7` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |
| `editor_v2` · 768 px | `9defb4e2b200d0613fb497245f7705a1255d938f792c7c099ae22f5a8763278e` | `9defb4e2b200d0613fb497245f7705a1255d938f792c7c099ae22f5a8763278e` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |
| `editor_v2` · 375 px | `f8d147fa158d70aba7a17b9488517a818fccd864b2c2e4c92b7b66080a920495` | `f8d147fa158d70aba7a17b9488517a818fccd864b2c2e4c92b7b66080a920495` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |
| `testkachel` · 1440 px | `140b45c01e35949d747ed676b9ef83e030f274624b466bdb39655e60128a226a` | `140b45c01e35949d747ed676b9ef83e030f274624b466bdb39655e60128a226a` | 0 / 0 px | `auto` (`all`, `1e-05s`) → `manipulation` (`color, border-color`, `0.15s`) |
| `testkachel` · 768 px | `3911bbb8087830299336198d5818b63d3a73146f80235775d21b29069fec02a1` | `3911bbb8087830299336198d5818b63d3a73146f80235775d21b29069fec02a1` | 0 / 0 px | `auto` (`all`, `1e-05s`) → `manipulation` (`color, border-color`, `0.15s`) |
| `testkachel` · 375 px | `ce76a37b11e5f103d4f6243c3c483c243ae53f08cf8a9198811531dfa0eeac5a` | `ce76a37b11e5f103d4f6243c3c483c243ae53f08cf8a9198811531dfa0eeac5a` | 0 / 0 px | `auto` (`all`, `1e-05s`) → `manipulation` (`color, border-color`, `0.15s`) |
| `/login` · 1440 px | `018cb6d848fbc91386a28d5415166b6360aa08e308624ef19a923548716c4b76` | `018cb6d848fbc91386a28d5415166b6360aa08e308624ef19a923548716c4b76` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |
| `/login` · 768 px | `98ffc0e62ce9a08a2c838299b478ab2e5f430ec5fedec34d36662627d6f078b8` | `98ffc0e62ce9a08a2c838299b478ab2e5f430ec5fedec34d36662627d6f078b8` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |
| `/login` · 375 px | `4ca536fffa5dcec566d5075b540ad06ac58dfbaaeeed33bbf696d0550f3e0788` | `4ca536fffa5dcec566d5075b540ad06ac58dfbaaeeed33bbf696d0550f3e0788` | 0 / 0 px | `auto` (`1e-05s`) → `manipulation` (`0.15s` Farbe, `1e-05s` Anim.) |

## 2. Pointer-Gating & Reduced-Motion-Prüfung

- **Desktop-Pointer (`hasTouch: false`):** `(hover: hover)` = `true`, `(pointer: fine)` = `true` — Hover-Effekte greifen wie vorgesehen.
- **Touch-Kontext (`hasTouch: true`):** `(hover: hover)` = `false`, `(pointer: fine)` = `false` — durch `future.hoverOnlyWhenSupported: true` in `tailwind.config.js` und `@media (hover: hover) and (pointer: fine)` in `global.css` / `pageKit.css` klebt kein Hover-Zustand auf Touch-Geräten.
- **Layout-Stabilität:** Im Ruhezustand pixelidentisch ohne unerwünschte Layout-Shifts; geänderte Interaktions-, Hover-, Press- (`active:scale-[0.97]`/`[0.98]`), Origin- und Motion-Regeln im Bundle und in den Unit-Tests nachgewiesen.
