// Reader for the pinned originalSAN.vtk only. Kharche documents the
// relative VTK spacing (1,1,2) as 0.25, 0.25, 0.5 mm per sample.
export function readSan(source: string) {
  const [header, values] = source.split("LOOKUP_TABLE default\n");
  if (
    !values ||
    !header.includes("DIMENSIONS 128 128 60\nSPACING 1 1 2\n") ||
    !header.includes("POINT_DATA 983040\nSCALARS SAN_types int 1\n")
  )
    throw new Error("Unexpected SAN volume");
  const points: [number, number, number][] = [];
  let i = 0;
  for (const token of values.matchAll(/\S+/g)) {
    if (token[0] === "2")
      points.push([(i % 128) / 4, (Math.floor(i / 128) % 128) / 4, Math.floor(i / 16384) / 2]);
    else if (token[0] !== "0") throw new Error("Unexpected tissue label");
    i++;
  }
  if (i !== 983040 || points.length !== 4233) throw new Error("Incomplete SAN volume");
  return points;
}
