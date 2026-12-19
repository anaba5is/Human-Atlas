import type { Practical, PracticalQuestion } from "../practicals.ts";

const bp = (...ids: number[]) => ids.map((id) => "FJ" + id);
function choice(
  prompt: string,
  only: string[],
  options: string[],
  correctIndex: number,
  explanation: string,
  angle = 0,
): PracticalQuestion {
  return { prompt, only, options, correctIndex, answer: options[correctIndex], explanation, angle };
}

const lad = bp(2631);
const diagonals = bp(2633, 2634, 2635, 2636, 2637, 2638, 2639, 2640, 2642, 2648);
const circumflex = bp(2649, 2650, 2651, 2652, 2653, 2654);
const rca = bp(2723);
const posterior = bp(2692, 2693, 2694, 2695, 2696, 2697, 2698, 2699, 2700);
const marginal = bp(2667, 2668, 2672, 2674, 2675);
const trunks = [...bp(2737), ...lad, ...circumflex, ...rca];
const sinus = bp(2655);
const veins = [
  ...sinus,
  ...bp(
    2656,
    2657,
    2678,
    2679,
    2680,
    2681,
    2682,
    2683,
    2684,
    2685,
    2686,
    2687,
    2688,
    2689,
    2690,
    2691,
  ),
];

export const maleCoronary: Practical = {
  id: "male-coronary-circulation",
  title: "Coronary branches and dominance",
  region: "Thorax",
  minutes: 10,
  sex: "male",
  summary:
    "Trace the coronary tree from its two trunks to the septum, then follow venous return across the posterior heart.",
  objectives: [
    "Distinguish anterior interventricular, circumflex and right coronary courses.",
    "Infer dominance from the origin of the posterior interventricular artery.",
    "Predict the territory downstream of a proximal lesion and locate the coronary sinus.",
  ],
  steps: [
    {
      title: "Find two origins",
      only: trunks,
      highlight: bp(2737),
      angle: 30,
      text: "Both coronary arteries arise from the aortic root, hidden here. Find the short left main trunk where the anterior interventricular artery and circumflex diverge.",
      cue: "Rotate until the two daughters separate in profile. Trace each back to the same fork.",
    },
    {
      title: "Separate diagonal and septal supply",
      only: [...trunks, ...diagonals, ...bp(2732, 2733, 2734)],
      highlight: lad,
      text: "The left anterior descending artery (LAD) runs toward the apex. Its diagonals spread over the left ventricular wall. Septal perforators turn inward to supply the anterior two thirds of the septum.",
      clinical:
        "A proximal LAD occlusion can compromise both the anterior wall and septal conduction tissue.",
    },
    {
      title: "Round the left border",
      only: [...trunks, ...diagonals],
      highlight: circumflex,
      angle: 95,
      text: "Follow the circumflex in the left atrioventricular groove. Compare its transverse course with the apical direction of the LAD.",
      cue: "Return to the fork and predict which branch can supply the lateral left ventricle.",
    },
    {
      title: "Determine dominance",
      only: [...trunks, ...marginal, ...posterior],
      highlight: posterior,
      angle: 170,
      text: "Trace the posterior interventricular artery (PDA) back to the right coronary artery here. This defines right dominance. In left dominance the PDA arises from the circumflex.",
      cue: "Follow a marginal branch instead. Notice where it leaves the route to the posterior groove.",
    },
    {
      title: "Recover the venous route",
      only: [...veins, ...posterior],
      highlight: sinus,
      angle: 180,
      text: "The middle cardiac vein accompanies the PDA. It joins the coronary sinus in the posterior atrioventricular groove. The sinus empties into the right atrium.",
      clinical:
        "A catheter advanced from the right atrium into the sinus can reach tributaries on the left ventricular surface.",
    },
  ],
  questions: [
    {
      prompt:
        "An anterior infarct extends into the anterior septum. Select the main arterial trunk that gives off the involved septal perforators.",
      only: trunks,
      correctIds: lad,
      focus: bp(2737),
      angle: 25,
      answer: "Anterior interventricular artery",
      explanation:
        "The LAD descends in the anterior interventricular groove and supplies the anterior septum through perforators.",
    },
    {
      prompt:
        "In this right-dominant heart, select the proximal trunk whose occlusion threatens both the right marginal branches and the PDA.",
      only: [...trunks, ...marginal, ...bp(2671)],
      correctIds: rca,
      focus: bp(2671),
      angle: 0,
      answer: "Right coronary artery",
      explanation:
        "The RCA travels in the right atrioventricular groove before supplying the posterior interventricular branch in this pattern.",
    },
    {
      prompt:
        "A pacing lead enters the right atrium and is directed toward a cardiac vein. Select the broad posterior venous channel it enters first.",
      only: [...veins, ...posterior],
      correctIds: sinus,
      focus: sinus,
      angle: 180,
      answer: "Coronary sinus",
      explanation:
        "The coronary sinus receives the great and middle cardiac veins and opens into the right atrium.",
    },
    choice(
      "Angiography shows a patent LAD but an occlusion in the left atrioventricular groove just beyond the left main bifurcation. Which region is most directly threatened?",
      trunks,
      [
        "Right ventricular free wall",
        "Lateral left ventricular wall",
        "Anterior interventricular septum",
        "Right atrial appendage",
      ],
      1,
      "The circumflex runs in that groove and gives off branches to the lateral left ventricle.",
      75,
    ),
    choice(
      "In another patient the PDA arises from the circumflex. Which observation establishes left dominance?",
      [...trunks, ...posterior],
      [
        "A large left ventricle",
        "A long LAD",
        "The origin of the PDA",
        "The caliber of the coronary sinus",
      ],
      2,
      "Dominance follows the source of the posterior interventricular artery, independent of chamber size.",
      180,
    ),
  ],
  sources: [
    {
      title: "TeachMeAnatomy · Coronary arteries and veins",
      url: "https://teachmeanatomy.info/thorax/organs/heart/heart-%20vasculature/",
    },
  ],
};

const horizontal = bp(1304, 1308);
const vertical = bp(1323, 1295);
const obliques = bp(1322, 1294);
const movers = [...horizontal, ...vertical, ...obliques];
const pulley = bp(1329);
const orbit = [...movers, ...pulley, ...bp(1331)];

export const maleOrbital: Practical = {
  id: "male-orbital-motility",
  title: "Left orbit and gaze palsies",
  region: "Head and neck",
  minutes: 10,
  sex: "male",
  summary:
    "Follow the superior oblique through its pulley and use gaze direction to localize diplopia to a muscle or cranial nerve.",
  objectives: [
    "Orient the left orbit using the superomedial trochlea.",
    "Separate vertical rectus and oblique actions by changing the horizontal starting position.",
    "Distinguish isolated CN III, IV and VI motor deficits.",
  ],
  steps: [
    {
      title: "Orient the left eye",
      only: orbit,
      highlight: pulley,
      angle: 25,
      text: "Use the vitreous body to locate the center of the globe. The trochlea marks the superomedial corner. The superior oblique tendon turns there before passing back across the eye.",
      cue: "Rotate above the globe. Find the rectus closest to the nasal side.",
    },
    {
      title: "Test horizontal gaze",
      only: orbit,
      highlight: horizontal,
      text: "Medial rectus adducts the eye toward the nose under CN III control. Lateral rectus abducts it toward the temple under CN VI control.",
      clinical:
        "Left abducens palsy produces a left abduction deficit with horizontal diplopia that increases on left gaze.",
    },
    {
      title: "Abduct before testing the vertical recti",
      only: orbit,
      highlight: vertical,
      angle: 75,
      text: "With the eye abducted, superior rectus is the principal elevator and inferior rectus the principal depressor. Both receive CN III.",
      cue: "Trace their paths above and below the vitreous body. Imagine the left eye looking left, then down.",
    },
    {
      title: "Adduct before testing the obliques",
      only: orbit,
      highlight: obliques,
      angle: -55,
      text: "In adduction, superior oblique depresses the eye and inferior oblique elevates it. Superior oblique also intorts the globe, while inferior oblique extorts it.",
      cue: "Trace the reflected tendon and compare its direction with the muscle running under the globe.",
    },
    {
      title: "Connect motor supply to diplopia",
      only: [...movers, ...pulley, ...bp(1330, 1321)],
      highlight: bp(1330, 1322),
      angle: -30,
      text: "Find the left trochlear nerve (CN IV) and its sole target, superior oblique. The nearby superior division of CN III supplies superior rectus and the upper lid elevator.",
      clinical:
        "A left fourth nerve palsy can cause vertical diplopia while descending stairs. Depression of the adducted left eye is weak.",
    },
  ],
  questions: [
    {
      prompt:
        "A patient sees two images side by side on left gaze. The left eye cannot abduct. Select the weak muscle.",
      only: movers,
      correctIds: bp(1304),
      angle: 55,
      answer: "Left lateral rectus",
      explanation:
        "CN VI drives the lateral rectus on the same side. Loss of its pull allows medial rectus to turn the eye inward.",
    },
    {
      prompt:
        "The left eye adducts normally but fails to depress in adduction. Select the muscle supplied by the injured nerve.",
      only: [...movers, ...pulley],
      correctIds: bp(1322),
      angle: -40,
      answer: "Left superior oblique",
      explanation:
        "The superior oblique tendon turns at the trochlea. Its depression action is best tested in adduction.",
    },
    {
      prompt:
        "After an orbital floor fracture, upward gaze is mechanically restricted. Select the vertical rectus adjacent to the floor that may be trapped.",
      only: movers,
      correctIds: bp(1295),
      focus: bp(1294),
      angle: 80,
      answer: "Left inferior rectus",
      explanation:
        "Tethering of the inferior rectus or surrounding tissue at the floor can limit passive elevation despite intact motor input.",
    },
    choice(
      "The left eye elevates normally in abduction but poorly in adduction. Which muscle is most likely weak?",
      orbit,
      ["Superior rectus", "Superior oblique", "Inferior rectus", "Inferior oblique"],
      3,
      "Inferior oblique elevates the adducted eye. Preserved elevation in abduction supports intact superior rectus function.",
    ),
    choice(
      "A patient has left ptosis and a down-and-out left eye. Which pair of extraocular muscles retains motor input in a complete isolated CN III palsy?",
      movers,
      [
        "Lateral rectus and superior oblique",
        "Medial rectus and inferior oblique",
        "Superior rectus and lateral rectus",
        "Inferior rectus and superior oblique",
      ],
      0,
      "Abducens and trochlear innervation persists. The remaining lateral rectus and superior oblique pulls account for the resting deviation.",
    ),
  ],
  sources: [
    {
      title: "TeachMeAnatomy · Extraocular muscles",
      url: "https://teachmeanatomy.info/head/organs/eye/extraocular-muscles/",
    },
  ],
};
