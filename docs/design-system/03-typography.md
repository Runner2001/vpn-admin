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

## Figma text styles — current state

The `03 — Typography` page contains 18 styles: nine English and nine Myanmar.

- English styles were created with Roboto and the weight mapping above.
- All styles currently have 100% line height and 0 letter spacing.
- Myanmar styles currently use **Myanmar Sans Pro Regular**, not Noto Sans Myanmar.
- Their sizes already follow the Myanmar scale in the table above.
- The style descriptions mention the requested vertical trim, but vertical trim has not been verified as applied.

## Required correction

Before treating typography as complete:

1. Refresh/reopen the Figma file and editing session after ensuring Noto Sans Myanmar is installed and available.
2. Inspect the exact font family and styles exposed by Figma's available-font list. Do not guess the font's internal family/style name.
3. Update the existing nine Myanmar text styles in place to Noto Sans Myanmar. Do not create duplicate styles.
4. Preserve the nine Myanmar font sizes, 100% line height, and 0 letter spacing.
5. Leave all nine English Roboto styles unchanged.
6. Verify the resulting style properties one by one.
7. Test actual Myanmar sample text in Figma. Confirm glyph shaping, line wrapping, and visual alignment.
8. Investigate whether Figma supports the requested top-and-bottom vertical trim on the relevant text nodes or styles. If it cannot be applied to a text style, document the limitation and the implementation strategy. Do not claim it is applied merely because it appears in a style description.

## CSS implementation guidance

When foundations are approved, load Roboto and Noto Sans Myanmar explicitly and define separate language-aware font stacks. Avoid relying on a font family name that is not actually loaded.

Example direction only (verify the actual font-loading method and asset availability before implementation):

```css
:root {
  --font-family-english: "Roboto", sans-serif;
  --font-family-myanmar: "Noto Sans Myanmar", sans-serif;
}
```

Use language-aware selectors or explicit typography utilities/components so Myanmar text receives the Myanmar family and its corresponding 1px-smaller sizes. Do not globally force every text node to one font if both languages appear in the same interface.
