// Axial sections of the fitted surfaces, in patient coordinates.
// Each contour is a plane/triangle intersection. Never interpolate between donors.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { atlas, mesh, shellFor } from "./lung-fit-tools.mjs";

function section(faces, level) {
  const lines = [];
  for (const triangle of faces) {
    const ends = [];
    for (let i = 0; i < 3; i++) {
      const a = triangle[i],
        b = triangle[(i + 1) % 3];
      if (a.y > level === b.y > level) continue;
      const t = (level - a.y) / (b.y - a.y);
      ends.push([a.x + t * (b.x - a.x), a.z + t * (b.z - a.z)]);
    }
    if (ends.length === 2) lines.push(ends);
  }
  return lines;
}
assert.deepEqual(
  section(
    [
      [
        { x: 0, y: 0, z: 0 },
        { x: 2, y: 2, z: 0 },
        { x: 0, y: 0, z: 2 },
      ],
    ],
    1,
  ),
  [
    [
      [1, 0],
      [1, 1],
    ],
  ],
);

function triangles(id) {
  const { vertices, indices } = mesh(atlas.parts.find((p) => p.id === id));
  const faces = [];
  for (let i = 0; i < indices.length; i += 3)
    faces.push([vertices[indices[i]], vertices[indices[i + 1]], vertices[indices[i + 2]]]);
  return faces;
}
const colors = ["#1b696b", "#b64228"];
const sides = ["Right", "Left"];
const layers = [
  sides.map((side) => shellFor(side)),
  ["r", "l"].map((s) => triangles("FIT:visceral-pleura-" + s)),
];
const scale = 1.55;
const levels = [1401, 1366, 1300, 1219];
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 990" width="1080" height="990" role="img" aria-labelledby="title desc">
<title id="title">Pleural surfaces in the male reference</title>
<desc id="desc">Four axial sections viewed from below. Teal shows the outer parietal shell and rust the fitted visceral surface. Both sides show discrepancies. The left posterior basal region is prominent at 1219 millimeters.</desc>
<rect width="1080" height="990" fill="#faf9f6"/>
<g font-family="Helvetica,Arial,sans-serif" fill="#202829">
<text x="38" y="41" font-size="14" letter-spacing="2">ANATOMY STUDIO   /   REGISTRATION REVIEW</text>
<text x="38" y="87" font-family="Georgia,serif" font-size="36">Pleural surfaces in the male reference</text>
<text x="38" y="119" font-size="16">Axial sections viewed from below. The top of each section faces anteriorly.</text>
<g font-size="15"><path d="M38 148h32" stroke="${colors[0]}" stroke-width="3"/><text x="80" y="153">Parietal shell</text>
<path d="M220 148h32" stroke="${colors[1]}" stroke-width="3"/><text x="262" y="153">Fitted visceral surface</text>
<path d="M910 144v8m0-4h${scale * 25}m0-4v8" stroke="#202829" stroke-width="2"/><text x="961" y="153">25 mm</text></g>`,
];
for (const [i, y] of levels.entries()) {
  const tx = 278 + (i % 2) * 524,
    ty = 375 + Math.floor(i / 2) * 368;
  svg.push(`<g transform="translate(${tx} ${ty})">
 <rect x="-250" y="-195" width="500" height="352" fill="#fff" stroke="#dfdfda"/>
 <text x="-230" y="-164" font-size="17" font-weight="bold">y = ${y} mm</text>
 <text x="-231" y="6" font-size="16" fill="#626869">R</text><text x="221" y="6" font-size="16" fill="#626869">L</text>`);
  for (const [j, pair] of layers.entries()) {
    for (const faces of pair) {
      const lines = section(faces, y);
      assert.ok(lines.length > 0, "Empty section at " + y);
      const path = lines
        .map(
          (line) =>
            "M" +
            line
              .map(([x, z]) => {
                const u = x * scale,
                  v = -z * scale;
                assert.ok(Math.abs(u) < 218 && Math.abs(v) < 157, "Section outside frame");
                return u.toFixed(2) + "," + v.toFixed(2);
              })
              .join("L"),
        )
        .join("");
      svg.push(
        `<path d="${path}" stroke="${colors[j]}" stroke-linecap="round" stroke-width="${j === 0 ? 2.6 : 1.8}" fill="none"/>`,
      );
    }
  }
  svg.push("</g>");
}
svg.push(`<text x="38" y="932" font-size="15">The surfaces come from different donors. Separation here reflects model fit and cannot measure pleural thickness.</text>
<text x="38" y="961" font-size="13" fill="#505b5a">Z-Anatomy and HuBMAP lung (K. Browne and H. Schlehlein) · Adapted with phrenic overlays · CC BY-SA 4.0 · See public/ATTRIBUTION.md</text>
</g></svg>`);
const destination = new URL("../docs/review-plates/pleural-sections.svg", import.meta.url);
const output = svg.join("\n") + "\n";
if (process.argv.includes("--check")) {
  assert.ok(
    readFileSync(destination, "utf8") === output,
    "Pleural sections changed. Run node scripts/render-pleural-sections.mjs and inspect the new plate.",
  );
} else {
  writeFileSync(destination, output);
}
