"""Independent interpenetration test on serialized source or built knee meshes.
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/validate-knee-surfaces.py [-- --built]
"""
import json
from pathlib import Path
import sys
import numpy as np
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1]
built = '--built' in sys.argv
models = root / ('dist' if built else 'public') / 'models'
atlas = json.loads((models / 'atlas.json').read_text())
if not built:
    joints = json.loads((root / 'app/male-joints.json').read_text())
    atlas['parts'].extend(dict(p,chunk=len(atlas['chunks'])) for p in joints['parts'])
    atlas['chunks'].append(joints['chunk'])

def surface(part):
    chunk=atlas['chunks'][part['chunk']]
    raw=(models/Path(chunk['url']).name).read_bytes()
    def array(kind,count,offset):
        return np.frombuffer(raw,kind,count,offset).reshape(-1,3)
    xyz=array('<f4',part['vertexCount']*3,part['positions'])
    faces=array('<u4',part['indexCount'],part['indices'])
    return BVHTree.FromPolygons((xyz*1000).tolist(),faces.tolist(),all_triangles=True)

for side,bones in [('l',[3259,3282,3260,3275]),('r',[3365,3387,3366,3381])]:
    ids={f'FJ{i}' for i in bones}
    trees={p['id']:surface(p) for p in atlas['parts'] if p['id'] in ids}
    assert set(trees)==ids
    pairs=0
    for p in atlas['parts']:
        key=p['id']
        if not key.startswith('ZA:knee-') or not key.endswith('-'+side):
            continue
        tree=surface(p)
        for other,bvh in trees.items():
            overlap=tree.overlap(bvh)
            assert not overlap, (key,other,len(overlap))
            pairs+=1
        trees[key]=tree
    assert pairs==49
    print(side,pairs,'knee mesh pairs checked without triangle intersections')
