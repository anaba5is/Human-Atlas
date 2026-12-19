import type { Atlas, Concept, Part } from "./anatomy.ts";

export type Stage = { name: string; text: string; ids: string[] };
export type Route = {
  name: string;
  kind: "Nerve" | "Flow" | "Attachments" | "Compare";
  stages: Stage[];
  source?: string;
  lesion?: { question: string; result: string; ids: string[] };
};

const stage = (name: string, text: string, ...ids: (number | string)[]): Stage => ({
  name,
  text,
  ids: ids.map((id) => (typeof id === "number" ? "FJ" + id : id)),
});
const nerve = (key: string) => "ZA:nerve-" + key + "-r";
const plexus = stage(
  "Brachial plexus",
  "Start where fibers from spinal nerves redistribute into peripheral nerves.",
  nerve("brachial-plexus"),
);

function motor(
  name: string,
  source: string,
  stages: Stage[],
  question: string,
  result: string,
): Route {
  return {
    kind: "Nerve",
    name,
    source,
    stages,
    lesion: { question, result, ids: stages.at(-1)!.ids },
  };
}
function attachment(
  name: string,
  source: string,
  origin: Stage,
  muscle: Stage,
  insertion: Stage,
): Route {
  return { name, kind: "Attachments", source, stages: [origin, muscle, insertion] };
}
const shoulder = "upper-limb/muscles/shoulder/intrinsic/";
const arm = "upper-limb/muscles/upper-arm/";
const forearm = "upper-limb/vessels/arteries/";
const coronary = "thorax/organs/heart/heart-vasculature/";
const deltoid = stage(
  "Deltoid",
  "Follow the three parts as they converge on the lateral arm.",
  1467,
  1468,
  1513,
);
const biceps = stage(
  "Biceps brachii",
  "Follow the two heads toward a shared distal tendon. Biceps flexes the elbow and supinates the forearm.",
  1478,
  1512,
);
const tibialis = stage(
  "Tibialis anterior",
  "Its tendon passes anterior to the ankle. Contracting it dorsiflexes and inverts the foot.",
  1439,
);
const calf = stage(
  "Soleus",
  "The soleus plantarflexes the ankle and helps maintain standing posture.",
  1437,
);
const fibular = stage(
  "Common fibular nerve",
  "Follow the lateral division toward the fibular neck, where the nerve is superficial.",
  nerve("common-fibular"),
);
const sciatic = stage(
  "Sciatic nerve",
  "Follow its descending course through the posterior thigh toward the two main divisions.",
  nerve("sciatic"),
);
const cuffOrigin = (text: string) => stage("Origin · scapula", text, 3384);
const upperArm = (text: string) => stage("Insertion · humerus", text, 3368);
const fibularSource = "lower-limb/nerves/common-fibular-nerve/";
const cuff = [
  [
    "Supraspinatus",
    1506,
    "Supraspinous fossa above the scapular spine.",
    "Helps initiate arm abduction and stabilizes the humeral head.",
    "Superior facet of the greater tubercle.",
  ],
  [
    "Infraspinatus",
    1500,
    "Infraspinous fossa below the scapular spine.",
    "Externally rotates the arm and stabilizes the shoulder.",
    "Middle facet of the greater tubercle.",
  ],
  [
    "Teres minor",
    1508,
    "Upper lateral border of the scapula.",
    "Externally rotates the arm and stabilizes the shoulder.",
    "Inferior facet of the greater tubercle.",
  ],
  [
    "Subscapularis",
    1504,
    "Subscapular fossa on the costal surface.",
    "Internally rotates the arm and stabilizes the shoulder.",
    "Lesser tubercle on the anterior humerus.",
  ],
] as const;
const arterialArm = [
  stage(
    "Subclavian artery",
    "Follow the vessel laterally beneath the clavicle toward the first rib.",
    3579,
  ),
  stage(
    "Axillary artery",
    "The name changes at the lateral border of the first rib. Trace the axillary segment toward teres major.",
    2268,
  ),
  stage(
    "Brachial artery",
    "From the inferior border of teres major, follow the artery to its division in the cubital fossa.",
    2271,
  ),
];

const unilateral: Route[] = [
  motor(
    "Axillary nerve",
    "upper-limb/nerves/axillary-nerve/",
    [
      plexus,
      stage(
        "Axillary nerve",
        "A posterior cord branch winds around the surgical neck of the humerus.",
        nerve("axillary"),
      ),
      stage(
        "Deltoid and teres minor",
        "Compare the large superficial abductor with its smaller external rotator partner.",
        1467,
        1468,
        1513,
        1508,
      ),
    ],
    "After a surgical neck fracture, which shoulder movement and skin region would you test?",
    "Deltoid weakness impairs abduction after initiation. Sensation can decrease over the upper lateral arm. Teres minor weakness can also reduce external rotation.",
  ),
  motor(
    "Musculocutaneous nerve",
    "upper-limb/nerves/musculocutaneous-nerve/",
    [
      plexus,
      stage(
        "Musculocutaneous nerve",
        "Follow the lateral cord branch into the anterior arm, where it typically pierces coracobrachialis.",
        nerve("musculocutaneous"),
      ),
      stage(
        "Anterior arm",
        "Locate coracobrachialis, biceps and the deeper brachialis.",
        1488,
        1478,
        1512,
        1486,
      ),
    ],
    "What would a proximal musculocutaneous lesion do to elbow flexion?",
    "Elbow flexion weakens but brachioradialis can still assist. Biceps weakness reduces supination. The lateral forearm can lose sensation.",
  ),
  motor(
    "Radial nerve",
    "upper-limb/nerves/radial-nerve/",
    [
      plexus,
      stage(
        "Radial nerve",
        "Trace the posterior cord branch along the posterior humeral shaft toward the lateral elbow.",
        nerve("radial"),
      ),
      stage(
        "Wrist extensors",
        "Locate extensor carpi radialis longus and brevis on the radial side of the forearm.",
        1489,
        1490,
      ),
    ],
    "A midshaft humeral fracture injures the nerve in the radial groove. Why might wrist extension fail while elbow extension persists?",
    "Branches to triceps mostly arise proximal to this site. Loss of wrist extensor drive can cause wrist drop. Check sensation in the first dorsal web space.",
  ),
  motor(
    "Median nerve",
    "upper-limb/nerves/median-nerve/",
    [
      stage(
        "Median nerve",
        "Follow the nerve through the anterior forearm toward the wrist.",
        nerve("median"),
      ),
      stage(
        "Flexor retinaculum",
        "Identify the roof of the carpal tunnel. The median nerve travels deep to it.",
        1471,
      ),
      stage(
        "Abductor pollicis brevis",
        "This thenar muscle receives motor fibers through the recurrent branch.",
        1483,
      ),
    ],
    "With median nerve compression in the carpal tunnel, which thumb action can weaken?",
    "Palmar abduction can weaken. Sensory symptoms may affect the lateral three and a half digits. Skin over the thenar eminence is often spared because the palmar cutaneous branch passes outside the tunnel.",
  ),
  motor(
    "Ulnar nerve",
    "upper-limb/nerves/ulnar-nerve/",
    [
      stage("Ulnar nerve", "Follow the nerve toward the medial elbow.", nerve("ulnar")),
      stage(
        "Medial epicondyle",
        "Orient the distal humerus. The ulnar nerve passes behind its medial epicondyle.",
        3368,
      ),
      stage(
        "Flexor carpi ulnaris",
        "Follow both heads around the nerve’s entry into the forearm.",
        1473,
        1518,
      ),
    ],
    "Would a lesion confined to the wrist denervate this forearm muscle?",
    "No. A lesion proximal to the motor branches near the elbow can weaken wrist flexion toward the ulnar side. A distal wrist lesion spares this muscle.",
  ),
  motor(
    "Deep fibular branch",
    fibularSource,
    [
      sciatic,
      fibular,
      stage(
        "Deep fibular nerve",
        "Follow the branch into the anterior compartment of the leg.",
        nerve("deep-fibular"),
      ),
      tibialis,
    ],
    "A fibular neck injury causes foot drop. How can you distinguish it from an isolated deep branch lesion?",
    "Both may weaken dorsiflexion. Weak eversion suggests the superficial division is also affected. The first dorsal web space tests deep fibular sensation.",
  ),
  motor(
    "Superficial fibular branch",
    fibularSource,
    [
      sciatic,
      fibular,
      stage(
        "Superficial fibular nerve",
        "This division supplies the lateral compartment of the leg.",
        nerve("superficial-fibular"),
      ),
      stage(
        "Fibularis longus",
        "Track this evertor down the lateral leg toward the lateral ankle.",
        1410,
      ),
    ],
    "What motion should remain relatively intact after isolated proximal superficial fibular injury?",
    "Eversion weakens but dorsiflexion is preserved through the deep division. Sensation can decrease across much of the foot dorsum.",
  ),
  motor(
    "Tibial nerve",
    "encyclopaedia/s/soleus/",
    [
      sciatic,
      stage(
        "Tibial nerve",
        "Trace the continuation through the popliteal fossa into the posterior leg.",
        nerve("tibial"),
      ),
      calf,
    ],
    "Would injury at the ankle alone explain loss of soleus function?",
    "The motor branch to soleus leaves in the leg. A more proximal lesion can impair plantarflexion and the push-off phase of gait.",
  ),
  attachment(
    "Deltoid",
    shoulder,
    stage(
      "Origins · shoulder girdle",
      "Locate the lateral third of the clavicle, acromion and scapular spine.",
      3362,
      3384,
    ),
    deltoid,
    upperArm("Find the deltoid tuberosity on the lateral shaft."),
  ),
  attachment(
    "Biceps brachii",
    arm,
    cuffOrigin("Long head at the supraglenoid tubercle and short head at the coracoid process."),
    biceps,
    stage(
      "Insertion · radius",
      "Find the radial tuberosity below the neck. The bicipital aponeurosis also fans into forearm fascia.",
      3349,
    ),
  ),
  attachment(
    "Triceps brachii",
    arm,
    stage(
      "Origins · arm and shoulder",
      "The long head starts at the infraglenoid tubercle. Lateral and medial heads arise above and below the radial groove respectively.",
      3384,
      3368,
    ),
    stage("Triceps brachii", "Trace all three heads toward the posterior elbow.", 1477, 1479, 1480),
    stage(
      "Insertion · ulna",
      "Identify the olecranon. Pulling on this posterior lever extends the elbow.",
      3391,
    ),
  ),
  ...cuff.map(([name, id, origin, action, insertion]) =>
    attachment(name, shoulder, cuffOrigin(origin), stage(name, action, id), upperArm(insertion)),
  ),
  attachment(
    "Tibialis anterior",
    "encyclopaedia/t/tibialis-anterior/",
    stage(
      "Origin · tibia",
      "Locate the lateral condyle and upper lateral tibia. Fibers also arise from the interosseous membrane.",
      3387,
    ),
    tibialis,
    stage(
      "Insertion · medial foot",
      "Locate the medial cuneiform and base of the first metatarsal.",
      3377,
      3351,
    ),
  ),
  attachment(
    "Soleus",
    "encyclopaedia/s/soleus/",
    stage(
      "Origins · tibia and fibula",
      "Find the soleal line on the posterior tibia and the proximal posterior fibula.",
      3387,
      3366,
    ),
    calf,
    stage(
      "Insertion · calcaneus",
      "Trace the calcaneal tendon to the posterior calcaneus.",
      1405,
      3360,
    ),
  ),
  ...(["Radial", "Ulnar"] as const).map(
    (name): Route => ({
      name: name + " artery",
      kind: "Flow",
      source: forearm,
      stages: [
        ...arterialArm,
        name === "Radial"
          ? stage(
              "Radial artery",
              "Follow this branch toward the thumb side of the wrist, lateral to the flexor carpi radialis tendon.",
              2294,
            )
          : stage(
              "Ulnar artery",
              "Follow this branch toward the little finger side of the wrist and the superficial palmar arch.",
              2310,
            ),
      ],
    }),
  ),
  {
    name: "Dorsalis pedis artery",
    kind: "Flow",
    source: "lower-limb/vessels/arterial-supply/",
    stages: [
      stage("External iliac artery", "Follow its course toward the inguinal ligament.", 3567),
      stage(
        "Femoral artery",
        "Below the inguinal ligament, follow the femoral artery to the adductor hiatus.",
        2143,
      ),
      stage(
        "Popliteal artery",
        "The vessel passes behind the knee and gives rise to the anterior tibial artery.",
        2170,
      ),
      stage(
        "Anterior tibial artery",
        "Follow it through the anterior compartment to the ankle.",
        2130,
      ),
      stage(
        "Dorsalis pedis",
        "On the dorsum of the foot, locate the continuation just lateral to the extensor hallucis longus tendon.",
        2055,
      ),
    ],
  },
];

const cardiac: Route[] = [
  {
    name: "Left coronary supply",
    kind: "Flow",
    source: coronary,
    stages: [
      stage("Ascending aorta", "Begin at the aortic root, just above the valve.", 3413),
      stage("Left coronary trunk", "Identify the short trunk before it branches.", 2737),
      stage(
        "Anterior interventricular artery",
        "Follow the LAD down the anterior interventricular groove toward the apex.",
        2631,
      ),
      stage(
        "Septal perforators",
        "These branches enter the septum and supply its anterior portion.",
        2732,
        2733,
        2734,
      ),
    ],
  },
  {
    name: "Right coronary supply",
    kind: "Flow",
    source: coronary,
    stages: [
      stage(
        "Ascending aorta",
        "Locate the origin of the right coronary artery at the aortic root.",
        3413,
      ),
      stage("Right coronary trunk", "Follow it in the right atrioventricular groove.", 2723),
      stage(
        "Posterior interventricular artery",
        "This specimen shows a right-dominant pattern. The origin of this artery defines dominance.",
        2692,
        2693,
        2694,
        2695,
        2696,
        2697,
        2698,
        2699,
        2700,
      ),
    ],
  },
  {
    name: "Cardiac venous return",
    kind: "Flow",
    source: coronary,
    stages: [
      stage(
        "Anterior interventricular vein",
        "Find the venous route along the anterior interventricular groove.",
        2657,
        2658,
        2659,
        2660,
        2661,
        2662,
        2663,
        2664,
        2665,
      ),
      stage("Great cardiac vein", "Trace it toward the left atrioventricular groove.", 2656),
      stage("Coronary sinus", "Rotate posteriorly to locate this broad collecting channel.", 2655),
      stage("Right atrium", "The coronary sinus empties directly into this chamber.", 2424),
    ],
  },
];

const central: Route[] = [
  {
    name: "Portal venous return",
    kind: "Flow",
    source: "abdomen/viscera/liver/",
    stages: [
      stage(
        "Tributaries",
        "Trace the splenic and superior mesenteric veins toward their union behind the pancreatic neck.",
        3641,
        3647,
      ),
      stage(
        "Portal vein",
        "Follow the vessel carrying nutrient-rich blood toward the liver.",
        3082,
        1853,
      ),
      stage(
        "Intrahepatic branches",
        "Blood distributes through the two portal branches before passing through microscopic sinusoids, which are omitted here.",
        1893,
        1913,
        2404,
        2405,
      ),
      stage(
        "Hepatic veins",
        "These veins collect blood after it has passed through the sinusoids.",
        2414,
        2415,
        2416,
      ),
      stage("Inferior vena cava", "Follow venous return toward the right atrium.", 3441, 3659),
    ],
  },
];
for (const side of ["l", "r"]) {
  const left = side === "l";
  const label = left ? "Left" : "Right";
  central.push(
    motor(
      label + " phrenic course",
      "neck/nerves/phrenic/",
      [
        stage(
          "Anterior scalene",
          "Find the surface where fibers from C3–C5 descend together. The individual cervical origins are omitted.",
          left ? 1570 : 1592,
        ),
        stage(
          "Lung root",
          "Use the main bronchus as a depth landmark. The nerve passes in front of the root.",
          left ? 2450 : 2539,
        ),
        stage(
          "Estimated phrenic course",
          "Follow the approximate path down the lateral pericardium to the diaphragm.",
          "FIT:phrenic-" + side,
        ),
        stage(
          "Diaphragm",
          "The whole muscle is highlighted. Identify the " +
            label.toLowerCase() +
            " dome supplied by this nerve.",
          3131,
        ),
      ],
      "Which dome might rise if this nerve were interrupted in the neck?",
      "Weakness can elevate the " +
        label.toLowerCase() +
        " dome. The opposite side retains its own phrenic supply.",
    ),
    motor(
      label + " recurrent laryngeal course",
      "head/cranial-nerves/vagus-nerve-cn-x/",
      [
        stage(
          "Vagus nerve",
          "Identify the parent nerve. Small gaps separate the fitted surfaces at the branch point.",
          "ZA:vagus-" + side,
        ),
        left
          ? stage(
              "Arch of the aorta",
              "The left nerve hooks under the arch behind the ligamentum arteriosum.",
              3411,
              "FIT:ligamentum-arteriosum",
            )
          : stage(
              "Right subclavian artery",
              "The right nerve turns beneath this artery at the root of the neck.",
              3579,
            ),
        stage(
          "Estimated recurrent course",
          "Trace the approximate ascending course back toward the larynx.",
          "FIT:recurrent-laryngeal-" + side,
        ),
        stage(
          "Posterior cricoarytenoid",
          "This intrinsic laryngeal muscle abducts the vocal fold. The terminal nerve branches are omitted.",
          left ? 2782 : 2800,
        ),
      ],
      "What would injury to the returning branch do to vocal fold movement?",
      "The " +
        label.toLowerCase() +
        " fold can lose abduction and adduction. The highlighted posterior cricoarytenoid normally opens the glottis.",
    ),
    {
      name: label + " dural outflow",
      kind: "Flow",
      source: "neuroanatomy/vessels/venous-drainage/",
      stages: [
        stage(
          "Sagittal and straight sinuses",
          "Trace these channels toward the confluence. The division of flow between sides varies.",
          "ZA:cns-superior-sagittal-sinus",
          "ZA:cns-straight-sinus",
        ),
        stage(
          "Transverse sinus",
          "Follow one lateral outflow route along the tentorial attachment.",
          "ZA:cns-transverse-sinus-" + side,
        ),
        stage(
          "Sigmoid sinus",
          "Follow the curve toward the jugular foramen. The atlas does not show a continuous jugular bulb connection.",
          "ZA:cns-sigmoid-sinus-" + side,
        ),
      ],
    },
  );
}

export const routeIds = (route: Route) => [...new Set(route.stages.flatMap((stage) => stage.ids))];

function indexAtlas(atlas: Atlas) {
  const parts = new Map(atlas.parts.map((p) => [p.id, p]));
  const byName = new Map<string, Part[]>();
  const key = (p: Part, name: string) => p.system + ":" + name.toLowerCase();
  for (const p of atlas.parts) {
    if (p.id.startsWith("GUIDE:")) continue;
    const k = key(p, p.name);
    const group = byName.get(k) ?? [];
    group.push(p);
    byName.set(k, group);
  }
  const pairs = new Map<string, string>();
  for (const p of atlas.parts) {
    const matches = p.name.match(/\b(?:right|left)\b/gi);
    if (matches?.length !== 1 || byName.get(key(p, p.name))?.length !== 1) continue;
    const other = p.name.replace(
      /\b(?:right|left)\b/i,
      matches[0].toLowerCase() === "left" ? "right" : "left",
    );
    const candidates = byName.get(key(p, other));
    if (candidates?.length === 1 && !p.id.startsWith("GUIDE:")) pairs.set(p.id, candidates[0].id);
  }
  const routes: Route[] = [];
  if (atlas.sex === "male") {
    for (const route of unilateral) {
      routes.push({ ...route, name: "Right · " + route.name });
      if (routeIds(route).every((id) => pairs.has(id))) {
        const mirror = (id: string) => pairs.get(id)!;
        routes.push({
          ...route,
          name: "Left · " + route.name,
          stages: route.stages.map((s) => ({ ...s, ids: s.ids.map(mirror) })),
          lesion: route.lesion && { ...route.lesion, ids: route.lesion.ids.map(mirror) },
        });
      }
    }
    routes.push(...cardiac, ...central);
  }
  const byId = new Map<string, Route[]>();
  for (const r of routes) {
    const ids = routeIds(r);
    if (!ids.every((id) => parts.has(id))) continue;
    for (const id of ids) {
      const list = byId.get(id) ?? [];
      list.push(r);
      byId.set(id, list);
    }
  }
  return { parts, pairs, byId };
}
const cache = new WeakMap<Atlas, ReturnType<typeof indexAtlas>>();
export function pathwaysFor(atlas: Atlas, concept: Concept): Route[] {
  let index = cache.get(atlas);
  if (!index) {
    index = indexAtlas(atlas);
    cache.set(atlas, index);
  }
  const { parts, pairs, byId } = index;
  const ids = concept.elements;
  if (!ids.length || ids.length > 24 || !ids.every((id) => parts.has(id))) return [];
  const choices = [...new Set(ids.flatMap((id) => byId.get(id) ?? []))];
  if (ids.every((id) => pairs.has(id))) {
    const left: string[] = [],
      right: string[] = [];
    for (const id of ids) {
      const isLeft = /\bleft\b/i.test(parts.get(id)!.name);
      left.push(isLeft ? id : pairs.get(id)!);
      right.push(isLeft ? pairs.get(id)! : id);
    }
    const l = [...new Set(left)],
      r = [...new Set(right)];
    const label = (arr: string[]) =>
      arr.length === 1 ? parts.get(arr[0])!.name : arr.length + " matching parts";
    const pair: Route = {
      name: "Left and right",
      kind: "Compare",
      stages: [
        { name: "Left", text: label(l), ids: l },
        { name: "Right", text: label(r), ids: r },
      ],
    };
    choices.push(pair);
  }
  return choices;
}
