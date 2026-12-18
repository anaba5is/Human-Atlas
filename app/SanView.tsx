import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { readSan } from "./san";

export function SanView() {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rotation = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const target = canvas.current,
      control = rotation.current;
    if (!open || !target || !control) return;
    const request = new AbortController();
    let cleanup: (() => void) | undefined;
    setFailed(false);
    async function load(target: HTMLCanvasElement, control: HTMLInputElement) {
      const result = await fetch("./models/san/originalSAN.vtk", { signal: request.signal });
      if (!result.ok) throw new Error("Volume unavailable");
      const points = readSan(await result.text());
      if (request.signal.aborted) return;
      const renderer = new THREE.WebGLRenderer({ canvas: target, antialias: true });
      renderer.setSize(560, 560, false);
      renderer.setClearColor(0x10292e);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-15, 15, 15, -15, 1, 100);
      camera.position.z = 50;
      const mesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.25, 0.25, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x71e2c8 }),
        points.length,
      );
      const matrix = new THREE.Matrix4();
      points.forEach(([x, y, z], i) => mesh.setMatrixAt(i, matrix.makeTranslation(x, y, z)));
      mesh.computeBoundingBox();
      mesh.boundingBox!.getCenter(mesh.position).negate();
      const group = new THREE.Group();
      group.add(mesh);
      group.rotation.x = -Math.PI / 2;
      const light = new THREE.DirectionalLight(0xffffff, 3);
      light.position.set(4, 6, 5);
      scene.add(group, light, new THREE.AmbientLight(0xffffff, 1));
      const draw = () => {
        group.rotation.z = (control.valueAsNumber * Math.PI) / 180;
        renderer.render(scene, camera);
      };
      cleanup = () => {
        control.removeEventListener("input", draw);
        mesh.geometry.dispose();
        mesh.material.dispose();
        mesh.dispose();
        renderer.dispose();
      };
      control.addEventListener("input", draw);
      draw();
    }
    load(target, control).catch(() => {
      if (!request.signal.aborted) setFailed(true);
    });
    return () => {
      request.abort();
      cleanup?.();
    };
  }, [open]);

  return (
    <details className="members" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Explore the SA node in 3D · Histology</summary>
      <p>
        This reconstruction comes from a separate human heart. Its orientation follows the source
        volume. The atlas marker only estimates its location.
      </p>
      {open && (
        <>
          {failed && <p role="alert">The 3D view could not load. Close and reopen to retry.</p>}
          <canvas
            ref={canvas}
            hidden={failed}
            style={{ width: "100%", aspectRatio: "1", borderRadius: 12 }}
            aria-label="Sinoatrial node reconstructed from 4,233 tissue voxels"
          />
          <label hidden={failed}>
            Rotate around the slice axis
            <input
              ref={rotation}
              type="range"
              min="0"
              max="360"
              defaultValue="25"
              style={{ width: "100%" }}
            />
          </label>
        </>
      )}
      <p>
        Voxel size 0.25 × 0.25 × 0.5 mm. Stepped edges reflect the spacing of the histology slices.
      </p>
      <a
        className="ref-link"
        href="https://doi.org/10.1002/ar.21379"
        target="_blank"
        rel="noreferrer"
      >
        Chandler et al. · Histology ↗
      </a>
      <a
        className="ref-link"
        href="https://github.com/mccsssk2/Human-Sinoatrial-Node-Anatomical-Model/tree/c902033916f3fdec96b9a0653ceed6602577dc5f"
        target="_blank"
        rel="noreferrer"
      >
        Kharche · Original SAN data · GPLv3 ↗
      </a>
    </details>
  );
}
