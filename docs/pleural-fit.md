# Left pleural fit measurement

Run `node scripts/measure-pleural-fit.mjs` from the repository root. The script assembles the shipped male reference, including phrenic overlays. It identifies the largest closed positive-x component of `ZA:pleura`, verifies that its welded edges each have two faces, and measures each left lung and left visceral pleura vertex to its nearest triangle. Coordinates are converted from atlas metres to millimetres. A generalized winding number with absolute value over 0.5 classifies a vertex as inside; positive signed distances are outside. A 2 mm synthetic cube tests an interior distance of −1 mm and an exterior distance of +2 mm. The selected shell has 678 triangles and a signed volume of approximately 1.498 L.

At the current assembled baseline:

| Surface or region | Outside / sampled vertices | Exterior distance p50 / p90 / p99 / max (mm) |
| --- | ---: | ---: |
| All left lung meshes | 1,338 / 4,865 | 4.74 / 11.94 / 22.51 / 26.68 |
| Upper lung anterior, y > 1300 and z > 0 mm | 92 / 516 | 1.80 / 4.32 / 8.09 / 8.12 |
| Left visceral pleura | 1,491 / 3,002 | 6.23 / 15.97 / 25.49 / 28.16 |
| Left posterior basal segment | 317 / 431 | 8.31 / 16.34 / 24.75 / 26.68 |
| Left medial basal segment | 123 / 281 | 5.62 / 15.60 / 23.11 / 25.68 |

Percentiles cover exterior vertices only, using the lower indexed observation; they are not area-weighted. Counts include repeated vertices at mesh seams and the separate hilar meshes. The largest left-lung distance occurs at approximately (52.34, 1219.40, −14.52) mm and the largest visceral-pleura distance at (58.56, 1218.33, −13.64) mm. The script prints the per-mesh distribution and maxima. It samples vertices, so triangle interiors can protrude farther.

The [older review packet](thorax-review-packet.md) reports approximately 8 mm for the **anterior** projection after refinement; this measurement gives 8.12 mm for that restricted region. The larger lower/posterior maxima above cover a different region and cannot be compared directly to that anterior figure. Its earlier statement of zero visceral vertices outside the parietal pleura does not describe this assembled baseline. The registered surfaces are different donors, and the fitted surfaces are unsuitable for volumetry or surgical planning.

## Scratch correction trial

A scratch-only smooth displacement pulled lung and visceral-pleura vertices in the negative z direction, with a maximum of 3 mm at (90.76, 1366.49, 22.27) mm and Gaussian width 25 mm. In the resulting fixture the measured anterior maximum fell from 8.12 to 6.44 mm, but the region had 513 sampled vertices rather than 516 because the region filter is applied after displacement. No triangle normal flipped in the trial; that alone does not establish topology or collision safety. The focused airway check found medial basal agreement fell from 102/141 to 101/141 (72.34% to 71.63%), exceeding its 0.5 percentage-point tolerance, so the trial was rejected. Whole-lung basal airway containment was unchanged. Clearance and surface-intersection checks were not performed; no safety conclusion follows from this trial.

For independent scratch geometry, `--fixture /path/to/file.json` accepts the same in-memory part overrides as `validate-lung-registration.mjs`: part IDs mapped to flat `pos` arrays in metres and flat triangle-index `idx` arrays. It writes no model files. These measurements establish geometric discrepancies, not anatomical ground truth or a clinically validated correction.
