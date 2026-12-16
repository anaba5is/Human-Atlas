import { useEffect, useLayoutEffect, useRef } from 'react';
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createExplosionLayout } from './explosion-layout';
import { decodeModelResponse } from './model-download';
import { PointerTap } from './pointer-tap';
import { Navigation, type Insets } from './scene-math';
import { SYSTEMS, type Atlas, type SceneState, type SystemId } from './anatomy';
import { displayName } from './discovery';

interface Props {
  atlas: Atlas;
  state: SceneState;
  framing?: Insets;
  onSelect: (id: string) => void;
  onDirection?: (x: number, y: number, z: number) => void;
  onProgress: (n: number) => void;
  onError: (s: string) => void;
}

const palette: Partial<Record<SystemId, string>> = {
  skeletal: '#eee0c1',
  muscular: '#a64336',
  cardiac: '#a63432',
  arterial: '#bd3a31',
  venous: '#376389',
  respiratory: '#c78985',
  integumentary: '#ba886b',
  connective: '#b0baaf',
  'donor-muscle': '#ab564b',
};
const neutral = new T.Color('#aba69d');
const selectedColor = new T.Color('#009c8d');
const emptyInsets: Insets = { left: 0, right: 0, top: 0, bottom: 0 };

// Shadows fade to transparent paper rather than ending at an opaque floor.
function contactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(53,33,25,.35)');
  gradient.addColorStop(0.48, 'rgba(61,40,28,.12)');
  gradient.addColorStop(1, 'rgba(61,40,28,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(0.9, 0.52),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, -0.003, 0.04);
  return mesh;
}

function makeMaterial(id: SystemId, color: string, partState: T.DataTexture, selectionState: T.DataTexture) {
  const skin = id === 'integumentary';
  const material = new T.MeshStandardMaterial({
    color: palette[id] ?? color,
    roughness: 0.62,
    metalness: 0,
    envMapIntensity: 0.42,
    side: T.DoubleSide,
    transparent: skin,
    opacity: skin ? 0.09 : 1,
    depthWrite: !skin,
  });
  // The atlas is batched by system. Per-part transforms, visibility and marking
  // stay independent, so moving a highlight never changes the exercise scene.
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      partState: { value: partState },
      selectionState: { value: selectionState },
      stateWidth: { value: partState.image.width },
      selectedColor: { value: selectedColor },
    });
    shader.vertexShader =
      `
      attribute float partIndex;
      uniform sampler2D partState;
      uniform sampler2D selectionState;
      uniform float stateWidth;
      varying float partSelected;
    ` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 stateUv=vec2((partIndex+0.5)/stateWidth,0.5);
      vec4 part=texture2D(partState,stateUv);
      transformed+=part.xyz;
      partSelected=texture2D(selectionState,stateUv).r;
    `,
      )
      .replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      if(part.w<0.5) gl_Position=vec4(2.0,2.0,2.0,1.0);
    `,
      );
    shader.fragmentShader =
      'varying float partSelected; uniform vec3 selectedColor;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,selectedColor,partSelected);
      diffuseColor.a=max(diffuseColor.a,partSelected*0.68);
    `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=selectedColor*partSelected*0.17;
    `,
      );
  };
  return material;
}

// Only used for a focused structure still surrounded by its neighbors. Mark
// its already visible pixels first, then hatch hidden pixels exactly once.
// Both passes share the batch's buffers. Neither participates in picking.
function focusPass(selection: T.DataTexture, mask: boolean) {
  const material = new T.ShaderMaterial({
    uniforms: { marks: { value: selection }, width: { value: selection.image.width }, dpr: { value: 1 } },
    vertexShader: `
      attribute float partIndex;
      uniform sampler2D marks;
      uniform float width;
      void main() {
        float selected=texture2D(marks,vec2((partIndex+.5)/width,.5)).r;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        gl_Position=selected>.5 ? projectionMatrix*eye : vec4(2.,2.,2.,1.);
      }
    `,
    fragmentShader: `
      uniform float dpr;
      void main() {
        float diagonal=mod((gl_FragCoord.x-gl_FragCoord.y)/dpr,7.);
        float stripe=1.-smoothstep(1.,2.2,abs(diagonal-3.5));
        gl_FragColor=vec4(.025,.68,.61,.16+.44*stripe);
      }
    `,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    colorWrite: !mask,
    depthFunc: mask ? T.LessEqualDepth : T.GreaterDepth,
    stencilWrite: true,
    stencilRef: mask ? 1 : 0,
    stencilFunc: mask ? T.AlwaysStencilFunc : T.EqualStencilFunc,
    stencilZPass: mask ? T.ReplaceStencilOp : T.IncrementStencilOp,
  });
  material.forceSinglePass = true;
  return material;
}

export default function AnatomyScene(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const redraw = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    latest.current = props;
    redraw.current?.();
  });
  const { atlas } = props;
  useEffect(() => {
    const el = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: true,
        powerPreference: 'high-performance',
      });
    } catch {
      latest.current.onError(
        'This browser could not start the 3D viewer. Please try a browser with WebGL enabled.',
      );
      return;
    }
    let disposed = false,
      ready = false,
      frame = 0,
      lastTime = 0,
      loaded = 0;
    const abort = new AbortController();
    const signal = abort.signal;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const nav = new Navigation();
    const { camera } = nav;
    const scene = new T.Scene();
    const canvas = renderer.domElement;
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    canvas.setAttribute(
      'aria-label',
      'Interactive human anatomy. Drag to orbit, Shift-drag to pan, pinch or scroll to zoom, and tap a structure to inspect it.',
    );
    canvas.style.touchAction = 'none';
    el.appendChild(canvas);

    const pmrem = new T.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    room.dispose();
    pmrem.dispose();
    scene.add(new T.HemisphereLight(0xfffaf4, 0xbdb1a4, 1.05));
    const key = new T.DirectionalLight(0xfff7ea, 2.35);
    key.position.set(-2.4, 3.3, 4.3);
    const rim = new T.DirectionalLight(0xe8f2ff, 1.85);
    rim.position.set(2.8, 2.4, -3.8);
    const shadow = contactShadow();
    scene.add(key, rim, shadow);

    const { parts } = atlas;
    const width = T.MathUtils.ceilPowerOfTwo(parts.length);
    const data = new Float32Array(width * 4);
    const selectedData = new Uint8Array(width * 4);
    const partTexture = new T.DataTexture(data, width, 1, T.RGBAFormat, T.FloatType);
    const selectionTexture = new T.DataTexture(selectedData, width, 1);
    const materials = new Map(
      SYSTEMS.map((system) => [
        system.id,
        makeMaterial(system.id, system.color, partTexture, selectionTexture),
      ]),
    );
    const normalColors = new Map([...materials].map(([id, m]) => [id, m.color.clone()]));
    const geometries: T.BufferGeometry[] = [];
    const maskMaterial = focusPass(selectionTexture, true);
    const hatchMaterial = focusPass(selectionTexture, false);
    const batches: { indices: number[]; mesh: T.Mesh; mask: T.Mesh; hatch: T.Mesh }[] = [];
    const pickingMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide });
    const pickers: (T.Mesh | undefined)[] = [];
    const bounds = parts.map(
      (p) => new T.Box3(new T.Vector3().fromArray(p.bounds[0]), new T.Vector3().fromArray(p.bounds[1])),
    );
    const translated = bounds.map((b) => b.clone());
    const byId = new Map(parts.map((p, i) => [p.id, bounds[i]]));
    const centers = bounds.map((b) => b.getCenter(new T.Vector3()));
    const offsets = centers.map((c) => c.clone());
    const spread = parts.map((p, i) => {
      const angle = (SYSTEMS.findIndex((s) => s.id === p.system) / SYSTEMS.length) * Math.PI * 2;
      return new T.Vector3(Math.sin(angle) * 0.48, (centers[i].y - 0.85) * 0.28, Math.cos(angle) * 0.48);
    });
    const markersGeometry = new T.BufferGeometry();
    const markerPositions = new Float32Array(parts.length * 3);
    markersGeometry.setAttribute('position', new T.BufferAttribute(markerPositions, 3));
    const markerMaterial = new T.PointsMaterial({
      color: 0x52706d,
      size: 5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.68,
      depthTest: false,
    });
    markerMaterial.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(distance(gl_PointCoord,vec2(.5))>.5) discard;',
      );
    };
    const markers = new T.Points(markersGeometry, markerMaterial);
    markers.frustumCulled = false;
    markers.renderOrder = 10;
    scene.add(markers);

    function requestDraw() {
      if (!disposed && !frame) frame = requestAnimationFrame(draw);
    }
    redraw.current = requestDraw;

    let lastParts: SceneState | undefined;
    async function loadChunk(ci: number) {
      const chunk = atlas.chunks[ci];
      const compressed = !!chunk.gzip && typeof DecompressionStream !== 'undefined';
      const response = await fetch(compressed ? chunk.gzip! : chunk.url, { signal });
      const buffer = await decodeModelResponse(response, chunk.bytes, compressed);
      if (disposed || latest.current.atlas !== atlas) return;
      const groups = new Map<SystemId, number[]>();
      parts.forEach((p, i) => {
        if (p.chunk !== ci) return;
        const g = new T.BufferGeometry();
        g.setAttribute(
          'position',
          new T.BufferAttribute(new Float32Array(buffer, p.positions, p.vertexCount * 3), 3),
        );
        g.setAttribute(
          'normal',
          new T.BufferAttribute(new Int16Array(buffer, p.normals, p.vertexCount * 3), 3, true),
        );
        g.setAttribute('partIndex', new T.BufferAttribute(new Float32Array(p.vertexCount).fill(i), 1));
        g.setIndex(new T.BufferAttribute(new Uint32Array(buffer, p.indices, p.indexCount), 1));
        g.boundingBox = bounds[i].clone();
        g.computeBoundingSphere();
        const picker = new T.Mesh(g, pickingMaterial);
        picker.matrixAutoUpdate = false;
        pickers[i] = picker;
        geometries.push(g);
        const group = groups.get(p.system) ?? [];
        group.push(i);
        groups.set(p.system, group);
      });
      for (const [system, indices] of groups) {
        const geometry = mergeGeometries(
          indices.map((i) => pickers[i]!.geometry),
          false,
        );
        if (!geometry) throw new Error('Could not assemble anatomy geometry.');
        geometries.push(geometry);
        const mesh = new T.Mesh(geometry, materials.get(system));
        const mask = new T.Mesh(geometry, maskMaterial),
          hatch = new T.Mesh(geometry, hatchMaterial);
        mask.renderOrder = 1;
        hatch.renderOrder = 2;
        mesh.frustumCulled = mask.frustumCulled = hatch.frustumCulled = false;
        batches.push({ mesh, mask, hatch, indices });
        scene.add(mesh, mask, hatch);
      }
      lastParts = undefined;
      loaded++;
      latest.current.onProgress(Math.round((loaded / atlas.chunks.length) * 100));
      requestDraw();
    }
    (async () => {
      try {
        let cursor = 0;
        await Promise.all(
          Array.from({ length: 3 }, async () => {
            while (!disposed && cursor < atlas.chunks.length) await loadChunk(cursor++);
          }),
        );
        ready = true;
        requestDraw();
      } catch (error) {
        if (!disposed)
          latest.current.onError(error instanceof Error ? error.message : 'Could not load the anatomy.');
      }
    })();

    let amount = 0,
      hasSolid = false,
      visibleIndices: number[] = [];
    const delta = new T.Vector3();
    function updateParts(s: SceneState, repack: boolean) {
      const only = s.only ? new Set(s.only) : null;
      const hidden = new Set(s.hidden);
      const selection = new Set(s.selected);
      const systems = new Set(s.visible);
      visibleIndices = [];
      parts.forEach((p, i) => {
        const shown = s.isolate
          ? selection.has(p.id)
          : !hidden.has(p.id) && (only ? only.has(p.id) : selection.has(p.id) || systems.has(p.system));
        data[i * 4 + 3] = shown ? 1 : 0;
        selectedData[i * 4] = shown && selection.has(p.id) ? 255 : 0;
        if (shown) visibleIndices.push(i);
      });
      hasSolid = visibleIndices.some((i) => parts[i].system !== 'integumentary');
      nav.setVisible(
        visibleIndices
          .filter((i) => !hasSolid || parts[i].system !== 'integumentary')
          .map((i) => translated[i]),
      );
      if (repack) {
        const layout = createExplosionLayout(
          visibleIndices.map((i) => parts[i]),
          nav.aspect,
        );
        for (const i of visibleIndices) {
          const cell = layout.cells.get(parts[i].id)!;
          offsets[i].set(cell.x, cell.y + 0.85, 0).sub(centers[i]);
        }
      }
      for (const [id, material] of materials) {
        material.color.copy(s.monochrome ? neutral : normalColors.get(id)!);
        if (id === 'integumentary') material.opacity = hasSolid ? 0.09 : 0.88;
      }
      const showHidden = s.focus?.length && !s.hideHints && !s.monochrome && !s.isolate && amount === 0;
      for (const batch of batches) {
        batch.mesh.visible = batch.indices.some((i) => data[i * 4 + 3] === 1);
        batch.mask.visible = batch.hatch.visible =
          !!showHidden && batch.indices.some((i) => selectedData[i * 4] > 0);
      }
      let count = 0;
      for (const i of visibleIndices) {
        if (amount <= 0.45) delta.copy(spread[i]).multiplyScalar(amount / 0.45);
        else delta.lerpVectors(spread[i], offsets[i], (amount - 0.45) / 0.55);
        delta.toArray(data, i * 4);
        translated[i].copy(bounds[i]).translate(delta);
        const picker = pickers[i];
        if (picker) {
          picker.position.copy(delta);
          picker.updateMatrix();
          picker.updateMatrixWorld(true);
        }
        if (amount > 0.75) {
          translated[i].getCenter(delta).toArray(markerPositions, count * 3);
          count++;
        }
      }
      markers.visible = count > 0;
      markersGeometry.setDrawRange(0, count);
      if (count) markersGeometry.attributes.position.needsUpdate = true;
      shadow.visible =
        !s.isolate &&
        !s.only &&
        !s.focus?.length &&
        amount < 0.04 &&
        visibleIndices.some((i) => bounds[i].min.y < 0.04) &&
        visibleIndices.some((i) => bounds[i].max.y > 1.3);
      partTexture.needsUpdate = true;
      selectionTexture.needsUpdate = true;
      lastParts = s;
    }

    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();
    const hitPoint = new T.Vector3();
    const intersections: T.Intersection[] = [];
    const projected = new T.Vector3();
    let w = 0,
      h = 0;
    // Check nearest bounding boxes first. Distant triangles cannot displace a
    // closer true hit, and hidden anatomy never competes for a quiz answer.
    function pick(x: number, y: number, nearby = 0) {
      if (!ready) return;
      pointer.set((x / w) * 2 - 1, 1 - (y / h) * 2);
      raycaster.setFromCamera(pointer, camera);
      const candidates: { i: number; distance: number }[] = [];
      let fallback = -1,
        best = nearby;
      for (const i of visibleIndices) {
        if (hasSolid && parts[i].system === 'integumentary') continue;
        const box = translated[i];
        if (raycaster.ray.intersectBox(box, hitPoint)) {
          candidates.push({
            i,
            distance: box.containsPoint(camera.position) ? 0 : hitPoint.distanceTo(camera.position),
          });
        }
        if (nearby && amount > 0.45) {
          box.getCenter(projected).project(camera);
          const score = Math.hypot(((projected.x - pointer.x) * w) / 2, ((projected.y - pointer.y) * h) / 2);
          if (score < best && Math.abs(projected.z) <= 1) {
            best = score;
            fallback = i;
          }
        }
      }
      candidates.sort((a, b) => a.distance - b.distance);
      let nearest = Infinity,
        index = -1;
      const point = new T.Vector3();
      for (const { i, distance } of candidates) {
        if (distance > nearest) break;
        intersections.length = 0;
        raycaster.intersectObject(pickers[i]!, false, intersections);
        if (intersections.length && intersections[0].distance < nearest) {
          index = i;
          point.copy(intersections[0].point);
          nearest = intersections[0].distance;
        }
      }
      if (index >= 0) return { index, point };
      if (fallback >= 0) return { index: fallback, point: translated[fallback].getCenter(point) };
    }

    const hover = document.createElement('div');
    hover.className = 'part-hover';
    hover.setAttribute('role', 'tooltip');
    hover.hidden = true;
    el.appendChild(hover);
    let hoverTimer = 0;
    function hideHover() {
      window.clearTimeout(hoverTimer);
      hover.hidden = true;
    }
    function position(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      return new T.Vector2(e.clientX - rect.left, e.clientY - rect.top);
    }
    function showHover(e: PointerEvent) {
      hideHover();
      const { state } = latest.current;
      if (e.pointerType === 'touch' || e.buttons || state.hideHints || state.rotate) return;
      const { x, y } = position(e);
      hoverTimer = window.setTimeout(() => {
        const current = latest.current.state;
        if (disposed || current.hideHints || current.rotate || touches.size) return;
        const hit = pick(x, y, 12);
        if (!hit) return;
        hover.textContent = displayName(
          parts[hit.index].name,
          document.documentElement.lang === 'ar' ? 'ar' : 'en',
        );
        hover.hidden = false;
        hover.style.left = Math.max(8, Math.min(x + 14, w - hover.offsetWidth - 8)) + 'px';
        hover.style.top =
          Math.max(8, y + hover.offsetHeight + 25 > h ? y - hover.offsetHeight - 10 : y + 16) + 'px';
      }, 160);
    }

    const tap = new PointerTap();
    const touches = new Map<number, T.Vector2>();
    const dragStart = new T.Vector2();
    let dragging = false,
      panMode = false;
    let pinch: ReturnType<Navigation['beginPinch']> | undefined;
    function syncPointers() {
      pinch = undefined;
      if (touches.size === 2) {
        const [a, b] = touches.values();
        const x = (a.x + b.x) / 2,
          y = (a.y + b.y) / 2;
        pinch = nav.beginPinch(x, y, a.distanceTo(b), pick(x, y)?.point);
      } else if (touches.size === 1) {
        const [remaining] = touches.values();
        dragStart.copy(remaining);
        dragging = false;
      } else if (!touches.size) {
        canvas.style.cursor = '';
      }
    }
    function down(e: PointerEvent) {
      hideHover();
      canvas.setPointerCapture(e.pointerId);
      tap.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch' ? 12 : 5);
      const start = position(e);
      if (touches.size === 0) {
        panMode = !!(e.button || e.shiftKey || e.ctrlKey || e.metaKey || latest.current.state.pan);
      }
      touches.set(e.pointerId, start);
      syncPointers();
      canvas.style.cursor = panMode ? 'move' : 'grabbing';
    }
    function move(e: PointerEvent) {
      const previous = touches.get(e.pointerId);
      if (!previous) {
        showHover(e);
        return;
      }
      tap.move(e.pointerId, e.clientX, e.clientY);
      const current = position(e);
      // Tolerate the same finger drift as PointerTap. A tap should never
      // nudge the model out from beneath the user's fingertip.
      const dx = current.x - previous.x,
        dy = current.y - previous.y;
      if (pinch) {
        const [a, b] = touches.values();
        const other = previous === a ? b : a;
        pinch((current.x + other.x) / 2, (current.y + other.y) / 2, current.distanceTo(other));
      } else if (touches.size === 1) {
        if (!dragging && current.distanceTo(dragStart) <= (e.pointerType === 'touch' ? 12 : 5)) return;
        dragging = true;
        if (panMode || amount > 0.8) nav.pan(dx, dy);
        else nav.rotate(dx, dy);
      }
      previous.copy(current);
      requestDraw();
    }
    function up(e: PointerEvent) {
      const isTap = tap.up(e.pointerId, e.clientX, e.clientY);
      touches.delete(e.pointerId);
      syncPointers();
      requestDraw();
      if (!isTap || e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey) return;
      const { x, y } = position(e);
      const hit = pick(x, y, e.pointerType === 'touch' ? 24 : 14);
      if (hit) latest.current.onSelect(parts[hit.index].id);
    }
    function cancel(e: PointerEvent) {
      if (!touches.delete(e.pointerId)) return;
      tap.cancel(e.pointerId);
      syncPointers();
      requestDraw();
    }
    const wheelAnchor = new T.Vector2();
    let wheelTime = -Infinity,
      wheelPoint: T.Vector3 | undefined;
    function wheel(e: WheelEvent) {
      if (!e.deltaY) return;
      e.preventDefault();
      hideHover();
      const cursor = position(e);
      if (e.deltaY < 0 && (e.timeStamp - wheelTime > 180 || wheelAnchor.distanceTo(cursor) > 10)) {
        wheelPoint = pick(cursor.x, cursor.y)?.point;
        wheelAnchor.copy(cursor);
      }
      wheelTime = e.deltaY < 0 ? e.timeStamp : -Infinity;
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? h : 1);
      const scale = Math.exp(T.MathUtils.clamp(pixels * (e.ctrlKey ? 0.009 : 0.0021), -0.5, 0.5));
      nav.zoom(scale, cursor.x, cursor.y, wheelPoint);
      requestDraw();
    }
    canvas.addEventListener('pointerdown', down, { signal });
    canvas.addEventListener('pointermove', move, { signal });
    canvas.addEventListener('pointerup', up, { signal });
    canvas.addEventListener('pointercancel', cancel, { signal });
    canvas.addEventListener('lostpointercapture', cancel, { signal });
    canvas.addEventListener('pointerleave', hideHover, { signal });
    canvas.addEventListener('wheel', wheel, { passive: false, signal });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        latest.current.onError('The 3D session was paused by your device. Reload to continue.');
      },
      { signal },
    );

    let framingKey = '',
      scopeKey = '',
      commandKey = latest.current.state.command?.key;
    let fittedBoxes = bounds;
    const direction = new T.Vector3();
    const lastDirection = new T.Vector3();
    function draw(time: number) {
      frame = 0;
      if (disposed || latest.current.atlas !== atlas) return;
      const dt = T.MathUtils.clamp((time - lastTime) / 1000, 0.001, 0.05);
      lastTime = time;
      const { state: s, framing = emptyInsets, onDirection } = latest.current;
      const { clientWidth, clientHeight } = el;
      if (!clientWidth || !clientHeight) return;
      const resized = w !== clientWidth || h !== clientHeight;
      if (resized) {
        w = clientWidth;
        h = clientHeight;
        renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 || h < 600 ? 1.5 : 2));
        hatchMaterial.uniforms.dpr.value = renderer.getPixelRatio();
        renderer.setSize(w, h, false);
      }
      const nextFrame = [w, h, framing.left, framing.right, framing.top, framing.bottom].join(':');
      const reframe = nextFrame !== framingKey;
      if (reframe) {
        nav.resize(w, h, framing);
        framingKey = nextFrame;
      }
      const requested = s.isolate || s.only ? 0 : T.MathUtils.clamp(s.explode, 0, 1);
      const wasMoving = amount !== requested;
      const repack = amount === 0 && requested > 0;
      if (wasMoving) {
        amount = T.MathUtils.damp(amount, requested, 10, dt);
        if (s.only || s.isolate || reducedMotion.matches || Math.abs(amount - requested) < 0.0003)
          amount = requested;
      }
      const partsChanged =
        lastParts?.visible !== s.visible ||
        lastParts?.selected !== s.selected ||
        lastParts?.only !== s.only ||
        lastParts?.hidden !== s.hidden ||
        lastParts?.isolate !== s.isolate ||
        lastParts?.monochrome !== s.monochrome ||
        lastParts?.focus !== s.focus ||
        lastParts?.hideHints !== s.hideHints;
      if (partsChanged || wasMoving || (reframe && amount > 0)) {
        updateParts(s, amount > 0 && (repack || reframe || partsChanged));
        hideHover();
      }
      if (s.hideHints && !hover.hidden) hideHover();
      if (!touches.size) canvas.style.cursor = s.pan || amount > 0.8 ? 'move' : '';

      // Framing follows the chosen region. Multiple accepted meshes, highlights
      // and toggled landmarks can all change without moving the learner's view.
      const focus = s.isolate ? s.selected : s.focus?.length ? s.focus : s.only;
      const focused = !s.hideHints && !s.isolate && !!s.focus?.length && !!s.selected.length;
      const kind = focused
        ? 'context'
        : s.isolate || s.only
          ? 'detail'
          : amount > 0
            ? 'inventory'
            : focus
              ? 'context'
              : 'body';
      // Presets and new regions increment reset. A layer switch within the
      // current region should retain the same orbit, magnification and pan.
      const targetKey = s.only && !s.isolate && !s.hideHints && !focused ? 'region' : focus?.join(',');
      const nextKey = [kind, s.view, s.angle, s.reset, targetKey].join(':');
      const command = s.command?.key !== commandKey ? s.command?.type : undefined;
      commandKey = s.command?.key;
      const newScope = nextKey !== scopeKey || command === 'fit';
      if (reframe || newScope || wasMoving || (amount > 0 && partsChanged)) {
        const keepPose = reframe && !newScope && !wasMoving && !amount;
        if (!keepPose) {
          if (kind === 'inventory') fittedBoxes = visibleIndices.map((i) => translated[i]);
          else if (focus) fittedBoxes = focus.map((id) => byId.get(id)).filter((b): b is T.Box3 => !!b);
          else fittedBoxes = visibleIndices.map((i) => bounds[i]);
          if (!fittedBoxes.length) fittedBoxes = bounds;
        }
        nav.fit(fittedBoxes, kind, amount > 0.45 ? 'front' : s.view, amount > 0.45 ? 0 : s.angle, keepPose);
        scopeKey = nextKey;
        wheelTime = -Infinity;
        hideHover();
      }
      if (command) {
        const step = T.MathUtils.degToRad(15);
        if (command === 'in' || command === 'out') nav.zoom(command === 'in' ? 0.78 : 1 / 0.78);
        if (command === 'left' || command === 'right') nav.orbit(command === 'left' ? -step : step, 0);
        if (command === 'up' || command === 'down') nav.orbit(0, command === 'up' ? step : -step);
      }
      const spinning = s.rotate && amount < 0.4 && !touches.size;
      if (spinning) nav.orbit(dt * 0.26, 0);
      const moving = nav.step(dt, reducedMotion.matches);
      camera.getWorldDirection(direction).negate();
      if (onDirection && direction.distanceToSquared(lastDirection) > 1e-12) {
        onDirection(direction.x, direction.y, direction.z);
        lastDirection.copy(direction);
      }
      renderer.render(scene, camera);
      if (moving || spinning || amount !== requested) requestDraw();
    }
    const observer = new ResizeObserver(requestDraw);
    observer.observe(el);
    requestDraw();
    return () => {
      disposed = true;
      redraw.current = null;
      abort.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      hideHover();
      hover.remove();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials.values()) material.dispose();
      maskMaterial.dispose();
      hatchMaterial.dispose();
      pickingMaterial.dispose();
      shadow.geometry.dispose();
      shadow.material.map?.dispose();
      shadow.material.dispose();
      markersGeometry.dispose();
      markerMaterial.dispose();
      environment.dispose();
      selectionTexture.dispose();
      partTexture.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [atlas]);
  return <div className="scene" ref={host} />;
}
