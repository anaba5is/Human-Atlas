# Supplemental organ geometry

The explorer loads supplemental organs with each reference body. Choose **Native only** in Systems to inspect the original structures. The source field identifies fitted meshes. The guided labs use their original selections and answer keys.

| View | Source | Adaptation |
| --- | --- | --- |
| Male lungs | [HuBMAP, 3D Reference Organ for Lung, Male v1.4](https://doi.org/10.48539/HBM532.KLZD.394) | 27 surfaces grouped into two lungs and five lobes. The original BodyParts3D bronchial and vascular trees are available under **Branches**. |
| Male thyroid | [TotalSegmentator CT Lite](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite) | Case s1045, mask 17, aligned to the BodyParts3D upper airway. |
| Female stomach, esophagus, adrenals and thyroid | Same dataset, case s1159 | Masks 6, 15, 8, 9 and 17. Registration uses the HRA gastric impression, duodenum, kidneys, spine and airway as landmarks. |
| Female diaphragm | HRA female organs and registered female stomach | Approximate dome between thoracic and abdominal organ surfaces. Openings are illustrative. No crura, central tendon or exact insertions. |
| Female brachiocephalic veins | TotalSegmentator CT Lite s1159 | Labels 59 and 60 aligned with the female superior vena cava and shoulder girdle. |
| Female costal cartilage | BoneHub and HRA female landmarks | Computed arches between the rib cage and sternum. |

The individual sources represent different people, poses and breathing states. The overlay is intended for spatial orientation. Surface contact, alignment of small branches, the shape of a hollow organ and local separation between adjacent organs are approximate. In **Both**, some native branches can extend through the fitted lung. Use the separate layers to inspect each source. Avoid deriving measurements or clinical decisions from this composite.

## Regeneration

The prepared models are included in the repository. Regeneration starts with the two base manifests and their original buffers in `public/models`. The builder replaces its own `FIT:` records on repeat runs. Keep the donor inputs outside the public site. The scripts use label masks, without patient scans.

```sh
mkdir -p /tmp/atlas-organs
curl -fL https://cdn.humanatlas.io/digital-objects/ref-organ/lung-male/v1.4/assets/3d-vh-m-lung.glb -o /tmp/atlas-organs/lungs.glb
python3 scripts/fetch-atlas-mask.py s1159 f /tmp/atlas-organs
python3 scripts/fetch-atlas-mask.py s1045 m /tmp/atlas-organs
uv run scripts/build-organ-overlays.py /tmp/atlas-organs/lungs.glb /tmp/atlas-organs/s1159.nii.gz /tmp/atlas-organs/s1045.nii.gz
uv run scripts/import-female-diaphragm.py --apply
uv run scripts/import-female-veins.py /tmp/atlas-organs/s1159.nii.gz /tmp/atlas-organs/veins --apply
npm run plates -- female-heart male-lungs male-thorax female-thorax male-stomach female-stomach male-neck female-neck male-abdomen female-abdomen male-pelvis
npm test
npm run build
node scripts/validate-discovery.mjs --exhaustive
```

The mask downloader verifies the source metadata and ZIP checksums. The builder verifies the SHA-256 digests of all three inputs. It extracts surfaces from smoothed 1.5 mm labels, removes small disconnected fragments, simplifies the triangles, maps them into the atlas coordinates and adjusts for neighboring surfaces using an approximate distance field. The thyroid fit retains the two large female lobes. The HRA lung import keeps the published surface topology. Its intrapulmonary airway meshes are omitted to avoid duplicating BodyParts3D structures.

The tests check bounds, skin containment, selected junctions, search names, left and right movement, regional membership and compatibility with existing labs. These checks cannot establish anatomical accuracy. For source licenses and required credit see [Attribution](../public/ATTRIBUTION.md#fitted-organ-surfaces).
