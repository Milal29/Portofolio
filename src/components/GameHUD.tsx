"use client";

import React, { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Navigation,
  ExternalLink,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Zap,
} from "lucide-react";
import {
  PLAYER_PROFILE,
  PORTFOLIO_ZONES,
  PortfolioZone,
} from "@/data/portfolioData";
import { ControlState } from "./GameWorld";

interface GameHUDProps {
  activeZone: PortfolioZone | null;
  onCloseZone: () => void;
  onTeleport: (pos: [number, number, number]) => void;
  isNight: boolean;
  onToggleNight: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  controlsRef: React.MutableRefObject<ControlState>;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; rot: number }>;
}

export default function GameHUD({
  activeZone,
  onCloseZone,
  onTeleport,
  isNight,
  onToggleNight,
  soundEnabled,
  onToggleSound,
  controlsRef,
  playerPosRef,
}: GameHUDProps) {
  const [radarPos, setRadarPos] = useState({ x: 0, z: 4 });

  useEffect(() => {
    const interval = setInterval(() => {
      setRadarPos({
        x: playerPosRef.current.x,
        z: playerPosRef.current.z,
      });
    }, 80);
    return () => clearInterval(interval);
  }, [playerPosRef]);

  const setControl = (key: keyof ControlState, value: boolean) => {
    controlsRef.current[key] = value;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 text-white shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-xs font-medium uppercase tracking-wider text-emerald-400">
              {PLAYER_PROFILE.status}
            </span>
          </div>
          <h1 className="mt-0.5 text-base font-bold tracking-tight sm:text-lg">
            {PLAYER_PROFILE.name}
          </h1>
          <p className="text-xs text-slate-300">{PLAYER_PROFILE.role}</p>
          <p className="mt-2 hidden text-[11px] text-slate-400 sm:block">
            Gunakan{" "}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-white">
              WASD
            </kbd>{" "}
            /{" "}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-white">
              Panah
            </kbd>{" "}
            untuk menyetir,{" "}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-white">
              Shift
            </kbd>{" "}
            untuk turbo.
          </p>
        </div>

        {/* Tombol Kanan Atas & Mini-Radar */}
        <div className="flex flex-col items-end gap-3">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={onToggleSound}
              aria-label="Toggle Sound"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-900/80 text-white shadow-lg backdrop-blur-md transition hover:bg-slate-800"
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={onToggleNight}
              aria-label="Toggle Day/Night"
              className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 text-xs font-medium text-white shadow-lg backdrop-blur-md transition hover:bg-slate-800"
            >
              {isNight ? (
                <>
                  <Sun size={16} className="text-amber-400" />
                  <span className="hidden sm:inline">Mode Siang</span>
                </>
              ) : (
                <>
                  <Moon size={16} className="text-sky-400" />
                  <span className="hidden sm:inline">Mode Malam</span>
                </>
              )}
            </button>
          </div>

          {/* Mini-Radar */}
          <div className="pointer-events-auto relative hidden h-28 w-28 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/80 shadow-xl backdrop-blur-md sm:block">
            <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px] opacity-40" />
            {PORTFOLIO_ZONES.map((z) => {
              const left = ((z.position[0] + 35) / 70) * 100;
              const top = ((z.position[2] + 35) / 70) * 100;
              return (
                <button
                  key={z.id}
                  onClick={() => onTeleport(z.position)}
                  title={`Teleport ke ${z.label}`}
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    backgroundColor: z.color,
                  }}
                  className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white/40 transition-transform hover:scale-150"
                />
              );
            })}
            <div
              style={{
                left: `${((radarPos.x + 35) / 70) * 100}%`,
                top: `${((radarPos.z + 35) / 70) * 100}%`,
              }}
              className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_#fff]"
            />
            <span className="absolute bottom-1 right-2 text-[9px] font-semibold uppercase tracking-widest text-slate-400">
              Radar
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM AREA */}
      <div className="flex flex-col items-center gap-3">
        {activeZone && (
          <div
            style={{ borderColor: activeZone.color }}
            className="pointer-events-auto w-full max-w-lg rounded-2xl border-2 bg-slate-900/95 p-5 text-white shadow-2xl backdrop-blur-xl transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2
                  style={{ color: activeZone.color }}
                  className="text-lg font-bold sm:text-xl"
                >
                  {activeZone.title}
                </h2>
                <p className="text-xs font-medium text-slate-400">
                  {activeZone.subtitle}
                </p>
              </div>
              <button
                onClick={onCloseZone}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
              {activeZone.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeZone.tags.map((tag, i) => (
                <span
                  key={i}
                  className="rounded-full border border-slate-700 bg-slate-800/90 px-2.5 py-0.5 text-xs text-sky-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            {activeZone.links && activeZone.links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                {activeZone.links.map((link, i) => (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: activeZone.color }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:opacity-90"
                  >
                    <span>{link.label}</span>
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Fast Teleport Bar */}
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/15 bg-slate-900/85 p-1.5 shadow-xl backdrop-blur-md">
          <span className="flex items-center gap-1 px-2 text-xs font-medium text-slate-400">
            <Navigation size={13} />
            <span className="hidden sm:inline">Teleport:</span>
          </span>
          {PORTFOLIO_ZONES.map((zone) => {
            const isSelected = activeZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => onTeleport(zone.position)}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-white text-slate-950 shadow"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Kontrol Sentuh Virtual untuk HP */}
        <div className="pointer-events-auto flex w-full items-center justify-between px-2 sm:hidden">
          <div className="flex gap-2">
            <button
              onTouchStart={() => setControl("left", true)}
              onTouchEnd={() => setControl("left", false)}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-slate-900/80 text-white active:bg-sky-500"
            >
              <ArrowLeft size={22} />
            </button>
            <button
              onTouchStart={() => setControl("right", true)}
              onTouchEnd={() => setControl("right", false)}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-slate-900/80 text-white active:bg-sky-500"
            >
              <ArrowRight size={22} />
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onTouchStart={() => setControl("backward", true)}
              onTouchEnd={() => setControl("backward", false)}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-slate-900/80 text-white active:bg-sky-500"
            >
              <ArrowDown size={22} />
            </button>
            <button
              onTouchStart={() => {
                setControl("forward", true);
                setControl("boost", true);
              }}
              onTouchEnd={() => {
                setControl("forward", false);
                setControl("boost", false);
              }}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/20 text-amber-300 active:bg-amber-500 active:text-slate-950"
            >
              <Zap size={20} />
            </button>
            <button
              onTouchStart={() => setControl("forward", true)}
              onTouchEnd={() => setControl("forward", false)}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-slate-900/80 text-white active:bg-sky-500"
            >
              <ArrowUp size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
