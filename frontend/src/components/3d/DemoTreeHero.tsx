'use client';

import React, { useRef, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SnowParticles } from './SnowParticles';

interface DemoTreeModelProps {
  modelUrl: string;
}

function DemoTreeModel({ modelUrl }: DemoTreeModelProps) {
  const gltf = useGLTF(modelUrl, '/draco/gltf/');

  // Clone scene and normalize materials
  const { scene, scale, posY } = React.useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());

    const targetHeight = 3.15;
    const s = targetHeight / Math.max(size.y, 0.01);
    const py = -box.min.y * s;

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const prepare = (m: THREE.Material) => {
            const mat = m.clone() as THREE.MeshStandardMaterial;
            if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
            if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
            return mat;
          };
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(prepare);
          } else {
            mesh.material = prepare(mesh.material);
          }
        }
      }
    });

    return {
      scene: clone,
      scale: s,
      posY: py,
    };
  }, [gltf.scene]);

  return (
    <primitive
      object={scene}
      scale={[scale, scale, scale]}
      position={[0, posY, 0]}
    />
  );
}

export interface DemoTreeHeroProps {
  onExploreTree?: () => void;
}

export function DemoTreeHero({ onExploreTree }: DemoTreeHeroProps) {
  const [activeModel, setActiveModel] = useState<string>('/models/tree-decorated.glb');
  const [modelName, setModelName] = useState<string>('Cây Noel Trang Trí Lộng Lẫy');
  const groupRef = useRef<THREE.Group>(null);

  const DEMO_PRESETS = [
    { name: 'Trang Trí Lộng Lẫy', url: '/models/tree-decorated.glb', icon: '🎁' },
    { name: 'Tuyết Phủ Mùa Đông', url: '/models/tree-decorated-snow.glb', icon: '❄️' },
    { name: 'Thông Xanh Tự Nhiên', url: '/models/tree.glb', icon: '🌲' },
    { name: 'Dáng Thông Tuyết B', url: '/models/tree-snow-b.glb', icon: '✨' },
  ];

  return (
    <div className="relative w-full h-[480px] sm:h-[560px] lg:h-[620px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#0e1724]/90 via-[#0a111a]/95 to-[#060a0f] border border-amber-500/25 shadow-2xl shadow-amber-950/30 group">
      {/* Ambient Warm Golden Christmas Radial Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_40%,rgba(245,158,11,0.18)_0%,rgba(220,38,38,0.1)_45%,transparent_75%)]" />

      {/* 3D WebGL Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 1.7, 5.6], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        className="cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          {/* Warm Golden Atmosphere Lighting */}
          <ambientLight intensity={0.9} color="#fffbeb" />
          <hemisphereLight groundColor="#0f172a" color="#fef08a" intensity={0.65} />

          {/* Main Warm Golden Candlelight Sun */}
          <directionalLight
            position={[4, 7, 3]}
            intensity={2.2}
            color="#fef08a"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />

          {/* Fireplace Warm Amber Core Light */}
          <pointLight position={[0, 2.2, 0]} intensity={2.8} color="#fbbf24" distance={7} decay={1.8} />

          {/* Festive Red Accent Light */}
          <pointLight position={[-2.8, 1.8, 1.5]} intensity={1.8} color="#ef4444" distance={6} />

          {/* Golden Rim Backlight */}
          <directionalLight position={[-2, 4, -4]} intensity={1.4} color="#fde047" />

          {/* Gentle Falling Snow */}
          <SnowParticles count={700} />

          {/* Rotating Tree Container */}
          <group ref={groupRef}>
            <DemoTreeModel modelUrl={activeModel} />
          </group>

          {/* Soft Snowy Ground Shadow */}
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.5}
            scale={6.5}
            blur={2.0}
            far={2.0}
            color="#000000"
          />

          {/* Auto-rotation OrbitControls */}
          <OrbitControls
            target={[0, 1.5, 0]}
            enablePan={false}
            autoRotate
            autoRotateSpeed={1.8}
            minDistance={3.2}
            maxDistance={8.0}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2 - 0.05}
          />
        </Suspense>
      </Canvas>

      {/* Top Floating Badge */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0E2240] border border-[#F8AD1E]/45 text-[#F8AD1E] text-xs font-baloo font-bold shadow-lg">
          <span className="w-2 h-2 rounded-full bg-[#166138] ring-2 ring-[#F8AD1E]" />
          <span>Demo 3D Xoay 360°</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E2240] border border-[#EED6BB]/25 text-[#EED6BB] text-xs font-baloo font-semibold shadow-lg">
          <span>🎄 Đang xem:</span>
          <span className="font-bold text-[#F8AD1E]">{modelName}</span>
        </div>
      </div>

      {/* Bottom Preset Switcher Pills */}
      <div className="absolute bottom-4 left-3 right-3 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-[#0E2240] border border-[#EED6BB]/25 shadow-[inset_0_2px_0_rgba(248,250,252,0.4),0_12px_28px_rgba(4,10,22,0.8)]">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 max-w-full custom-scrollbar">
          {DEMO_PRESETS.map((preset) => {
            const isCur = activeModel === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setActiveModel(preset.url);
                  setModelName(preset.name);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-baloo font-bold transition cursor-pointer whitespace-nowrap active:translate-y-[1px] ${
                  isCur
                    ? 'bg-[#B11E31] text-[#EED6BB] shadow-md border border-[#F8AD1E]/55'
                    : 'bg-[#040A16] hover:bg-[#166138] text-[#EED6BB]/85 hover:text-[#EED6BB] border border-[#EED6BB]/15'
                }`}
              >
                <span>{preset.icon}</span>
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>

        {onExploreTree && (
          <button
            type="button"
            onClick={onExploreTree}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-500/25 transition active:scale-95 cursor-pointer ml-auto"
          >
            <span>Vào Cây 3D Thật</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
}
