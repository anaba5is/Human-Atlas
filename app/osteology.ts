import type { Atlas, Edition } from './anatomy';
import type { Region } from './studio';

export const boneSource: Edition = {
  sex: 'female',
  label: 'Female',
  caption: 'Female osteology',
  dataset: 'Visible Human Female · BoneHub',
  manifest: './models/bonehub.json',
  hidden: [],
  suggestions: [
    'Skull',
    'Rib cage',
    'Vertebral column',
    'Pelvis',
    'Right upper limb',
    'Left hand',
    'Left foot',
  ],
  summary:
    '143 CT-derived skeletal structures from the Visible Human Female, in the original scanning pose. No bones from a male reference are included.',
  limits:
    'The elbows have incomplete coverage. Costal cartilage is absent. Phalanges are grouped by digit, the cranium includes the maxilla, and this reference has six labeled lumbar vertebrae. This scan is shown separately from the organ atlas.',
  credit:
    'Alavi and Asseln (2026), Visible Human Full-Skeleton 3D Bone Models, with source alignment by Andreassen et al. (2023). CC BY 4.0.',
  licence: 'https://creativecommons.org/licenses/by/4.0/',
  download: 'https://bonehub.github.io/Educational-Atlas/',
  publication: 'https://doi.org/10.57967/hf/10464',
};

export function boneRegions(atlas: Atlas): Region[] {
  const views: [string, string, string[]][] = [
    ['skull', 'Skull', ['SKULL']],
    ['spine', 'Spine', ['SPINE']],
    ['thorax', 'Thorax', ['THORAX']],
    ['pelvis', 'Pelvis', ['PELVIS']],
    ['upper-limb', 'Upper limbs', ['UPPER_LIMB_RIGHT', 'UPPER_LIMB_LEFT']],
    ['lower-limb', 'Lower limbs', ['LOWER_LIMB_RIGHT', 'LOWER_LIMB_LEFT']],
    ['right-hand', 'Right hand', ['HAND_RIGHT']],
    ['left-hand', 'Left hand', ['HAND_LEFT']],
    ['right-foot', 'Right foot', ['FOOT_RIGHT']],
    ['left-foot', 'Left foot', ['FOOT_LEFT']],
    ['shoulders', 'Shoulder girdle', ['SHOULDER_LEFT', 'SHOULDER_RIGHT']],
    ['lumbar', 'Lumbar vertebrae', ['SPINE_L']],
  ];
  const groups = new Map(atlas.concepts.map((c) => [c.id, c.elements]));
  return views
    .map(([id, title, keys]) => {
      const elements = keys.flatMap((k) => groups.get('BH:' + k) ?? []);
      return { id, title, elements, description: elements.length + ' structures' };
    })
    .filter((r) => r.elements.length);
}
