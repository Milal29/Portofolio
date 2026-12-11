"use client";

import React, { useRef, useEffect, useState } from "react";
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

const WALK_SPEED = 6;
const RUN_SPEED = 14;
const ACCELERATION = 45;
const FRICTION = 0.88;
const TURN_SPEED = 4.5;
const BOB_FREQUENCY = 8;
const BOB_AMPLITUDE_WALK = 0.05;
const BOB_AMPLITUDE_RUN = 0.1;
const EYE_HEIGHT = 1.65;
const CAMERA_OFFSET = new THREE.Vector3(0, EYE_HEIGHT, 0);

function PlayerBody({ isMoving, isRunning, walkPhase }: { isMoving: boolean; isRunning: boolean; walkPhase: number }) {
  const speed = isRunning ? 1.8 : 1;
  const armSwing = Math.sin(walkPhase * speed) * (isRunning ? 0.8 : 0.5);
  const legSwing = Math.sin(walkPhase * speed) * (isRunning ? 1.2 : 0.7);
  const bodyBob = Math.sin(walkPhase * 2 * speed) * (isRunning ? 0.08 : 0.04);
  const headBob = Math.sin(walkPhase * 2 * speed) * (isRunning ? 0.04 : 0.02);

  return (
    <group position={[0, bodyBob, 0]}>
      {/* Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.4, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.15} />
      </mesh>

      {/* Legs */}
      <group position={[-0.18, 0.45, 0]} rotation={[legSwing, 0, 0]}>
        <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.12, 0.45, 4, 8]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.1, 0.35]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.18, 0.45, 0]} rotation={[-legSwing, 0, 0]}>
        <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.12, 0.45, 4, 8]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.1, 0.35]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      </group>

      {/* Torso */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.7, 0.3]} />
        <meshStandardMaterial color="#2563eb" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Arms */}
      <group position={[-0.38, 1.35, 0]} rotation={[-armSwing, 0, 0.15]}>
        <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
          <meshStandardMaterial color="#2563eb" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.38, 1.35, 0]} rotation={[armSwing, 0, -0.15]}>
        <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
          <meshStandardMaterial color="#2563eb" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
      </group>

      {/* Head */}
      <group position={[0, 1.68 + headBob, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#fdddb3" roughness={0.8} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 0.18, 0.1]} castShadow>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Hat - optional straw hat */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.08, 16]} />
          <meshStandardMaterial color="#d97706" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.33, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.2, 16]} />
          <meshStandardMaterial color="#d97706" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.43, 0]} castShadow>
          <coneGeometry args={[0.25, 0.2, 16]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
      </group>

      {/* Backpack */}
      <mesh position={[0, 1.15, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 0.45, 0.15]} />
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
  const cameraRef = useRef<THREE.Camera>(null);
  const walkPhaseRef = useRef(0);
  const [isMoving, setIsMoving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const velocityRef = useRef(0);
  const rotationRef = useRef(0);

  // Get camera from three.js
  useEffect(() => {
    const canvas = document.querySelector("canvas");
    if (canvas) {
      // Camera will be set in useFrame
    }
  }, []);

  useFrame((state, delta) => {
    if (!playerRef.current) return;

    const dt = Math.min(delta, 0.05);
    const ctrl = controlsRef.current;

    const maxSpeed = ctrl.boost ? RUN_SPEED : WALK_SPEED;
    const accel = ACCELERATION;

    // Forward/backward
    if (ctrl.forward) velocityRef.current += accel * dt;
    if (ctrl.backward) velocityRef.current -= accel * dt * 0.6;

    // Friction
    velocityRef.current *= Math.pow(FRICTION, dt * 60);
    velocityRef.current = Math.max(-maxSpeed * 0.5, Math.min(maxSpeed, velocityRef.current));

    // Turning (only when moving)
    if (Math.abs(velocityRef.current) > 0.15) {
      const dir = velocityRef.current >= 0 ? 1 : -1;
      if (ctrl.left) rotationRef.current += TURN_SPEED * dt * dir;
      if (ctrl.right) rotationRef.current -= TURN_SPEED * dt * dir;
    }

    // Update walk phase for animation
    if (Math.abs(velocityRef.current) > 0.3) {
      walkPhaseRef.current += dt * (isRunning ? 12 : 8);
    } else {
      walkPhaseRef.current = 0;
    }

    // Move player
    const nextX =
      playerRef.current.position.x -
      Math.sin(rotationRef.current) * velocityRef.current * dt;
    const nextZ =
      playerRef.current.position.z -
      Math.cos(rotationRef.current) * velocityRef.current * dt;

    // Clamp to world bounds
    playerRef.current.position.x = THREE.MathUtils.clamp(nextX, -32, 32);
    playerRef.current.position.z = THREE.MathUtils.clamp(nextZ, -32, 32);
    playerRef.current.rotation.y = rotationRef.current;

    // Update moving/running state
    const newIsMoving = Math.abs(velocityRef.current) > 0.3;
    const newIsRunning = ctrl.boost && newIsMoving;
    setIsMoving(newIsMoving);
    setIsRunning(newIsRunning);

    // Update ref for HUD radar
    playerPosRef.current = {
      x: playerRef.current.position.x,
      z: playerRef.current.position.z,
      rot: rotationRef.current,
    };

    // Callback for external position tracking
    if (onPositionUpdate) {
      onPositionUpdate(playerPosRef.current);
    }

    // First-person camera: position at eye level, slightly forward
    const camera = state.camera;
    if (camera) {
      const eyeOffset = new THREE.Vector3(
        -Math.sin(rotationRef.current) * 0.2,
        EYE_HEIGHT,
        -Math.cos(rotationRef.current) * 0.2
      );
      const targetPos = playerRef.current.position.clone().add(eyeOffset);

      // Smooth camera follow
      camera.position.lerp(targetPos, 1 - Math.exp(-15 * dt));

      // Look direction
      const lookAt = new THREE.Vector3(
        playerRef.current.position.x - Math.sin(rotationRef.current) * 10,
        EYE_HEIGHT,
        playerRef.current.position.z - Math.cos(rotationRef.current) * 10
      );
      camera.lookAt(lookAt);
    }
  });

  return (
    <group ref={playerRef} position={[0, 0, 4]}>
      <PlayerBody isMoving={isMoving} isRunning={isRunning} walkPhase={walkPhaseRef.current} />
    </group>
  );
}