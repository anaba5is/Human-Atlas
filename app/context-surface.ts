import * as T from 'three';

// Render a view-dependent contour from the same world-space geometry used by
// the viewer. Custom blending keeps these meshes in the early opaque queue:
// the solid lesson geometry overwrites the contour, never the reverse.
export function contextMaterial(skin: boolean) {
  return new T.ShaderMaterial({
    uniforms: {
      ink: { value: new T.Vector3() },
      strength: { value: skin ? 0.23 : 0.19 },
      wash: { value: skin ? 0.014 : 0.023 },
    },
    vertexShader: `
      varying vec3 eye;
      varying vec3 n;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        eye = -p.xyz;
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader: `
      varying vec3 eye;
      varying vec3 n;
      uniform vec3 ink;
      uniform float strength;
      uniform float wash;
      void main() {
        float facing = abs(dot(normalize(eye), normalize(n)));
        float rim = 1. - smoothstep(.0, .46, facing);
        gl_FragColor = vec4(ink, wash + strength * rim * rim);
      }
    `,
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    blendSrcAlpha: T.OneFactor,
    blendDstAlpha: T.OneMinusSrcAlphaFactor,
  });
}
