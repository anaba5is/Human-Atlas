import type { Atlas, Concept } from './anatomy';

// The first familiar term is the one shown alongside the anatomical name.
const terms: Record<string, string[]> = {
  clavicle: ['Collarbone', 'collar bone'],
  scapula: ['Shoulder blade', 'shoulder blades'],
  sternum: ['Breastbone', 'breast bone'],
  patella: ['Kneecap', 'knee cap', 'kneecaps'],
  femur: ['Thigh bone', 'thighbone'],
  tibia: ['Shinbone', 'shin bone', 'shin'],
  fibula: ['Outer lower leg bone', 'calf bone'],
  humerus: ['Upper arm bone'],
  calcaneus: ['Heel bone', 'heel'],
  mandible: ['Lower jaw', 'jawbone'],
  maxilla: ['Upper jaw'],
  coccyx: ['Tailbone', 'tail bone'],
  'vertebral column': ['Backbone', 'spine'],
  cranium: ['Skull case'],
  'calcaneal tendon': ['Achilles tendon', 'achilles'],
  'iliotibial tract': ['IT band'],
  'anterior cruciate ligament of knee': ['ACL'],
  'posterior cruciate ligament of knee': ['PCL'],
  'tibial collateral ligament': ['MCL'],
  'fibular collateral ligament': ['LCL'],
  trachea: ['Windpipe', 'wind pipe'],
  esophagus: ['Food pipe', 'food tube', 'gullet', 'oesophagus'],
  larynx: ['Voice box', 'voicebox'],
  pharynx: ['Throat'],
  'tympanic membrane': ['Eardrum', 'ear drum'],
  'oral cavity': ['Mouth'],
  umbilicus: ['Belly button', 'navel'],
  uterus: ['Womb'],
  'urinary bladder': ['Bladder'],
  'large intestine': ['Large bowel'],
  'small intestine': ['Small bowel'],
  'fallopian tube': ['Uterine tube'],
  testis: ['Testicle'],
  'mammary gland': ['Breast gland'],
  'rectus abdominis': ['Six-pack muscle', 'abs', 'six pack', 'abdominals'],
  'latissimus dorsi': ['Lats', 'lat muscle'],
  trapezius: ['Traps', 'trap muscle'],
  deltoid: ['Delts', 'shoulder muscle'],
  'pectoralis major': ['Pecs', 'chest muscle'],
  'biceps brachii': ['Biceps', 'upper arm biceps'],
  'triceps brachii': ['Triceps'],
  'gluteus maximus': ['Largest buttock muscle', 'glutes'],
};
const groups = [
  {
    id: 'biceps',
    name: 'Biceps',
    aliases: ['upper arm biceps', 'biceps brachii'],
    members: ['long head of biceps brachii', 'short head of biceps brachii'],
    text: 'Biceps brachii has a long head and a short head. Both are shown together at the front of the upper arm.',
  },
  {
    id: 'triceps',
    name: 'Triceps',
    aliases: ['triceps brachii', 'upper arm triceps'],
    members: [
      'long head of triceps brachii',
      'medial head of triceps brachii',
      'lateral head of triceps brachii',
    ],
    text: 'Triceps brachii has three heads. Look for the medial head deep to the long and lateral heads.',
  },
  {
    id: 'pecs',
    name: 'Pecs',
    aliases: ['pec', 'chest muscles'],
    members: [
      'abdominal part of pectoralis major',
      'clavicular part of pectoralis major',
      'sternocostal part of pectoralis major',
    ],
    text: 'Pectoralis major is shown here in three parts. Compare the fibers near the clavicle with those near the sternum.',
  },
  {
    id: 'delts',
    name: 'Delts',
    aliases: ['delt', 'shoulder muscles'],
    members: ['acromial part of deltoid', 'clavicular part of deltoid', 'spinal part of deltoid'],
    text: 'The deltoid wraps around the shoulder. Rotate the model to compare its anterior, middle and posterior portions.',
  },
  {
    id: 'traps',
    name: 'Traps',
    aliases: ['trap muscle'],
    members: ['ascending part of trapezius', 'descending part of trapezius', 'transverse part of trapezius'],
    text: 'Trapezius spans the neck and upper back. Compare the directions of its upper, middle and lower fibers.',
  },
  {
    id: 'hamstrings',
    name: 'Hamstrings',
    aliases: ['hamstring', 'hammies', 'back of thigh', 'posterior thigh muscles'],
    members: ['semitendinosus', 'semimembranosus', 'biceps femoris long', 'biceps femoris short'],
    text: 'The back of the thigh. This view groups semitendinosus, semimembranosus and both heads of biceps femoris. The short head crosses only the knee.',
  },
  {
    id: 'quads',
    name: 'Quadriceps',
    aliases: ['quads', 'quad', 'quadriceps femoris', 'front of thigh', 'front thigh muscles'],
    members: ['rectus femoris', 'vastus medialis', 'vastus lateralis', 'vastus intermedius'],
    text: 'The four muscles at the front of the thigh are rectus femoris and the three vasti. Move rectus femoris aside to see vastus intermedius.',
  },
  {
    id: 'glutes',
    name: 'Gluteal muscles',
    aliases: ['glutes', 'glute', 'butt muscles', 'buttocks', 'buttock muscles'],
    members: ['gluteus maximus', 'gluteus medius', 'gluteus minimus'],
    text: 'The three gluteal muscles are gluteus maximus, medius and minimus. Inspect them from behind to compare their depth.',
  },
  {
    id: 'calves',
    name: 'Calf muscles',
    aliases: ['calf', 'calves', 'calf muscle', 'triceps surae'],
    members: ['gastrocnemius medial', 'gastrocnemius lateral', 'soleus'],
    text: 'This view shows the triceps surae. The two heads of gastrocnemius overlie soleus.',
  },
  {
    id: 'cuff',
    name: 'Rotator cuff',
    aliases: ['rotator cuff muscles', 'sits muscles'],
    members: ['supraspinatus', 'infraspinatus', 'teres minor', 'subscapularis'],
    text: 'The rotator cuff includes supraspinatus, infraspinatus, teres minor and subscapularis. Rotate the shoulder to compare their positions.',
  },
];
function parse(name: string) {
  const lower = name.toLowerCase().trim();
  const side = lower.match(/\b(left|right)\b/)?.[1] ?? '';
  const part = lower
    .replace(/\b(left|right)\b/g, '')
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/ muscle$/, '')
    .replace(/^(long|short|medial|lateral) head of (biceps femoris|gastrocnemius)$/, '$2 $1')
    .replace(/^(biceps femoris (?:long|short)) head$/, '$1');
  const base = part
    .replace(/^(?:long|short|medial|lateral) head of (biceps brachii|triceps brachii)$/, '$1')
    .replace(
      /^(?:ascending|descending|transverse|acromial|clavicular|spinal|sternocostal|abdominal) part of (deltoid|trapezius|pectoralis major)$/,
      '$1',
    );
  return { base, side, part };
}
export function familiar(name: string) {
  const { base, side } = parse(name);
  // A canvas pick can combine heads under their parent name, while search
  // and the member list use the source names for individual heads.
  const parent = base.replace(/^head of /, '');
  const group = groups.find(
    (g) =>
      g.members.includes(base) ||
      (parent === 'biceps femoris' && g.id === 'hamstrings') ||
      (parent === 'gastrocnemius' && g.id === 'calves'),
  );

  const names = terms[base] ?? [];
  const tags = group ? [group.name, ...group.aliases] : [];
  const aliases = [...names, ...tags];
  return {
    groupId: group?.id,
    label: group ? 'Part of the ' + group.name.toLowerCase() : names[0],
    aliases: side ? [...aliases, ...aliases.map((a) => side + ' ' + a)] : aliases,
  };
}
export function groupDescription(id: string) {
  return id.startsWith('GROUP:') ? groups.find((g) => g.id === id.split(':')[1])?.text : undefined;
}
export function commonGroups(atlas: Atlas): Concept[] {
  const result: Concept[] = [];
  const muscles = new Map<string, string>();
  for (const p of atlas.parts) {
    if (p.system !== 'muscular' && p.system !== 'donor-muscle') continue;
    const { side, base, part } = parse(p.name);
    if (part !== base) muscles.set(side + ' ' + part, p.id);
    const key = side + ' ' + base;
    if (!muscles.has(key) || p.system === 'muscular') muscles.set(key, p.id);
  }
  const sides = ['left', 'right'];
  // Give split muscles a whole-muscle result without changing the source meshes.
  for (const [name, heads] of [
    ['biceps femoris', ['long', 'short']],
    ['gastrocnemius', ['medial', 'lateral']],
  ] as const) {
    const both: string[] = [];
    for (const side of sides) {
      const elements = heads.flatMap((head) => muscles.get(side + ' ' + name + ' ' + head) ?? []);
      if (elements.length !== heads.length) continue;
      both.push(...elements);
      result.push({ id: 'MUSCLE:' + name.replace(' ', '-') + ':' + side, name: side + ' ' + name, elements });
    }
    if (both.length === 4) result.push({ id: 'MUSCLE:' + name.replace(' ', '-'), name, elements: both });
  }
  for (const group of groups) {
    const both: string[] = [];
    for (const side of sides) {
      // Native rectus femoris duplicates a fitted donor on the female model.
      const ids = group.members
        .map((member) => muscles.get(side + ' ' + member))
        .filter((id): id is string => !!id);
      if (ids.length !== group.members.length) continue;
      both.push(...ids);
      result.push({
        id: 'GROUP:' + group.id + ':' + side,
        name: side + ' ' + group.name.toLowerCase(),
        elements: ids,
      });
    }
    if (both.length === 2 * group.members.length)
      result.push({ id: 'GROUP:' + group.id, name: group.name, elements: both });
  }
  return result;
}
export function groupTerms(id: string) {
  const [, key, side] = id.split(':');
  const group = groups.find((g) => g.id === key);
  if (!group) return [];
  const words = [group.name, ...group.aliases];
  return side ? [...words, ...words.map((a) => side + ' ' + a)] : words;
}

export function searchView(id: string, name: string) {
  const group = id.startsWith('GROUP:') ? id.split(':')[1] : familiar(name).groupId;
  if (group && ['hamstrings', 'calves', 'glutes', 'traps', 'triceps', 'cuff'].includes(group)) return 'back';
  if (group || /biceps brachii|pectoralis|patella|rectus abdominis/i.test(name)) return 'front';
  return 'three-quarter';
}
