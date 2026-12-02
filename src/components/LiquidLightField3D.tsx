import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface LiquidLightField3DProps {
  pulseTrigger?: number;
}

const _targetPointer = new THREE.Vector2(0, 0);
const _currentPointer = new THREE.Vector2(0, 0);
const _prevPointer = new THREE.Vector2(0, 0);

const meshVertexShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uRippleStrength;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vEdgeFade;

  float liquidHeight(vec2 p, float t, vec2 ptr, float ripple) {
    float w1 = sin(p.x * 0.72 + t * 0.85) * cos(p.y * 0.65 - t * 0.65) * 0.58;
    float w2 = sin((p.x * 0.55 - p.y * 0.85) * 1.15 + t * 1.15) * 0.36;
    float w3 = cos(length(p * 0.65) - t * 1.1) * 0.24;

    // Interactive cursor liquid-light ripple
    vec2 ptrWorld = vec2(ptr.x * 4.5, ptr.y * 2.6);
    float dist = length(p - ptrWorld);
    float cursorWave = sin(dist * 3.4 - t * 4.8) * exp(-dist * 0.55) * (0.45 + ripple * 0.55);
    float cursorLift = exp(-dist * 0.48) * 0.42;

    return w1 + w2 + w3 + cursorWave + cursorLift;
  }

  void main() {
    vec3 pos = position;
    float h = liquidHeight(pos.xy, uTime, uPointer, uRippleStrength);
    pos.z += h;

    // Compute analytical finite-difference normal for crisp liquid-chrome highlights
    float eps = 0.08;
    float hx = liquidHeight(pos.xy + vec2(eps, 0.0), uTime, uPointer, uRippleStrength);
    float hy = liquidHeight(pos.xy + vec2(0.0, eps), uTime, uPointer, uRippleStrength);
    vec3 computedNormal = normalize(vec3(h - hx, h - hy, eps));

    vElevation = h;
    vNormal = normalize(normalMatrix * computedNormal);

    float radialDist = length(pos.xy * vec2(0.14, 0.22));
    vEdgeFade = 1.0 - smoothstep(0.42, 1.0, radialDist);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const meshFragmentShader = `
  uniform float uTime;
  uniform vec3 uColorCyan;
  uniform vec3 uColorIndigo;
  uniform vec3 uColorViolet;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vEdgeFade;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 n = normalize(vNormal);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, n)), 2.2);

    // Liquid-chrome specular sheen
    vec3 lightDir = normalize(vec3(0.4, 0.7, 1.0));
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(0.0, dot(n, halfVec)), 36.0);

    float waveBand = clamp(vElevation * 0.65 + 0.5, 0.0, 1.0);
    float shift = sin(uTime * 0.4 + vWorldPos.x * 0.35) * 0.5 + 0.5;

    vec3 deepBase = mix(uColorIndigo * 0.35, uColorViolet * 0.45, shift);
    vec3 crestGlow = mix(uColorCyan, uColorViolet, waveBand);
    vec3 color = mix(deepBase, crestGlow, fresnel * 0.85 + smoothstep(0.1, 0.9, waveBand) * 0.45);

    // Chrome specular highlights
    color += vec3(0.85, 0.96, 1.0) * spec * 0.9;

    // Subtle contour filaments along elevation bands
    float contour = abs(fract(vElevation * 3.5) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.06, contour);
    color += uColorCyan * line * 0.38;

    float alpha = vEdgeFade * clamp(0.18 + fresnel * 0.65 + spec * 0.5 + line * 0.25, 0.0, 0.92);
    gl_FragColor = vec4(color, alpha);
  }
`;

const particleVertexShader = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uRippleStrength;
  attribute float aScale;
  attribute float aPhase;
  varying float vMix;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    float w1 = sin(pos.x * 0.72 + uTime * 0.85) * cos(pos.y * 0.65 - uTime * 0.65) * 0.58;
    float w2 = sin((pos.x * 0.55 - pos.y * 0.85) * 1.15 + uTime * 1.15) * 0.36;
    vec2 ptrWorld = vec2(uPointer.x * 4.5, uPointer.y * 2.6);
    float dist = length(pos.xy - ptrWorld);
    float cursorWave = sin(dist * 3.4 - uTime * 4.8) * exp(-dist * 0.55) * (0.45 + uRippleStrength * 0.55);

    pos.z += w1 + w2 + cursorWave + sin(uTime * 1.4 + aPhase) * 0.14;
    pos.x += sin(uTime * 0.35 + aPhase) * 0.12;
    pos.y += cos(uTime * 0.3 + aPhase) * 0.12;

    float radialDist = length(pos.xy * vec2(0.14, 0.22));
    float edgeFade = 1.0 - smoothstep(0.4, 0.98, radialDist);

    vMix = fract(aPhase * 0.3183 + pos.z * 0.22);
    vAlpha = edgeFade * (0.45 + 0.55 * sin(uTime * 1.7 + aPhase * 3.0));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * uPixelRatio * (34.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  uniform vec3 uColorCyan;
  uniform vec3 uColorIndigo;
  uniform vec3 uColorViolet;
  varying float vMix;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = exp(-dist * 7.2);
    float halo = pow(1.0 - dist * 2.0, 2.2);
    float glow = core * 0.85 + halo * 0.65;

    vec3 c1 = mix(uColorIndigo, uColorViolet, smoothstep(0.0, 0.55, vMix));
    vec3 col = mix(c1, uColorCyan, smoothstep(0.45, 1.0, vMix));
    col += vec3(0.8, 0.95, 1.0) * core * 0.5;

    gl_FragColor = vec4(col * 1.3, glow * vAlpha);
  }
`;

export default function LiquidLightField3D({ pulseTrigger = 0 }: LiquidLightField3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef(0);

  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseRef.current = 1.4;
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, -1.6, 6.2);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const fieldGroup = new THREE.Group();
    fieldGroup.rotation.x = -0.32;
    scene.add(fieldGroup);

    // 1. Sculptural Liquid-Light Mesh Surface (no rigid geometric boxes/spheres)
    const planeGeo = new THREE.PlaneGeometry(14, 9, 128, 84);
    const planeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uRippleStrength: { value: 0.2 },
        uColorCyan: { value: new THREE.Color('#22D3EE') },
        uColorIndigo: { value: new THREE.Color('#4F46E5') },
        uColorViolet: { value: new THREE.Color('#A855F7') },
      },
      vertexShader: meshVertexShader,
      fragmentShader: meshFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const liquidMesh = new THREE.Mesh(planeGeo, planeMat);
    fieldGroup.add(liquidMesh);

    // 2. Kinetic Particle Field suspended across the liquid manifold
    const particleCount = 2400;
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Deterministic stratified organic distribution
      const u = ((i * 0.61803398875) % 1) - 0.5;
      const v = (i / particleCount) - 0.5;
      const jitterX = Math.sin(i * 12.9898) * 0.32;
      const jitterY = Math.cos(i * 78.233) * 0.32;

      positions[i * 3] = u * 13.5 + jitterX;
      positions[i * 3 + 1] = v * 8.6 + jitterY;
      positions[i * 3 + 2] = 0.08 + (i % 9) * 0.035;

      scales[i] = 1.4 + (i % 5) * 0.65;
      phases[i] = (i / particleCount) * Math.PI * 6.0;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uRippleStrength: { value: 0.2 },
        uColorCyan: { value: new THREE.Color('#22D3EE') },
        uColorIndigo: { value: new THREE.Color('#6366F1') },
        uColorViolet: { value: new THREE.Color('#C084FC') },
      },
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    fieldGroup.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      _targetPointer.set(
        THREE.MathUtils.clamp(nx, -1.2, 1.2),
        THREE.MathUtils.clamp(ny, -1.2, 1.2)
      );
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const motionScale = prefersReducedMotion ? 0.12 : 1.0;

      _prevPointer.copy(_currentPointer);
      _currentPointer.x = THREE.MathUtils.damp(_currentPointer.x, _targetPointer.x, 5.2, delta);
      _currentPointer.y = THREE.MathUtils.damp(_currentPointer.y, _targetPointer.y, 5.2, delta);

      const pointerSpeed = _currentPointer.distanceTo(_prevPointer) * 18.0;
      pulseRef.current = THREE.MathUtils.damp(
        pulseRef.current,
        Math.min(0.25 + pointerSpeed, 1.5),
        3.5,
        delta
      );

      planeMat.uniforms.uTime.value = elapsed * motionScale;
      planeMat.uniforms.uPointer.value.copy(_currentPointer);
      planeMat.uniforms.uRippleStrength.value = pulseRef.current;

      particleMat.uniforms.uTime.value = elapsed * motionScale;
      particleMat.uniforms.uPointer.value.copy(_currentPointer);
      particleMat.uniforms.uRippleStrength.value = pulseRef.current;

      // Subtle camera parallax tilt toward cursor
      fieldGroup.rotation.y = THREE.MathUtils.damp(
        fieldGroup.rotation.y,
        _currentPointer.x * 0.14,
        3.2,
        delta
      );
      fieldGroup.rotation.x = THREE.MathUtils.damp(
        fieldGroup.rotation.x,
        -0.32 - _currentPointer.y * 0.08,
        3.2,
        delta
      );

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();

      planeGeo.dispose();
      planeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive liquid light kinetic particle field"
      className="h-full w-full"
    />
  );
}
