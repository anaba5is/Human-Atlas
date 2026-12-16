# Geometry Detail Audit (Milestone 6)

This audit measures what simplification removed across Anatomy Studio's shipped male (`public/models/atlas.json`) and female (`public/models/atlas-female.json`) atlases, compares shipped meshes against available open-source high-resolution geometry on disk (`/tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend`), and documents the on-demand high-detail (HD) isolated-structure LOD built for Milestone 6.

Subdividing an already simplified mesh only smooths existing vertices and cannot recover lost anatomical branches, folds, or foramina. High-detail geometry must come from the un-decimated upstream source.

## 1. Whole-body simplification summary

| Atlas | Source dataset | Source triangles | Shipped triangles | Overall reduction | Simplification method |
| --- | --- | ---: | ---: | ---: | --- |
| Male (`atlas.json`) | BodyParts3D 4.0 (2,234 parts) | 6,681,030 | 2,288,268 | 2.92x | `meshoptimizer` quadric (`target = 22%`, min 32 tris, `maxRelError = 0.002`) |
| Male (`atlas.json`) | Fitted organs (`FIT:*`, 28 parts) | n/a | 22,449 | n/a | HuBMAP male lung surfaces + TotalSegmentator CT thyroid |
| Male (`atlas.json`) | Z-Anatomy CC BY-SA 4.0 (`ZA:*`, 80 parts) | 1,345,724 | 102,714 | 13.10x | Blender curve tessellation cap + COLLAPSE decimation |
| **Male total** | **2,342 parts (19 chunks)** | **8,026,754+** | **2,413,431** | **3.33x** | Mixed (base whole-body budget) |
| Female (`atlas-female.json`) | HRA Female v1.10 (964 native parts) | 7,786,935 | 2,307,566 | 3.37x | Vertex weld + `meshoptimizer` quadric (`target = 22%`, `maxRelError = 0.002`) |
| Female (`atlas-female.json`) | Borrowed bones (180) + donor leg muscles (76) + fitted organs (6) | n/a | 491,274 | n/a | Registered cross-donor / cross-sex supplements |
| **Female total** | **1,226 parts (16 chunks)** | **7,786,935+** | **2,798,840** | **2.78x** | Mixed (base whole-body budget) |

Note on Z-Anatomy source counts: in `Startup.blend`, nerves are authored as Blender `CURVE` objects with default `resolution_u = 12` and `bevel_resolution = 4` (16-sided tubes). Raw evaluated counts total 1,345,724 triangles across all 80 imported Z-Anatomy structures (432,912 thorax, 618,520 peripheral nerves, 294,292 abdomen). After pre-capping curve resolution to `resolution_u = 4, bevel_resolution = 1` prior to collapse decimation, the intermediate counts were ~115k (thorax) and 112,288 (nerves).

## 2. Shipped triangles by system

### Male (`public/models/atlas.json`, 2,342 parts)

| System | Parts | Shipped triangles | Vertices | Min tris | Max tris |
| --- | ---: | ---: | ---: | ---: | ---: |
| `muscular` | 410 | 672,820 | 686,242 | 182 | 26,534 |
| `skeletal` | 296 | 338,056 | 229,239 | 80 | 8,618 |
| `arterial` | 639 | 333,798 | 210,758 | 52 | 8,352 |
| `venous` | 404 | 303,350 | 177,681 | 74 | 8,538 |
| `nervous` | 189 | 260,642 | 153,921 | 58 | 10,754 |
| `sensory` | 45 | 109,348 | 81,874 | 248 | 11,788 |
| `respiratory` | 146 | 101,527 | 62,132 | 58 | 9,108 |
| `digestive` | 97 | 88,382 | 96,287 | 152 | 25,172 |
| `integumentary` | 5 | 60,362 | 49,849 | 1,134 | 44,744 |
| `connective` | 47 | 56,210 | 48,101 | 310 | 5,000 |
| `cardiac` | 23 | 50,988 | 30,210 | 314 | 8,236 |
| `lymphatic` | 18 | 18,706 | 9,886 | 168 | 2,600 |
| `endocrine` | 5 | 7,756 | 3,911 | 580 | 3,000 |
| `reproductive` | 12 | 6,386 | 4,439 | 76 | 1,328 |
| `urinary` | 6 | 5,100 | 2,896 | 224 | 1,512 |

### Female (`public/models/atlas-female.json`, 1,226 parts)

| System | Parts | Shipped triangles | Vertices | Min tris | Max tris |
| --- | ---: | ---: | ---: | ---: | ---: |
| `brain` | 283 | 478,235 | 239,303 | 8 | 23,336 |
| `digestive` | 86 | 476,816 | 242,974 | 44 | 162,563 |
| `donor-muscle` | 76 | 291,390 | 145,847 | 644 | 15,212 |
| `integumentary` | 20 | 254,534 | 128,996 | 202 | 82,172 |
| `sensory` | 46 | 173,283 | 89,261 | 182 | 12,014 |
| `borrowed` | 180 | 166,532 | 99,301 | 80 | 8,618 |
| `skeletal` | 65 | 142,524 | 71,737 | 26 | 6,514 |
| `connective` | 76 | 140,890 | 70,948 | 34 | 3,548 |
| `lymphatic` | 14 | 109,728 | 53,628 | 124 | 64,127 |
| `urinary` | 87 | 109,611 | 57,059 | 26 | 7,430 |
| `respiratory` | 70 | 109,282 | 57,581 | 224 | 23,271 |
| `nervous` | 33 | 76,307 | 40,958 | 2,131 | 4,248 |
| `arterial` | 53 | 56,647 | 29,719 | 220 | 6,280 |
| `venous` | 57 | 51,530 | 27,194 | 318 | 2,877 |
| `reproductive` | 38 | 44,962 | 23,662 | 120 | 6,476 |
| `pregnancy` | 8 | 41,433 | 20,830 | 2,234 | 16,626 |
| `muscular` | 17 | 40,257 | 21,140 | 321 | 15,074 |
| `cardiac` | 14 | 28,201 | 14,534 | 76 | 4,564 |
| `endocrine` | 3 | 6,678 | 3,347 | 1,828 | 3,000 |

## 3. Most heavily decimated structures

### A. Z-Anatomy imports (highest reduction ratios; source on disk in `Startup.blend`)

| Structure | Part ID | Group | Source tris | Base tris | Reduction | Geometry type |
| --- | --- | --- | ---: | ---: | ---: | --- |
| Greater omentum | `ZA:abd-greater-omentum` | abdomen | 77,968 | 2,400 | 32.49x | MESH (sculpted peritoneal folds) |
| Facial nerve (VII) (L/R each) | `ZA:nerve-facial-l/r` | nerves | 29,060 | 1,096 | 26.51x | CURVE (fine terminal branches) |
| Sympathetic trunk (L/R each) | `ZA:sympathetic-trunk-l/r` | thorax | 25,344 | 1,064 | 23.82x | CURVE |
| Intercostal nerves (L/R each) | `ZA:intercostal-nerves-l/r` | thorax | 51,552 | 2,236 | 23.06x | CURVE (11 segmental pairs) |
| Parietal pleura | `ZA:pleura` | thorax | 112,288 | 5,000 | 22.46x | MESH (costodiaphragmatic recesses) |
| Right vagus nerve | `ZA:vagus-r` | thorax | 45,924 | 2,064 | 22.25x | CURVE |
| Trigeminal nerve (V) (L/R each) | `ZA:nerve-trigeminal-l/r` | nerves | 56,580 | 2,644 | 21.40x | CURVE + MESH |
| Radial nerve (L/R each) | `ZA:nerve-radial-l/r` | nerves | 29,664 | 1,728 | 17.17x | CURVE |
| Mesocolon | `ZA:abd-mesocolon` | abdomen | 15,768 | 1,000 | 15.77x | MESH |
| Ulnar nerve (L/R each) | `ZA:nerve-ulnar-l/r` | nerves | 21,024 | 1,380 | 15.23x | CURVE |
| Median nerve (L/R each) | `ZA:nerve-median-l/r` | nerves | 22,752 | 1,548 | 14.70x | CURVE |
| Transversus abdominis (L/R each) | `ZA:abd-transversus-abdominis-l/r` | abdomen | 34,328 | 2,800 | 12.26x | MESH (aponeurotic contour) |
| Femoral nerve (L/R each) | `ZA:nerve-femoral-l/r` | nerves | 13,248 | 1,124 | 11.79x | CURVE |
| Left vagus nerve | `ZA:vagus-l` | thorax | 14,540 | 1,256 | 11.58x | CURVE |
| Internal abdominal oblique (L/R each) | `ZA:abd-internal-oblique-l/r` | abdomen | 28,869 | 2,600 | 11.10x | MESH |
| Brachial plexus (L/R each) | `ZA:nerve-brachial-plexus-l/r` | nerves | 8,352 | 860 | 9.71x | CURVE (roots, trunks, divisions) |
| Rectus abdominis (L/R each) | `ZA:abd-rectus-abdominis-l/r` | abdomen | 20,604 | 2,400 | 8.59x | MESH (tendinous intersections) |
| Lesser omentum | `ZA:abd-lesser-omentum` | abdomen | 4,760 | 748 | 6.36x | MESH |
| Sciatic nerve (L/R each) | `ZA:nerve-sciatic-l/r` | nerves | 4,896 | 840 | 5.83x | CURVE |

### B. BodyParts3D small vessels, nerves, and foramina-bearing bones

Because `scripts/optimize-anatomy.mjs` bounded quadric error to `0.002` of each individual mesh's bounding extent with a 22% target (minimum 32 triangles), loss is concentrated in two categories:

- **Small distal vessels and nerves**: Median triangle counts in BodyParts3D `arterial` (639 parts) and `venous` (404 parts) are 384 and 378 triangles respectively, with the 10th percentile at 176 and 170 triangles. The smallest distal branches drop to 52-102 triangles (for example, `FJ2993` lateral branch of right superior segmental artery: 52 tris, 13 mm extent; `FJ2882` left lateral basal segmental artery: 58 tris, 22 mm extent; `FJ3609` right internal iliac vein segment: 74 tris, 29 mm extent; `FJ1366` right posterior ethmoidal nerve: 194 tris, 8 mm extent). At close isolation zoom, cylindrical cross-sections facet into hexagonal or pentagonal prisms.
- **Foramina-bearing skull and pelvic bones**: Complex perforated bones retain moderate polygon budgets in the whole-body atlas (`FJ3199` ethmoid: 8,618 tris; `FJ3393` sacrum: 5,058 tris; `FJ3309` occipital bone: 4,912 tris; `FJ3394` sphenoid bone: 4,238 tris; `FJ3375`/`FJ3269` maxillae: 3,660 / 3,598 tris; `FJ3386`/`FJ3281` temporal bones: 2,906 / 2,828 tris). Because `maxRelError = 0.002` is relative to the whole bone extent (~120-160 mm for sphenoid/temporal/sacrum), the error bound is ~0.25-0.32 mm, which slightly chamfers small neurovascular canals and foramina (foramen ovale, spinosum, rotundum, carotid canal, internal acoustic meatus) when inspected up close.

## 4. Recoverability: on-disk vs upstream sources

| Source | Available on disk now? | What can be recovered immediately | What requires upstream download |
| --- | --- | --- | --- |
| Z-Anatomy (`Startup.blend`, CC BY-SA 4.0) | Yes (`/tmp/z-anatomy/extracted/Z-Anatomy/Startup.blend`, 293 MB) | Full-detail or lightly capped meshes for all 80 Z-Anatomy thorax, peripheral/cranial nerve, and abdominal wall/peritoneum structures (1.35M source tris) | None for these 80 structures |
| BodyParts3D 4.0 raw OBJ archive (CC BY 4.0) | No (only simplified `body-*.bin` chunks are in repo) | Nothing beyond current `body-*.bin` | Re-downloading the BodyParts3D 4.0 OBJ archive (`dbarchive.biosciencedbc.jp`) is required to build HD isolated LODs for sphenoid/temporal/sacrum foramina and distal arteries/veins |
| HRA Female v1.10 GLBs (CC BY 4.0) | No (only simplified `female-*.bin` chunks are in repo) | Nothing beyond current `female-*.bin` | Re-downloading HRA v1.10 GLBs (`humanatlas.io`) is required to build HD isolated LODs for female organs and brain regions |

## 5. Milestone 6 implementation: on-demand HD isolated-structure LOD

`scripts/build-hd-lod.py` extracts 25 high-impact Z-Anatomy structures from `Startup.blend` using the exact same landmark similarity transforms (`10-LM` for thorax/nerves, `scale = 0.96074`, RMS `3.83 mm`; `20-LM` for abdomen, `scale = 0.96194`, RMS `6.63 mm`) so every HD mesh aligns 1:1 with its base whole-body mesh with sub-millimeter silhouette precision.

- **Output**: `public/models/hd/index.json` + 25 individual gzip-compressed binary buffers (`public/models/hd/*.bin.gz`, `Float32` positions + `Int16` normals + `Uint16` indices).
- **Total optional size**: 2.21 MB gzipped across all 25 files (2.67 MB uncompressed; average ~90 KB gzipped per isolated structure). Zero bytes are downloaded during whole-body browsing.
- **Detail gain**: 46,748 base triangles -> 186,198 HD triangles across the 25 curated structures (**3.98x** overall, ranging from **2.5x** on `ZA:nerve-sciatic-r` to **6.4x** on `ZA:abd-lesser-omentum`).
- **Runtime behavior** (`app/scene.tsx` + `app/Explore.tsx`): When the user isolates a matching Male structure (up to 8 parts), `app/scene.tsx` lazily fetches `public/models/hd/index.json` once, fetches and decodes only the needed `.bin.gz` file(s), caches the `BufferGeometry` in memory, swaps the HD mesh in using the same material and shader pipeline while hiding the base part in the merged batch, and immediately restores the base mesh on exiting isolate so the whole-body polygon budget stays unchanged. The inspector (`app/Explore.tsx`) shows a muted `HD` indicator next to provenance while high-detail geometry is active.
