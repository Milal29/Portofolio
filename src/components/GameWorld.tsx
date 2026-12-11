"use client";

import React, { useRef, useEffect, useState, useMemo, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text, Float, ContactShadows, Environment, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { PORTFOLIO_ZONES, PortfolioZone } from "@/data/portfolioData";
import PlayerCharacter from "./PlayerCharacter";
import NPC from "./NPC";

export interface ControlState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  boost: boolean;
}

interface GameWorldProps {
  controlsRef: React.MutableRefObject<ControlState>;
  activeZone: PortfolioZone | null;
  onZoneChange: (zone: PortfolioZone | null) => void;
  teleportTarget: [number, number, number] | null;
  onTeleportComplete: () => void;
  isNight: boolean;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; rot: number }>;
  soundEnabled: boolean;
}

function playZoneBeep(enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Abaikan jika browser memblokir audio
  }
}

/* === AMBIENT LIFE: Chickens === */
function Chicken({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const peckPhaseRef = useRef(Math.random() * Math.PI * 2);
  const walkPhaseRef = useRef(Math.random() * Math.PI * 2);
  const moveTimerRef = useRef(0);
  const targetRotRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!ref.current) return;

    moveTimerRef.current += delta;
    peckPhaseRef.current += delta * 4;
    walkPhaseRef.current += delta * 12;

    if (moveTimerRef.current > 4 + Math.random() * 6) {
      targetRotRef.current = Math.random() * Math.PI * 2;
      moveTimerRef.current = 0;
    }

    // Smooth rotation
    const currentRot = ref.current.rotation.y;
    let diff = targetRotRef.current - currentRot;
    diff = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
    ref.current.rotation.y += diff * delta * 3;

    // Move forward occasionally
    if (Math.random() < 0.02) {
      const nx = ref.current.position.x + Math.cos(ref.current.rotation.y) * 0.15;
      const nz = ref.current.position.z + Math.sin(ref.current.rotation.y) * 0.15;
      if (Math.abs(nx) < 32 && Math.abs(nz) < 32) {
        ref.current.position.x = nx;
        ref.current.position.z = nz;
      }
    }
  });

  const bodyColor = isNight ? "#e5e7eb" : "#fef3c7";
  const combColor = "#dc2626";

  return (
    <group ref={ref} position={[x, 0, z]}>
      {/* Body */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow rotation={[0, 0, Math.sin(walkPhaseRef.current) * 0.05]}>
        <sphereGeometry args={[0.35, 10, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} />
      </mesh>

      {/* Head */}
      <group position={[0.35, 0.45, 0]}>
        <mesh position={[0, Math.sin(peckPhaseRef.current * 3) > 0.95 ? -0.1 : 0, 0]} castShadow>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.8} />
        </mesh>
        {/* Beak */}
        <mesh position={[0.18, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.06, 0.12, 6]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        {/* Comb */}
        <mesh position={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[0.12, 0.08, 0.06]} />
          <meshStandardMaterial color={combColor} />
        </mesh>
        {/* Wattle */}
        <mesh position={[0.1, -0.1, 0]} castShadow>
          <sphereGeometry args={[0.04, 6, 6]} />
          <meshStandardMaterial color={combColor} />
        </mesh>
      </group>

      {/* Legs */}
      <mesh position={[-0.1, 0.1, 0.1]} rotation={[Math.sin(walkPhaseRef.current) * 0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.25, 6]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0.1, 0.1, 0.1]} rotation={[-Math.sin(walkPhaseRef.current) * 0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.25, 6]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>

      {/* Tail feathers */}
      <mesh position={[-0.35, 0.35, 0]} rotation={[0, 0, -0.3]} castShadow>
        <coneGeometry args={[0.12, 0.2, 6]} />
        <meshStandardMaterial color={bodyColor} roughness={0.8} />
      </mesh>
    </group>
  );
}

/* === AMBIENT LIFE: Cow === */
function Cow({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const grazePhaseRef = useRef(Math.random() * Math.PI * 2);
  const tailPhaseRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (!ref.current) return;
    grazePhaseRef.current += delta * 1.5;
    tailPhaseRef.current += delta * 3;

    // Subtle grazing head movement
    ref.current.rotation.y = Math.sin(grazePhaseRef.current * 0.3) * 0.1;
  });

  const bodyColor = isNight ? "#d1d5db" : "#fef3c7";
  const spotColor = "#374151";

  return (
    <group ref={ref} position={[x, 0, z]}>
      {/* Body */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.0, 0.9]} />
        <meshStandardMaterial color={bodyColor} roughness={0.85} />
      </mesh>

      {/* Spots */}
      <mesh position={[0.3, 0.8, 0.46]} castShadow>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color={spotColor} />
      </mesh>
      <mesh position={[-0.4, 0.8, -0.4]} castShadow>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial color={spotColor} />
      </mesh>
      <mesh position={[0.5, 0.8, -0.2]} castShadow>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color={spotColor} />
      </mesh>

      {/* Head */}
      <group position={[0.95, 0.85, 0]} rotation={[Math.sin(grazePhaseRef.current * 0.8) * 0.15, 0, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.4, 0.5]} />
          <meshStandardMaterial color={bodyColor} roughness={0.85} />
        </mesh>
        {/* Snout */}
        <mesh position={[0.3, -0.05, 0]} castShadow>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#fbcfe8" roughness={0.8} />
        </mesh>
        {/* Ears */}
        <mesh position={[-0.15, 0.25, 0.22]} castShadow>
          <coneGeometry args={[0.1, 0.18, 6]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
        <mesh position={[-0.15, 0.25, -0.22]} castShadow>
          <coneGeometry args={[0.1, 0.18, 6]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
        {/* Horns */}
        <mesh position={[0, 0.25, 0.18]} rotation={[-0.3, 0, 0]} castShadow>
          <coneGeometry args={[0.06, 0.18, 6]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>
        <mesh position={[0, 0.25, -0.18]} rotation={[-0.3, 0, 0]} castShadow>
          <coneGeometry args={[0.06, 0.18, 6]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>
      </group>

      {/* Legs */}
      {[-0.5, 0.5].map((zLeg) =>
        [-0.55, 0.55].map((xLeg) => (
          <mesh key={`${xLeg}-${zLeg}`} position={[xLeg, 0.3, zLeg]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.6, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        ))
      )}

      {/* Tail */}
      <group position={[-0.85, 0.9, 0]} rotation={[0, 0, Math.sin(tailPhaseRef.current) * 0.3]}>
        <mesh position={[0, -0.15, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 6]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
        <mesh position={[0, -0.35, 0]} castShadow>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
      </group>

      {/* Udder */}
      <mesh position={[0, 0.3, -0.1]} castShadow>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color="#fbcfe8" />
      </mesh>
    </group>
  );
}

/* === AMBIENT LIFE: Butterflies === */
function Butterfly({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const flutterPhaseRef = useRef(Math.random() * Math.PI * 2);
  const flyPhaseRef = useRef(Math.random() * Math.PI * 2);
  const pathPhaseRef = useRef(Math.random() * Math.PI * 2);
  const baseY = 2.5 + Math.random() * 1.5;

  useFrame((_, delta) => {
    if (!ref.current) return;

    flutterPhaseRef.current += delta * 25;
    flyPhaseRef.current += delta * 1.5;
    pathPhaseRef.current += delta * 0.5;

    // Figure-8 flight pattern
    const radius = 1.5;
    const nx = x + Math.sin(pathPhaseRef.current) * radius;
    const nz = z + Math.cos(pathPhaseRef.current * 1.3) * radius;
    const ny = baseY + Math.sin(flyPhaseRef.current) * 0.5;

    ref.current.position.set(nx, ny, nz);
    ref.current.rotation.y = Math.atan2(
      Math.cos(pathPhaseRef.current * 1.3) * 1.3,
      Math.cos(pathPhaseRef.current)
    );
  });

  const wingColor = isNight ? "#a78bfa" : ["#f472b6", "#60a5fa", "#fbbf24", "#34d399"][Math.floor(Math.random() * 4)];
  const bodyColor = "#1f2937";

  return (
    <group ref={ref} position={[x, baseY, z]}>
      {/* Body */}
      <mesh position={[0, 0, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.25, 6, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.5} />
      </mesh>

      {/* Wings - animated flutter */}
      <group position={[0, 0.05, 0]} rotation={[Math.sin(flutterPhaseRef.current) * 0.3, 0, 0]}>
        {/* Top wings */}
        <mesh position={[-0.25, 0.05, 0]} rotation={[0, 0, Math.sin(flutterPhaseRef.current) * 0.8]} castShadow>
          <planeGeometry args={[0.35, 0.25]} />
          <meshStandardMaterial color={wingColor} side={THREE.DoubleSide} transparent opacity={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0.25, 0.05, 0]} rotation={[0, 0, -Math.sin(flutterPhaseRef.current) * 0.8]} castShadow>
          <planeGeometry args={[0.35, 0.25]} />
          <meshStandardMaterial color={wingColor} side={THREE.DoubleSide} transparent opacity={0.9} roughness={0.3} />
        </mesh>
        {/* Bottom wings */}
        <mesh position={[-0.18, -0.08, 0]} rotation={[0, 0, Math.sin(flutterPhaseRef.current) * 0.6]} castShadow>
          <planeGeometry args={[0.25, 0.18]} />
          <meshStandardMaterial color={wingColor} side={THREE.DoubleSide} transparent opacity={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.18, -0.08, 0]} rotation={[0, 0, -Math.sin(flutterPhaseRef.current) * 0.6]} castShadow>
          <planeGeometry args={[0.25, 0.18]} />
          <meshStandardMaterial color={wingColor} side={THREE.DoubleSide} transparent opacity={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Antennae */}
      <mesh position={[-0.03, 0.15, 0]} rotation={[0, 0, -0.3]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.12, 4]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>
      <mesh position={[0.03, 0.15, 0]} rotation={[0, 0, 0.3]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.12, 4]} />
        <meshStandardMaterial color={bodyColor} />
      </mesh>
    </group>
  );
}

/* === AMBIENT LIFE: Birds (flying in sky) === */
function Bird({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const flapPhaseRef = useRef(Math.random() * Math.PI * 2);
  const flyPhaseRef = useRef(Math.random() * Math.PI * 2);
  const baseY = 15 + Math.random() * 10;

  useFrame((_, delta) => {
    if (!ref.current) return;

    flapPhaseRef.current += delta * 12;
    flyPhaseRef.current += delta * 0.3;

    // Wide circular flight
    const radius = 20 + Math.random() * 10;
    const nx = x + Math.sin(flyPhaseRef.current) * radius;
    const nz = z + Math.cos(flyPhaseRef.current * 0.7) * radius;
    const ny = baseY + Math.sin(flyPhaseRef.current * 1.5) * 2;

    ref.current.position.set(nx, ny, nz);
    ref.current.rotation.y = Math.atan2(
      Math.cos(flyPhaseRef.current * 0.7) * 0.7,
      Math.cos(flyPhaseRef.current)
    );
  });

  const color = isNight ? "#64748b" : "#374151";

  return (
    <group ref={ref} position={[x, baseY, z]}>
      {/* Body */}
      <mesh position={[0, 0, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.3, 6, 8]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>

      {/* Wings - V shape flapping */}
      <group position={[0, 0.02, 0]}>
        <mesh position={[-0.3, 0, 0]} rotation={[Math.sin(flapPhaseRef.current) * 0.8, 0, -0.3]} castShadow>
          <planeGeometry args={[0.5, 0.15]} />
          <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
        <mesh position={[0.3, 0, 0]} rotation={[-Math.sin(flapPhaseRef.current) * 0.8, 0, 0.3]} castShadow>
          <planeGeometry args={[0.5, 0.15]} />
          <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
      </group>

      {/* Tail */}
      <mesh position={[-0.2, 0, 0]} rotation={[0, 0, 0.2]} castShadow>
        <planeGeometry args={[0.15, 0.1]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
    </group>
  );
}

/* === AMBIENT LIFE: Fireflies (night only) === */
function Firefly({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(Math.random() * Math.PI * 2);
  const glowPhaseRef = useRef(Math.random() * Math.PI * 2);
  const baseY = 1.5 + Math.random() * 2;

  useFrame((_, delta) => {
    if (!isNight || !ref.current) return;

    phaseRef.current += delta * 0.8;
    glowPhaseRef.current += delta * 3;

    // Gentle floating
    ref.current.position.x = x + Math.sin(phaseRef.current) * 0.8;
    ref.current.position.z = z + Math.cos(phaseRef.current * 1.3) * 0.8;
    ref.current.position.y = baseY + Math.sin(phaseRef.current * 0.7) * 0.4;
  });

  if (!isNight) return null;

  const glowIntensity = 0.5 + Math.sin(glowPhaseRef.current) * 0.5;

  return (
    <group position={[x, baseY, z]}>
      {/* Glow */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={glowIntensity * 0.4}
        />
      </mesh>
      {/* Core */}
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fef08a"
          emissiveIntensity={glowIntensity * 3}
          roughness={0}
        />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={glowIntensity * 2}
        distance={3}
        color="#fef08a"
      />
    </group>
  );
}

/* === AMBIENT LIFE: Fish in Pond === */
function Fish({ position: [x, z], isNight }: { position: [number, number]; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const swimPhaseRef = useRef(Math.random() * Math.PI * 2);
  const pathPhaseRef = useRef(Math.random() * Math.PI * 2);
  const baseY = 0.15;

  useFrame((_, delta) => {
    if (!ref.current) return;

    swimPhaseRef.current += delta * 6;
    pathPhaseRef.current += delta * 0.6;

    // Circular swimming in pond
    const radius = 3.5;
    const nx = x + Math.sin(pathPhaseRef.current) * radius;
    const nz = z + Math.cos(pathPhaseRef.current) * radius;

    ref.current.position.set(nx, baseY, nz);
    ref.current.rotation.y = Math.atan2(Math.cos(pathPhaseRef.current), Math.cos(pathPhaseRef.current)) + Math.PI / 2;
  });

  const colors = ["#f97316", "#3b82f6", "#eab308", "#22c55e", "#a855f7"];
  const bodyColor = colors[Math.floor(Math.random() * colors.length)];

  return (
    <group ref={ref} position={[x, baseY, z]}>
      {/* Body */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.sin(swimPhaseRef.current) * 0.1]} castShadow>
        <capsuleGeometry args={[0.15, 0.5, 8, 8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Tail fin */}
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.sin(swimPhaseRef.current) * 0.5]} castShadow>
        <planeGeometry args={[0.25, 0.2]} />
        <meshStandardMaterial color={bodyColor} side={THREE.DoubleSide} transparent opacity={0.8} roughness={0.4} />
      </mesh>

      {/* Fins */}
      <mesh position={[0.1, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <planeGeometry args={[0.15, 0.1]} />
        <meshStandardMaterial color={bodyColor} side={THREE.DoubleSide} transparent opacity={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0.1, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <planeGeometry args={[0.15, 0.1]} />
        <meshStandardMaterial color={bodyColor} side={THREE.DoubleSide} transparent opacity={0.7} roughness={0.4} />
      </mesh>

      {/* Eye */}
      <mesh position={[0.35, 0.05, 0.1]} castShadow>
        <sphereGeometry args={[0.04, 6, 6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}

/* === AMBIENT LIFE: Chimney Smoke === */
function ChimneySmoke({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  const particles = useRef<Array<{ y: number; scale: number; opacity: number; phase: number }>>([]);
  const [, forceUpdate] = useState(0);

  useFrame((_, delta) => {
    if (isNight) return;

    particles.current.forEach((p) => {
      p.y += delta * 1.5;
      p.scale += delta * 0.3;
      p.opacity -= delta * 0.4;
      p.phase += delta;
    });

    particles.current = particles.current.filter((p) => p.opacity > 0 && p.y < 5);

    if (Math.random() < delta * 3) {
      particles.current.push({
        y: 0,
        scale: 0.15,
        opacity: 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }

    forceUpdate((n) => n + 1);
  });

  if (isNight) return null;

  return (
    <group position={position}>
      {particles.current.map((p, i) => (
        <mesh key={i} position={[Math.sin(p.phase) * 0.2, p.y, Math.cos(p.phase) * 0.2]} scale={p.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color="#94a3b8"
            transparent
            opacity={p.opacity}
            roughness={0.9}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* === AMBIENT LIFE: Falling Leaves / Petals (day) === */
function FallingLeaves({ isNight, bounds = 35 }: { isNight: boolean; bounds?: number }) {
  const leaves = useRef<Array<{ x: number; y: number; z: number; rot: number; speed: number; sway: number; color: string; size: number }>>([]);
  const [, forceUpdate] = useState(0);

  useFrame((_, delta) => {
    if (isNight) return;

    leaves.current.forEach((leaf) => {
      leaf.y -= leaf.speed * delta;
      leaf.x += Math.sin(leaf.sway + leaf.y * 0.5) * delta * 0.3;
      leaf.z += Math.cos(leaf.sway + leaf.y * 0.5) * delta * 0.3;
      leaf.rot += delta * leaf.speed * 2;
    });

    leaves.current = leaves.current.filter((leaf) => leaf.y > 0);

    while (leaves.current.length < 30) {
      leaves.current.push({
        x: (Math.random() - 0.5) * bounds * 2,
        y: 12 + Math.random() * 8,
        z: (Math.random() - 0.5) * bounds * 2,
        rot: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.5,
        sway: Math.random() * Math.PI * 2,
        color: ["#f97316", "#fbbf24", "#eab308", "#dc2626", "#fde68a"][Math.floor(Math.random() * 5)],
        size: 0.15 + Math.random() * 0.15,
      });
    }

    forceUpdate((n) => n + 1);
  });

  if (isNight || leaves.current.length === 0) return null;

  return (
    <group>
      {leaves.current.map((leaf, i) => (
        <mesh
          key={i}
          position={[leaf.x, leaf.y, leaf.z]}
          rotation={[leaf.rot, leaf.rot * 0.7, 0]}
          scale={leaf.size}
        >
          <planeGeometry args={[1, 0.6]} />
          <meshStandardMaterial
            color={leaf.color}
            side={THREE.DoubleSide}
            transparent
            opacity={0.8}
            roughness={0.9}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* === AMBIENT LIFE: Dust Motes (sun rays) === */
function DustMotes({ isNight, bounds = 35 }: { isNight: boolean; bounds?: number }) {
  const motes = useRef<Array<{ x: number; y: number; z: number; phase: number; size: number }>>([]);
  const [, forceUpdate] = useState(0);

  useFrame((_, delta) => {
    if (isNight) return;

    motes.current.forEach((mote) => {
      mote.y += Math.sin(mote.phase) * delta * 0.1;
      mote.x += Math.cos(mote.phase * 0.7) * delta * 0.05;
      mote.z += Math.sin(mote.phase * 1.3) * delta * 0.05;
      mote.phase += delta * 0.5;
    });

    motes.current = motes.current.filter((mote) => mote.y < 15 && mote.y > -1);

    while (motes.current.length < 50) {
      motes.current.push({
        x: (Math.random() - 0.5) * bounds * 2,
        y: Math.random() * 15,
        z: (Math.random() - 0.5) * bounds * 2,
        phase: Math.random() * Math.PI * 2,
        size: 0.02 + Math.random() * 0.04,
      });
    }

    forceUpdate((n) => n + 1);
  });

  if (isNight || motes.current.length === 0) return null;

  return (
    <group>
      {motes.current.map((mote, i) => (
        <mesh key={i} position={[mote.x, mote.y, mote.z]} scale={mote.size}>
          <sphereGeometry args={[1, 6, 6]} />
          <meshBasicMaterial
            color="#fef3c7"
            transparent
            opacity={0.3 + Math.sin(mote.phase) * 0.2}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* === AMBIENT LIFE: Grass tufts swaying === */
function GrassTufts({ isNight, bounds = 35 }: { isNight: boolean; bounds?: number }) {
  const tufts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 120; i++) {
      arr.push({
        x: (Math.random() - 0.5) * bounds * 2,
        z: (Math.random() - 0.5) * bounds * 2,
        height: 0.3 + Math.random() * 0.4,
        width: 0.05 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
        color: isNight ? "#15803d" : ["#22c55e", "#16a34a", "#4ade80", "#86efac"][Math.floor(Math.random() * 4)],
      });
    }
    return arr;
  }, [bounds, isNight]);

  return (
    <group>
      {tufts.map((tuft, i) => (
        <mesh
          key={i}
          position={[tuft.x, tuft.height / 2, tuft.z]}
          scale={[tuft.width, tuft.height, tuft.width]}
        >
          <coneGeometry args={[1, 1, 4]} />
          <meshStandardMaterial color={tuft.color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* === ENHANCED: Bangunan Unik Bergaya Harvest Moon untuk Masing-Masing Zona === */
function VillageBuilding({ zoneId, isNight }: { zoneId: string; isNight: boolean }) {
  const bladesRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z += delta * 1.4;
    }
  });

  const windowMat = (
    <meshStandardMaterial
      color={isNight ? "#fef08a" : "#bae6fd"}
      emissive={isNight ? "#facc15" : "#000000"}
      emissiveIntensity={isNight ? 1.8 : 0}
    />
  );

  // 1. Tentang -> Rumah Petani (Farmhouse)
  if (zoneId === "about") {
    return (
      <group position={[0, 0, -4.2]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 2.6, 3]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.1, 1.8, 4]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>
        <mesh position={[1, 3.6, -0.5]} castShadow>
          <boxGeometry args={[0.5, 1.4, 0.5]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[0, 0.8, 1.52]}>
          <boxGeometry args={[0.8, 1.6, 0.08]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[-1, 1.4, 1.52]}>
          <boxGeometry args={[0.65, 0.65, 0.08]} />
          {windowMat}
        </mesh>
        <mesh position={[1, 1.4, 1.52]}>
          <boxGeometry args={[0.65, 0.65, 0.08]} />
          {windowMat}
        </mesh>
      </group>
    );
  }

  // 2. Proyek -> Lumbung Merah & Silo (Red Barn)
  if (zoneId === "projects") {
    return (
      <group position={[4.5, 0, -1]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[4, 3.2, 3.4]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.4, 1.8, 4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        <mesh position={[2.6, 2.2, -0.4]} castShadow>
          <cylinderGeometry args={[0.8, 0.8, 4.4, 14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[2.6, 4.8, -0.4]} castShadow>
          <sphereGeometry args={[0.82, 14, 12]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0, 1.1, 1.72]}>
          <boxGeometry args={[1.6, 2.2, 0.08]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>
    );
  }

  // 3. Skills -> Kincir Angin (Windmill)
  if (zoneId === "skills") {
    return (
      <group position={[-4.5, 0, -1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.1, 1.6, 4.8, 8]} />
          <meshStandardMaterial color="#fde68a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <coneGeometry args={[1.4, 1.5, 8]} />
          <meshStandardMaterial color="#7c3aed" />
        </mesh>
        <group ref={bladesRef} position={[0, 4.2, 1.3]}>
          <mesh>
            <boxGeometry args={[0.25, 4.6, 0.08]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh>
            <boxGeometry args={[4.6, 0.25, 0.08]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      </group>
    );
  }

  // 4. Pengalaman -> Pondok Tukang Kayu (Carpenter Cabin)
  if (zoneId === "experience") {
    return (
      <group position={[4.2, 0, 2]} rotation={[0, -Math.PI / 1.5, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 2.4, 2.6]} />
          <meshStandardMaterial color="#92400e" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.8, 1.5, 4]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        <mesh position={[2.1, 0.35, 0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 1.4, 8]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>
        <mesh position={[2.1, 0.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 1.4, 8]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>
    );
  }

  // 5. Kontak -> Pos Surat & Papan Pengumuman Desa
  return (
    <group position={[-4.2, 0, 2]} rotation={[0, Math.PI / 1.5, 0]}>
      <mesh position={[-0.9, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 2.2, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0.9, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 2.2, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow>
        <boxGeometry args={[2.2, 1.3, 0.15]} />
        <meshStandardMaterial color="#fde68a" />
      </mesh>
      <mesh position={[1.8, 0.7, 0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.4, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[1.8, 1.4, 0.3]} castShadow>
        <boxGeometry args={[0.45, 0.4, 0.65]} />
        <meshStandardMaterial color="#ec4899" />
      </mesh>
    </group>
  );
}

/* Lingkungan Desa: Jalan Setapak, Ladang Tanaman, Kolam, Pagar & Pohon */
function HarvestVillageEnvironment({ isNight }: { isNight: boolean }) {
  const trees: Array<[number, number, "pine" | "apple"]> = useMemo(
    () => [
      [-26, -25, "pine"],
      [-28, -8, "apple"],
      [-27, 12, "pine"],
      [-24, 27, "apple"],
      [26, -24, "apple"],
      [28, -6, "pine"],
      [27, 14, "apple"],
      [24, 26, "pine"],
      [-10, -28, "pine"],
      [10, -28, "apple"],
      [-8, 28, "apple"],
      [9, 28, "pine"],
    ],
    []
  );

  const cropPlots: Array<[number, number]> = useMemo(
    () => [
      [-8, -19],
      [-8, -15],
      [8, -19],
      [8, -15],
      [-6, 22],
      [2, 22],
    ],
    []
  );

  return (
    <group>
      {/* Jalan Utama Utara - Selatan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[3.4, 34]} />
        <meshStandardMaterial color={isNight ? "#57534e" : "#d6b88d"} roughness={0.95} />
      </mesh>
      {/* Jalan Barat - Timur */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]} receiveShadow>
        <planeGeometry args={[34, 3.2]} />
        <meshStandardMaterial color={isNight ? "#57534e" : "#d6b88d"} roughness={0.95} />
      </mesh>
      {/* Jalan Cabang Selatan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 14]} receiveShadow>
        <planeGeometry args={[26, 3]} />
        <meshStandardMaterial color={isNight ? "#57534e" : "#d6b88d"} roughness={0.95} />
      </mesh>

      {/* Kolam Air Desa di Tenggara */}
      <group position={[21, 0.03, 21]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[4.2, 24]} />
          <meshStandardMaterial
            color={isNight ? "#0369a1" : "#38bdf8"}
            roughness={0.15}
            metalness={0.3}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <ringGeometry args={[4.1, 4.7, 24]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Ladang Sayuran & Tanaman */}
      {cropPlots.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0.03, cz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[3.6, 2.4]} />
            <meshStandardMaterial color="#78350f" roughness={0.95} />
          </mesh>
          {[-1.1, 0, 1.1].map((ox) =>
            [-0.6, 0.6].map((oz) => (
              <mesh key={`${ox}-${oz}`} position={[ox, 0.25, oz]} castShadow>
                <sphereGeometry args={[0.32, 8, 8]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#22c55e" : "#f97316"}
                  roughness={0.7}
                />
              </mesh>
            ))
          )}
        </group>
      ))}

      {/* Pepohonan (Pinus & Pohon Apel) */}
      {trees.map(([x, z, type], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.45, 2.2, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {type === "pine" ? (
            <>
              <mesh position={[0, 2.7, 0]} castShadow>
                <coneGeometry args={[1.7, 2.4, 7]} />
                <meshStandardMaterial color={isNight ? "#14532d" : "#15803d"} />
              </mesh>
              <mesh position={[0, 4.0, 0]} castShadow>
                <coneGeometry args={[1.2, 2.0, 7]} />
                <meshStandardMaterial color={isNight ? "#166534" : "#22c55e"} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 3.0, 0]} castShadow>
                <dodecahedronGeometry args={[1.6, 1]} />
                <meshStandardMaterial color={isNight ? "#15803d" : "#4ade80"} />
              </mesh>
              <mesh position={[0.9, 2.8, 0.8]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
              <mesh position={[-0.8, 3.2, 0.7]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Pagar Kayu Keliling Desa */}
      <mesh position={[0, 0.45, -34]} castShadow receiveShadow>
        <boxGeometry args={[70, 0.9, 0.4]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh position={[0, 0.45, 34]} castShadow receiveShadow>
        <boxGeometry args={[70, 0.9, 0.4]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh position={[-34.8, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.9, 70]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh position={[34.8, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.9, 70]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
    </group>
  );
}

function ZoneMarker({
  zone,
  isActive,
  isNight,
  onInteract,
  playerPosRef,
}: {
  zone: PortfolioZone;
  isActive: boolean;
  isNight: boolean;
  onInteract: (zone: PortfolioZone) => void;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; rot: number }>;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (isActive ? 2.0 : 0.6);
    }
  });

  // NPC position: slightly in front of building (toward center of village)
  const npcOffset = useMemo(() => {
    const [bx, , bz] = zone.position;
    // Position NPC between building and center (0,0)
    const dist = Math.sqrt(bx * bx + bz * bz);
    if (dist === 0) return [0, 0, 3] as [number, number, number];
    const nx = bx * 0.3; // 30% toward center
    const nz = bz * 0.3;
    return [nx, 0, nz] as [number, number, number];
  }, [zone.position]);

  return (
    <group position={zone.position}>
      {/* Bangunan Desa di Belakang Lingkaran */}
      <VillageBuilding zoneId={zone.id} isNight={isNight} />

      {/* NPC di depan bangunan */}
      <NPC
        zone={zone}
        position={npcOffset}
        isNight={isNight}
        onInteract={onInteract}
        playerPosition={{ x: playerPosRef.current.x, z: playerPosRef.current.z }}
      />

      {/* Cincin Area Interaksi */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[2.6, 3.1, 32]} />
        <meshBasicMaterial color={zone.color} side={THREE.DoubleSide} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[2.6, 32]} />
        <meshBasicMaterial
          color={zone.color}
          transparent
          opacity={isActive ? 0.35 : 0.14}
        />
      </mesh>

      {/* Kristal Melayang */}
      <Float speed={2.5} rotationIntensity={1.2} floatIntensity={0.8}>
        <mesh position={[0, 2.2, 0]} castShadow>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color={zone.color}
            emissive={zone.color}
            emissiveIntensity={isActive ? 0.9 : 0.35}
            roughness={0.2}
          />
        </mesh>
      </Float>

      {/* Label Zona */}
      <Text
        position={[0, 3.8, 0]}
        fontSize={0.65}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.05}
        outlineColor="#0f172a"
      >
        {zone.label.toUpperCase()}
      </Text>
    </group>
  );
}

export default function GameWorld({
  controlsRef,
  activeZone,
  onZoneChange,
  teleportTarget,
  onTeleportComplete,
  isNight,
  playerPosRef,
  soundEnabled,
}: GameWorldProps) {
  const [currentActiveId, setCurrentActiveId] = useState<string | null>(null);
  const playerPositionRef = useRef({ x: 0, z: 4 });

  // Handle teleport
  useEffect(() => {
    if (teleportTarget) {
      playerPositionRef.current = { x: teleportTarget[0], z: teleportTarget[2] };
      onTeleportComplete();
    }
  }, [teleportTarget, onTeleportComplete]);

  // Handle NPC interaction - trigger zone activation
  const handleNPCInteract = useCallback((zone: PortfolioZone) => {
    onZoneChange(zone);
    playZoneBeep(soundEnabled);
  }, [onZoneChange, soundEnabled]);

  // Update player position for NPCs
  const handlePlayerPositionUpdate = useCallback((pos: { x: number; z: number; rot: number }) => {
    playerPositionRef.current = { x: pos.x, z: pos.z };
    playerPosRef.current = pos;
  }, [playerPosRef]);

  return (
    <>
      <color attach="background" args={[isNight ? "#0f172a" : "#7dd3fc"]} />
      <fog attach="fog" args={[isNight ? "#0f172a" : "#bae6fd", 35, 95]} />

      <ambientLight intensity={isNight ? 0.5 : 1.0} />
      <directionalLight
        position={[22, 38, 20]}
        intensity={isNight ? 0.85 : 1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />
      <Environment preset={isNight ? "night" : "park"} />

      {/* Ambient Life Elements */}
      <DustMotes isNight={isNight} bounds={35} />
      <GrassTufts isNight={isNight} bounds={35} />
      <FallingLeaves isNight={isNight} bounds={35} />
      <Fish isNight={isNight} position={[21, 21]} />
      <Bird isNight={isNight} position={[-26, 26]} />
      <Butterfly isNight={isNight} position={[-10, 15]} />
      <Chicken isNight={isNight} position={[-12, -8]} />
      <Cow isNight={isNight} position={[12, 14]} />
      <ChimneySmoke isNight={isNight} position={[0, 0.45, -34]} />
      <Firefly isNight={isNight} position={[-26, 12]} />

      {isNight && (
        <Sparkles count={80} scale={65} size={2.5} speed={0.3} color="#38bdf8" />
      )}

      {/* Hamparan Padang Rumput Desa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial
          color={isNight ? "#14532d" : "#4ade80"}
          roughness={0.9}
        />
      </mesh>

      <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={70} blur={2} />

      {/* Elemen Desa Harvest Moon */}
      <HarvestVillageEnvironment isNight={isNight} />

      {/* Zona Portofolio, Bangunan, & NPC */}
      {PORTFOLIO_ZONES.map((zone) => (
        <ZoneMarker
          key={zone.id}
          zone={zone}
          isActive={activeZone?.id === zone.id}
          isNight={isNight}
          onInteract={handleNPCInteract}
          playerPosRef={playerPosRef}
        />
      ))}

      {/* Player Character (First Person Human) */}
      <PlayerCharacter
        controlsRef={controlsRef}
        playerPosRef={playerPosRef}
        onPositionUpdate={handlePlayerPositionUpdate}
      />
    </>
  );
}