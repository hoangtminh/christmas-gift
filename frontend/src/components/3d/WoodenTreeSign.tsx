'use client';

import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

interface WoodenTreeSignProps {
  title?: string;
  position?: [number, number, number];
  rotationY?: number;
}

/**
 * Vẽ chữ tên cây bằng CanvasTexture tỷ lệ 1:1 khớp chính xác với mặt phẳng 3D,
 * giúp chữ Tiếng Việt rõ nét, không bao giờ bị kéo dãn hay méo hình.
 */
function SignCanvasText({
  title,
  planeWidth,
  planeHeight,
}: {
  title: string;
  planeWidth: number;
  planeHeight: number;
}) {
  const [fontReadyTick, setFontReadyTick] = useState(0);

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) setFontReadyTick((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;

    // Giữ tỷ lệ pixel canvas trùng 100% với tỷ lệ planeWidth / planeHeight để chữ không bị méo
    const canvasHeight = 256;
    const canvasWidth = Math.max(512, Math.round(canvasHeight * (planeWidth / planeHeight)));

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Khung chỉ vàng trang trí khắc chìm bên trong tấm gỗ
    const insetX = 24;
    const insetY = 20;
    ctx.strokeStyle = 'rgba(248, 173, 30, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(insetX, insetY, canvasWidth - insetX * 2, canvasHeight - insetY * 2, 16);
    ctx.stroke();

    const upperTitle = title.toUpperCase();
    let fontSize = 86;
    const maxTextWidth = canvasWidth - 130;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    while (fontSize > 34) {
      ctx.font = `800 ${fontSize}px "Baloo 2", "Be Vietnam Pro", "Nunito", sans-serif`;
      if (ctx.measureText(upperTitle).width <= maxTextWidth) break;
      fontSize -= 2;
    }

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2 + 2;

    // Chấm sao vàng cân xứng hai bên tên cây
    const measuredW = ctx.measureText(upperTitle).width;
    const starOffset = Math.min(canvasWidth / 2 - 48, measuredW / 2 + 32);
    const drawFourPointStar = (cx: number, cy: number, r: number) => {
      ctx.save();
      ctx.fillStyle = '#F8AD1E';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.fill();
      ctx.restore();
    };
    if (measuredW + 90 < canvasWidth) {
      drawFourPointStar(centerX - starOffset, centerY - 2, 12);
      drawFourPointStar(centerX + starOffset, centerY - 2, 12);
    }

    // Viền khắc gỗ tối để tách chữ sắc nét khỏi nền gỗ ấm
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = '#2a0f04';
    ctx.lineWidth = Math.max(6, Math.round(fontSize * 0.11));
    ctx.shadowColor = 'rgba(15, 5, 1, 0.9)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;
    ctx.strokeText(upperTitle, centerX, centerY);

    // Đổ màu vàng ánh kim Giáng Sinh sắc nét
    ctx.shadowColor = 'transparent';
    const grad = ctx.createLinearGradient(0, centerY - fontSize * 0.55, 0, centerY + fontSize * 0.55);
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.45, '#FDE68A');
    grad.addColorStop(1, '#F8AD1E');
    ctx.fillStyle = grad;
    ctx.fillText(upperTitle, centerX, centerY);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [title, planeWidth, planeHeight, fontReadyTick]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  return (
    <mesh position={[0, 0, 0.021]}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.02}
        toneMapped={false}
        depthTest
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}

function HollyCluster({
  position,
  flip = 1,
}: {
  position: [number, number, number];
  flip?: number;
}) {
  return (
    <group position={position} scale={[flip, 1, 1]}>
      {/* Hai lá nhựa ruồi xanh thông Nordic Pine */}
      <mesh position={[-0.03, 0.01, 0]} rotation={[0.1, 0, 0.55]} castShadow>
        <boxGeometry args={[0.07, 0.032, 0.012]} />
        <meshStandardMaterial color="#166138" roughness={0.65} />
      </mesh>
      <mesh position={[0.025, -0.02, 0]} rotation={[0.1, 0, -0.45]} castShadow>
        <boxGeometry args={[0.068, 0.03, 0.012]} />
        <meshStandardMaterial color="#0D3B22" roughness={0.65} />
      </mesh>
      {/* Cụm 3 quả berry đỏ Holiday Crimson */}
      <mesh position={[0, 0.008, 0.012]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#D92B42" roughness={0.35} />
      </mesh>
      <mesh position={[-0.016, -0.01, 0.01]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshStandardMaterial color="#B11E31" roughness={0.35} />
      </mesh>
      <mesh position={[0.015, -0.008, 0.01]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshStandardMaterial color="#B11E31" roughness={0.35} />
      </mesh>
    </group>
  );
}

export function WoodenTreeSign({
  title = 'Cây Thông Noel Cộng Đồng',
  position = [0, 0, 1.45],
  rotationY = 0,
}: WoodenTreeSignProps) {
  const rawTitle = title || 'Cây Thông Noel';
  const displayTitle = rawTitle.length > 30 ? rawTitle.slice(0, 30) : rawTitle;

  const plankHeight = 0.28;

  const { plankWidth, postX, snowPuffs, iciclePositions } = useMemo(() => {
    const charLen = Math.max(displayTitle.length, 10);
    const width = Math.min(2.45, Math.max(1.75, 1.32 + charLen * 0.042));
    const post = width / 2 - 0.14;

    const puffCount = 7;
    const puffs = Array.from({ length: puffCount }, (_, idx) => {
      const t = idx / (puffCount - 1) - 0.5;
      return {
        x: t * (width - 0.04),
        rx: (width / puffCount) * 0.72,
        ry: idx % 2 === 0 ? 0.026 : 0.02,
      };
    });

    const icicles = [-0.62, -0.28, 0.18, 0.58].map((ratio, idx) => ({
      x: ratio * (width / 2),
      len: idx % 2 === 0 ? 0.052 : 0.038,
    }));

    return {
      plankWidth: width,
      postX: post,
      snowPuffs: puffs,
      iciclePositions: icicles,
    };
  }, [displayTitle]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Hai trụ gỗ chống đứng hai bên kèm đế tuyết và chóp trang trí */}
      {[-postX, postX].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          {/* Thân trụ gỗ sồi đậm */}
          <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.03, 0.036, 0.54, 14]} />
            <meshStandardMaterial color="#451a03" roughness={0.88} metalness={0.08} />
          </mesh>
          {/* Vòng khoen đồng vàng trên đầu trụ */}
          <mesh position={[0, 0.545, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.022, 14]} />
            <meshStandardMaterial color="#F8AD1E" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Quả cầu đỏ Holiday Crimson trang trí đỉnh trụ */}
          <mesh position={[0, 0.585, 0]} castShadow>
            <sphereGeometry args={[0.036, 14, 14]} />
            <meshStandardMaterial color="#B11E31" metalness={0.35} roughness={0.28} />
          </mesh>
          {/* Chóp tuyết phủ trên quả cầu */}
          <mesh position={[0, 0.618, 0]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color="#F8AD1E" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Ụ tuyết mềm dưới chân cột */}
          <mesh position={[0, 0.012, 0]} scale={[1.35, 0.42, 1.35]} receiveShadow>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Cụm bảng gỗ chính hơi ngửa lên (tilt -0.06 rad) hướng về phía tầm mắt */}
      <group position={[0, 0.34, 0.02]} rotation={[-0.06, 0, 0]}>
        {/* Mặt gỗ chính tông nâu ấm */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[plankWidth, plankHeight, 0.036]} />
          <meshStandardMaterial color="#6b2f12" roughness={0.86} metalness={0.06} />
        </mesh>

        {/* Đường rãnh vân ván gỗ ngang */}
        <mesh position={[0, 0.068, 0.0182]}>
          <boxGeometry args={[plankWidth - 0.06, 0.004, 0.002]} />
          <meshStandardMaterial color="#3b1704" roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.068, 0.0182]}>
          <boxGeometry args={[plankWidth - 0.06, 0.004, 0.002]} />
          <meshStandardMaterial color="#3b1704" roughness={0.95} />
        </mesh>

        {/* Khung gỗ Walnut bao viền 4 cạnh */}
        <mesh position={[0, plankHeight / 2 + 0.012, 0.004]} castShadow receiveShadow>
          <boxGeometry args={[plankWidth + 0.068, 0.034, 0.05]} />
          <meshStandardMaterial color="#451a03" roughness={0.88} metalness={0.08} />
        </mesh>
        <mesh position={[0, -plankHeight / 2 - 0.012, 0.004]} castShadow receiveShadow>
          <boxGeometry args={[plankWidth + 0.068, 0.034, 0.05]} />
          <meshStandardMaterial color="#451a03" roughness={0.88} metalness={0.08} />
        </mesh>
        <mesh position={[-plankWidth / 2 - 0.014, 0, 0.004]} castShadow receiveShadow>
          <boxGeometry args={[0.04, plankHeight + 0.056, 0.05]} />
          <meshStandardMaterial color="#451a03" roughness={0.88} metalness={0.08} />
        </mesh>
        <mesh position={[plankWidth / 2 + 0.014, 0, 0.004]} castShadow receiveShadow>
          <boxGeometry args={[0.04, plankHeight + 0.056, 0.05]} />
          <meshStandardMaterial color="#451a03" roughness={0.88} metalness={0.08} />
        </mesh>

        {/* 4 đinh tán đồng vàng Candlelight Gold ở 4 góc khung */}
        {[
          [-plankWidth / 2 - 0.014, plankHeight / 2 + 0.012],
          [plankWidth / 2 + 0.014, plankHeight / 2 + 0.012],
          [-plankWidth / 2 - 0.014, -plankHeight / 2 - 0.012],
          [plankWidth / 2 + 0.014, -plankHeight / 2 - 0.012],
        ].map(([rx, ry], idx) => (
          <mesh key={idx} position={[rx, ry, 0.03]}>
            <sphereGeometry args={[0.013, 10, 10]} />
            <meshStandardMaterial color="#F8AD1E" metalness={0.82} roughness={0.22} />
          </mesh>
        ))}

        {/* Lớp tuyết bồng bềnh đọng trên viền trên & nhũ băng */}
        <group position={[0, plankHeight / 2 + 0.032, 0.006]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[plankWidth + 0.08, 0.022, 0.056]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.62} metalness={0.05} />
          </mesh>
          {snowPuffs.map((p, idx) => (
            <mesh key={idx} position={[p.x, 0.01, 0.002]} scale={[p.rx / 0.04, p.ry / 0.04, 0.8]}>
              <sphereGeometry args={[0.04, 12, 10]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.58} />
            </mesh>
          ))}
          {iciclePositions.map((ic, idx) => (
            <mesh
              key={idx}
              position={[ic.x, -0.012 - ic.len / 2, 0.024]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.011, ic.len, 6]} />
              <meshStandardMaterial
                color="#E0F2FE"
                emissive="#DBEAFE"
                emissiveIntensity={0.18}
                roughness={0.25}
              />
            </mesh>
          ))}
        </group>

        {/* Cụm lá thông Holly & Berry góc trên trái/phải */}
        <HollyCluster position={[-plankWidth / 2 + 0.04, plankHeight / 2 + 0.005, 0.034]} flip={1} />
        <HollyCluster position={[plankWidth / 2 - 0.04, plankHeight / 2 + 0.005, 0.034]} flip={-1} />

        {/* Nơ đỏ & ngôi sao vàng trung tâm mép trên bảng gỗ */}
        <group position={[0, plankHeight / 2 + 0.016, 0.034]}>
          <mesh position={[-0.028, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.048, 0.026, 0.016]} />
            <meshStandardMaterial color="#B11E31" roughness={0.45} />
          </mesh>
          <mesh position={[0.028, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.048, 0.026, 0.016]} />
            <meshStandardMaterial color="#B11E31" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.004, 0.008]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.024, 0]} />
            <meshStandardMaterial
              color="#F8AD1E"
              emissive="#FBBF24"
              emissiveIntensity={0.45}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Mặt chữ tên cây tỷ lệ 1:1 sắc nét */}
        <SignCanvasText
          title={displayTitle}
          planeWidth={plankWidth - 0.14}
          planeHeight={plankHeight - 0.04}
        />
      </group>
    </group>
  );
}
