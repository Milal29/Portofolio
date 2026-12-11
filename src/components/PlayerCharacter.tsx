"use client";

import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface PlayerState {
  position: [number, number, number];
  rotation: number;
  velocity: number;
  isMoving: boolean;
  isRunning: boolean;
}

interface PlayerCharacterProps {
  controlsRef: React.MutableRefObject<{
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    boost: boolean;
  }>;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; rot: number }>;
  onPositionUpdate?: (pos: { x: number; z: number; rot: number }) => void;
}

const WALK_SPEED = 7;
const RUN_SPEED = 14;
const ACCELERATION = 60;
const FRICTION = 0.85;

// Harvest Moon 3rd-Person Camera Settings
const CAM_HEIGHT = 10;
const CAM_DISTANCE = 11;

function DustParticles({ isRunning, position }: { isRunning: boolean; position: THREE.Vector3 }) {
  const dustRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!dustRef.current) return;
    if (isRunning) {
      dustRef.current.children.forEach((child, i) => {
        child.position.y += delta * 1.5;
        child.position.z -= delta * (1 + i * 0.2);
        child.scale.multiplyScalar(0.92);
      });
    }
  });

  if (!isRunning) return null;

  return (
    <group ref={dustRef} position={[position.x, 0.1, position.z]}>
      {[-0.2, 0, 0.2].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]}>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshBasicMaterial color="#d4a373" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function HarvestMoonFarmer({
  isMoving,
  isRunning,
  walkPhase,
}: {
  isMoving: boolean;
  isRunning: boolean;
  walkPhase: number;
}) {
  const speed = isRunning ? 2.2 : 1.3;
  const legSwing = isMoving ? Math.sin(walkPhase * speed) * (isRunning ? 1.1 : 0.7) : 0;
  const armSwing = isMoving ? Math.sin(walkPhase * speed) * (isRunning ? 1.0 : 0.6) : 0;
  const bodyBob = isMoving ? Math.abs(Math.sin(walkPhase * 2 * speed)) * (isRunning ? 0.12 : 0.06) : 0;
  const hatTilt = isRunning ? 0.15 : 0;

  return (
    <group position={[0, bodyBob, 0]}>
      {/* Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.45, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} />
      </mesh>

      {/* Legs (Jeans Overalls Bottom) */}
      <group position={[-0.18, 0.45, 0]} rotation={[legSwing, 0, 0]}>
        <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.13, 0.45, 6, 8]} />
          <meshStandardMaterial color="#2563eb" roughness={0.7} />
        </mesh>
        {/* Brown Boots */}
        <mesh position={[0, -0.82, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 0.15, 0.38]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.18, 0.45, 0]} rotation={[-legSwing, 0, 0]}>
        <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.13, 0.45, 6, 8]} />
          <meshStandardMaterial color="#2563eb" roughness={0.7} />
        </mesh>
        {/* Brown Boots */}
        <mesh position={[0, -0.82, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 0.15, 0.38]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
      </group>

      {/* Torso - Yellow/Red Checkered Shirt + Blue Overalls */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.7, 0.32]} />
        <meshStandardMaterial color="#2563eb" roughness={0.6} />
      </mesh>
      {/* Red Shirt Underneath */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.25, 0.28]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Overalls Straps */}
      <mesh position={[-0.18, 1.25, 0.02]} castShadow>
        <boxGeometry args={[0.08, 0.45, 0.34]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      <mesh position={[0.18, 1.25, 0.02]} castShadow>
        <boxGeometry args={[0.08, 0.45, 0.34]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>

      {/* Arms */}
      <group position={[-0.38, 1.32, 0]} rotation={[-armSwing, 0, 0.15]}>
        <mesh position={[0, -0.28, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.1, 0.38, 6, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.38, 1.32, 0]} rotation={[armSwing, 0, -0.15]}>
        <mesh position={[0, -0.28, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.1, 0.38, 6, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
      </group>

      {/* Head */}
      <group position={[0, 1.68, 0]} rotation={[hatTilt, 0, 0]}>
        {/* Face Skin */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.08, 0.04, 0.22]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.08, 0.04, 0.22]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Blonde / Brown Hair */}
        <mesh position={[0, 0.08, -0.05]} castShadow>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.9} />
        </mesh>

        {/* Harvest Moon Pete Red Cap */}
        <mesh position={[0, 0.18, 0.02]} rotation={[-0.15, 0, 0]} castShadow>
          <sphereGeometry args={[0.26, 14, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ef4444" roughness={0.6} />
        </mesh>
        {/* Cap Visor / Brim */}
        <mesh position={[0, 0.16, 0.28]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.32, 0.04, 0.22]} />
          <meshStandardMaterial color="#ef4444" roughness={0.6} />
        </mesh>
      </group>

      {/* Farmer Backpack */}
      <mesh position={[0, 1.15, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.48, 0.18]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function PlayerCharacter({
  controlsRef,
  playerPosRef,
  onPositionUpdate,
}: PlayerCharacterProps) {
  const playerRef = useRef<THREE.Group>(null);
  const walkPhaseRef = useRef(0);
  const [isMoving, setIsMoving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const currentVel = useRef<THREE.Vector3>(new THREE.Vector3());
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);

  useFrame((state, delta) => {
    if (!playerRef.current) return;

    const dt = Math.min(delta, 0.05);
    const ctrl = controlsRef.current;

    // Direct 8-way directional movement (Classic Harvest Moon)
    let dx = 0;
    let dz = 0;

    if (ctrl.forward) dz -= 1;
    if (ctrl.backward) dz += 1;
    if (ctrl.left) dx -= 1;
    if (ctrl.right) dx += 1;

    const isInputting = dx !== 0 || dz !== 0;
    const isSprint = ctrl.boost;
    const targetSpeed = isInputting ? (isSprint ? RUN_SPEED : WALK_SPEED) : 0;

    if (isInputting) {
      // Calculate target move direction
      const inputDir = new THREE.Vector3(dx, 0, dz).normalize();
      targetAngleRef.current = Math.atan2(inputDir.x, inputDir.z);

      // Accelerate in target direction
      const targetVelX = inputDir.x * targetSpeed;
      const targetVelZ = inputDir.z * targetSpeed;

      currentVel.current.x = THREE.MathUtils.lerp(currentVel.current.x, targetVelX, ACCELERATION * dt * 0.2);
      currentVel.current.z = THREE.MathUtils.lerp(currentVel.current.z, targetVelZ, ACCELERATION * dt * 0.2);
    } else {
      // Friction when stopped
      currentVel.current.x *= Math.pow(FRICTION, dt * 60);
      currentVel.current.z *= Math.pow(FRICTION, dt * 60);
    }

    const speed = currentVel.current.length();
    const isMovingNow = speed > 0.4;
    const isRunningNow = isMovingNow && isSprint;

    setIsMoving(isMovingNow);
    setIsRunning(isRunningNow);

    // Smoothly rotate character to face target angle
    if (isMovingNow) {
      let angleDiff = targetAngleRef.current - currentAngleRef.current;
      angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
      currentAngleRef.current += angleDiff * Math.min(1, 15 * dt);
      playerRef.current.rotation.y = currentAngleRef.current;
      walkPhaseRef.current += dt * (isRunningNow ? 14 : 9);
    }

    // Apply movement & world bounds (-33 to +33)
    const nextX = THREE.MathUtils.clamp(playerRef.current.position.x + currentVel.current.x * dt, -33, 33);
    const nextZ = THREE.MathUtils.clamp(playerRef.current.position.z + currentVel.current.z * dt, -33, 33);

    playerRef.current.position.x = nextX;
    playerRef.current.position.z = nextZ;

    // Update ref for HUD radar and NPCs
    playerPosRef.current = {
      x: playerRef.current.position.x,
      z: playerRef.current.position.z,
      rot: currentAngleRef.current,
    };

    if (onPositionUpdate) {
      onPositionUpdate(playerPosRef.current);
    }

    // Harvest Moon 3rd Person Elevated Camera Follow
    const camera = state.camera;
    if (camera) {
      const camTargetX = playerRef.current.position.x;
      const camTargetY = playerRef.current.position.y + CAM_HEIGHT;
      const camTargetZ = playerRef.current.position.z + CAM_DISTANCE;

      // Smooth camera interpolation
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 8 * dt);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 8 * dt);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 8 * dt);

      // Camera looks down at player torso
      const lookAtPos = playerRef.current.position.clone().add(new THREE.Vector3(0, 1.2, 0));
      camera.lookAt(lookAtPos);
    }
  });

  return (
    <group ref={playerRef} position={[0, 0, 4]}>
      <HarvestMoonFarmer
        isMoving={isMoving}
        isRunning={isRunning}
        walkPhase={walkPhaseRef.current}
      />
    </group>
  );
}
