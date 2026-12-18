"""Extract source-connected line segments from SPARC 426 v7. Run from repo root."""
import hashlib, json, re, sys
from pathlib import Path
from urllib.request import urlretrieve

cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
base = 'https://sparc-prod-aod-discover-publish50-use1.s3.amazonaws.com/426/files/derivative/'
hashes = {
    'm000-left': 'ccbbd7b43cb40fceaad9387b53388ef50a410b50465ad05827b1d6ffe7c59cfc',
    'm000-right': 'b293052b9a1f4e85b20dccdffa8f7e71c0d21f3bd2fc0a7864cb560d104bfe7c',
    'f007-left': '83a68d613405154c4036012e93157c7fde80dc4e93210c5c9a48f3b5058ccb98',
    'f007-right': '30db0007bb21f733483779b782bdc9d6b225b0edb0e546a65456aad0abeacd12',
}

hashes.update({
    'f018-left': '736d6d8b9eb5f8da1e5b06fedf68ffa4c95b1a52bb83f8391c2b896cb837111c',
    'f018-right': '86cc796d69f3f075c06b605c99bddbd7507699fa7a58300443b281a9350bc9df',
    'f006-left': 'e6219fb41a0722cc5557e31061f98e0b223ae5dde5c197a76ed7217a39e36f58',
    'f001-left': '68171632b5654ebe741d415225efc9adad9f9affffde8d188f8a519823056363',
    'f010-right': '9d6c1291f0677fd7eeb68de2287d52971e1de7c9e27b47092fbae1cb9eb61201',
})

def extract(side, subject):
    donor = subject != 'M000'

    letter = side[0].upper()
    key = subject.lower() + '-' + side
    location = (f'sub-{subject}/{letter}/020-stitching/{subject}-{side}-data_stitch.exf' if donor
                else f'sub-M000/{letter}/010-data-preparation/sam-1-{side}.exf')
    file = cache / key
    if not file.exists():
        urlretrieve(base + location, file)
    data = file.read_bytes()
    if hashlib.sha256(data).hexdigest() != hashes[key]:
        raise ValueError('Unexpected revision of ' + location)
    text = data.decode().replace('\r', '')
    def group(name):
        block = re.split('Group name: ' + name + '\n', text[-400000:], flags=re.I)[1].split('Node group:\n')[1]
        nodes = set()
        for entry in re.split('[!G]', block)[0].replace('\n', '').strip(',').split(','):
            ends = entry.split('..')
            nodes.update(range(int(ends[0]), int(ends[-1]) + 1))
        return nodes
    region = 'cervical' if side == 'right' and subject in ('f010','f018') else 'thoracic'
    trunk = group(side + (f' {region} vagus nerve' if donor else ' vagus X nerve trunk'))
    nerve = group(side + ' recurrent laryngeal nerve')
    cardiac = set() if donor else group('cardiac branch of ' + side + ' vagus to deep cardiac plexus')
    keep = trunk | nerve | cardiac
    edges = {(int(a), int(b)) for a,b in re.findall(r' Nodes:\n +(\d+) +(\d+)\n', text) if int(a) in keep and int(b) in keep}
    def trace(branch):
        start, = branch & trunk
        def walk(nodes, root, limit):
            path = [root]
            while len(path) < limit:
                candidates = {n for pair in edges if path[-1] in pair for n in pair if n in nodes} - set(path)
                if not candidates:
                    break
                nxt, = candidates
                path.append(nxt)
            return path
        adjacent = {n for pair in edges if start in pair for n in pair if n in trunk} - {start}
        a,b = sorted(adjacent)
        halves = [walk(trunk - {start}, n, (16 if subject == "f007" else 60) if donor else 5) for n in (a,b)]
        route = walk(branch, start, len(branch))
        assert set(route) == branch
        return {'trunk': halves[0][::-1] + [start] + halves[1], 'branch': route}
    paths = {'recurrent': trace(nerve)}
    if cardiac:
        paths['cardiac'] = trace(cardiac)
    ids = {i for obj in paths.values() for line in obj.values() for i in line}
    coords = {}
    for match in re.finditer(r'\nNode: (\d+)\n', text):
        i = int(match[1])
        if i in ids:
            coords[i] = [float(row.split()[0]) for row in text[match.end():match.end()+5000].splitlines()[:3]]
    assert set(coords) == ids and all(len(v) == 3 for v in coords.values())
    return {'source': location, 'points': coords, **paths}

result = {}
for key in hashes:
    subject, side = key.split('-')
    subject = 'M000' if subject == 'm000' else subject
    print(subject, side, flush=True)
    result.setdefault(subject, {})[side] = extract(side, subject)
Path('app/sparc.json').write_text(json.dumps(result, separators=(',', ':')) + '\n')
