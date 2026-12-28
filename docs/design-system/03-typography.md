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

## Weight mapping

| Styles | Weight |
|---|---|
| Caption, Body Small, Body | 400 Regular |
| Title Small, Title | 500 Medium |
| Heading Small | 600 SemiBold |
| Heading Large, Display | 700 Bold |

Use only these four weights throughout the system unless a clear, approved need requires otherwise.

## Figma text styles — verified live state

The `03 — Typography` page contains 18 styles: nine English and nine Myanmar. The live Figma export on 2026-12-28 confirmed:

- All nine English styles use `Roboto` with the weight mapping above.
- All nine Myanmar styles use `Noto Sans Myanmar` with the weight mapping above.
- Myanmar sizes are exactly 1px smaller than the matching English sizes in the table above.
- All styles have 100% line height and 0 letter spacing.
- The earlier mismatch where Myanmar styles used `Myanmar Sans Pro` is resolved in the live file. Do not reintroduce that font.

The 18 text styles are exported into a separate generated artifact, `src/styles/typography.css`, and are not part of the 161-variable count. The snapshot is refreshed and regenerated using the workflow in `token-sync.md`.

## Vertical trim status

The Figma style descriptions mention `Vertical trim: CAP_HEIGHT (top and bottom)`. That is descriptive metadata only in the exported text-style data: no verified vertical-trim property was available in the exported style fields, and the CSS implementation does not apply or claim vertical trim. Do not claim it is implemented unless it is verified and tested separately.

## CSS implementation

`npm run tokens:sync` generates `src/styles/typography.css` from the live Figma text-style metadata (via the machine-generated Figma export). It defines:

- `--font-family-english: "Roboto";`
- `--font-family-myanmar: "Noto Sans Myanmar";`
- `--font-family-ui: var(--font-family-english), var(--font-family-myanmar), Arial, sans-serif;`
- Per-style custom properties for family, size, weight, line height, and letter spacing for all 18 styles, e.g. `--typography-english-body-font-size` and `--typography-myanmar-body-font-size`.

`src/index.css` imports the generated token and typography stylesheets and sets the global font stack to `var(--font-family-ui)`. `index.html` loads both font families from the confirmed Google Fonts URL for weights 400–700. These fonts are hosted externally, not bundled in the repository; an offline or network-restricted deployment needs a self-hosted font decision.

Tailwind CSS v3 maps the generated typography metadata to namespaced utilities without redefining default scales:

- Families: `font-ds-ui`, `font-ds-english`, `font-ds-myanmar`.
- Weights: `font-ds-regular`, `font-ds-medium`, `font-ds-semibold`, `font-ds-bold`.
- Style sizes with matching line height and letter spacing: for example `text-ds-english-body`, `text-ds-myanmar-body`, `text-ds-english-heading`, `text-ds-myanmar-heading`.

The global UI stack uses Roboto first with Noto Sans Myanmar as the fallback for Myanmar glyphs. For explicit Myanmar text, prefer the Myanmar family/size utilities or a language-aware selector so the 1px-smaller Myanmar size is applied rather than relying on glyph fallback alone. Component-level typography migration is incremental and was not broadly performed in this task.
