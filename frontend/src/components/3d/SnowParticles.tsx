'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

let cachedFlakeTex1: THREE.CanvasTexture | null = null;
let cachedFlakeTex2: THREE.CanvasTexture | null = null;
let cachedBokehTex: THREE.CanvasTexture | null = null;

/**
 * Draws a delicate, airy 6-branch ice crystal with soft translucent outer feathering
 * so hero crystals blend naturally rather than looking like sharp 2D icons.
 */
function getSnowflakeTexture(variant: 0 | 1 = 0): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (variant === 0 && cachedFlakeTex1) return cachedFlakeTex1;
  if (variant === 1 && cachedFlakeTex2) return cachedFlakeTex2;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft outer icy core & glow
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 58);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  glow.addColorStop(0.28, 'rgba(240, 249, 255, 0.34)');
  glow.addColorStop(0.65, 'rgba(186, 230, 253, 0.1)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(224, 242, 254, 0.9)';
  ctx.shadowBlur = 7;

  for (let arm = 0; arm < 6; arm++) {
    ctx.save();
    ctx.rotate((arm * Math.PI) / 3);

    ctx.lineWidth = variant === 0 ? 2.2 : 1.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -44);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    const branches = variant === 0 ? [16, 28, 38] : [14, 26, 36];
    const lengths = variant === 0 ? [11, 13, 8] : [9, 15, 7];

    branches.forEach((dist, idx) => {
      const len = lengths[idx];
      const angle = Math.PI / 3;
      const bx = Math.sin(angle) * len;
      const by = Math.cos(angle) * len;

      ctx.beginPath();
      ctx.moveTo(-bx, -dist - by);
      ctx.lineTo(0, -dist);
      ctx.lineTo(bx, -dist - by);
      ctx.stroke();
    });

    ctx.beginPath();
    ctx.arc(0, -45, variant === 0 ? 1.8 : 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const hexRadius = variant === 0 ? 9 : 11;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const hx = Math.cos(a) * hexRadius;
    const hy = Math.sin(a) * hexRadius;
    if (i === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 3.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  if (variant === 0) cachedFlakeTex1 = tex;
  else cachedFlakeTex2 = tex;
  return tex;
}

/**
 * Fluffy organic snow puff texture for primary natural snowflakes & soft depth bokeh.
 */
function getSoftSnowBokehTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedBokehTex) return cachedBokehTex;

  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Organic fluffy cluster made of slight overlapping soft radial puffs
    const drawPuff = (x: number, y: number, r: number, peakAlpha: number) => {
      const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, `rgba(255, 255, 255, ${peakAlpha})`);
      grad.addColorStop(0.32, `rgba(241, 248, 255, ${peakAlpha * 0.68})`);
      grad.addColorStop(0.68, `rgba(186, 230, 253, ${peakAlpha * 0.18})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    };
    drawPuff(48, 48, 42, 0.92);
    drawPuff(43, 45, 26, 0.35);
    drawPuff(53, 50, 24, 0.30);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedBokehTex = tex;
  return tex;
}

const SNOW_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBaseSize;
  uniform float uSwirlStrength;
  uniform float uXSpan;
  uniform float uZMin;
  uniform float uZRange;
  uniform float uYMin;
  uniform float uYSpan;

  attribute vec3 aVelocity;
  attribute float aScale;
  attribute float aSpin;
  attribute float aPhase;
  attribute float aTwinkle;

  varying float vAngle;
  varying float vAlpha;

  void main() {
    float rawY = position.y - aVelocity.y * uTime;
    float wrappedY = uYMin + mod(rawY - uYMin, uYSpan);

    // Gió đông chuyển nhịp chậm, mềm mại theo chu kỳ ~14–34 giây
    float gustX = (sin(uTime * 0.18) * 0.32 + sin(uTime * 0.47) * 0.11 + 0.05) * uSwirlStrength;
    float gustZ = (cos(uTime * 0.14) * 0.22 + sin(uTime * 0.36) * 0.08) * uSwirlStrength;

    // Dao động lắc ngang tự nhiên như bông tuyết nhẹ chao liệng trong không khí
    float halfX = uXSpan * 0.55;
    float swayX = sin(uTime * 0.55 + aPhase + wrappedY * 0.42) * 0.46
                + sin(uTime * 0.27 + aPhase * 1.9) * 0.24;
    float rawX = position.x + (aVelocity.x + gustX * 0.45) * uTime + swayX * uSwirlStrength;
    float wrappedX = mod(rawX + halfX, halfX * 2.0) - halfX;

    float swayZ = cos(uTime * 0.46 + aPhase + wrappedY * 0.38) * 0.36
                + cos(uTime * 0.23 + aPhase * 1.4) * 0.18;
    float rawZ = position.z + (aVelocity.z + gustZ * 0.45) * uTime + swayZ * uSwirlStrength;
    float wrappedZ = uZMin + mod(rawZ - uZMin, max(0.01, uZRange));

    vec4 mvPosition = modelViewMatrix * vec4(wrappedX, wrappedY, wrappedZ, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(1.6, -mvPosition.z);
    gl_PointSize = clamp(uBaseSize * aScale * uPixelRatio * (310.0 / depth), 1.4, 52.0);

    vAngle = uTime * aSpin + aPhase;

    // Fade-in mượt ở đỉnh trời và fade-out êm khi sát mặt tuyết để không bị giật chu kỳ
    float bottomFade = smoothstep(uYMin, uYMin + 0.95, wrappedY);
    float topFade = 1.0 - smoothstep(uYMin + uYSpan - 1.6, uYMin + uYSpan, wrappedY);
    float edgeFadeY = bottomFade * topFade;

    float glint = 0.78 + 0.22 * sin(uTime * aTwinkle + aPhase * 1.7);
    vAlpha = glint * edgeFadeY;
  }
`;

const SNOW_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAngle;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float c = cos(vAngle);
    float s = sin(vAngle);
    vec2 rotated = vec2(
      centered.x * c - centered.y * s,
      centered.x * s + centered.y * c
    ) + vec2(0.5);

    if (rotated.x < 0.0 || rotated.x > 1.0 || rotated.y < 0.0 || rotated.y > 1.0) {
      discard;
    }

    vec4 texColor = texture2D(uMap, rotated);
    if (texColor.a < 0.02) discard;

    gl_FragColor = vec4(uColor * texColor.rgb, texColor.a * uOpacity * vAlpha);
  }
`;

interface SnowflakeLayerProps {
  count: number;
  baseSize: number;
  opacity: number;
  texture: THREE.CanvasTexture | null;
  speedMultiplier?: number;
  swirlStrength?: number;
  spinRange?: number;
  color?: string;
  zBounds?: [number, number];
  xSpan?: number;
}

function SnowflakeLayer({
  count,
  baseSize,
  opacity,
  texture,
  speedMultiplier = 1,
  swirlStrength = 1,
  spinRange = 0.6,
  color = '#ffffff',
  zBounds = [-8.5, 4.4],
  xSpan = 22,
}: SnowflakeLayerProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { gl } = useThree();

  const [zMin, zMax] = zBounds;
  const zRange = zMax - zMin;

  const { positions, velocities, phases, scales, spins, twinkles } = useMemo(() => {
    if (count <= 0) {
      return {
        positions: new Float32Array(0),
        velocities: new Float32Array(0),
        phases: new Float32Array(0),
        scales: new Float32Array(0),
        spins: new Float32Array(0),
        twinkles: new Float32Array(0),
      };
    }

    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const phs = new Float32Array(count);
    const scl = new Float32Array(count);
    const spn = new Float32Array(count);
    const twk = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * xSpan;
      pos[i * 3 + 1] = 0.25 + Math.random() * 11.4;
      pos[i * 3 + 2] = zMin + Math.random() * zRange;

      // Rơi nhẹ nhàng chậm rãi (0.35 - 0.80 m/s trước khi nhân speedMultiplier 0.36..0.58)
      vel[i * 3] = (Math.random() - 0.5) * 0.22;
      vel[i * 3 + 1] = (0.35 + Math.random() * 0.45) * speedMultiplier;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.20;

      phs[i] = Math.random() * Math.PI * 2;
      scl[i] = 0.6 + Math.random() * 0.85;
      spn[i] = (Math.random() - 0.5) * 2 * spinRange;
      twk[i] = 0.45 + Math.random() * 0.9;
    }

    return {
      positions: pos,
      velocities: vel,
      phases: phs,
      scales: scl,
      spins: spn,
      twinkles: twk,
    };
  }, [count, speedMultiplier, spinRange, xSpan, zMin, zRange]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(2, gl.getPixelRatio() || 1) },
        uBaseSize: { value: baseSize },
        uSwirlStrength: { value: swirlStrength },
        uXSpan: { value: xSpan },
        uZMin: { value: zMin },
        uZRange: { value: zRange },
        uYMin: { value: 0.22 },
        uYSpan: { value: 11.18 },
        uMap: { value: texture },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl, baseSize, swirlStrength, xSpan, zMin, zRange, texture, color, opacity]);

  useEffect(() => {
    const refCurrent = pointsRef.current;
    return () => {
      if (refCurrent) {
        refCurrent.geometry.dispose();
      }
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame((state) => {
    if (count <= 0) return;
    shaderMaterial.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  if (count <= 0) return null;

  return (
    <points ref={pointsRef} key={`points-layer-${count}`} material={shaderMaterial} frustumCulled={false}>
      <bufferGeometry key={`geo-${count}`}>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aVelocity"
          count={velocities.length / 3}
          array={velocities}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScale"
          count={scales.length}
          array={scales}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSpin"
          count={spins.length}
          array={spins}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          count={phases.length}
          array={phases}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aTwinkle"
          count={twinkles.length}
          array={twinkles}
          itemSize={1}
        />
      </bufferGeometry>
    </points>
  );
}

export const SnowParticles = React.memo(function SnowParticles({
  count = 1600,
  spreadScale = 1,
}: {
  count?: number;
  spreadScale?: number;
}) {
  const flakeTex1 = useMemo(() => getSnowflakeTexture(0), []);
  const flakeTex2 = useMemo(() => getSnowflakeTexture(1), []);
  const bokehTex = useMemo(() => getSoftSnowBokehTexture(), []);

  if (!count || count <= 0) return null;

  // 4 lớp tuyết tự nhiên & bồng bềnh:
  // 1. Bông tuyết mềm tiền cảnh (10%) tạo chiều sâu không gian
  // 2. Bông tuyết xốp chính (42%) rơi chậm chao liệng tự nhiên
  // 3. Tinh thể 6 cánh mảnh dịu (22%) điểm xuyết xoay chậm
  // 4. Bụi sương băng mịn ở xa (26%) trôi rất chậm
  const bokehCount = Math.max(24, Math.floor(count * 0.1));
  const softPrimaryCount = Math.floor(count * 0.42);
  const crystalFlakeCount = Math.floor(count * 0.22);
  const fineDustCount = Math.max(0, count - bokehCount - softPrimaryCount - crystalFlakeCount);

  return (
    <group key={`snow-group-${count}`}>
      {bokehCount > 0 && (
        <SnowflakeLayer
          count={bokehCount}
          baseSize={0.32}
          opacity={0.36}
          texture={bokehTex}
          speedMultiplier={0.58}
          swirlStrength={0.85}
          spinRange={0.3}
          color="#e0f2fe"
          zBounds={[1.8 * spreadScale, 4.8 * spreadScale]}
          xSpan={16 * spreadScale}
        />
      )}

      {softPrimaryCount > 0 && (
        <SnowflakeLayer
          count={softPrimaryCount}
          baseSize={0.165}
          opacity={0.84}
          texture={bokehTex}
          speedMultiplier={0.46}
          swirlStrength={0.75}
          spinRange={0.45}
          color="#ffffff"
          zBounds={[-5.5 * spreadScale, 3.2 * spreadScale]}
          xSpan={22 * spreadScale}
        />
      )}

      {crystalFlakeCount > 0 && (
        <SnowflakeLayer
          count={crystalFlakeCount}
          baseSize={0.21}
          opacity={0.72}
          texture={flakeTex1}
          speedMultiplier={0.42}
          swirlStrength={0.65}
          spinRange={0.55}
          color="#eef6ff"
          zBounds={[-7.5 * spreadScale, 2.8 * spreadScale]}
          xSpan={24 * spreadScale}
        />
      )}

      {fineDustCount > 0 && (
        <SnowflakeLayer
          count={fineDustCount}
          baseSize={0.085}
          opacity={0.58}
          texture={flakeTex2}
          speedMultiplier={0.36}
          swirlStrength={0.45}
          spinRange={0.35}
          color="#e2e8f0"
          zBounds={[-10.5 * spreadScale, 3.5 * spreadScale]}
          xSpan={26 * spreadScale}
        />
      )}
    </group>
  );
});
