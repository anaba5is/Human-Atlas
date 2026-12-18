// Separate CC BY-SA 2.1 JP teaching layer. No donor right-side coordinates.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
const models = new URL("../public/models/", import.meta.url);
const atlas = JSON.parse(readFileSync(new URL("atlas.json", models)));
const bytes = readFileSync(new URL("bp43-peripheral.bin", models));
const parts = [],
  concepts = [],
  notes = {},
  blocks = [];
let offset = 0;
function pack(array) {
  const pad = (4 - (offset % 4)) % 4;
  const start = offset + pad;
  blocks.push(Buffer.alloc(pad), Buffer.from(array.buffer));
  offset = start + array.byteLength;
  return start;
}
const ids = [4173, 4244, 4245, 4248, 4260, 4261, 4262, 4263, 4264, 4265, 4266, 4267, 4272, 4289];
for (const number of ids) {
  const key = "FJ" + number;
  const p = atlas.parts.find((p) => p.id === "BP43:" + key);
  assert.ok(p && atlas.chunks[p.chunk].url.endsWith("/bp43-peripheral.bin"));
  const copy = (T, field, count) => new T(bytes.buffer, bytes.byteOffset + p[field], count).slice();
  const pos = copy(Float32Array, "positions", 3 * p.vertexCount);
  const normals = copy(Int16Array, "normals", pos.length);
  const faces = copy(Uint32Array, "indices", p.indexCount);
  for (let i = 0; i < pos.length; i += 3) {
    assert.ok(pos[i] > 0);
    pos[i] *= -1;
    normals[i] *= -1;
  }
  for (let i = 0; i < faces.length; i += 3)
    [faces[i + 1], faces[i + 2]] = [faces[i + 2], faces[i + 1]];
  const id = "GUIDE:neck-" + key;
  const name = p.name.replace("Left", "Right").replace("left", "right") + " (mirrored)";
  const [lo, hi] = p.bounds;
  parts.push({
    ...p,
    id,
    name,
    conceptId: id,
    chunk: 0,
    positions: pack(pos),
    normals: pack(normals),
    indices: pack(faces),
    bounds: [
      [-hi[0], lo[1], lo[2]],
      [-lo[0], hi[1], hi[2]],
    ],
    fittedSource: "Illustrative",
  });
  concepts.push({ id, name, elements: [id] });
  notes[id] = {
    summary:
      "This teaching view reflects left-sided BodyParts3D 4.3 nerves across the midline. Actual right-sided branching and distances may differ.",
    source: "DBCLS · BodyParts3D 4.3 · CC BY-SA 2.1 JP",
    url: "https://github.com/olivercase/body_parts_3d_api/tree/fd527e6f4daf732fd814314d9257df5877b844bc",
  };
}
concepts.push({
  id: "GUIDE:right-neck",
  name: "Right cervical nerves (mirrored)",
  elements: parts.map((p) => p.id),
});
const raw = Buffer.concat(blocks),
  gz = gzipSync(raw, { level: 9 });
const file = "bp43-neck-mirrored.bin";
writeFileSync(new URL(file, models), raw);
writeFileSync(new URL(file + ".gz", models), gz);
const chunk = {
  url: "/models/" + file,
  bytes: raw.length,
  gzip: "/models/" + file + ".gz",
  gzipBytes: gz.length,
};
writeFileSync(
  new URL("../app/mirrored-neck.json", import.meta.url),
  JSON.stringify({ parts, concepts, notes, chunk }, null, 2) + "\n",
);
