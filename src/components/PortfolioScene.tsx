"use client";

import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import GameWorld, { ControlState } from "./GameWorld";
import GameHUD from "./GameHUD";
import { PortfolioZone } from "@/data/portfolioData";

export default function PortfolioScene() {
  const [activeZone, setActiveZone] = useState<PortfolioZone | null>(null);
  const [teleportTarget, setTeleportTarget] = useState<[number, number, number] | null>(null);
  // Default Mode Siang (cerah ala desa Harvest Moon)
  const [isNight, setIsNight] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const controlsRef = useRef<ControlState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
  });

  const playerPosRef = useRef<{ x: number; z: number; rot: number }>({
    x: 0,
    z: 4,
    rot: 0,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case "w":
        case "arrowup":
          controlsRef.current.forward = true;
          break;
        case "s":
        case "arrowdown":
          controlsRef.current.backward = true;
          break;
        case "a":
        case "arrowleft":
          controlsRef.current.left = true;
          break;
        case "d":
        case "arrowright":
          controlsRef.current.right = true;
          break;
        case "shift":
          controlsRef.current.boost = true;
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case "w":
        case "arrowup":
          controlsRef.current.forward = false;
          break;
        case "s":
        case "arrowdown":
          controlsRef.current.backward = false;
          break;
        case "a":
        case "arrowleft":
          controlsRef.current.left = false;
          break;
        case "d":
        case "arrowright":
          controlsRef.current.right = false;
          break;
        case "shift":
          controlsRef.current.boost = false;
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-300">
      <GameHUD
        activeZone={activeZone}
        onCloseZone={() => setActiveZone(null)}
        onTeleport={(pos) => setTeleportTarget(pos)}
        isNight={isNight}
        onToggleNight={() => setIsNight((prev) => !prev)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        controlsRef={controlsRef}
        playerPosRef={playerPosRef}
      />

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 13, 20], fov: 50 }}
      >
        <Suspense fallback={null}>
          <GameWorld
            controlsRef={controlsRef}
            activeZone={activeZone}
            onZoneChange={setActiveZone}
            teleportTarget={teleportTarget}
            onTeleportComplete={() => setTeleportTarget(null)}
            isNight={isNight}
            playerPosRef={playerPosRef}
            soundEnabled={soundEnabled}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
