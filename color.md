# Obzidian Labs — Brand Colors

Colors used across the **W · Chip Z** logo set (`Exports/`). Use these values in code so the website matches the logos exactly.

## Palette

| Name | Role | HEX | RGB | HSL |
|---|---|---|---|---|
| **Obzidian Orange** | Primary brand color: chip icon, the "z", orange backgrounds | `#D97757` | `rgb(217, 119, 87)` | `hsl(15, 63%, 60%)` |
| **White** | Text and icon on orange or black, light backgrounds | `#FFFFFF` | `rgb(255, 255, 255)` | `hsl(0, 0%, 100%)` |
| Ink (near-black) | "Obzidian LABS" text, black backgrounds | `#141413` | `rgb(20, 20, 19)` | `hsl(60, 3%, 8%)` |
| Muted grey | Tagline on light backgrounds | `#5E5D59` | `rgb(94, 93, 89)` | `hsl(48, 3%, 36%)` |
| Border | Thin outline on white elements | `#E4E1DA` | `rgb(228, 225, 218)` | `hsl(42, 16%, 88%)` |
| Tagline on dark | Tagline on black backgrounds | `rgba(255, 255, 255, 0.78)` | — | — |

## Color pairings used in the logos

| Background | Icon | "Obzidian" / "LABS" | The "z" | Tagline |
|---|---|---|---|---|
| White / light | Orange | Ink | Orange | Muted grey |
| Orange | White | White | White | White |
| Black (Ink) | Orange | White | Orange | White at 78% |

## CSS variables

```css
:root {
  --obz-orange: #D97757;
  --obz-white:  #FFFFFF;
  --obz-ink:    #141413;
  --obz-muted:  #5E5D59;
  --obz-border: #E4E1DA;
  --obz-tagline-on-dark: rgba(255, 255, 255, 0.78);
}
```

## Tailwind (`tailwind.config.js`)

```js
theme: {
  extend: {
    colors: {
      obz: {
        orange: '#D97757',
        white:  '#FFFFFF',
        ink:    '#141413',
        muted:  '#5E5D59',
        border: '#E4E1DA',
      },
    },
  },
}
```

## Typography

| Use | Font | Weights |
|---|---|---|
| "Obzidian" wordmark | Space Grotesk | 600, letter-spacing `-0.02em` |
| "LABS" | Space Grotesk | 500, letter-spacing `0.5em` |
| Tagline: *Forging AI into everyday work.* | Inter | 400 |

```css
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400&display=swap');
```

## Note

The W · Chip Z template also lists three alternative oranges: `#E07A4F`, `#CC6B47` and `#F08A4B`. The exported logos use only **`#D97757`**, so use that value to match them.
