import neck from './mirrored-neck.json' with { type: 'json' };
import bp43 from './bp43.json' with { type: 'json' };
import teaching from './guide-data.json' with { type: 'json' };
import type { Atlas, Concept, Part, SceneState, View } from './anatomy';
import type { Region } from './studio';

const data = {
  parts: [...teaching.parts, ...bp43.parts.map(p => ({...p, chunk: teaching.chunks.length})),
    ...neck.parts.map(p => ({...p, chunk: teaching.chunks.length + 1}))],
  concepts: [...teaching.concepts, ...bp43.concepts, ...neck.concepts],
  chunks: [...teaching.chunks, bp43.chunk, neck.chunk],
  notes: {...teaching.notes, ...bp43.notes, ...neck.notes},
};
export const isComparison = (id: string) => id.startsWith('GUIDE:bp43-');
export const isGuide = (id: string) => id.startsWith('GUIDE:');
export const guideIds = data.parts.map((p) => p.id);
export const guideNotes: Record<string, { summary: string; source: string; url: string }> = data.notes;

// Each scene shows a small set of actual reference landmarks with the
// schematic. No guide may enter the source manifests, CT or study bundles.
const topics: [string, string, string, View][] = [
  ['right-neck', 'Right cervical nerves (mirrored)', '3176 3177 3161 3164 3167 3170 3172 3158 3362 2772', 'front'],
  ['phrenic', 'Phrenic nerves', '1570 1592 3479 3579 3486 3587 2450 2539 3645 3131 2541', 'front'],
  ['recurrent-laryngeal', 'Recurrent laryngeal nerves', '3411 3579 2541 2563 2769 2808 2924', 'front'],
  [
    'splanchnic',
    'Thoracic splanchnic nerves',
    '3169 3171 3173 3174 3175 3154 3155 3156 1932 3421 2038 2046',
    'front',
  ],
  ['cardiac-plexus', 'Cardiac plexus', '3411 2541 2966 3019 2924 2450 2539', 'three-quarter'],
  ['thoracic-duct', 'Thoracic duct', '1931 1932 3416 2563 3485 3486 3482 3169 3156', 'front'],
  ['cisterna-chyli', 'Cisterna chyli', '1932 3156 3157 3159 3421', 'front'],
  ['ligamentum-arteriosum', 'Ligamentum arteriosum', '3411 2924 3479 2966', 'three-quarter'],
  ['cardiac-conduction-nodes', 'SA and AV nodes', '3645 2439 2424 2436 2655 2425', 'three-quarter'],
  ['sinuses', 'Pericardial sinuses', '3413 2966 3645 2438 2925 2955 3020 3040 3441', 'back'],
  ['mammary', 'Mammary gland locations', '1464M 3231 3232 1464 3340 3342 3153 3178 3290', 'front'],
];

export interface Guide extends Region {
  target: Concept;
  view: View;
}

export const guides: Guide[] = topics.map(([key, title, context, view]) => {
  const target = data.concepts.find((c) => c.id === 'GUIDE:' + key)!;
  const landmarks = context.split(' ').map((k) => 'FJ' + k);
  if (key === 'phrenic' || key === 'recurrent-laryngeal') {
    landmarks.unshift('ZA:vagus-l', 'ZA:vagus-r');
  }
  return {
    id: 'guide-' + key,
    title,
    view,
    target,
    description: 'Illustrative 3D guide',
    elements: [...target.elements, ...landmarks],
  };
});
for (const [base, key] of [['phrenic', 'bp43-FJ4157'], ['recurrent-laryngeal', 'bp43-recurrent']]) {
  const original = guides.find(g => g.id === 'guide-' + base)!;
  const target = bp43.concepts.find(c => c.id === 'GUIDE:' + key)!;
  guides.push({
    id: 'guide-' + key, title: target.name, target, view: original.view,
    description: 'Registered source comparison',
    elements: [...target.elements, ...original.elements.filter(id => !isGuide(id))],
  });
}
export function comparisonFor(guide: Guide) {
  const pair = [['guide-phrenic','guide-bp43-FJ4157'],['guide-recurrent-laryngeal','guide-bp43-recurrent']]
    .find(ids => ids.includes(guide.id));
  return pair && guides.find(g => g.id !== guide.id && pair.includes(g.id));
}
export function guideFor(c: Concept) {
  return isGuide(c.id)
    ? guides.find((g) => c.elements.every((id) => g.target.elements.includes(id)))
    : undefined;
}
export function withGuides(atlas: Atlas): Atlas {
  if (atlas.sex !== 'male' || atlas.parts.some((p) => isGuide(p.id))) return atlas;
  const parts = data.parts.map((p) => ({ ...p, chunk: p.chunk + atlas.chunks.length }) as Part);
  return {
    ...atlas,
    parts: [...atlas.parts, ...parts],
    concepts: [...atlas.concepts, ...data.concepts],
    chunks: [...atlas.chunks, ...data.chunks],
    triangles: atlas.triangles + parts.reduce((n, p) => n + p.indexCount / 3, 0),
  };
}

export function toggleGuideContext(scene: SceneState, guide: Guide): SceneState {
  return {
    ...scene,
    only: scene.only ? undefined : guide.elements,
    isolate: false,
    focus: scene.selected,
    reset: scene.reset + 1,
  };
}

export const clinicalChecks: Record<string, [string, string]> = {
  'guide-phrenic': [
    'Which muscle could lose function after injury to the nerve in front of the lung root?',
    'The phrenic nerve supplies the diaphragm. Injury on one side can paralyze that half of the diaphragm.',
  ],
  'guide-recurrent-laryngeal': [
    'How could enlargement of the aortic arch affect the voice?',
    'The left recurrent laryngeal nerve loops under the arch. Compression can impair vocal fold movement and cause hoarseness. On the right, the nerve loops under the subclavian artery.',
  ],
};
