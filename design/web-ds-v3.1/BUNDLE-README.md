# Rensaar Web Design System v3.1 — reference bundle

Approved 15 Dec 2026. Exported from the Claude design-system artifact "Rensaar Web Design System" (owner: Arun Patra) for the rensaar-ui 2.0 build (epic rensaar/rensaar-ui#50).

| Path | What |
| --- | --- |
| `README.md` | **The brand book.** Rules for colour, type, sizes, layout and responsive design, depth, glass, motion, icons, illustration, marketing and writing. Read it first. |
| `tokens.json` | Every token, in the artifact's list format (`{name, value: {light, dark}, usage}`), grouped by family. This is the input to convert to DTCG in #43. |
| `tokens.css` | The same tokens compiled to CSS custom properties, type classes and `@font-face`. |
| `components/bundle.css` | The reference stylesheet (`rw-` classes). It is a spec, not code to copy: rebuild each recipe with theme utilities. |
| `components/<Name>/preview.html` | The approved card: the exact markup, states and composition to match. |
| `components/<Name>/README.md` | That card's guidelines: what the consumer provides, rules, do and don't. |
| `components/Cover/preview.html` | The system's cover (not a component). |
| `fonts/` | Inter (variable, `wght` + `opsz`, latin and latin-ext, normal and italic), JetBrains Mono 400/600, Hind 400/500/600. All SIL OFL; licences in `assets/Fonts/`. |
| `assets/brand-mark/` | The sun mark SVGs. Cards refer to them as `/_blob/<id>`; `viewer.html` maps the ids to these files. |
| `screenshots/<Name>_<light|dark>.jpg` | How each approved card renders, for side-by-side fidelity checks. Pages are 1280 px wide, other cards about 760 px. |
| `viewer.html` | Renders any card in either theme at any width. Serve the folder (`npx serve .`) and open `viewer.html?card=Button&theme=dark&width=360`. |
| `artifact-index.json` | The artifact's index (title, asset records), for reference only. |

Placeholders — **do not ship**: the "Logo 1–6" marks, the sketched product render in Hero/LandingPage, and the marketing figures and prices.
