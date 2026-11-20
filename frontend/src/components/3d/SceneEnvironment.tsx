"use client";

import React, { useMemo, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Send, X } from "lucide-react";

let cachedSnowMicroTexture: THREE.CanvasTexture | null = null;
let cachedOpticalBloomTexture: THREE.CanvasTexture | null = null;
let cachedStarAuraTexture: THREE.CanvasTexture | null = null;
let cachedSnowGroundTexture: THREE.CanvasTexture | null = null;
let cachedSnowGroundGeometry: THREE.BufferGeometry | null = null;
let cachedSnowSkirtGeometry: THREE.CylinderGeometry | null = null;
let cachedMoonSurfaceTexture: THREE.CanvasTexture | null = null;
let cachedMoonHaloTexture: THREE.CanvasTexture | null = null;
let cachedStarFlareTexture: THREE.CanvasTexture | null = null;

function createSnowMicroTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedSnowMicroTexture) return cachedSnowMicroTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const val = Math.floor(195 + Math.random() * 60);
    imgData.data[i] = val;
    imgData.data[i + 1] = val;
    imgData.data[i + 2] = val;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(31, 31);
  cachedSnowMicroTexture = texture;
  return texture;
}

/**
 * Soft radial optical bloom sprite texture for realistic 3D Bloom Halos
 * around fairy string lights and warm tree core.
 */
function createOpticalBloomTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedOpticalBloomTexture) return cachedOpticalBloomTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(254, 240, 138, 0.78)');
  grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.28)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedOpticalBloomTexture = tex;
  return tex;
}

/**
 * Soft diffuse warm aura texture specifically for the tree top star.
 * Uses a gentle continuous falloff without any harsh inner white/pink core,
 * ensuring no pinpoint or circular boundary is projected onto the star geometry.
 */
function createStarAuraTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedStarAuraTexture) return cachedStarAuraTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  // Vầng hào quang sao tản mượt mà, tuyệt đối không có tâm điểm gắt hay viền tròn cắt
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 112);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
  grad.addColorStop(0.25, 'rgba(251, 191, 36, 0.42)');
  grad.addColorStop(0.55, 'rgba(245, 158, 11, 0.18)');
  grad.addColorStop(0.82, 'rgba(217, 119, 6, 0.05)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedStarAuraTexture = tex;
  return tex;
}

/**
 * High-definition baked snow ground texture matching the compact 19m circular snow island
 * (~2.5m margin beyond the 16.5m walkable arena) with zone pads, footpaths, and rim shading.
 */
function createSnowGroundTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedSnowGroundTexture) return cachedSnowGroundTexture;
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const worldSpan = 38.4; // R = 19.2m (-19.2 .. +19.2)
  const halfSpan = worldSpan / 2;
  const toCanvasX = (wx: number) => ((wx + halfSpan) / worldSpan) * width;
  const toCanvasY = (wz: number) => ((wz + halfSpan) / worldSpan) * height;
  const pxPerMeter = width / worldSpan;

  // 1. Nền tuyết sáng nhất ở trung tâm [0, 0] và chuyển màu tối dần mượt mà khi ra rìa
  const bgGrad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    pxPerMeter * 1.2,
    width / 2,
    height / 2,
    pxPerMeter * 19.2,
  );
  bgGrad.addColorStop(0.0, '#FFFFFF');
  bgGrad.addColorStop(0.24, '#F1F7FF');
  bgGrad.addColorStop(0.55, '#CFE0F4');
  bgGrad.addColorStop(0.82, '#8CA8CC');
  bgGrad.addColorStop(1.0, '#4B6486');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Vẽ các dải gợn sóng tuyết tự nhiên theo địa hình sin/cos (bumpMap đã tạo hạt tuyết siêu mịn nên không cần random từng px)
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  for (let py = 0; py < height; py++) {
    const wz = (py / height) * worldSpan - halfSpan;
    const planeY = -wz;
    for (let px = 0; px < width; px++) {
      const wx = (px / width) * worldSpan - halfSpan;
      const wave =
        Math.sin(wx * 0.38 + 0.4) * Math.cos(planeY * 0.42 - 0.2) * 11 +
        Math.sin(wx * 0.82 - planeY * 0.72 + 1.1) * 5;
      const idx = (py * width + px) * 4;
      data[idx] = Math.min(255, Math.max(145, data[idx] + wave * 0.8));
      data[idx + 1] = Math.min(255, Math.max(162, data[idx + 1] + wave * 0.7));
      data[idx + 2] = Math.min(255, Math.max(190, data[idx + 2] + wave * 0.35));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Vòng băng mờ đánh dấu nhẹ giới hạn sân chơi R = 16.5m trước khi ra dải tuyết biên 2.5m
  ctx.save();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.38)';
  ctx.lineWidth = Math.max(2, pxPerMeter * 0.14);
  ctx.setLineDash([pxPerMeter * 0.45, pxPerMeter * 0.35]);
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 16.5 * pxPerMeter, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2. Phác thảo bố cục 2D các khu vực & hệ thống lối đi tuyết nén kết nối 4 khu vực
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Vẽ nền sân & đường viền định khu rõ nét (Zone Pads giống bản phác thảo đảo tuyết)
  const drawZonePad = (
    wx: number,
    wz: number,
    radiusM: number,
    innerColor: string,
    midColor: string,
    rimColor?: string,
  ) => {
    const cx = toCanvasX(wx);
    const cy = toCanvasY(wz);
    const r = radiusM * pxPerMeter;
    const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.78, midColor);
    g.addColorStop(1, 'rgba(231, 241, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    if (rimColor) {
      ctx.save();
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = Math.max(2, pxPerMeter * 0.16);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };

  // Khu 1: Quảng trường Cây Thông [0, 0]
  drawZonePad(0, 0, 3.6, 'rgba(255, 252, 244, 0.72)', 'rgba(224, 242, 254, 0.35)');
  // Khu 2: Đảo sân Nhà Bánh Quy Khổng Lồ [8.8, -3.6]
  drawZonePad(8.5, -3.1, 4.9, 'rgba(255, 250, 238, 0.82)', 'rgba(253, 230, 138, 0.26)', 'rgba(139, 92, 62, 0.34)');
  // Khu 3: Đảo sân Làng Lều Tuyết Igloo [-9.2, -3.8]
  drawZonePad(-9.0, -3.5, 4.1, 'rgba(244, 250, 255, 0.85)', 'rgba(186, 230, 253, 0.34)', 'rgba(120, 88, 66, 0.3)');
  // Khu 4: Khu Lò Sưởi & Ghế Nghỉ [-6.8, 3.8]
  drawZonePad(-6.5, 3.7, 3.5, 'rgba(255, 247, 237, 0.78)', 'rgba(253, 186, 116, 0.25)');

  const drawConnectedPaths = () => {
    // Nhánh Đông: Quảng trường Cây Thông -> Ngôi Nhà Bánh Quy Khổng Lồ ([2.4, -0.8] -> [6.5, -2.6])
    ctx.beginPath();
    ctx.moveTo(toCanvasX(1.6), toCanvasY(-0.45));
    ctx.quadraticCurveTo(toCanvasX(4.4), toCanvasY(-1.7), toCanvasX(6.9), toCanvasY(-2.75));
    ctx.stroke();

    // Nhánh Tây Bắc: Quảng trường Cây Thông -> Khu Lều Tuyết Igloo ([-2.4, -1.0] -> [-6.2, -2.8])
    ctx.beginPath();
    ctx.moveTo(toCanvasX(-1.6), toCanvasY(-0.65));
    ctx.quadraticCurveTo(toCanvasX(-4.3), toCanvasY(-1.9), toCanvasX(-7.2), toCanvasY(-3.1));
    ctx.stroke();

    // Nhánh Tây Nam: Quảng trường Cây Thông -> Khu Lò Sưởi & Nghỉ Chân ([-2.2, 1.2] -> [-4.8, 3.2])
    ctx.beginPath();
    ctx.moveTo(toCanvasX(-1.6), toCanvasY(0.8));
    ctx.quadraticCurveTo(toCanvasX(-3.5), toCanvasY(2.2), toCanvasX(-5.4), toCanvasY(3.5));
    ctx.stroke();

    // Đường phụ nối Khu Lò Sưởi <-> Khu Lều Tuyết Igloo
    ctx.beginPath();
    ctx.moveTo(toCanvasX(-7.1), toCanvasY(2.2));
    ctx.quadraticCurveTo(toCanvasX(-7.9), toCanvasY(-0.2), toCanvasX(-8.4), toCanvasY(-2.0));
    ctx.stroke();

    // Nhánh Nam: Cổng Chào Nam -> Quảng trường Cây Thông ([0, 2.5] -> [0, 8.2])
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), toCanvasY(8.4));
    ctx.quadraticCurveTo(toCanvasX(0.1), toCanvasY(5.3), toCanvasX(0), toCanvasY(2.2));
    ctx.stroke();

    // Nhánh Bắc: Quảng trường Cây Thông -> Đèn Bắc & Người Tuyết Bắc ([0, -2.4] -> [0, -7.8])
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), toCanvasY(-2.4));
    ctx.lineTo(toCanvasX(0.15), toCanvasY(-7.8));
    ctx.stroke();
  };

  ctx.strokeStyle = 'rgba(255, 253, 247, 0.86)';
  ctx.lineWidth = pxPerMeter * 1.3;
  drawConnectedPaths();

  // Viền xanh băng mềm hai bên lối đi cho rõ hình khối & chiều sâu
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.34)';
  ctx.lineWidth = pxPerMeter * 1.8;
  ctx.globalCompositeOperation = 'destination-over';
  drawConnectedPaths();
  ctx.restore();

  // 3. Bóng tiếp xúc gọn nhẹ ngay dưới tán thân cây thông chính [0, 0] (để quảng trường trung tâm vẫn sáng nổi bật)
  const treeCx = toCanvasX(0.05);
  const treeCy = toCanvasY(0.1);
  const radiusBroad = 1.45 * pxPerMeter;
  const gradBroad = ctx.createRadialGradient(treeCx, treeCy, 0, treeCx, treeCy, radiusBroad);
  gradBroad.addColorStop(0, 'rgba(19, 32, 54, 0.72)');
  gradBroad.addColorStop(0.55, 'rgba(35, 56, 89, 0.35)');
  gradBroad.addColorStop(1.0, 'rgba(231, 241, 255, 0)');
  ctx.fillStyle = gradBroad;
  ctx.beginPath();
  ctx.arc(treeCx, treeCy, radiusBroad, 0, Math.PI * 2);
  ctx.fill();

  // 4. Vầng sáng vàng ấm tỏa tại trung tâm quảng trường [0, 0], trước hiên Nhà Bánh Quy & Lò Sưởi
  // (bỏ bóng tròn tô cứng để bóng đổ thật từ DirectionalLight mang đúng hình dáng từng vật thể)
  const centerGlow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    pxPerMeter * 1.4,
    width / 2,
    height / 2,
    pxPerMeter * 5.2,
  );
  centerGlow.addColorStop(0, 'rgba(255, 251, 235, 0.55)');
  centerGlow.addColorStop(1, 'rgba(255, 251, 235, 0)');
  ctx.fillStyle = centerGlow;
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, pxPerMeter * 5.2, 0, Math.PI * 2);
  ctx.fill();

  const porchGlow = ctx.createRadialGradient(
    toCanvasX(7.0),
    toCanvasY(-1.5),
    4,
    toCanvasX(7.0),
    toCanvasY(-1.5),
    2.6 * pxPerMeter,
  );
  porchGlow.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
  porchGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = porchGlow;
  ctx.beginPath();
  ctx.arc(toCanvasX(7.0), toCanvasY(-1.5), 2.6 * pxPerMeter, 0, Math.PI * 2);
  ctx.fill();

  const hearthGlow = ctx.createRadialGradient(
    toCanvasX(-6.4),
    toCanvasY(3.8),
    3,
    toCanvasX(-6.4),
    toCanvasY(3.8),
    2.2 * pxPerMeter,
  );
  hearthGlow.addColorStop(0, 'rgba(251, 146, 60, 0.28)');
  hearthGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = hearthGlow;
  ctx.beginPath();
  ctx.arc(toCanvasX(-6.4), toCanvasY(3.8), 2.2 * pxPerMeter, 0, Math.PI * 2);
  ctx.fill();

  // 5. Phủ lớp chuyển sắc tối dần từ trung tâm (r < 4m) ra mép ngoài đảo tuyết (r = 19.2m)
  const rimFalloff = ctx.createRadialGradient(
    width / 2,
    height / 2,
    pxPerMeter * 3.8,
    width / 2,
    height / 2,
    pxPerMeter * 19.2,
  );
  rimFalloff.addColorStop(0.0, 'rgba(10, 20, 42, 0)');
  rimFalloff.addColorStop(0.48, 'rgba(18, 34, 64, 0.22)');
  rimFalloff.addColorStop(0.8, 'rgba(12, 24, 48, 0.48)');
  rimFalloff.addColorStop(1.0, 'rgba(6, 14, 30, 0.72)');
  ctx.fillStyle = rimFalloff;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedSnowGroundTexture = tex;
  return tex;
}

function getCachedSnowGroundGeometry(): THREE.BufferGeometry {
  if (cachedSnowGroundGeometry) return cachedSnowGroundGeometry;
  const rings = 34;
  const segs = 72;
  const stride = segs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ir = 0; ir <= rings; ir++) {
    const t = ir / rings;
    const r = t <= 0.82 ? (t / 0.82) * 17.4 : 17.4 + ((t - 0.82) / 0.18) * 1.9;

    for (let is = 0; is <= segs; is++) {
      const theta = (is / segs) * Math.PI * 2;
      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);

      const centerFactor = Math.min(1, Math.max(0, (r - 1.5) / 1.8));
      const wave1 = Math.sin(x * 0.38 + 0.4) * Math.cos(y * 0.42 - 0.2) * 0.11;
      const wave2 = Math.sin(x * 0.82 - y * 0.72 + 1.1) * 0.045;
      let elevation = (wave1 + wave2) * centerFactor;

      if (r > 17.5) {
        const dropT = Math.min(1, (r - 17.5) / 1.85);
        elevation -= Math.pow(dropT, 1.8) * 0.58;
      }

      positions.push(x, y, elevation);
      uvs.push((x + 19.2) / 38.4, (y + 19.2) / 38.4);
    }
  }

  for (let ir = 0; ir < rings; ir++) {
    for (let is = 0; is < segs; is++) {
      const a = ir * stride + is;
      const b = a + 1;
      const c = (ir + 1) * stride + is;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(c, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  cachedSnowGroundGeometry = geo;
  return geo;
}

function getCachedSnowSkirtGeometry(): THREE.CylinderGeometry {
  if (!cachedSnowSkirtGeometry) {
    cachedSnowSkirtGeometry = new THREE.CylinderGeometry(18.85, 17.9, 0.9, 48);
  }
  return cachedSnowSkirtGeometry;
}

/**
 * Compact circular 3D Snow Island (radius ~19.2m = 16.5m playable + ~2.7m snow border)
 * with smooth waves and beveled winter cliff base, removing excess outer snow corners.
 */
export const WideTreeSnowGround = React.memo(function WideTreeSnowGround() {
  const geometry = useMemo(() => getCachedSnowGroundGeometry(), []);
  const skirtGeometry = useMemo(() => getCachedSnowSkirtGeometry(), []);
  const bumpMap = useMemo(() => createSnowMicroTexture(), []);
  const groundTex = useMemo(() => createSnowGroundTexture(), []);

  // Lớp ShadowMaterial bám khít địa hình tuyết: giữ đúng hình dáng 3D thật với độ đậm dịu mắt
  // ở vùng trung tâm (0.36) và nhạt dần ra vùng rìa (~0.14).
  const shadowOverlayMaterial = useMemo(() => {
    const mat = new THREE.ShadowMaterial({
      color: new THREE.Color('#061126'),
      opacity: 0.36,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = `varying float vShadowDist;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvShadowDist = length( transformed.xy );',
      );
      shader.fragmentShader = `varying float vShadowDist;\n${shader.fragmentShader}`.replace(
        'opacity * ( 1.0 - getShadowMask() )',
        'opacity * mix( 1.0, 0.38, smoothstep( 4.5, 16.0, vShadowDist ) ) * ( 1.0 - getShadowMask() )',
      );
    };
    mat.customProgramCacheKey = () => 'snow-radial-shadow-material-v2';
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      shadowOverlayMaterial.dispose();
    };
  }, [shadowOverlayMaterial]);

  return (
    <group position={[0, -0.015, 0]}>
      <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial
          map={groundTex || undefined}
          color="#e6effa"
          roughness={0.92}
          metalness={0.0}
          bumpMap={bumpMap || undefined}
          bumpScale={0.018}
          envMapIntensity={0.04}
        />
      </mesh>
      <mesh
        geometry={geometry}
        position={[0, 0.006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        renderOrder={1}
      >
        <primitive object={shadowOverlayMaterial} attach="material" />
      </mesh>
      {/* Đế đá/băng tối ôm gọn bên dưới mép đảo tuyết ở bán kính ~19m */}
      <mesh geometry={skirtGeometry} position={[0, -0.98, 0]} receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.92} metalness={0.05} />
      </mesh>
    </group>
  );
});

const FAIRY_HALO_VERTEX_SHADER = `
  uniform float uPixelRatio;
  attribute float aScale;
  attribute vec3 aColor;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float depth = max(1.2, -mvPosition.z);
    gl_PointSize = clamp(aScale * uPixelRatio * (460.0 / depth), 2.0, 96.0);
  }
`;

const FAIRY_HALO_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    vec4 tex = texture2D(uMap, gl_PointCoord);
    if (tex.a < 0.02) discard;
    gl_FragColor = vec4(vColor * tex.rgb, tex.a * uOpacity);
  }
`;

const FAIRY_BULB_GEO = new THREE.SphereGeometry(1, 8, 8);

/**
 * Warm Fairy String Lights + Optical 3D Bloom Halos wrapped spirally around the 3D tree.
 * Batched into 1 InstancedMesh (bulbs) + 1 Points (halos) = 2 draw calls instead of 76!
 */
export function WarmTreeFairyLights({
  height = 5.1,
  yOffset = 0,
  starY,
  reducedMotion = false,
}: {
  height?: number;
  yOffset?: number;
  starY?: number;
  reducedMotion?: boolean;
}) {
  const { gl } = useThree();
  const starBloomRef = useRef<THREE.Sprite>(null);
  const coreBloomRef = useRef<THREE.Sprite>(null);
  const bulbsInstRef = useRef<THREE.InstancedMesh>(null);
  const bloomTex = useMemo(() => createOpticalBloomTexture(), []);
  const starAuraTex = useMemo(() => createStarAuraTexture(), []);

  // Tính toán cao độ chuẩn xác của đỉnh sao phát sáng hào quang Bloom
  const actualStarY = starY ?? (height - 0.18 + yOffset);

  const bulbs = useMemo(() => {
    const items: {
      pos: [number, number, number];
      color: string;
      haloColor: string;
      size: number;
      haloScale: number;
    }[] = [];
    const count = 38;
    const palette = [
      { color: '#fef08a', haloColor: '#fbbf24' },
      { color: '#fed7aa', haloColor: '#fb923c' },
      { color: '#fecaca', haloColor: '#f87171' },
      { color: '#fef9c3', haloColor: '#fde047' },
    ];

    const minY = 0.58 + yOffset;
    const maxY = Math.max(minY + 1.0, actualStarY - 0.22);
    const spanY = maxY - minY;

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = minY + t * spanY;
      const baseR = (1 - t * 0.8) * 1.15 + 0.1;
      const angle = t * Math.PI * 11.5;
      const x = Math.cos(angle) * baseR;
      const z = Math.sin(angle) * baseR;
      const p = palette[i % palette.length];

      items.push({
        pos: [x, y, z],
        color: p.color,
        haloColor: p.haloColor,
        size: 0.028 + (i % 3) * 0.005,
        haloScale: 0.26 + (i % 3) * 0.07,
      });
    }
    return items;
  }, [actualStarY, yOffset]);

  const { haloPositions, haloScales, haloColors } = useMemo(() => {
    const pos = new Float32Array(bulbs.length * 3);
    const scl = new Float32Array(bulbs.length);
    const cols = new Float32Array(bulbs.length * 3);
    const tmpCol = new THREE.Color();

    bulbs.forEach((b, i) => {
      pos[i * 3] = b.pos[0];
      pos[i * 3 + 1] = b.pos[1];
      pos[i * 3 + 2] = b.pos[2];
      scl[i] = b.haloScale;
      tmpCol.set(b.haloColor);
      cols[i * 3] = tmpCol.r;
      cols[i * 3 + 1] = tmpCol.g;
      cols[i * 3 + 2] = tmpCol.b;
    });
    return { haloPositions: pos, haloScales: scl, haloColors: cols };
  }, [bulbs]);

  const haloMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(2, gl.getPixelRatio() || 1) },
        uMap: { value: bloomTex },
        uOpacity: { value: 0.62 },
      },
      vertexShader: FAIRY_HALO_VERTEX_SHADER,
      fragmentShader: FAIRY_HALO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl, bloomTex]);

  useEffect(() => {
    if (!bulbsInstRef.current) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    bulbs.forEach((b, idx) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.scale.setScalar(b.size);
      dummy.updateMatrix();
      bulbsInstRef.current!.setMatrixAt(idx, dummy.matrix);
      bulbsInstRef.current!.setColorAt(idx, col.set(b.color));
    });
    bulbsInstRef.current.instanceMatrix.needsUpdate = true;
    if (bulbsInstRef.current.instanceColor) {
      bulbsInstRef.current.instanceColor.needsUpdate = true;
    }
  }, [bulbs]);

  useEffect(() => {
    return () => {
      haloMaterial.dispose();
    };
  }, [haloMaterial]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (starBloomRef.current) {
      const s = 1.1 + Math.sin(t * 3.0) * 0.15;
      starBloomRef.current.scale.set(s, s, 1);
    }
    if (coreBloomRef.current) {
      const c = 3.4 + Math.sin(t * 1.8) * 0.2;
      coreBloomRef.current.scale.set(c, c * 1.15, 1);
    }
  });

  return (
    <group>
      {/* Soft Volumetric Warm Amber Bloom Aura behind/inside the Tree */}
      {bloomTex && (
        <sprite
          ref={coreBloomRef}
          position={[0, height * 0.48 + yOffset, -0.25]}
          scale={[3.4, 3.8, 1]}
        >
          <spriteMaterial
            map={bloomTex}
            color="#f59e0b"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Top Star Optical Soft Warm Aura */}
      {starAuraTex && (
        <sprite
          ref={starBloomRef}
          position={[0, actualStarY, -0.12]}
          scale={[1.35, 1.35, 1]}
        >
          <spriteMaterial
            map={starAuraTex}
            color="#fbbf24"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Dedicated Top Star Warm Point Light */}
      <pointLight
        position={[0, actualStarY + 0.22, 0.18]}
        color="#fbbf24"
        intensity={1.6}
        distance={3.8}
        decay={1.8}
      />

      {/* Batched 38 Spiral Fairy Bulbs (1 Draw Call) */}
      <instancedMesh
        ref={bulbsInstRef}
        args={[FAIRY_BULB_GEO, undefined, bulbs.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fbbf24"
          emissiveIntensity={2.1}
          toneMapped={false}
          roughness={0.15}
        />
      </instancedMesh>

      {/* Batched 38 Optical Bloom Halos (1 Draw Call) */}
      {bloomTex && (
        <points material={haloMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={bulbs.length}
              array={haloPositions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-aScale"
              count={bulbs.length}
              array={haloScales}
              itemSize={1}
            />
            <bufferAttribute
              attach="attributes-aColor"
              count={bulbs.length}
              array={haloColors}
              itemSize={3}
            />
          </bufferGeometry>
        </points>
      )}
    </group>
  );
}

export function TreeSpotPicker({
  spot,
  onConfirm,
  onCancel,
  reducedMotion = false,
}: {
  spot: THREE.Vector3;
  onConfirm: () => void;
  onCancel: () => void;
  reducedMotion?: boolean;
}) {
  const markerRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  useFrame((state) => {
    if (markerRef.current && !reducedMotion) {
      const t = state.clock.getElapsedTime();
      const s = 1 + Math.sin(t * 6) * 0.12;
      markerRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={[spot.x, spot.y, spot.z]}>
      {/* 3D Glowing Festive Pin Marker */}
      <group ref={markerRef}>
        <mesh position={[0, 0, 0]} renderOrder={999}>
          <sphereGeometry args={[0.075, 20, 20]} />
          <meshBasicMaterial
            color="#F8AD1E"
            depthTest={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={998}>
          <ringGeometry args={[0.11, 0.17, 32]} />
          <meshBasicMaterial
            color="#FBBF24"
            transparent
            opacity={0.85}
            depthTest={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <pointLight color="#F8AD1E" intensity={1.6} distance={1.2} />

      <Html position={[0, 0, 0]} distanceFactor={7.2} zIndexRange={[200, 0]}>
        <div
          role="dialog"
          aria-label="Xác nhận điểm treo thiệp trên cây"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="relative w-56 bg-[#0E2240] border border-[#F8AD1E]/60 rounded-xl p-3 shadow-[0_14px_32px_rgba(4,10,22,0.9)] text-left select-none text-[#EED6BB]"
          style={{
            pointerEvents: 'auto',
            transform: 'translate(-50%, calc(-100% - 12px))',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#EED6BB]/15 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span aria-hidden="true" className="text-xs">📍</span>
              <span className="text-xs font-baloo font-extrabold text-[#FDE68A] truncate">Điểm Treo Thiệp</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCancel();
              }}
              aria-label="Hủy chọn điểm treo"
              className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#EED6BB]/75 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
              title="Hủy (Esc)"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs text-[#EED6BB]/85 leading-snug mb-2.5">
            Treo ước nguyện tại vị trí này?
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCancel();
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#071124] hover:bg-[#166138]/70 text-[#EED6BB] text-xs font-baloo font-semibold border border-[#EED6BB]/25 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              Hủy
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onConfirm();
              }}
              className="min-h-[36px] flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] font-baloo font-extrabold text-xs tracking-wide flex items-center justify-center gap-1.5 shadow-md border border-[#EED6BB]/35 transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
            >
              <Send className="w-3 h-3 text-[#FDE68A]" aria-hidden="true" />
              <span>Viết Thiệp</span>
            </button>
          </div>

          {/* Pointer stem down toward chosen 3D spot */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] flex flex-col items-center pointer-events-none">
            <svg
              className="w-4 h-2.5 overflow-visible drop-shadow-[0_3px_5px_rgba(0,0,0,0.8)]"
              viewBox="0 0 16 10"
              fill="none"
            >
              <rect x="1" y="0" width="14" height="2" fill="#0E2240" />
              <path
                d="M0 0 L8 10 L16 0 Z"
                fill="#0E2240"
                fillOpacity="0.95"
              />
              <path
                d="M0 0 L8 10 L16 0"
                stroke="rgba(248, 173, 30, 0.75)"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </Html>
    </group>
  );
}

const rendererEnvCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

export function SceneHDRIEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    let envTexture = rendererEnvCache.get(gl);
    if (!envTexture) {
      const pmremGenerator = new THREE.PMREMGenerator(gl);
      pmremGenerator.compileEquirectangularShader();
      envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      rendererEnvCache.set(gl, envTexture);
      pmremGenerator.dispose();
    }
    scene.environment = envTexture;
    return () => {
      if (scene.environment === envTexture) {
        scene.environment = null;
      }
    };
  }, [gl, scene]);
  return null;
}

function createMoonSurfaceTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedMoonSurfaceTexture) return cachedMoonSurfaceTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Soft circular moon disc with subtle warm-silver limb shading
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.clip();

  const discGrad = ctx.createRadialGradient(cx - 28, cy - 28, 18, cx, cy, 122);
  discGrad.addColorStop(0, '#FFFDF5');
  discGrad.addColorStop(0.55, '#F5EEDB');
  discGrad.addColorStop(0.86, '#D9D8D4');
  discGrad.addColorStop(1, '#94A3B8');
  ctx.fillStyle = discGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle lunar maria & soft crater shading
  const maria: Array<[number, number, number, string]> = [
    [98, 92, 34, 'rgba(148, 163, 184, 0.24)'],
    [146, 110, 28, 'rgba(100, 116, 139, 0.20)'],
    [118, 152, 24, 'rgba(148, 163, 184, 0.18)'],
    [166, 158, 19, 'rgba(100, 116, 139, 0.16)'],
    [82, 138, 18, 'rgba(148, 163, 184, 0.16)'],
    [136, 76, 15, 'rgba(148, 163, 184, 0.18)'],
  ];
  for (const [mx, my, mr, col] of maria) {
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp small bright highland craters
  const craters: Array<[number, number, number]> = [
    [152, 182, 5.5],
    [92, 118, 4.2],
    [172, 128, 4.8],
    [118, 88, 3.6],
  ];
  for (const [x, y, r] of craters) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedMoonSurfaceTexture = tex;
  return tex;
}

function createMoonHaloTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedMoonHaloTexture) return cachedMoonHaloTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  grad.addColorStop(0, 'rgba(254, 249, 224, 0.58)');
  grad.addColorStop(0.26, 'rgba(224, 242, 254, 0.30)');
  grad.addColorStop(0.58, 'rgba(147, 197, 253, 0.11)');
  grad.addColorStop(1, 'rgba(2, 6, 17, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedMoonHaloTexture = tex;
  return tex;
}

function createStarFlareTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedStarFlareTexture) return cachedStarFlareTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = 64;
  const cy = 64;

  // Soft radial star core glow
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 34);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.22, 'rgba(224, 242, 254, 0.72)');
  glow.addColorStop(0.6, 'rgba(186, 230, 253, 0.16)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point optical star spikes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 54);
  ctx.quadraticCurveTo(cx + 4, cy - 4, cx + 54, cy);
  ctx.quadraticCurveTo(cx + 4, cy + 4, cx, cy + 54);
  ctx.quadraticCurveTo(cx - 4, cy + 4, cx - 54, cy);
  ctx.quadraticCurveTo(cx - 4, cy - 4, cx, cy - 54);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedStarFlareTexture = tex;
  return tex;
}

const HERO_STAR_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  attribute float aBaseScale;
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float tw = uReducedMotion > 0.5 ? 1.0 : (0.72 + 0.34 * sin(uTime * aSpeed + aPhase));
    vAlpha = uReducedMotion > 0.5 ? 0.85 : (0.55 + 0.40 * sin(uTime * aSpeed + aPhase));

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float depth = max(5.0, -mvPosition.z);
    gl_PointSize = clamp(aBaseScale * tw * uPixelRatio * (460.0 / depth), 2.0, 48.0);
  }
`;

const HERO_STAR_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 tex = texture2D(uMap, gl_PointCoord);
    if (tex.a < 0.02) discard;
    gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
  }
`;

export const NightSkyCelestial = React.memo(function NightSkyCelestial({
  moonPosition = [-4.2, 6.2, -23],
  moonScale = 2.4,
  reducedMotion = false,
}: {
  moonPosition?: [number, number, number];
  moonScale?: number;
  reducedMotion?: boolean;
}) {
  const { gl } = useThree();
  const moonTex = useMemo(() => createMoonSurfaceTexture(), []);
  const moonHaloTex = useMemo(() => createMoonHaloTexture(), []);
  const starFlareTex = useMemo(() => createStarFlareTexture(), []);

  const haloRef = useRef<THREE.Sprite>(null);
  const shootingStarRef = useRef<THREE.Mesh>(null);

  const { starPositions, starScales, starColors, starSpeeds, starPhases, starCount } = useMemo(() => {
    const tints = ['#FFFFFF', '#FEF3C7', '#BAE6FD', '#E0F2FE', '#FDE68A'];
    const count = 48;
    const pos = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const cols = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const phs = new Float32Array(count);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 3.7) * 43758.5453;
      const s3 = Math.sin(i * 39.425 + 5.1) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = (r1 - 0.5) * 42;
      pos[i * 3 + 1] = 2.2 + r2 * 13.5;
      pos[i * 3 + 2] = -22 - r3 * 12;

      scl[i] = 0.28 + (i % 5) * 0.085;
      tmpCol.set(tints[i % tints.length]);
      cols[i * 3] = tmpCol.r;
      cols[i * 3 + 1] = tmpCol.g;
      cols[i * 3 + 2] = tmpCol.b;
      spd[i] = 1.4 + (i % 7) * 0.45;
      phs[i] = r1 * Math.PI * 2;
    }

    return {
      starPositions: pos,
      starScales: scl,
      starColors: cols,
      starSpeeds: spd,
      starPhases: phs,
      starCount: count,
    };
  }, []);

  const heroStarMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(2, gl.getPixelRatio() || 1) },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
        uMap: { value: starFlareTex },
      },
      vertexShader: HERO_STAR_VERTEX_SHADER,
      fragmentShader: HERO_STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
  }, [gl, starFlareTex, reducedMotion]);

  useEffect(() => {
    return () => {
      heroStarMaterial.dispose();
    };
  }, [heroStarMaterial]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    heroStarMaterial.uniforms.uTime.value = t;

    if (haloRef.current) {
      const pulse = moonScale * 3.15 + Math.sin(t * 0.65) * 0.16;
      haloRef.current.scale.set(pulse, pulse, 1);
    }

    // Occasional delicate shooting star gliding across dark sky every 10 seconds
    if (shootingStarRef.current) {
      const cycle = t % 10.5;
      if (cycle >= 1.2 && cycle <= 2.35) {
        const p = (cycle - 1.2) / 1.15;
        shootingStarRef.current.visible = true;
        shootingStarRef.current.position.set(-14 + p * 22, 11.5 - p * 5.2, -25);
        const mat = shootingStarRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.85;
      } else {
        shootingStarRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* Full Luminous Winter Moon (fog=false so depth fog never hides celestial bodies) */}
      <group position={moonPosition}>
        {moonHaloTex && (
          <sprite ref={haloRef} scale={[moonScale * 3.15, moonScale * 3.15, 1]}>
            <spriteMaterial
              map={moonHaloTex}
              color="#dbeafe"
              transparent
              opacity={0.78}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              fog={false}
            />
          </sprite>
        )}
        {moonTex && (
          <sprite scale={[moonScale, moonScale, 1]}>
            <spriteMaterial
              map={moonTex}
              transparent
              opacity={0.98}
              depthWrite={false}
              fog={false}
            />
          </sprite>
        )}
      </group>

      {/* Cool Silvery Moonlight Cast from Moon Position */}
      <directionalLight
        position={[moonPosition[0], moonPosition[1], moonPosition[2] + 6]}
        intensity={0.75}
        color="#93c5fd"
      />

      {/* Twinkling 4-Point Celestial Hero Stars (1 Batched GPU Draw Call) */}
      {starFlareTex && (
        <points material={heroStarMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={starCount}
              array={starPositions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-aBaseScale"
              count={starCount}
              array={starScales}
              itemSize={1}
            />
            <bufferAttribute
              attach="attributes-aColor"
              count={starCount}
              array={starColors}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-aSpeed"
              count={starCount}
              array={starSpeeds}
              itemSize={1}
            />
            <bufferAttribute
              attach="attributes-aPhase"
              count={starCount}
              array={starPhases}
              itemSize={1}
            />
          </bufferGeometry>
        </points>
      )}

      {/* Occasional Shooting Star Streak */}
      {!reducedMotion && (
        <mesh
          ref={shootingStarRef}
          visible={false}
          rotation={[0, 0, -0.24]}
        >
          <planeGeometry args={[2.1, 0.045]} />
          <meshBasicMaterial
            color="#fef9c3"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      )}
    </group>
  );
});

