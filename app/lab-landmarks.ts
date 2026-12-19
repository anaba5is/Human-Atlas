import type { MedicalCard } from "./medical-notes.ts";

const tma = (title: string, path: string) => ({
  title: "TeachMeAnatomy · " + title,
  url: "https://teachmeanatomy.info/" + path + "/",
});
const back = tma("Intrinsic back muscles", "back/muscles/intrinsic");
const suboccipital = {
  innervation: "Suboccipital nerve, the posterior ramus of C1.",
  reading: tma("Suboccipital muscles", "neck/muscles/suboccipital"),
};
const coronary = tma("Coronary vessels", "thorax/organs/heart/heart-vasculature");
const third = tma("Oculomotor nerve", "head/cranial-nerves/oculomotor");

export const labLandmarks: Record<string, MedicalCard> = {
  "splenius capitis": {
    summary:
      "Working alone, splenius capitis turns and tilts the head toward its own side. The two muscles together extend the head.",
    attachments:
      "From the lower nuchal ligament and lower cervical and upper thoracic spines to the mastoid process and lateral superior nuchal line.",
    innervation: "Posterior rami of cervical spinal nerves.",
    explore: "Compare the direction of its fibers with the deeper semispinalis capitis.",
    reading: back,
  },
  "semispinalis capitis": {
    summary:
      "Extends the head bilaterally and helps rotate it toward the opposite side when acting alone.",
    attachments:
      "Ascends from the lower cervical articular and upper thoracic transverse processes to the occipital bone between the nuchal lines.",
    innervation: "Posterior rami of cervical spinal nerves.",
    clinical: "The greater occipital nerve passes through this muscle on the way to the scalp.",
    reading: back,
  },
  "rectus capitis posterior major": {
    ...suboccipital,
    summary:
      "Extends the head and turns it toward the same side. It forms the superomedial side of the suboccipital triangle.",
    attachments: "Spinous process of C2 to the lateral part of the inferior nuchal line.",
    explore: "Find the C2 spine shared with the inferior oblique muscle.",
  },
  "rectus capitis posterior minor": {
    ...suboccipital,
    summary:
      "Helps extend the head at the atlanto-occipital joint. It lies medial to the larger posterior rectus.",
    attachments: "Posterior tubercle of C1 to the medial part of the inferior nuchal line.",
    explore: "Compare its short span from the atlas with the major muscle arising from the axis.",
  },
  "obliquus capitis superior": {
    ...suboccipital,
    summary:
      "Extends and tilts the head toward the same side. It forms the superolateral side of the suboccipital triangle.",
    attachments: "Transverse process of C1 to the occipital bone between the nuchal lines.",
    explore: "Trace the muscle up from the atlas toward the lateral occiput.",
  },
  "obliquus capitis inferior": {
    ...suboccipital,
    summary:
      "Turns the atlas and head toward the same side at the atlanto-axial joint. It forms the lower side of the suboccipital triangle.",
    attachments:
      "Spinous process of C2 to the transverse process of C1. Both attachments are vertebral.",
    clinical: "The greater occipital nerve curves around its inferior border.",
  },
  "adductor brevis": {
    summary:
      "Adducts the thigh and assists hip flexion. The two divisions of the obturator nerve usually pass on opposite faces of this muscle.",
    attachments:
      "Body and inferior ramus of the pubis to the pectineal line and proximal linea aspera of the femur.",
    innervation: "Obturator nerve, L2–L4.",
    reading: tma("Adductor brevis", "encyclopaedia/a/adductor-brevis"),
  },
  "extensor hallucis longus": {
    summary:
      "Extends the great toe and assists ankle dorsiflexion. Follow its tendon across the front of the ankle to the distal phalanx.",
    innervation: "Deep fibular nerve, predominantly L5.",
    clinical:
      "Weak great-toe extension can accompany an L5 root lesion or deep fibular nerve injury.",
    reading: tma("Extensor hallucis longus", "encyclopaedia/e/extensor-hallucis-longus"),
  },
  "flexor hallucis longus": {
    summary:
      "Flexes the great toe and helps push the foot off the ground. Its tendon passes behind the medial malleolus to the distal phalanx.",
    innervation: "Tibial nerve.",
    explore: "Trace the tendon from the posterior fibula to the medial side of the foot.",
    reading: tma("Flexor hallucis longus", "encyclopaedia/f/flexor-hallucis-longus"),
  },
  "diagonal branch of anterior descending branch of left coronary artery": {
    summary:
      "Leaves the anterior interventricular artery and crosses the front of the left ventricle toward the anterolateral wall.",
    explore: "Compare these surface branches with the septal branches directed into the heart.",
    reading: coronary,
  },
  "septal branch of anterior interventricular artery": {
    summary:
      "A septal perforator turns inward from the LAD to supply the anterior interventricular septum.",
    clinical: "Loss of flow here can affect conduction tissue within the septum.",
    reading: coronary,
  },
  "marginal branch of right coronary artery": {
    summary:
      "Runs toward the apex along the acute margin of the heart and supplies the right ventricular wall.",
    explore:
      "Compare its route along the margin with the posterior interventricular artery in the groove.",
    reading: coronary,
  },
  "great cardiac vein": {
    summary:
      "Collects blood from the front of the heart, ascends with the LAD, then turns into the left atrioventricular groove toward the coronary sinus.",
    reading: coronary,
  },
  "anterior interventricular vein": {
    summary:
      "The anterior interventricular portion of the great cardiac vein runs beside the LAD. Venous blood flows up the groove away from the apex.",
    reading: coronary,
  },
  "middle cardiac vein": {
    summary:
      "Returns blood from the posterior interventricular groove to the coronary sinus alongside the posterior interventricular artery.",
    reading: coronary,
  },
  "inferior epigastric vein": {
    summary:
      "Accompanies the inferior epigastric artery on the deep surface of the anterior abdominal wall and drains toward the external iliac vein.",
    reading: {
      title: "Complete Anatomy · Inferior epigastric vein",
      url: "https://www.elsevier.com/resources/anatomy/cardiovascular-system/veins/inferior-epigastric-vein/17597",
    },
  },
  "thyrohyoid membrane": {
    summary:
      "Suspends the thyroid cartilage from the hyoid bone. The internal laryngeal nerve and superior laryngeal vessels pierce it laterally.",
    explore:
      "Find the space between the greater horn of the hyoid and the upper edge of the thyroid cartilage.",
    reading: tma("Laryngeal membranes", "neck/viscera/larynx/ligaments-folds"),
  },
  "superior branch of oculomotor nerve": {
    summary:
      "The superior division of CN III supplies superior rectus and levator palpebrae superioris.",
    clinical: "A lesion here can cause ptosis with weak elevation of the abducted eye.",
    reading: third,
  },
  "inferior branch of oculomotor nerve": {
    summary:
      "The inferior division of CN III supplies medial rectus, inferior rectus and inferior oblique. It carries parasympathetic fibers toward the ciliary ganglion.",
    reading: third,
  },
};
