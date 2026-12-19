// Ungraded orientation using actual reference landmarks. Schematic space,
// gland and nerve markers never serve as correct tap targets.
export type LandmarkCase = {
  question: string;
  options: [string, string, string];
  answer: string;
  explanation: string;
  limit: string;
  source: string;
};

export const landmarkCases: Record<string, LandmarkCase> = {
  "guide-splanchnic": {
    question:
      "Which vertebra marks the usual lowest origin shown for the least thoracic splanchnic nerve?",
    options: ["FJ3154", "FJ3155", "FJ3156"],
    answer: "FJ3156",
    explanation:
      "T12 is the lowest thoracic vertebra. Compare this level with the higher origins of the greater and lesser splanchnic nerves. Root contributions vary.",
    limit: "The atlas lacks the target ganglia. Some illustrated routes cross adjacent tissues.",
    source: "https://www.ncbi.nlm.nih.gov/books/NBK560504/",
  },
  "guide-cardiac-plexus": {
    question: "Find the airway whose bifurcation lies immediately behind the deep cardiac plexus.",
    options: ["FJ2541", "FJ3411", "FJ2966"],
    answer: "FJ2541",
    explanation:
      "The trachea divides at the carina. The deep plexus lies between this division and the aortic arch.",
    limit: "The marker locates a region. Individual nerve connections are unresolved.",
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6687800/",
  },
  "guide-cardiac-conduction-nodes": {
    question: "Which vessel meets the right atrium beside the usual site of the sinoatrial node?",
    options: ["FJ2655", "FJ3645", "FJ2439"],
    answer: "FJ3645",
    explanation:
      "The superior vena cava enters the upper right atrium near the SA node. The coronary sinus opening lies lower, near the AV nodal region.",
    limit:
      "The independent SA node specimen overlaps the atrial blood pool when fitted. The markers only estimate location.",
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4711507/",
  },
  "guide-sinuses": {
    question: "Which chamber forms the anterior boundary of the oblique pericardial sinus?",
    options: ["FJ2966", "FJ3645", "FJ2438"],
    answer: "FJ2438",
    explanation:
      "The blind recess sits behind the left atrium. The transverse passage lies behind the ascending aorta and pulmonary trunk.",
    limit:
      "The source omits the serous reflections that separate these spaces. Their exact boundaries cannot be inferred from the sac alone.",
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11956854/",
  },
  "guide-mammary": {
    question: "Select the broad right chest muscle deep to the illustrated mammary tissue.",
    options: ["FJ3340", "FJ1464", "FJ3178"],
    answer: "FJ1464",
    explanation:
      "The sternocostal part of pectoralis major covers the rib cage beneath the breast. Use the sternum to orient the patient’s right side.",
    limit: "These markers do not measure gland volume or show individual ducts.",
    source: "https://www.ncbi.nlm.nih.gov/sites/books/NBK525991/",
  },
};
