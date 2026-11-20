'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';

interface SnowyGroundProps {
  brightness?: number; // 10 to 100
}

/**
 * Generate a subtle procedural noise bump canvas texture
 * to give snow realistic powdery, crystalline sparkle
 */
function createSnowNoiseTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    // Soft high-frequency powdery noise
    const val = Math.floor(200 + Math.random() * 55);
    imgData.data[i] = val;     // R
    imgData.data[i + 1] = val; // G
    imgData.data[i + 2] = val; // B
    imgData.data[i + 3] = 255; // A
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  return texture;
}

export function SnowyGround({ brightness = 50 }: SnowyGroundProps) {
  // Generate bumpy snow dunes geometry
  const geometry = useMemo(() => {
    // 96x96 subdivision over an 18x18m area for silky smooth snow drifts
    const geo = new THREE.PlaneGeometry(18, 18, 96, 96);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i); // Local Y in PlaneGeometry (becomes world -Z when rotated)
      const r = Math.sqrt(x * x + y * y);

      // 1. Center Flattening: keep the area under tree trunk & gift boxes level (r < 0.85m)
      const centerFactor = Math.min(1, Math.max(0, (r - 0.7) / 1.1));

      // 2. Multi-frequency gentle snow dunes & drifts
      const wave1 = Math.sin(x * 0.65 + 0.5) * Math.cos(y * 0.55 - 0.3) * 0.17;
      const wave2 = Math.sin(x * 1.25 - y * 1.05 + 1.2) * 0.07;
      const wave3 = Math.cos(x * 2.2 + y * 1.7) * 0.03;

      // Accumulated wind-drift banks (realistic asymmetric snow mounds)
      const driftBank1 = Math.exp(-((x - 1.8) ** 2 + (y + 1.2) ** 2) / 3.5) * 0.15;
      const driftBank2 = Math.exp(-((x + 2.2) ** 2 + (y - 1.6) ** 2) / 4.0) * 0.13;

      let elevation = (wave1 + wave2 + wave3 + driftBank1 + driftBank2) * centerFactor;

      // 3. Gentle snow knoll dome that slopes down into the winter mist
      if (r > 4.2) {
        const drop = (r - 4.2) / 2.8;
        elevation -= Math.pow(drop, 1.8) * 0.75;
      }
      if (r > 7.0) {
        elevation -= (r - 7.0) * 1.2;
      }

      // In PlaneGeometry, local Z becomes world +Y when rotated -90deg on X
      pos.setZ(i, elevation);
    }

    geo.computeVertexNormals();
    return geo;
  }, []);

  const noiseTexture = useMemo(() => createSnowNoiseTexture(), []);

  // Material dynamic brightness tone
  const normalizedB = Math.max(0.1, Math.min(1.0, brightness / 100));

  // Snow tint shifts subtly from cool moonlight shadow to crisp crystalline white
  const snowColor = useMemo(() => {
    return new THREE.Color().lerpColors(
      new THREE.Color('#cbd5e1'), // Deep night shadow tone
      new THREE.Color('#f8fafc'), // Luminous fresh snow white
      normalizedB
    );
  }, [normalizedB]);

  return (
    <group position={[0, -0.01, 0]}>
      {/* 3D Bumpy Snowy Ground */}
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          color={snowColor}
          bumpMap={noiseTexture || undefined}
          bumpScale={0.015}
          roughness={0.88}
          metalness={0.06}
        />
      </mesh>

    </group>
  );
}
