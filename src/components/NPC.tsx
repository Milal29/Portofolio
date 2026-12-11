"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Html } from "@react-three/drei";
import * as THREE from "three";
import { PortfolioZone } from "@/data/portfolioData";

interface NPCProps {
  zone: PortfolioZone;
  position: [number, number, number];
  isNight: boolean;
  onInteract: (zone: PortfolioZone) => void;
  playerPosition: { x: number; z: number };
  interactionDistance?: number;
}

const INTERACTION_DISTANCE = 3.5;
const NAMETAG_OFFSET_Y = 2.6;
const INTERACTION_PROMPT_OFFSET_Y = 3.2;

function VillagerNPC({
  position: [x, z],
  color,
  isNight,
  idleAnimation,
}: {
  position: [number, number];
  color: string;
  isNight: boolean;
  idleAnimation: number;
}) {
  const bodyColor = color;
  const skinColor = "#fdddb3";
  const hatColor = "#78350f";

  // Subtle idle animations
  const headBob = Math.sin(idleAnimation * 1.5) * 0.03;
  const bodySway = Math.sin(idleAnimation * 0.8) * 0.02;
  const armSwing = Math.sin(idleAnimation * 1.2) * 0.1;

  return (
    <group position={[x, 0, z]}>
      {/* Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.35, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.15} />
      </mesh>

      {/* Body */}
      <mesh position={[0, 0.9 + bodySway, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.28, 0.7, 4, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} />
      </mesh>

      {/* Head */}
      <group position={[0, 1.65 + headBob, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.3, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.8} />
        </mesh>

        {/* Hat */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <coneGeometry args={[0.38, 0.4, 8]} />
          <meshStandardMaterial color={hatColor} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.06, 8]} />
          <meshStandardMaterial color={hatColor} />
        </mesh>
      </group>

      {/* Arms - subtle idle sway */}
      <group position={[-0.4, 1.2, 0]} rotation={[armSwing * 0.5, 0, 0.2]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.4, 4, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.6, 0]} castShadow>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.4, 1.2, 0]} rotation={[-armSwing * 0.5, 0, -0.2]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.4, 4, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.6, 0]} castShadow>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color={skinColor} roughness={0.8} />
        </mesh>
      </group>

      {/* Legs */}
      <group position={[-0.15, 0.4, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.4, 4, 8]} />
          <meshStandardMaterial color="#374151" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.15, 0.4, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.4, 4, 8]} />
          <meshStandardMaterial color="#374151" roughness={0.9} />
        </mesh>
      </group>

      {/* Tool/Item */}
      {Math.random() > 0.5 && (
        <group position={[0.45, 1.3, 0.2]} rotation={[0, 0, -0.3]}>
          <mesh position={[0, -0.3, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.8, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, -0.7, 0]} castShadow>
            <boxGeometry args={[0.3, 0.1, 0.3]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function NPC({
  zone,
  position: [x, , z],
  isNight,
  onInteract,
  playerPosition,
  interactionDistance = INTERACTION_DISTANCE,
}: NPCProps) {
  const npcRef = useRef<THREE.Group>(null);
  const [canInteract, setCanInteract] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const idleTimeRef = useRef(Math.random() * Math.PI * 2);
  const facePlayerRef = useRef(0);

  // NPC colors per zone
  const npcColor = useMemo(() => {
    const colors: Record<string, string> = {
      about: "#10b981",
      projects: "#f59e0b",
      skills: "#8b5cf6",
      experience: "#06b6d4",
      contact: "#ec4899",
    };
    return colors[zone.id] || "#6366f1";
  }, [zone.id]);

  // NPC names/titles per zone
  const npcData = useMemo(() => {
    const data: Record<string, { name: string; title: string; greeting: string }> = {
      about: {
        name: "Pak Budi",
        title: "Penjaga Desa",
        greeting: "Selamat datang di desa kami! Saya Pak Budi, penjaga cerita desa ini.",
      },
      projects: {
        name: "Bu Sari",
        title: "Pengelola Lumbung",
        greeting: "Hai! Saya Bu Sari. Lumbung ini menyimpan semua karya-karya hebat warga desa.",
      },
      skills: {
        name: "Pak Joko",
        title: "Juru Kincir",
        greeting: "Apa kabar? Saya Pak Joko, tugasku menjaga kincir angin agar selalu berputar.",
      },
      experience: {
        name: "Pak Hendra",
        title: "Tukang Kayu Senior",
        greeting: "Selamat datang di bengku! Saya Pak Hendra, sudah puluhan tahun mengukir kayu di sini.",
      },
      contact: {
        name: "Bu Ani",
        title: "Petugas Pos",
        greeting: "Halo! Saya Bu Ani dari pos surat. Mau kirim surat ke mana?",
      },
    };
    return data[zone.id] || { name: "Warga Desa", title: "Penduduk", greeting: "Selamat datang!" };
  }, [zone.id]);

  // Check distance and face player
  useFrame((_, delta) => {
    if (!npcRef.current) return;

    idleTimeRef.current += delta;

    // Calculate distance to player
    const dx = playerPosition.x - x;
    const dz = playerPosition.z - z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    const inRange = distance < interactionDistance;
    setCanInteract(inRange);

    // Face player when in range
    if (inRange) {
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - facePlayerRef.current;
      diff = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
      facePlayerRef.current += diff * delta * 5;
      npcRef.current.rotation.y = facePlayerRef.current;
    } else {
      // Slowly return to default rotation
      facePlayerRef.current *= 0.98;
      npcRef.current.rotation.y = facePlayerRef.current;
    }
  });

  // Handle interaction key (E key)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "e" && canInteract) {
        onInteract(zone);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canInteract, zone, onInteract]);

  // Show prompt when in range
  useEffect(() => {
    setShowPrompt(canInteract);
  }, [canInteract]);

  const isNearBuilding = true; // NPC stands in front of building

  return (
    <group ref={npcRef} position={[x, 0, z]}>
      <VillagerNPC
        position={[0, 0]}
        color={npcColor}
        isNight={isNight}
        idleAnimation={idleTimeRef.current}
      />

      {/* Nametag - always visible */}
      <Html
        position={[0, NAMETAG_OFFSET_Y, 0]}
        transform
        style={{
          pointerEvents: "none",
          textAlign: "center",
          zIndex: 100,
        }}
      >
        <div
          style={{
            background: "rgba(15, 23, 42, 0.9)",
            backdropFilter: "blur(4px)",
            border: `2px solid ${npcColor}`,
            borderRadius: "8px",
            padding: "4px 10px",
            fontSize: "12px",
            fontWeight: 600,
            color: "#fff",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            textShadow: "0 1px 2px rgba(0,0,0,0.5)",
          }}
        >
          {npcData.name}
        </div>
        <div
          style={{
            marginTop: "2px",
            fontSize: "10px",
            color: npcColor,
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {npcData.title}
        </div>
      </Html>

      {/* Interaction Prompt */}
      {showPrompt && (
        <Html
          position={[0, INTERACTION_PROMPT_OFFSET_Y, 0]}
          transform
          style={{
            pointerEvents: "none",
            textAlign: "center",
            zIndex: 101,
          }}
        >
          <div
            style={{
              background: npcColor,
              borderRadius: "20px",
              padding: "6px 16px",
              fontSize: "13px",
              fontWeight: 700,
              color: "#0f172a",
              whiteSpace: "nowrap",
              boxShadow: `0 4px 20px ${npcColor}80`,
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          >
            Tekan [E] untuk bicara
            <style jsx>{`
              @keyframes pulse {
                0%, 100% { transform: scale(1); box-shadow: 0 4px 20px ${npcColor}80; }
                50% { transform: scale(1.05); box-shadow: 0 6px 28px ${npcColor}cc; }
              }
            `}</style>
          </div>
        </Html>
      )}

      {/* Interaction Ring on ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        scale={canInteract ? 1.2 : 1}
      >
        <ringGeometry args={[1.8, 2.2, 32]} />
        <meshBasicMaterial color={npcColor} transparent opacity={canInteract ? 0.4 : 0.15} />
      </mesh>
    </group>
  );
}