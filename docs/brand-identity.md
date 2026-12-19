# Anatomy Studio Brand Identity

Anatomy Studio is a precision scientific instrument for interactive 3D human anatomy and preclinical gross anatomy study. The visual system stays quiet so anatomical geometry, sectional planes, and clinical reference data carry the foreground.

## Design Direction

- **Precision instrument over decorative ornament:** Surfaces, controls, and marks follow the restraint of modern technical tools (Geist, Linear, Radix, Apple translucent glass, Porsche Design System).
- **Direct entry into the 3D stage:** No splash gates, marketing overlays, or modal hurdles before the interactive canvas.
- **No figurative or classical motifs:** Avoid marble busts, statues, ornate crests, heavy gradients, or loud colored callout banners.

## Before adding a viewer or study control

Start with the existing viewer and a real lab. Check the first screen at 1280 × 720 and at a narrow phone width in both themes.

- Keep the anatomy visible. Use compact controls over the canvas and solid reading surfaces for longer explanations. Reuse the existing theme variables for selected states, dividers and text.
- Show progress once. Put the current task before optional objectives. Keep the structure and the action in view when instructions wrap.
- Name the action in the label. “Trace the left coronary artery” gives the learner a starting point. Remove generic encouragement and repeated instructions. Use “Select” for actions shared by mouse and touch.
- Keep uncertainty visible beside the affected structure. Preserve distinctions between estimated courses, diagrams and measured anatomy when shortening copy.
- Check keyboard focus, touch access and the route back to the previous view. Confirm the learner can reach every control when the panel scrolls.

## Color Tokens

| Role | Light | Dark | Usage |
| --- | --- | --- | --- |
| Ground | `#f7f6f2` (`--paper: #f8f8f6`) | `#161818` | App canvas, browser theme color |
| Surface | `#ffffff` (`--panel: rgba(255,255,255,0.84)`) | `#1d2020` | Floating glass controls and inspectors |
| Primary Ink | `#171615` (`--ink: #171918`) | `#f3f4f2` | Wordmark, headings, primary labels |
| Muted Ink | `#6c716e` | `#939a96` | Secondary metadata and keyboard hints |
| Hairline Rule | `rgba(17, 20, 18, 0.085)` | `rgba(240, 244, 242, 0.09)` | `1px` dividers and panel borders |
| Clinical Accent | `#ac4936` (`--accent: #9c3e2e`) | `#ffa691` (`#e07b67` favicon) | Brand mark, active clinical emphasis |

## Typography

- **UI Sans:** `Geist Variable`, `system-ui`, `sans-serif` for controls, navigation, and dense clinical tables.
- **Editorial Serif:** `Newsreader Variable`, `Georgia`, `serif` reserved sparingly for the `Anatomy Studio` wordmark (`580`, tight tracking `-0.055em`) and course headers.
- **Monospace / Tabular:** `ui-monospace` with `font-variant-numeric: tabular-nums` for layer counts, slice coordinates, FMA IDs, and practical scores.

## Brand Marks

All mark candidates are built on a strict `24x24` geometric grid with uniform stroke weight (`1.6` to `1.75`), rounded terminals, and zero gradients. They render crisply from `16px` favicons to `22px` header marks.

| File | Variant | Concept | Status |
| --- | --- | --- | --- |
| [mark-section.svg](brand-marks/mark-section.svg) | `section` | Axial cross-section contour with sagittal meridian and central focal datum | Default active (`public/favicon.svg`, `app/BrandMark.tsx`) |
| [mark-axis.svg](brand-marks/mark-axis.svg) | `axis` | Orthogonal anatomical planes inside an open precision reticle frame | Alternate candidate |
| [mark-rib.svg](brand-marks/mark-rib.svg) | `rib` | Geometric thoracic costal arcs flanking a central sternal meridian | Alternate candidate |

### Swapping the Active Mark

1. In `app/BrandMark.tsx`, change the default `variant` prop from `'section'` to `'axis'` or `'rib'`.
2. Copy the matching geometry from `docs/brand-marks/mark-<variant>.svg` into `public/favicon.svg` (keeping the light/dark `<style>` color block).
