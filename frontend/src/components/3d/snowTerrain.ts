/**
 * Toán học đồng bộ độ cao địa hình tuyết 3D & xử lý va chạm cho Game Playground.
 */

/**
 * Tính toán độ cao (Y) chính xác của mặt đồi tuyết tại tọa độ thế giới (x, z).
 */
export function getSnowGroundElevation(x: number, z: number): number {
  // Khớp chính xác địa hình trên đảo tuyết tròn bán kính 19.0m (cách biên đi bộ 16.5m khoảng 2.5m)
  const planeY = -z;
  const r = Math.sqrt(x * x + planeY * planeY);

  const centerFactor = Math.min(1, Math.max(0, (r - 1.5) / 1.8));
  const wave1 = Math.sin(x * 0.38 + 0.4) * Math.cos(planeY * 0.42 - 0.2) * 0.11;
  const wave2 = Math.sin(x * 0.82 - planeY * 0.72 + 1.1) * 0.045;
  let elevation = (wave1 + wave2) * centerFactor;

  if (r > 17.5) {
    const t = Math.min(1, (r - 17.5) / 1.85);
    elevation -= Math.pow(t, 1.8) * 0.58;
  }

  // Mặt tuyết được đặt ở cao độ gốc Y = -0.015
  return -0.015 + elevation;
}

import * as THREE from 'three';

let _cachedSoftShadowTex: THREE.CanvasTexture | null = null;

/**
 * Tạo texture bóng mờ radial mềm mại trên mặt tuyết (Shared GPU Texture)
 */
export function getSoftBlobShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (_cachedSoftShadowTex) return _cachedSoftShadowTex;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 2, half, half, half - 2);
  grad.addColorStop(0.0, 'rgba(6, 17, 38, 0.74)');
  grad.addColorStop(0.38, 'rgba(9, 21, 46, 0.52)');
  grad.addColorStop(0.72, 'rgba(12, 26, 56, 0.22)');
  grad.addColorStop(1.0, 'rgba(12, 26, 56, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  _cachedSoftShadowTex = tex;
  return tex;
}

/**
 * Kiểm tra và giải quyết va chạm vật lý nhẹ trong sân chơi 3D:
 * 1. Không cho đi xuyên qua gốc cây và các hộp quà/người tuyết dưới tán (r < 1.42m)
 * 2. Không cho đi xuyên qua biển gỗ tên cây (tại [0, 1.45])
 * 3. Không cho đi xuyên qua đồ trang trí và các quả cầu tuyết rắn trên sân
 * 4. Cho phép chạy tự do khắp nền tuyết rộng lớn (r <= 16.5m)
 */
export interface CollisionObstacle {
  id?: string;
  x: number;
  z: number;
  radius: number;
  isSnowball?: boolean;
  snowballRadius?: number;
  graceUntil?: number;
}

export function resolvePlaygroundCollisions(
  x: number,
  z: number,
  charRadius = 0.28,
  obstacles?: CollisionObstacle[],
): { x: number; z: number; hitSnowball?: CollisionObstacle } {
  let newX = x;
  let newZ = z;
  let hitSnowball: CollisionObstacle | undefined;

  // 1. Va chạm gốc cây & hộp quà trung tâm (tâm [0, 0])
  const distOrigin = Math.sqrt(newX * newX + newZ * newZ);
  const minTreeRadius = 1.42 + charRadius;
  if (distOrigin < minTreeRadius && distOrigin > 0.001) {
    const ratio = minTreeRadius / distOrigin;
    newX *= ratio;
    newZ *= ratio;
  }

  // 2. Va chạm biển gỗ tên cây (tâm [0, 1.45], bán kính bảo vệ 0.48m)
  const signX = 0;
  const signZ = 1.45;
  const dxSign = newX - signX;
  const dzSign = newZ - signZ;
  const distSign = Math.sqrt(dxSign * dxSign + dzSign * dzSign);
  const minSignRadius = 0.48 + charRadius;
  if (distSign < minSignRadius && distSign > 0.001) {
    const ratio = minSignRadius / distSign;
    newX = signX + dxSign * ratio;
    newZ = signZ + dzSign * ratio;
  }

  // 3. Va chạm đồ trang trí sân chơi & các quả cầu tuyết rắn đã lăn
  if (obstacles && obstacles.length > 0) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      const dx = newX - obs.x;
      const dz = newZ - obs.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const minDist = obs.radius + charRadius;
      if (dist < minDist && dist > 0.001) {
        const ratio = minDist / dist;
        newX = obs.x + dx * ratio;
        newZ = obs.z + dz * ratio;
        if (obs.isSnowball) {
          hitSnowball = obs;
        }
      }
    }
  }

  // 4. Giới hạn bán kính tối đa sân chơi tuyết mở rộng khắp bãi tuyết
  const maxPlaygroundRadius = 16.5 - charRadius;
  const currentDist = Math.sqrt(newX * newX + newZ * newZ);
  if (currentDist > maxPlaygroundRadius) {
    const ratio = maxPlaygroundRadius / currentDist;
    newX *= ratio;
    newZ *= ratio;
  }

  return { x: newX, z: newZ, hitSnowball };
}

