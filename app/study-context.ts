import type { Practical } from './practicals';
import type { SceneState } from './anatomy';

// Only use landmarks available in the reference's regional study pack.
// Keep this list independent of the full Explorer and of the current answer.
const blockLandmarks: Record<string, string[]> = {
  foundations: ['FJ3178', 'FJ3290', 'FJ3340', 'FJ3231', 'FJ2428'],
  back: ['FJ3309', 'FJ3176', 'FJ3384', 'FJ3174', 'FJ3156', 'FJ3168', 'FJ3393'],
  'upper-limb': ['FJ3362', 'FJ3384', 'FJ3368', 'FJ3349', 'FJ3391'],
  'lower-limb': ['FJ3152', 'FJ3365', 'FJ3381', 'FJ3387', 'FJ3366', 'FJ3385', 'FJ3360'],
  thorax: ['FJ3178', 'FJ3290', 'FJ3340', 'FJ3231', 'FJ2541', 'FJ2428'],
  abdomen: ['FJ2564', 'FJ2573', 'FJ1895', 'FJ3145', 'FJ3147'],
  pelvis: ['FJ3152', 'FJ3288', 'FJ3393', 'FJ2571', 'FJ3149'],
  'head-neck': ['FJ3289', 'FJ3394', 'FJ3309', 'FJ1331', 'FJ1382'],
};

const labLandmarks: Record<string, string[]> = {
  'mediastinal-nerve-routes': ['FJ2541', 'FJ3178'],
  'male-coronary-circulation': ['FJ2428'],
  'cardiac-flow': ['FJ2428', 'FJ3178'],
  'male-knee-stability': ['FJ3365', 'FJ3381', 'FJ3387', 'FJ3366'],
  'wrist-hand': ['FJ3349', 'FJ3391'],
  'median-compression': ['FJ3349', 'FJ3391'],
  'leg-ankle-foot': ['FJ3387', 'FJ3366', 'FJ3385', 'FJ3360'],
  'renal-hilum': ['FJ3145', 'FJ3147', 'FJ2573'],
  'knee-stability': ['HRAF0911', 'HRAF0927', 'HRAF0929'],
  'lung-roots': ['HRAF0823', 'HRAF0773', 'HRAF0617', 'HRAF0619'],
  'coronary-circulation': ['HRAF0616', 'HRAF0617', 'HRAF0618', 'HRAF0619'],
  'renal-drainage': ['HRAF0556'],
  'pelvic-relations': ['HRAF0435', 'HRAF0436', 'HRAF0524'],
  'orbital-motility': ['HRAF0026'],
  'male-orbital-motility': ['FJ3394', 'FJ1331'],
  'visual-media': ['FJ3394', 'FJ1382'],
  'thyroid-neck': ['FJ2541', 'FJ3289', 'FJ3290'],
  'larynx-neck': ['FJ2541', 'FJ3289', 'FJ3290'],
};

// The renderer draws these IDs behind the lesson without adding them to
// only, focus or selected. A scored question gets no extra internal landmarks.
export function studyContextIds(
  lesson: Practical,
  scene: Pick<SceneState, 'only' | 'isolate'>,
  showLandmarks: boolean,
) {
  const visible = scene.only;
  if (!visible || scene.isolate) return [];
  const skin = lesson.sex === 'female' ? 'HRAF0003' : 'FJ2810';
  const nearby =
    labLandmarks[lesson.id] ?? (lesson.sex === 'male' ? blockLandmarks[lesson.blockId ?? ''] : undefined);
  const ids = showLandmarks && nearby ? [skin, ...nearby] : [skin];
  return ids.filter((id) => !visible.includes(id));
}
