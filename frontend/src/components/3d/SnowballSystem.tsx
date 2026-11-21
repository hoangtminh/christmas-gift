'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSnowGroundElevation, getSoftBlobShadowTexture } from './snowTerrain';
import {
  MutableTransform,
  PlaygroundDecorationData,
  RolledSnowballData,
  ThrownSnowballData,
} from '@/hooks/useMultiplayer';
import { getPlaygroundDecorationConfig } from '@/lib/playgroundDecorations';
import { sound } from '@/lib/sound';

const SNOWBALL_GEO = new THREE.SphereGeometry(1, 18, 18);
const CHUNK_GEO = new THREE.DodecahedronGeometry(1, 0);
const RING_GEO = new THREE.RingGeometry(0.18, 0.28, 24);

const SNOWBALL_MAT = new THREE.MeshStandardMaterial({
  color: '#f8fafc',
  roughness: 0.82,
  metalness: 0.03,
});

const CHARGED_SNOWBALL_MAT = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#38bdf8',
  emissiveIntensity: 0.35,
  roughness: 0.65,
});

const SPLAT_MAT = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#e0f2fe',
  emissiveIntensity: 0.25,
  roughness: 0.85,
  transparent: true,
  opacity: 0.92,
});

const RING_MAT = new THREE.MeshBasicMaterial({
  color: '#e0f2fe',
  transparent: true,
  opacity: 0.65,
  side: THREE.DoubleSide,
  depthWrite: false,
});

export interface ActiveProjectile {
  id: string;
  throwerSocketId: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  power: number;
  radius: number;
  createdAt: number;
}

interface SplatChunk {
  vx: number;
  vy: number;
  vz: number;
  size: number;
  rotSpeedX: number;
  rotSpeedZ: number;
}

interface SplatBurst {
  id: string;
  x: number;
  y: number;
  z: number;
  age: number;
  maxAge: number;
  power: number;
  chunks: SplatChunk[];
}

export interface SnowballHitReaction {
  type: 'stun' | 'knockback' | 'fall';
  dirX: number;
  dirZ: number;
  power: number;
  source: 'thrown' | 'rolled';
}

export interface SnowballSystemProps {
  enabled: boolean;
  rolledSnowballs: RolledSnowballData[];
  localRolledBalls: RolledSnowballData[];
  activeRollingBall: { id: string; x: number; y: number; z: number; radius: number } | null;
  projectilesQueueRef: React.MutableRefObject<ThrownSnowballData[]>;
  decorations?: PlaygroundDecorationData[];
  transformsRef?: React.MutableRefObject<Map<string, MutableTransform>>;
  localPlayerPosRef?: React.MutableRefObject<[number, number, number]>;
  onLocalPlayerHit?: (reaction: SnowballHitReaction) => void;
}

function createSplatChunks(power: number, count = 16): SplatChunk[] {
  const chunks: SplatChunk[] = [];
  const speedScale = 0.85 + power * 0.95;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const horizSpeed = (1.1 + Math.random() * 2.4) * speedScale;
    const upSpeed = (1.4 + Math.random() * 2.8) * speedScale;
    chunks.push({
      vx: Math.cos(angle) * horizSpeed,
      vy: upSpeed,
      vz: Math.sin(angle) * horizSpeed,
      size: (0.032 + Math.random() * 0.042) * (0.85 + power * 0.45),
      rotSpeedX: (Math.random() - 0.5) * 14,
      rotSpeedZ: (Math.random() - 0.5) * 14,
    });
  }
  return chunks;
}

export function SnowballSystem({
  enabled,
  rolledSnowballs,
  localRolledBalls,
  activeRollingBall,
  projectilesQueueRef,
  decorations = [],
  transformsRef,
  localPlayerPosRef,
  onLocalPlayerHit,
}: SnowballSystemProps) {
  const activeProjectilesRef = useRef<ActiveProjectile[]>([]);
  const splatsRef = useRef<SplatBurst[]>([]);
  const meltedIdsRef = useRef<Set<string>>(new Set());
  const [, forceTick] = useState(0);

  const projectileMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const rolledBallGroupsRef = useRef<Map<string, THREE.Group>>(new Map());
  const splatGroupsRef = useRef<Map<string, THREE.Group>>(new Map());
  const softShadowTex = useMemo(() => getSoftBlobShadowTexture(), []);

  // Gộp danh sách cầu tuyết đã lăn (remote + local + đang lăn)
  const mergedBalls = useMemo(() => {
    const now = Date.now();
    const map = new Map<string, RolledSnowballData>();
    for (const b of rolledSnowballs) {
      if (b.expiresAt > now) map.set(b.id, b);
    }
    for (const b of localRolledBalls) {
      if (b.expiresAt > now) map.set(b.id, b);
    }
    if (activeRollingBall) {
      map.set(activeRollingBall.id, {
        ...activeRollingBall,
        ownerSocketId: 'local',
        ownerUserId: 'local',
        expiresAt: now + 12_500,
      });
    }
    return Array.from(map.values());
  }, [rolledSnowballs, localRolledBalls, activeRollingBall]);

  useFrame((_, delta) => {
    if (!enabled) {
      if (activeProjectilesRef.current.length > 0 || splatsRef.current.length > 0) {
        activeProjectilesRef.current = [];
        splatsRef.current = [];
        forceTick((t) => t + 1);
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    const nowMs = Date.now();
    const perfNow = performance.now();
    let structureChanged = false;

    // 0. Hiệu ứng tan biến dần (10-15s) cho các quả cầu tuyết đã lăn
    for (const ball of mergedBalls) {
      const grp = rolledBallGroupsRef.current.get(ball.id);
      const isActivelyRolling = activeRollingBall?.id === ball.id;
      const remaining = ball.expiresAt - nowMs;

      if (!isActivelyRolling && remaining <= 0) {
        if (!meltedIdsRef.current.has(ball.id)) {
          meltedIdsRef.current.add(ball.id);
          const groundY = getSnowGroundElevation(ball.x, ball.z);
          splatsRef.current.push({
            id: `melt_${ball.id}`,
            x: ball.x,
            y: groundY + 0.08,
            z: ball.z,
            age: 0,
            maxAge: 0.55,
            power: Math.min(1, ball.radius),
            chunks: createSplatChunks(0.35, 10),
          });
          structureChanged = true;
        }
        if (grp) grp.visible = false;
        continue;
      }

      if (grp) {
        grp.visible = true;
        const groundY = getSnowGroundElevation(ball.x, ball.z);
        // Trong 2.8 giây cuối trước khi hết hạn (10-15s), cầu tuyết lún và tan nhỏ dần vào nền tuyết
        const meltFactor =
          !isActivelyRolling && remaining < 2800 ? Math.max(0.05, remaining / 2800) : 1.0;
        const effRadius = ball.radius * (0.2 + 0.8 * meltFactor);
        grp.position.set(ball.x, groundY + effRadius * 0.82 * meltFactor, ball.z);

        const sphereMesh = grp.children[1] as THREE.Mesh | undefined;
        if (sphereMesh) {
          sphereMesh.scale.set(effRadius, effRadius * (0.85 + 0.15 * meltFactor), effRadius);
        }
        const shadowMesh = grp.children[0] as THREE.Mesh | undefined;
        if (shadowMesh) {
          const shScale = effRadius * 2.85;
          shadowMesh.scale.set(shScale, shScale, 1);
          shadowMesh.position.set(0, -effRadius * 0.82 * meltFactor + 0.015, 0);
        }
      }
    }

    // 1. Nạp các quả cầu tuyết vừa được ném từ hàng đợi
    if (projectilesQueueRef.current.length > 0) {
      while (projectilesQueueRef.current.length > 0) {
        const item = projectilesQueueRef.current.shift()!;
        activeProjectilesRef.current.push({
          id: item.id,
          throwerSocketId: item.throwerSocketId || 'remote',
          x: item.origin[0],
          y: item.origin[1],
          z: item.origin[2],
          vx: item.velocity[0],
          vy: item.velocity[1],
          vz: item.velocity[2],
          power: item.power ?? 0.5,
          radius: item.radius ?? (0.085 + (item.power ?? 0.5) * 0.065),
          createdAt: perfNow,
        });
      }
      structureChanged = true;
    }

    // 2. Cập nhật vật lý parabol & kiểm tra va chạm với mặt tuyết, cây, đồ trang trí, cầu tuyết lăn và người chơi
    const nextProjectiles: ActiveProjectile[] = [];
    for (const p of activeProjectilesRef.current) {
      p.vy -= 17.5 * dt; // Trọng lực
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const flightTime = perfNow - p.createdAt;
      const groundY = getSnowGroundElevation(p.x, p.z);
      const distCenter = Math.hypot(p.x, p.z);

      // 2a. Va chạm mặt phẳng nền tuyết
      const hitGround = p.y <= groundY + p.radius;

      // 2b. Va chạm cây thông trung tâm & hộp quà
      const hitTree = distCenter < 1.38 + p.radius && p.y < 3.8;

      // 2c. Va chạm biển gỗ tên cây [0, 1.45]
      const hitSign =
        Math.hypot(p.x - 0, p.z - 1.45) < 0.48 + p.radius && p.y <= groundY + 0.85;

      // 2d. Va chạm đồ trang trí sân chơi (bỏ qua block đường đi nằm phẳng trên tuyết)
      let hitDecoration = false;
      for (let i = 0; i < decorations.length; i++) {
        const d = decorations[i];
        const cfg = getPlaygroundDecorationConfig(d.type);
        if (cfg.isWalkable || cfg.footprintRadius <= 0) continue;
        const dRadius = cfg.footprintRadius * d.scale + p.radius;
        if (Math.hypot(p.x - d.x, p.z - d.z) < dRadius) {
          const dGround = getSnowGroundElevation(d.x, d.z);
          if (p.y <= dGround + 1.25 * d.scale) {
            hitDecoration = true;
            break;
          }
        }
      }

      // 2e. Va chạm cầu tuyết rắn đã lăn trên sân
      let hitRolledBall = false;
      for (let i = 0; i < mergedBalls.length; i++) {
        const b = mergedBalls[i];
        if (b.expiresAt <= nowMs) continue;
        const bGround = getSnowGroundElevation(b.x, b.z);
        const bCenterY = bGround + b.radius * 0.82;
        const dist3d = Math.hypot(p.x - b.x, p.y - bCenterY, p.z - b.z);
        if (dist3d < b.radius + p.radius) {
          hitRolledBall = true;
          break;
        }
      }

      // 2f. Va chạm người chơi khác (Remote Players)
      let hitRemotePlayer = false;
      if (transformsRef?.current) {
        const entries = Array.from(transformsRef.current.entries());
        for (let i = 0; i < entries.length; i++) {
          const [sockId, tr] = entries[i];
          if (sockId === p.throwerSocketId && flightTime < 200) continue;
          const [rx, ry, rz] = tr.targetPos;
          if (
            Math.hypot(p.x - rx, p.z - rz) < 0.36 + p.radius &&
            p.y >= ry - 0.05 &&
            p.y <= ry + 1.25
          ) {
            hitRemotePlayer = true;
            break;
          }
        }
      }

      // 2g. Va chạm trực tiếp với người chơi hiện tại (Local Player)
      let hitLocalPlayerDirect = false;
      if (localPlayerPosRef?.current && (p.throwerSocketId !== 'local' || flightTime > 180)) {
        const [lx, ly, lz] = localPlayerPosRef.current;
        if (
          Math.hypot(p.x - lx, p.z - lz) < 0.36 + p.radius &&
          p.y >= ly - 0.05 &&
          p.y <= ly + 1.25
        ) {
          hitLocalPlayerDirect = true;
        }
      }

      const outOfBounds = distCenter > 10.5 || flightTime > 4500;
      const collided =
        hitGround ||
        hitTree ||
        hitSign ||
        hitDecoration ||
        hitRolledBall ||
        hitRemotePlayer ||
        hitLocalPlayerDirect;

      if (collided || outOfBounds) {
        structureChanged = true;
        if (!outOfBounds) {
          const impactY = Math.max(groundY + 0.05, p.y);
          splatsRef.current.push({
            id: `splat_${p.id}_${perfNow.toFixed(0)}`,
            x: p.x,
            y: impactY,
            z: p.z,
            age: 0,
            maxAge: 0.65,
            power: p.power,
            chunks: createSplatChunks(p.power, 16),
          });
          try {
            sound.playSnowballSplat();
          } catch {}

          // Kiểm tra tác động Choáng / Đẩy lùi / Ngã lên người chơi nếu trúng trực tiếp hoặc nổ sát cạnh
          if (localPlayerPosRef?.current && onLocalPlayerHit) {
            const [lx, , lz] = localPlayerPosRef.current;
            const distToLocal = Math.hypot(p.x - lx, p.z - lz);
            const splashRadius = 0.95 + p.power * 0.55;
            if (hitLocalPlayerDirect || (flightTime > 120 && distToLocal <= splashRadius)) {
              let dirX = lx - p.x;
              let dirZ = lz - p.z;
              const len = Math.hypot(dirX, dirZ);
              if (len > 0.05) {
                dirX /= len;
                dirZ /= len;
              } else {
                const vLen = Math.hypot(p.vx, p.vz) || 1;
                dirX = p.vx / vLen;
                dirZ = p.vz / vLen;
              }

              const effectivePower = hitLocalPlayerDirect ? p.power : p.power * 0.85;
              const reactionType: 'stun' | 'knockback' | 'fall' =
                effectivePower >= 0.78
                  ? 'fall'
                  : effectivePower >= 0.42
                    ? 'knockback'
                    : 'stun';

              onLocalPlayerHit({
                type: reactionType,
                dirX,
                dirZ,
                power: effectivePower,
                source: 'thrown',
              });
            }
          }
        }
      } else {
        nextProjectiles.push(p);
        const grp = projectileMeshesRef.current.get(p.id);
        if (grp) {
          grp.position.set(p.x, p.y, p.z);
          const shadow = grp.children[1] as THREE.Mesh | undefined;
          if (shadow) {
            shadow.position.set(0, groundY - p.y + 0.015, 0);
          }
        }
      }
    }
    activeProjectilesRef.current = nextProjectiles;

    // 3. Cập nhật hiệu ứng tuyết vỡ văng mảnh 3D (SplatBurst)
    const nextSplats: SplatBurst[] = [];
    for (const s of splatsRef.current) {
      s.age += dt;
      if (s.age < s.maxAge) {
        nextSplats.push(s);
        const grp = splatGroupsRef.current.get(s.id);
        if (grp) {
          const progress = s.age / s.maxAge;
          const fade = Math.max(0, 1 - progress);

          // Children 0..N-1 là các mảnh tuyết vỡ, child cuối cùng là vòng xung kích tuyết
          for (let i = 0; i < s.chunks.length; i++) {
            const c = s.chunks[i];
            const mesh = grp.children[i] as THREE.Mesh | undefined;
            if (mesh) {
              const cx = c.vx * s.age;
              const cy = c.vy * s.age - 0.5 * 13.5 * s.age * s.age;
              const cz = c.vz * s.age;
              mesh.position.set(cx, Math.max(-0.08, cy), cz);
              mesh.rotation.x = s.age * c.rotSpeedX;
              mesh.rotation.z = s.age * c.rotSpeedZ;
              const sc = c.size * (0.25 + 0.75 * fade);
              mesh.scale.set(sc, sc, sc);
            }
          }

          const ringMesh = grp.children[s.chunks.length] as THREE.Mesh | undefined;
          if (ringMesh) {
            const ringScale = (0.5 + progress * 2.4) * (0.8 + s.power * 0.6);
            ringMesh.scale.set(ringScale, ringScale, 1);
          }
        }
      } else {
        structureChanged = true;
      }
    }
    splatsRef.current = nextSplats;

    if (structureChanged) {
      forceTick((t) => (t + 1) % 10000);
    }
  });

  if (!enabled) return null;

  return (
    <group>
      {/* 1. Các quả cầu tuyết đang lăn / nằm rắn chắc trên sân (kèm bóng mờ trên tuyết & hiệu ứng tan biến sau 10-15s) */}
      {mergedBalls.map((ball) => {
        const groundY = getSnowGroundElevation(ball.x, ball.z);
        const shScale = ball.radius * 2.85;
        return (
          <group
            key={ball.id}
            ref={(el) => {
              if (el) rolledBallGroupsRef.current.set(ball.id, el);
              else rolledBallGroupsRef.current.delete(ball.id);
            }}
            position={[ball.x, groundY + ball.radius * 0.82, ball.z]}
          >
            {/* Bóng mờ dưới chân quả cầu tuyết */}
            <mesh
              position={[0, -ball.radius * 0.82 + 0.015, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[shScale, shScale, 1]}
            >
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial
                map={softShadowTex || undefined}
                color={softShadowTex ? '#ffffff' : '#091326'}
                transparent
                opacity={softShadowTex ? 0.92 : 0.45}
                depthWrite={false}
              />
            </mesh>

            {/* Khối cầu tuyết 3D đổ bóng & nhận bóng */}
            <mesh
              geometry={SNOWBALL_GEO}
              material={SNOWBALL_MAT}
              scale={[ball.radius, ball.radius, ball.radius]}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}

      {/* 2. Các quả cầu tuyết đang bay trên không trung */}
      {activeProjectilesRef.current.map((p) => {
        const groundY = getSnowGroundElevation(p.x, p.z);
        const shSize = p.radius * 2.8;
        return (
          <group
            key={p.id}
            ref={(el) => {
              if (el) projectileMeshesRef.current.set(p.id, el);
              else projectileMeshesRef.current.delete(p.id);
            }}
            position={[p.x, p.y, p.z]}
          >
            <mesh
              geometry={SNOWBALL_GEO}
              material={p.power >= 0.65 ? CHARGED_SNOWBALL_MAT : SNOWBALL_MAT}
              scale={[p.radius, p.radius, p.radius]}
              castShadow
            />
            {/* Bóng mờ của quả cầu đang bay chiếu xuống nền tuyết */}
            <mesh
              position={[0, groundY - p.y + 0.015, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[shSize, shSize, 1]}
            >
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial
                map={softShadowTex || undefined}
                color={softShadowTex ? '#ffffff' : '#091326'}
                transparent
                opacity={0.65}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* 3. Hiệu ứng tuyết vỡ tung tóe khi chạm mặt phẳng hoặc vật thể */}
      {splatsRef.current.map((s) => (
        <group
          key={s.id}
          ref={(el) => {
            if (el) splatGroupsRef.current.set(s.id, el);
            else splatGroupsRef.current.delete(s.id);
          }}
          position={[s.x, s.y, s.z]}
        >
          {s.chunks.map((c, idx) => (
            <mesh
              key={idx}
              geometry={CHUNK_GEO}
              material={SPLAT_MAT}
              scale={[c.size, c.size, c.size]}
              castShadow
            />
          ))}
          <mesh
            geometry={RING_GEO}
            material={RING_MAT}
            position={[0, 0.02, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      ))}
    </group>
  );
}
