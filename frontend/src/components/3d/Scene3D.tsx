"use client";

import React, { Suspense, useMemo, useEffect, useState, useRef, useCallback } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { ZoomIn, ZoomOut } from "lucide-react";
import { ChristmasTree } from "./ChristmasTree";
import { SnowParticles } from "./SnowParticles";
import { GiftBoxes } from "./GiftBoxes";
import { WishOrnaments, WishItem } from "./WishOrnaments";
import { WoodenTreeSign } from "./WoodenTreeSign";
import { getTreeConfig } from "@/config/trees.config";
import { useOptionalTreeView } from "@/context/TreeViewContext";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";
import { KayKitHolidayVillage } from "./KayKitHolidayVillage";
import {
  WideTreeSnowGround,
  WarmTreeFairyLights,
  TreeSpotPicker,
  SceneHDRIEnvironment,
  NightSkyCelestial,
} from "./SceneEnvironment";

export {
  WideTreeSnowGround,
  WarmTreeFairyLights,
  TreeSpotPicker,
  SceneHDRIEnvironment,
  NightSkyCelestial,
};


export interface Scene3DProps {
  /**
   * Biến thể hiển thị:
   * - 'tree': Cây nằm chính giữa màn hình, hiển thị bảng tên gỗ, thiệp chúc và cho phép tương tác.
   * - 'landing': Cây thông dịch sang bên phải màn hình (desktop) để chừa không gian cột trái cho nội dung giới thiệu.
   */
  variant?: 'tree' | 'landing';
  shiftRight?: boolean;
  treeTitle?: string;
  treeStyle?: string;
  starColor?: string;
  lightColor?: string;
  wishes?: WishItem[];
  onSelectWish?: (wish: WishItem) => void;
  onTreeClick?: (point: THREE.Vector3) => void;
  activeSpot?: THREE.Vector3 | null;
  onConfirmSpot?: () => void;
  onCancelSpot?: () => void;
  autoRotate?: boolean;
  bgBrightness?: number; // 10 to 100
  snowDensity?: 'off' | 'light' | 'medium' | 'blizzard';
  /**
   * BẬT / TẮT toàn bộ hệ thống bóng đổ Three.js (Shadow Map):
   * - true (mặc định): Bật bóng đổ mềm
   * - false: Tắt bóng đổ để tối đa hóa hiệu năng hoặc loại bỏ bóng đổ
   */
  enableShadows?: boolean;
}

/**
 * Procedural fine snow grain bump texture so the snow ground catches warm tree light
 * with realistic powdery micro-shadows and crystalline sheen.
 */

/**
 * Shifts the camera frustum optical center so the 3D tree (at world origin 0,0,0)
 * sits cleanly on the right half of the screen on desktop (Landing Page layout),
 * while OrbitControls still orbits around the tree's own center axis.
 */
function CameraFrustumOffset({
  enabled,
  isDesktop,
  cameraPosition,
}: {
  enabled: boolean;
  isDesktop: boolean;
  cameraPosition: [number, number, number];
}) {
  const { camera, size } = useThree();
  const prevLayoutRef = useRef<string>('');

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (!cam.isPerspectiveCamera) return;

    const layoutKey = `${enabled}-${isDesktop}`;
    if (prevLayoutRef.current !== layoutKey) {
      cam.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2]);
      prevLayoutRef.current = layoutKey;
    }

    if (enabled) {
      if (isDesktop) {
        const offsetX = -size.width * 0.22;
        const offsetY = -size.height * 0.035;
        cam.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);
      } else {
        // Frame tree cleanly below navbar and above mobile hero copy
        const offsetY = size.height * 0.09;
        cam.setViewOffset(size.width, size.height, 0, offsetY, size.width, size.height);
      }
    } else {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();

    return () => {
      if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
        (camera as THREE.PerspectiveCamera).clearViewOffset();
        (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
      }
    };
  }, [camera, size.width, size.height, enabled, isDesktop, cameraPosition]);

  return null;
}

export function Scene3D(props: Scene3DProps) {
  const treeCtx = useOptionalTreeView();
  const variant = props.variant ?? 'tree';
  const shiftRight = props.shiftRight;
  const treeTitle = props.treeTitle ?? treeCtx?.treeTitle;
  const treeStyle = props.treeStyle ?? treeCtx?.activeStyle ?? 'glb-decorated-snow';
  const starColor = props.starColor ?? treeCtx?.starColor ?? '#FFD700';
  const lightColor = props.lightColor ?? treeCtx?.lightColor ?? '#EF4444';
  const wishes = props.wishes ?? treeCtx?.wishes;
  const onSelectWish = props.onSelectWish ?? treeCtx?.onSelectWish;
  const onTreeClick = props.onTreeClick ?? treeCtx?.onTreeClick;
  const activeSpot = props.activeSpot !== undefined ? props.activeSpot : (treeCtx?.activeSpot ?? null);
  const onConfirmSpot = props.onConfirmSpot ?? treeCtx?.onConfirmSpot;
  const onCancelSpot = props.onCancelSpot ?? treeCtx?.onCancelSpot;
  const autoRotate = props.autoRotate ?? treeCtx?.autoRotate ?? true;
  const snowDensity = (props.snowDensity ?? treeCtx?.snowDensity ?? 'medium') as 'off' | 'light' | 'medium' | 'blizzard';
  const enableShadows = props.enableShadows ?? true;
  // Quyết định dịch chuyển cây sang phải (dành cho landing page)
  const isShifted = shiftRight ?? variant === 'landing';
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [staticVillageReady, setStaticVillageReady] = useState(false);
  const treeGroupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const timerId = window.setTimeout(() => setStaticVillageReady(true), 280);
    return () => window.clearTimeout(timerId);
  }, []);

  const handleZoom = useCallback((factor: number) => {
    const controls = controlsRef.current;
    if (!controls?.object || !controls?.target) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    const target = controls.target as THREE.Vector3;
    const offset = new THREE.Vector3().subVectors(cam.position, target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, 2.4, 13.5);
    offset.setLength(nextDist);
    cam.position.copy(target).add(offset);
    controls.update();
  }, []);

  useEffect(() => {
    const checkViewport = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery) {
      setPrefersReducedMotion(motionQuery.matches);
      const handleMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      motionQuery.addEventListener?.('change', handleMotionChange);
      return () => {
        window.removeEventListener('resize', checkViewport);
        motionQuery.removeEventListener?.('change', handleMotionChange);
      };
    }

    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Lấy cấu hình chuẩn từ trees.config.ts để áp dụng đúng chiều cao & yOffset (hạ đế cây)
  const treeConfig = useMemo(() => getTreeConfig(treeStyle), [treeStyle]);

  // Quyết định đổ bóng cho nguồn sáng chính đặt ở trung tâm phía trên cây thông
  const shouldCastMainShadow = enableShadows;

  // Cao độ đỉnh sao và các tầng ánh sáng đồng bộ tuyệt đối theo cấu hình cây
  const actualStarY = useMemo(
    () =>
      (treeConfig.bloomHeight ??
        treeConfig.targetHeight + (treeConfig.starOffsetY ?? -0.18)) +
      treeConfig.yOffset,
    [treeConfig]
  );
  const interiorUpperY = treeConfig.targetHeight * 0.46 + treeConfig.yOffset;
  const interiorLowerY = treeConfig.targetHeight * 0.30 + treeConfig.yOffset;
  const hearthFillY = treeConfig.targetHeight * 0.28 + treeConfig.yOffset;
  const sparklesCenterY = treeConfig.targetHeight * 0.44 + treeConfig.yOffset;

  const snowCount = useMemo(() => {
    if (prefersReducedMotion) return 0;
    switch (snowDensity) {
      case 'off':
        return 0;
      case 'light':
        return 750;
      case 'blizzard':
        return 3600;
      case 'medium':
      default:
        return isDesktop ? 1900 : 1100;
    }
  }, [snowDensity, prefersReducedMotion, isDesktop]);

  const cameraPosition: [number, number, number] = isShifted
    ? [0, isDesktop ? 2.7 : 3.05, isDesktop ? 7.6 : 10.1]
    : [0, 2.75, isDesktop ? 7.6 : 9.4];

  const orbitTarget: [number, number, number] = isShifted
    ? [0, isDesktop ? 2.28 : 2.25, 0]
    : [0, 2.25, 0];

  const effectiveAutoRotate = autoRotate && !activeSpot && !prefersReducedMotion;
  const effectiveBrightness = props.bgBrightness ?? treeCtx?.bgBrightness ?? 22;
  const skyStyle = useMemo(() => {
    const t = Math.max(0, Math.min(1, effectiveBrightness / 100));
    const cR = Math.round(4 + t * 14);
    const cG = Math.round(9 + t * 24);
    const cB = Math.round(22 + t * 44);
    const mR = Math.round(2 + t * 7);
    const mG = Math.round(5 + t * 13);
    const mB = Math.round(13 + t * 24);
    return {
      background: `radial-gradient(ellipse at 50% 42%, rgb(${cR}, ${cG}, ${cB}) 0%, rgb(${mR}, ${mG}, ${mB}) 48%, #010308 82%, #000104 100%)`,
    };
  }, [effectiveBrightness]);

  return (
    <WebGLErrorBoundary>
      <div className="w-full h-full relative select-none overflow-hidden pointer-events-auto">
        {/* 1. Deep Nocturnal Starlit Night Sky Gradient */}
        <div className="absolute inset-0 pointer-events-none transition-all duration-300" style={skyStyle} />

        {/* 2. Focused Warm Golden/Amber Hearth Halo directly behind the tree */}
        <div
          className="absolute pointer-events-none rounded-full blur-3xl opacity-55 transition-all duration-700"
          style={{
            width: isDesktop ? '560px' : '320px',
            height: isDesktop ? '560px' : '320px',
            left: isShifted ? (isDesktop ? '73%' : '50%') : '50%',
            top: isShifted ? (isDesktop ? '50%' : '34%') : '46%',
            transform: 'translate(-50%, -50%)',
            background:
              'radial-gradient(circle, rgba(251,191,36,0.32) 0%, rgba(234,88,12,0.16) 36%, rgba(177,30,49,0.10) 60%, transparent 78%)',
          }}
        />

        {/* 3. Subtle Deep Night Vignette on Left Side (giữ vùng tiêu đề tối sâu và dễ đọc) */}
        {isShifted && isDesktop && (
          <div
            className="absolute pointer-events-none rounded-full blur-3xl opacity-15"
            style={{
              width: '440px',
              height: '360px',
              left: '22%',
              top: '42%',
              transform: 'translate(-50%, -50%)',
              background:
                'radial-gradient(circle, rgba(248,173,30,0.08) 0%, rgba(14,165,233,0.05) 55%, transparent 80%)',
            }}
          />
        )}

        {contextLost && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-[#0E2240]/95 border border-[#F8AD1E]/45 text-xs text-[#EED6BB] shadow-xl flex items-center gap-2">
            <span>Khung cảnh 3D vừa tạm gián đoạn.</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="underline font-bold text-[#F8AD1E] cursor-pointer"
            >
              Tải lại
            </button>
          </div>
        )}

        <Canvas
          dpr={[1, 1.5]}
          shadows={enableShadows ? 'soft' : false}
          camera={{ position: cameraPosition, fov: isShifted ? 44 : 45 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.92,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            gl.domElement.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
          className="cursor-grab active:cursor-grabbing w-full h-full"
        >
          {/* Dịch chuyển góc camera sang phải trên Landing Page */}
          <CameraFrustumOffset enabled={isShifted} isDesktop={isDesktop} cameraPosition={cameraPosition} />

          {/* Các thành phần nền 3D dựng tức thì (không bị chặn bởi tải GLTF) */}
          <SceneHDRIEnvironment />
          <fog attach="fog" args={['#010308', 24, 78]} />

          <NightSkyCelestial
            moonPosition={
              isShifted
                ? isDesktop
                  ? [-3.8, 7.0, -23]
                  : [-2.8, 6.4, -23]
                : [-7.4, 9.2, -28]
            }
            moonScale={isShifted ? (isDesktop ? 2.4 : 2.1) : 2.8}
            reducedMotion={prefersReducedMotion}
          />

          <Stars
            radius={85}
            depth={55}
            count={isDesktop ? 2000 : 1000}
            factor={5.2}
            saturation={0.85}
            fade
            speed={prefersReducedMotion ? 0 : 1.6}
          />

          <Sparkles
            count={prefersReducedMotion ? 0 : isDesktop ? 105 : 60}
            scale={[treeConfig.targetHeight * 1.15, treeConfig.targetHeight, treeConfig.targetHeight * 1.15]}
            position={[0, sparklesCenterY, 0]}
            size={3.6}
            speed={prefersReducedMotion ? 0 : 0.55}
            color="#fde047"
            opacity={0.95}
          />

          <ambientLight intensity={0.18} color="#cbd5e1" />
          <hemisphereLight groundColor="#091122" color="#fde68a" intensity={0.22} />

          <spotLight
            position={[0, 16, 0.01]}
            angle={1.06}
            penumbra={0.92}
            intensity={66}
            distance={42}
            decay={1.25}
            color="#fff7ed"
            castShadow={shouldCastMainShadow}
            shadow-mapSize={isDesktop ? [1024, 1024] : [768, 768]}
            shadow-radius={1.4}
            shadow-bias={-0.00025}
            shadow-normalBias={0.014}
            shadow-camera-near={2.5}
          />

          <pointLight
            position={[0, (interiorUpperY + interiorLowerY) * 0.5, 0.38]}
            intensity={2.8}
            color="#f59e0b"
            distance={2.8}
            decay={2.0}
          />

          <pointLight
            position={[-1.8, hearthFillY, 1.6]}
            intensity={1.0}
            color="#ef4444"
            distance={2.2}
            decay={2.0}
          />

          <directionalLight
            position={[-3.5, 5.0, -4.5]}
            intensity={0.18}
            color="#38bdf8"
          />

          {snowCount > 0 && <SnowParticles key={`snow-particles-${snowCount}`} count={snowCount} />}

          <GiftBoxes />
          {variant !== 'landing' && (
            <WoodenTreeSign title={treeTitle} position={[0, 0, 1.45]} />
          )}
          <WideTreeSnowGround />

          {/* Ưu tiên 1: Cây thông chính & thiệp chúc (không bị các model tĩnh xung quanh làm chậm) */}
          <Suspense fallback={null}>
            <group ref={treeGroupRef}>
              <ChristmasTree
                treeStyle={treeStyle}
                starColor={starColor}
                lightColor={lightColor}
                onTreeClick={onTreeClick}
              />
              <WarmTreeFairyLights
                height={treeConfig.targetHeight}
                yOffset={treeConfig.yOffset}
                starY={actualStarY}
                reducedMotion={prefersReducedMotion}
              />
            </group>

            {variant !== 'landing' && activeSpot && onConfirmSpot && onCancelSpot && (
              <TreeSpotPicker
                spot={activeSpot}
                onConfirm={onConfirmSpot}
                onCancel={onCancelSpot}
                reducedMotion={prefersReducedMotion}
              />
            )}

            {variant !== 'landing' && wishes && wishes.length > 0 && onSelectWish && (
              <WishOrnaments
                wishes={wishes}
                onSelectWish={onSelectWish}
                treeGroupRef={treeGroupRef}
                treeStyle={treeStyle}
                reducedMotion={prefersReducedMotion}
              />
            )}
          </Suspense>

          {/* Ưu tiên 2: Làng Giáng Sinh & rừng thông rìa ngoài tải nối tiếp sau cây chính */}
          {staticVillageReady && (
            <Suspense fallback={null}>
              <KayKitHolidayVillage showOuterPerimeter={true} />
            </Suspense>
          )}

          <OrbitControls
            ref={controlsRef}
            target={orbitTarget}
            enablePan={false}
            enableZoom={true}
            zoomSpeed={0.85}
            enableDamping
            dampingFactor={0.05}
            autoRotate={effectiveAutoRotate}
            autoRotateSpeed={2.2}
            minDistance={2.4}
            maxDistance={13.5}
            minPolarAngle={Math.PI / 4.2}
            maxPolarAngle={4 * Math.PI / 8}
          />
        </Canvas>

        {/* Crisp Zoom Controls for both Landing and Interactive Tree Views */}
        <div
          aria-label="Điều khiển phóng to thu nhỏ cây thông 3D"
          className={`z-20 flex items-center gap-1.5 pointer-events-auto ${variant === 'landing'
            ? 'absolute top-[98px] right-3 sm:top-[116px] sm:right-6 lg:top-auto lg:bottom-5 lg:right-6'
            : 'absolute bottom-4 right-3 sm:bottom-5 sm:right-6'
            }`}
        >
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            aria-label="Phóng to cây thông"
            title="Phóng to cây thông"
            className="min-w-[40px] min-h-[40px] p-2.5 flex items-center justify-center rounded-lg bg-[#0E2240] hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)] transition cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.18)}
            aria-label="Thu nhỏ cây thông"
            title="Thu nhỏ cây thông"
            className="min-w-[40px] min-h-[40px] p-2.5 flex items-center justify-center rounded-lg bg-[#0E2240] hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)] transition cursor-pointer active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8AD1E]"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
