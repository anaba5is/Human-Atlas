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

const rightKneeBones = bp(3365, 3387, 3366, 3381);
const rightKneeLowerBones = bp(3387, 3366);
const rightKneeAcl = ["ZA:knee-acl-r"];
const rightKneePcl = ["ZA:knee-pcl-r"];
const rightKneeLcl = ["ZA:knee-lcl-r"];
const rightKneeMcl = ["ZA:knee-superficial-mcl-r", "ZA:knee-deep-mcl-r"];
const rightKneeMenisci = ["ZA:knee-medial-meniscus-r", "ZA:knee-lateral-meniscus-r"];
const rightKneeSoft = [
  ...rightKneeAcl,
  ...rightKneePcl,
  ...rightKneeLcl,
  ...rightKneeMcl,
  ...rightKneeMenisci,
];
const rightKneeFrame = [...rightKneeSoft, ...bp(3381)];

export const maleKnee: Practical = {
  id: "male-knee-stability",
  title: "Knee ligaments, menisci and instability",
  region: "Lower limb",
  minutes: 10,
  sex: "male",
  summary:
    "Map the cruciate ligaments, layered medial collateral band, lateral collateral cord and menisci to localize knee instability tests.",
  objectives: [
    "Orient the right knee by the patella, fibular head and meniscal shapes.",
    "Contrast ACL and PCL courses to interpret Lachman, anterior drawer and posterior sag findings.",
    "Link deep MCL attachment, LCL-fibular nerve proximity and meniscal vascular zones to clinical injury patterns.",
  ],
  steps: [
    {
      title: "Anchor the joint frame and collateral bands",
      only: [...rightKneeBones, ...rightKneeSoft],
      highlight: [...rightKneeMcl, ...rightKneeLcl],
      focus: rightKneeFrame,
      angle: 20,
      text: "The patella marks the front of this right knee and the fibular head marks the lateral side. Medially, the broad superficial and deep tibial collateral ligament (MCL) spans femur to tibia. Laterally, the cord-like fibular collateral ligament (LCL) descends from the lateral femoral epicondyle to the fibular head.",
      cue: "Rotate around the joint line and compare the broad medial band with the slender lateral cord.",
    },
    {
      title: "Trace the anterior cruciate ligament",
      only: [...rightKneeSoft, ...rightKneeLowerBones],
      highlight: rightKneeAcl,
      focus: rightKneeSoft,
      angle: -35,
      text: "With the femur and patella hidden, trace the anterior cruciate ligament (ACL) from the anterior intercondylar area of the tibia upward, backward and laterally toward the lateral femoral condyle. It is the primary restraint against anterior translation of the tibia on the femur.",
      cue: "Use the menisci as a horizontal reference to see the oblique posterior-lateral course of the ACL.",
      clinical:
        "Non-contact pivoting tears produce an audible pop, rapid hemarthrosis from middle genicular vessels, and positive Lachman (most sensitive at 20–30° flexion) and anterior drawer tests.",
    },
    {
      title: "Trace the posterior cruciate ligament",
      only: [...rightKneeSoft, ...rightKneeLowerBones],
      highlight: rightKneePcl,
      focus: rightKneeSoft,
      angle: 155,
      text: "From behind the knee, follow the broader posterior cruciate ligament (PCL) running from the posterior intercondylar tibia upward, forward and medially toward the medial femoral condyle. It checks posterior translation of the tibia, especially when the knee is flexed.",
      cue: "Compare the crossed paths of the ACL and PCL as you orbit from front to back.",
      clinical:
        "A dashboard impact driving the flexed proximal tibia backward tears the PCL, producing a posterior sag sign and a positive posterior drawer test.",
    },
    {
      title: "Connect deep MCL, medial meniscus and the unhappy triad",
      only: [...rightKneeSoft, ...bp(3365, 3387)],
      highlight: [...rightKneeMcl, "ZA:knee-medial-meniscus-r"],
      focus: rightKneeSoft,
      angle: 80,
      text: "Inspect the medial joint line. The superficial MCL is the primary restraint to valgus stress, while the deep MCL (meniscofemoral and meniscotibial fibers) blends firmly into the peripheral border of the C-shaped medial meniscus, limiting its mobility.",
      cue: "Look between the superficial MCL and the tibial plateau to see how the deep layer hugs the medial meniscus.",
      clinical:
        "A forceful lateral blow to a planted knee drives valgus opening and can injure the MCL, ACL and meniscus together (O’Donoghue unhappy triad).",
    },
    {
      title: "Compare lateral stability, fibular nerve and meniscal zones",
      only: [...rightKneeSoft, ...rightKneeLowerBones, "ZA:nerve-common-fibular-r"],
      highlight: [...rightKneeLcl, "ZA:knee-lateral-meniscus-r"],
      focus: rightKneeSoft,
      angle: -75,
      text: "Unlike the MCL, the cord-like LCL stays extracapsular and does not attach to the more mobile, O-shaped lateral meniscus. Just distal to the LCL insertion, the common fibular nerve winds around the fibular neck. Only the outer third of each meniscus (red zone) has genicular blood supply; the inner white zone is avascular.",
      cue: "Trace the common fibular nerve behind the fibular head and compare the circular lateral meniscus with the C-shaped medial meniscus.",
      clinical:
        "Varus trauma that disrupts the LCL can also injure the common fibular nerve (foot drop and lost eversion). Meniscal tears cause joint-line tenderness, locking and a positive McMurray test.",
    },
  ],
  questions: [
    {
      prompt:
        "A soccer player plants the right foot, pivots without contact, hears a pop and develops rapid hemarthrosis with a positive Lachman test at 25° flexion. Select the torn ligament.",
      only: [...rightKneeSoft, ...rightKneeLowerBones],
      focus: [...rightKneeAcl, ...rightKneePcl],
      correctIds: rightKneeAcl,
      angle: -35,
      answer: "Right anterior cruciate ligament",
      explanation:
        "The ACL resists anterior tibial translation and internal rotation; its middle genicular vascular supply produces rapid hemarthrosis after rupture.",
    },
    {
      prompt:
        "After a motor vehicle collision in which the flexed right knee struck the dashboard, the proximal tibia sags posteriorly at 90° flexion. Select the injured ligament.",
      only: [...rightKneeSoft, ...rightKneeLowerBones],
      focus: [...rightKneeAcl, ...rightKneePcl],
      correctIds: rightKneePcl,
      angle: 155,
      answer: "Right posterior cruciate ligament",
      explanation:
        "The PCL is the primary restraint against posterior translation of the tibia on the femur and is classically injured by a posteriorly directed blow to a flexed knee.",
    },
    {
      prompt:
        "A football player sustains a forceful lateral blow to a planted right knee, opening the medial joint line on valgus stress at 30° flexion. Select either layer of the medial ligament that resists valgus force and tethers the medial meniscus.",
      only: [...rightKneeSoft, ...bp(3365, 3387)],
      focus: [...rightKneeMcl, "ZA:knee-medial-meniscus-r"],
      correctIds: rightKneeMcl,
      angle: 80,
      recallPrompt: "A lateral blow opens the medial joint line of the right knee. Name the highlighted ligament that resists this force.",
      answer: "Right tibial collateral ligament",
      explanation:
        "The superficial MCL is the primary static restraint to valgus stress, while the deep MCL blends directly into the medial meniscus—explaining combined MCL–meniscal tears and the unhappy triad.",
    },
    choice(
      "A medial blow to the right knee produces lateral joint-line opening on varus stress at 30° flexion along with weak ankle dorsiflexion and lost eversion. Injury to which ligament-and-nerve pair best explains these findings?",
      [...rightKneeSoft, ...rightKneeLowerBones, "ZA:nerve-common-fibular-r"],
      [
        "Fibular collateral ligament (LCL) and common fibular nerve",
        "Tibial collateral ligament (MCL) and saphenous nerve",
        "Posterior cruciate ligament (PCL) and tibial nerve",
        "Anterior cruciate ligament (ACL) and obturator nerve",
      ],
      0,
      "Varus stress opens the lateral joint line and strains the cord-like LCL inserting on the fibular head; the adjacent common fibular nerve winding around the fibular neck is vulnerable to concomitant traction or compression, causing foot drop and lost eversion.",
      -75,
    ),
    choice(
      "After a twisting injury on a flexed knee, a patient develops delayed effusion, medial joint-line tenderness, intermittent locking and a painful click on McMurray testing. Why do tears in the inner third of the meniscus heal poorly without surgery?",
      [...rightKneeSoft, ...rightKneeLowerBones],
      [
        "The inner white zone is avascular, unlike the genicular-perfused outer red zone",
        "The inner margin is stripped of blood supply by the popliteus tendon",
        "The inner meniscus receives blood only from the middle genicular artery",
        "Synovial fluid prevents fibrocartilage repair along the peripheral capsule",
      ],
      0,
      "Only the peripheral 10–30% (red zone) receives capillary perfusion from genicular branches; the inner white zone is avascular and relies on synovial diffusion.",
      25,
    ),
  ],
  sources: [
    {
      title: "TeachMeAnatomy · Ligaments of the knee joint",
      url: "https://teachmeanatomy.info/lower-limb/joints/knee-joint/",
    },
    {
      title: "Johns Hopkins Medicine · Knee ligament injuries",
      url: "https://www.hopkinsmedicine.org/health/conditions-and-diseases/ligament-injuries-to-the-knee",
    },
  ],
};
