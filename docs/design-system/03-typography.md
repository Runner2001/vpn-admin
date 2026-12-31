# 03 — Typography

## Approved user decisions

- English font family: **Roboto**.
- Myanmar font family: **Noto Sans Myanmar**.
- Type scale: **Major Second**, ratio `1.125`.
- English base size: **16px**.
- Myanmar size: **1px smaller** than the corresponding English style.
- Line height: **100%** for both language systems.
- Vertical trim: **both top and bottom** is the requested direction.
- Maximum of four weights: 400, 500, 600, 700.

Do not substitute Padauk, Myanmar Sans Pro, or another Myanmar font for Noto Sans Myanmar.

## Type scale

| Style | English | Myanmar |
|---|---:|---:|
| Caption | 13px | 12px |
| Body Small | 14px | 13px |
| Body | 16px | 15px |
| Title Small | 18px | 17px |
| Title | 20px | 19px |
| Heading Small | 23px | 22px |
| Heading | 26px | 25px |
| Heading Large | 29px | 28px |
| Display | 32px | 31px |

The export also includes button text styles in both languages:

| Style | English | Myanmar | Weight |
|---|---:|---:|---|
| Button | 14px | 13px | 600 SemiBold |
| Button Large | 16px | 15px | 600 SemiBold |

## Weight mapping

| Styles | Weight |
|---|---|
| Caption, Body Small, Body | 400 Regular |
| Title Small, Title | 500 Medium |
| Heading Small, Button, Button Large | 600 SemiBold |
| Heading Large, Display | 700 Bold |

Use only these four weights throughout the system unless a clear, approved need requires otherwise.

## Figma text styles — verified live state

The `03 — Typography` page contains **22 styles**: 11 English and 11 Myanmar. The current export from `scripts/figma-export.json` on 2026-12-28 confirmed:

- All 11 English styles use `Roboto`: the nine scale styles above plus `English/Button` (14px, SemiBold) and `English/Button Large` (16px, SemiBold).
- All 11 Myanmar styles use `Noto Sans Myanmar` with the weight mapping above, including `Myanmar/Button` (13px, SemiBold) and `Myanmar/Button Large` (15px, SemiBold).
- Myanmar scale sizes are exactly 1px smaller than the matching English sizes in the table above.
- All styles have 100% line height and zero letter spacing. The English and Myanmar Button styles encode zero letter spacing as `0%` in the export.
- The earlier mismatch where Myanmar styles used `Myanmar Sans Pro` is resolved in the export. Do not reintroduce that font.

The 22 text styles are exported into a separate generated artifact, `src/styles/typography.css`, and are not part of the 171-variable count. The snapshot is refreshed and regenerated using the workflow in `token-sync.md`.

## Vertical trim status

Updated 2026-12-31: the export records `leadingTrim: "CAP_HEIGHT"` on all 22 text styles as Figma metadata; the generator and CSS do not consume that field. `npm run tokens:sync` generates a Myanmar-only rule applying `text-box: trim-both cap alphabetic` to all 11 `.text-ds-myanmar-*` utilities in `src/styles/typography.css`; English utilities remain unchanged. Native `input`, `select`, and `textarea` elements are excluded from the trim rule (`text-box: normal`) because browser testing showed Chromium clipping Myanmar glyph ink and Firefox shifting text when trim was applied to native controls. Chrome 159, Brave 159, and Firefox 162 were checked at 390px and 1920px: wrapped paragraphs and field labels/help/error render without glyph clipping or new line overlap, and control heights are unchanged. No padding or translate offsets are added. Safari 27.2 remains unverified because remote automation is disabled. See the 2026-12-31 changelog entry.

## CSS implementation

`npm run tokens:sync` generates `src/styles/typography.css` from the live Figma text-style metadata (via the machine-generated Figma export). It defines:

- `--font-family-english: "Roboto";`
- `--font-family-myanmar: "Noto Sans Myanmar";`
- `--font-family-ui: var(--font-family-english), var(--font-family-myanmar), Arial, sans-serif;`
- Per-style custom properties for family, size, weight, line height, and letter spacing for all 22 styles, e.g. `--typography-english-body-font-size`, `--typography-myanmar-body-font-size`, `--typography-english-button-font-size`, and `--typography-myanmar-button-font-size`.

`src/index.css` imports the generated token and typography stylesheets and sets the global font stack to `var(--font-family-ui)`. `index.html` loads both font families from the confirmed Google Fonts URL for weights 400–700. These fonts are hosted externally, not bundled in the repository; an offline or network-restricted deployment needs a self-hosted font decision.

Tailwind CSS v3 maps the generated typography metadata to namespaced utilities without redefining default scales:

- Families: `font-ds-ui`, `font-ds-english`, `font-ds-myanmar`.
- Weights: `font-ds-regular`, `font-ds-medium`, `font-ds-semibold`, `font-ds-bold`.
- Style sizes with matching line height and letter spacing: for example `text-ds-english-body`, `text-ds-myanmar-body`, `text-ds-english-heading`, `text-ds-myanmar-heading`, `text-ds-english-button`, `text-ds-english-button-large`, `text-ds-myanmar-button`, and `text-ds-myanmar-button-large`.

The global UI stack uses Roboto first with Noto Sans Myanmar as the fallback for Myanmar glyphs. For explicit Myanmar text, prefer the Myanmar family/size utilities or a language-aware selector so the 1px-smaller Myanmar size is applied rather than relying on glyph fallback alone. Component-level typography migration remains incremental. `src/components/ui/Button.tsx` uses the generated English/Button and English/Button Large text-style utilities, switching to the generated Myanmar/Button and Myanmar/Button Large utilities from the app language context (`LanguageContext` via `useTranslation()`) or an explicit `lang` prop, not from `document.documentElement.lang`. The Myanmar Button typography and its vertical trim are applied to a `<span>` wrapping the label so the flex `<button>` itself remains untrimmed. Shared field components read the same context and apply generated Myanmar typography; their label/help/error text uses the trimmed Myanmar utilities, while native `input`/`select`/`textarea` values are excluded from trim (`text-box: normal`). No padding or translate centering offsets are used.
