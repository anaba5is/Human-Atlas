# Female 3D Human Anatomy: Deep Second-Wave Source Hunt

## Executive Verdict

After a deep second-wave search across academic repositories (Zenodo, Hugging Face, SimTK, Digital Commons @ DU, NIH 3D, Open Anatomy Browser, TCIA, OpenNeuro, Figshare, Dryad, OSF, MorphoSource), 3D artist platforms (Sketchfab, BlendSwap, Thingiverse, Printables), GitHub, and 2023-2026 medical AI segmentation literature, the honest global conclusion is:

1. **No single turnkey, open-licensed (CC0 / CC BY / MIT / Apache-2.0) complete whole-body Female 3D anatomical mesh atlas exists.** Every complete pre-built female whole-body dataset with named individual muscles from head to toe is proprietary or access-restricted.
2. **However, a genuine breakthrough local-pipeline path exists on the exact same Visible Human Female (VHF) specimen** already used by HuBMAP HRA Female, BoneHub (143 female bones, CC BY 4.0), and Andreassen 2023 (76 female lower-limb muscles). Specifically, the raw NLM VHF whole-body CT has been public domain (no license agreement required) since July 2019, and two newly verified permissive open-source CT muscle segmentors (**MuscleMap** under MIT License for both code and weights, and **Spine-Muscle-Segmenter** under Apache-2.0) can extract genuine female neck, shoulder, thorax, back, and abdominal muscles directly in VHF coordinate space.

---

## 1. Verified Open-Licensed Pre-Built Female 3D Downloads Found

These are newly identified or verified open-licensed resources beyond our first-wave inventory (HuBMAP HRA Female v1.10, BoneHub VHF 143 bones, Andreassen 2023 VHF 76 lower-limb muscles):

| Source | URL | License | What Structures It Adds | Specimen Coherence & Caveats |
| :--- | :--- | :--- | :--- | :--- |
| **NIH 3D `3DPX-017321`** (*Female Pelvis with Perineal Structures and Musculature*) | https://3d.nih.gov/ (search `3DPX-017321`) | **CC BY** | Female pelvis, perineal structures, and pelvic floor musculature. | Separate clinical female specimen (not VHF); requires registration to VHF pelvis. Note: companion `3DPX-014841` is **CC-BY-NC-SA** and must be excluded. |
| **MedShapeNet / MedShapeNet 2.0** | https://medshapenet.ikim.nrw/ and https://github.com/GLARKI/MedShapeNet2.0 | **Mixed per source** (CC BY 4.0 subsets exist) | Thousands of 3D medical meshes (organs, bones, coarse trunk/pelvic muscles from TotalSegmentator `total` and SAROS). | Multi-patient collection, not a coherent single female body; lacks individual upper-limb/shoulder/chest muscles. Must audit each shape's upstream license to stay strictly CC BY 4.0. |
| **Sketchfab Female Anatomy Studies** (`@ruslangadzhiev`, `@chera3d`, `@georgazaky108`) | https://sketchfab.com/ | **Varies / Must verify per model** | Artistic ZBrush/Blender female skeleton and musculature studies. | Artistic sculpts (not clinical medical imaging); often merged meshes rather than named individual anatomical muscles, and download/CC-BY status must be verified directly on each Sketchfab page before use. |

---

## 2. Promising Public-Domain & Open-Source Local Pipeline Paths

Because no open pre-built female upper-body musculature mesh exists, running permissive open-source segmentation models locally on public-domain or CC BY 4.0 female volumetric scans and converting masks to smooth Blender meshes (marching cubes + Taubin smoothing + decimation) is the strongest strictly genuine-female path.

### A. Public-Domain / CC BY 4.0 Female Source Scans

| Scan Dataset | URL | License | Modality & Resolution | Practical Notes |
| :--- | :--- | :--- | :--- | :--- |
| **NLM Visible Human Female (VHF) Whole-Body CT** | NLM Data Discovery: https://datadiscovery.nlm.nih.gov/Images/Visible-Human-Project/ux2j-9i9a/about_data <br> NCI IDC DICOM: https://portal.imaging.datacommons.cancer.gov/ (`NLM-Visible-Human-Project`) <br> DU Aligned CT: https://digitalcommons.du.edu/visiblehuman/1/ | **Public Domain / Open Terms** (NLM retired its license agreement in July 2019) | Head-to-toe axial CT, 1 mm slice spacing, 512x512, 12-bit. | **Gold-standard specimen coherence:** Exact same female subject and aligned CT space as BoneHub's 143 bones, Andreassen's 76 lower-limb muscles, and HuBMAP HRA Female. Caveat: 1995 cadaver positioning (arms at sides) and GE scanner scaling can degrade clinical-CT AI models, so local visual QA is mandatory. |
| **TotalSegmentator Open CT Dataset (Zenodo)** | https://zenodo.org/ (DOI `10.5281/zenodo.10047292`) | **CC BY 4.0** | 1,228 modern clinical CT volumes with `meta.csv` sex and age metadata. | Best fallback if VHF CT fails out-of-distribution on trunk/shoulders. Allows selecting a clean modern clinical female torso/whole-body CT. Requires rigid/non-rigid alignment to VHF skeleton if combined. |
| **SAROS Dataset (TCIA / UMEssen)** | https://github.com/UMEssen/saros-dataset | **CC BY 4.0** | ~440 female clinical torso/whole-body CT scans with body-composition annotations. | High-quality modern clinical female CT fallback under CC BY 4.0. |

### B. Permissive Open-Source AI Muscle Segmentors (Commercial-Safe Licenses)

| Tool | URL | License | Modality | Exact Muscle Coverage | Realistic Local Feasibility |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MuscleMap** (*McKay, Weber, Wesselink et al., Journal of Imaging, Oct 2024*, DOI `10.3390/jimaging10110262`) | https://github.com/MuscleMap/MuscleMap <br> Labels: https://musclemap.github.io/MuscleMap/user/labels.html | **MIT License** (both codebase AND Zenodo model weights) | **Contrast-agnostic MRI & CT** | **113 individual muscles and bones** (left/right distinct): **Neck** (trapezius, levator scapulae, etc.), **Shoulder** (deltoid, supraspinatus, infraspinatus, subscapularis), **Thorax** (rhomboid, etc.), **Abdomen/Trunk** (latissimus dorsi, erector spinae, thoracolumbar multifidus, psoas major, quadratus lumborum), plus pelvis, thigh, and lower leg. | **Top priority to test locally.** Auto-downloads MIT weights from Zenodo via `mm_segment` (Python CLI or 3D Slicer extension). Runs in 1-20 min on CPU or <1 min on GPU. Directly fills our missing female shoulder, neck, and back musculature on VHF CT. |
| **Spine-Muscle-Segmenter** (*Alkalay Lab*) | https://github.com/Spine-Biomechanics-Group-Alkalay-Lab/Spine-Muscle-Segmenter | **Apache-2.0** | **CT** | Thoracic/lumbar spine and trunk muscles: **rectus abdominis**, erector spinae, multifidus, psoas, quadratus lumborum. | **High feasibility.** Standard nnU-Net CT inference; adds **rectus abdominis** to complement MuscleMap on VHF CT. |
| **TheARMSLab Upper Limb Segmentor** | https://github.com/TheARMSLab/nnUNet_MRI_arm_muscles | **Apache-2.0** | **T1w MRI only** | 3 nnU-Net models: **19 individual forearm muscles** (brachioradialis, FCR, FCU, FDS, FDP, FPL, ECRL, ECRB, ECU, EDC, EDM, EIP, APL, EPB, EPL, pronator teres, pronator quadratus, supinator, anconeus) plus **shoulder & upper arm** (Model 3). | **Medium feasibility (needs T1w female arm MRI).** Cannot run directly on CT; requires locating an open CC0/CC-BY female upper-limb T1w MRI scan. |
| **MRSegmentator** (*Haeck/Hantz et al., Radiology AI 2024/2025*) | https://github.com/hhaentze/MRSegmentator | **Apache-2.0** | **MRI** | 40 core structures; coarse muscle groups only (iliopsoas, autochthonous back, gluteals, abdominal wall in body-comp task). | Low incremental value over MuscleMap + Spine-Muscle-Segmenter. |
| **VIBESegmentator** (*Graf et al.*) | https://github.com/robert-graf/VIBESegmentator | **Apache-2.0** | **VIBE MRI & CT** | 71 MRI / 72 CT classes; only ~10 coarse muscle compartments (gluteals, iliopsoas, autochthon, general muscle). | Low incremental value for named individual muscles. |

### C. What Remains Hard Even With This Local Pipeline
Even combining **Andreassen 2023 (76 lower-limb muscles)** + **MuscleMap (neck, shoulder, rhomboid, latissimus dorsi, paraspinal, psoas, QL)** + **Spine-Muscle-Segmenter (rectus abdominis)** + **NIH 3D `3DPX-017321` (pelvic floor)** on VHF, the following genuine female muscle groups still lack a permissive CT-only automated segmentor:
- **Anterior chest / pectoral girdle:** Pectoralis major, pectoralis minor, serratus anterior.
- **Lateral abdominal wall:** External oblique, internal oblique, transversus abdominis.
- **Upper arm & forearm (on CT):** Biceps brachii, triceps brachii, brachialis, coracobrachialis, and forearm flexors/extensors (open nnU-Net models exist for T1w MRI via TheARMSLab, not CT).
- **Head & facial musculature:** Masseter, temporalis, sternocleidomastoid, facial expression muscles.

*(Note: TotalSegmentator's `abdominal_muscles`, `thigh_shoulder_muscles`, and `headneck_muscles` cover several of these, but are gated behind a non-commercial license key.)*

---

## 3. Confirmed Dead Ends & Proprietary / Non-Commercial Traps

Do not spend further cycles pursuing these sources:

1. **University of Denver (`digitalcommons.du.edu/visiblehuman/`) & SimTK `3d-vh-geometry`:** Confirmed strictly **pelvis-to-ankle** (76 lower-limb muscles from iliacus to flexor digitorum). No shoulder, thorax, trunk, or upper-limb meshes were published.
2. **SimTK Framingham Heart Study (`fhs_mskk_models`, 125 women), `mobl-arms`, `femalemodel`:** OpenSim biomechanical models using **Hill-type line-of-action stick/fascicle actuators** and generic visualization bone STLs, NOT 3D volumetric muscle surface meshes.
3. **CADS (`murong-xu/CADS`, `mrmrx/CADS-dataset`, 167 CT classes, Nature Communications 2025/2026):** Codebase is Apache-2.0, **but pretrained model weights are CC BY-NC-SA 4.0 (non-commercial)**, dataset carries composite per-source licenses, AND its 167 classes do NOT include standalone shoulder, arm, or pectoral muscles.
4. **TotalSegmentator Extended Muscle Tasks (`abdominal_muscles`, `thigh_shoulder_muscles`, `headneck_muscles`, specialized MRI tasks):** Require a **non-commercial license key**. Only core `total` / `total_mr` are Apache-2.0.
5. **AutoPET / AutoPET III (TCIA / Grand Challenge):** Whole-body PET/CT scans including healthy controls, but licensed **CC BY-NC** (non-commercial).
6. **UK Biobank & NAKO (German National Cohort):** Tens of thousands of whole-body female Dixon MRIs, but strictly **not open-download**.
7. **Open Anatomy Project (`openanatomy.org/atlases/`):** Permissive 3D Slicer License, **but** MAL Thoracic Atlas is male, SPL Head & Neck is derived from MANIX, and no complete female whole-body or upper-limb musculature atlas is published.
8. **Chinese Visible Human (CVH-2 Female) / Virtual Chinese Human:** No open CC-BY downloads; restricted to institutional collaborations in China.
9. **Visible Korean on Zenodo:** Open Zenodo uploads are Male / Head datasets; Visible Korean Female whole-body meshes remain proprietary/restricted.
10. **Anatomage, 3D4Medical (Complete Anatomy), Visible Body, BioDigital:** Proprietary commercial platforms; no open mesh export or redistribution.
11. **NIH 3D `3DPX-014841` (Female Pelvis Bone Set):** Licensed **CC-BY-NC-SA** (non-commercial), and BoneHub VHF already provides a cleaner CC BY 4.0 female pelvis.

---

## 4. Recommended Next Concrete Experiment

Before scrapping or morphing anything, run a fast local feasibility test on the **Visible Human Female** specimen:
1. Pull the aligned public-domain **VHF CT** (from DU Digital Commons or NCI IDC DICOM -> NIfTI).
2. Run **MuscleMap (`mm_segment`, MIT)** and **Spine-Muscle-Segmenter (Apache-2.0)** locally on the VHF CT volume.
3. Convert the resulting NIfTI label masks (deltoid, supraspinatus, infraspinatus, subscapularis, trapezius, levator scapulae, rhomboid, latissimus dorsi, erector spinae, multifidus, psoas major, quadratus lumborum, rectus abdominis) to smoothed meshes and overlay them in Blender against **BoneHub's 143 VHF bones** and **Andreassen's 76 VHF lower-limb muscles**.
4. Inspect anatomical quality: if MuscleMap generalizes cleanly onto the 1995 VHF CT, we immediately gain genuine, same-specimen, MIT/Apache-2.0 female shoulder, neck, back, and core muscles with zero cross-sex morphing. If VHF CT contrast/arm positioning causes artifacts, run the exact same MIT/Apache-2.0 pipeline on a single clean modern female CT selected from **TotalSegmentator's CC BY 4.0 Zenodo dataset** (`meta.csv`) or **SAROS (CC BY 4.0)**.
