# Male reference quality checks

The catalog retains 2,420 male mesh records. The viewer presents 2,415 distinct surfaces. Five pairs share identical coordinates, normals, face indices and anatomical memberships. Displaying both copies made a hidden or moved part appear to remain in place. Search still accepts both identifiers.

| Retained | Equivalent ID | Structure |
| --- | --- | --- |
| FJ1846 | FJ2013 | Celiac artery |
| FJ1916 | FJ2386 | Caudate lobe branch of right hepatic artery |
| FJ1924 | FJ2394 | Right lobe branch of right hepatic artery |
| FJ2769 | FJ2440 | Cricoid cartilage |
| FJ2772 | FJ3201 | Hyoid bone |

## Source labels and layers

The atlas uses positive X for the patient's left. The [laterality checks](../scripts/validate-male-laterality.mjs) verify side against individual vertices for four pairs where the original names and FMA memberships were reversed. The corrected pairs are flexor pollicis brevis, brachium of the superior colliculus, middle pharyngeal constrictor and ascending lumbar vein. FJ2190 lies above the left knee despite a right fibular vein label. It remains selectable as a left thigh vessel of uncertain identity. Its exact identity requires review.

The system controls now place both tensor fasciae latae muscles in Muscles, wrist flexor retinacula in Connective tissue, lacrimal bones in Skeleton and cerebral choroid plexuses in Nervous system. See [tensor fasciae latae](https://www.ncbi.nlm.nih.gov/books/NBK499870/), [wrist retinaculum](https://www.ncbi.nlm.nih.gov/books/NBK545198/) and [choroid plexus](https://www.ncbi.nlm.nih.gov/books/NBK538156/).

## Geometry in the viewer

The [source audit](anatomy-audit.md) measures the source catalog with the three separately stored thoracic reconstructions assembled into it. The development server, Pages build and offline preview use a separate prepared copy. A raw audit count therefore need not equal a displayed count.

- [Geometry preparation](../scripts/repair-male.mjs) removes 38 faces with mathematically zero area. Small triangles with nonzero area remain, including faces that collapse only at the audit's 0.01 mm rounding precision. It refreshes 18 stale bounds and assigns four disconnected choroid faces and 14 cornea faces to the matching side. The verifier checks retained triangles and normals against the source.
- [Foot registration](../scripts/fit-male-foot-nerves.mjs) uses 26 bone landmarks on each foot, with a smooth transition below the calf. It adjusts the tibial, superficial fibular and deep fibular nerve meshes bilaterally and their three available high-detail equivalents. The left superficial fibular tip receives up to 0.4 mm of additional medial adjustment. Both dermal boundaries are tested. The original Z-Anatomy thorax alignment remains above the transition.
- The [lesson packer](../scripts/pack-lessons.mjs) reads the corrected build before extracting the smaller study bundles. The final verifier compares study indices against those same prepared meshes.
- The [explorer checks](../scripts/validate-explorer.mjs) exercise guide transitions, duplicate handling, saved selections, links, comparison framing and navigation to related labs.

Axial CT uses separate reference scans. Image boxes describe approximate model bounds at the displayed slice height. Off-image selections and diagram markers do not generate boxes. The reference pauses during spread or manual displacement and resumes in the assembled pose. A selected structure can also be inspected in isolation.

The geometry checks establish internal consistency only. The seven remaining thoracic gaps, variant anatomy and exact tissue contacts still require independent anatomical evidence. The inspector estimates spatial relationships from visible reference bounds. It does not measure contact or recalculate anatomy from a learner's dissection.
