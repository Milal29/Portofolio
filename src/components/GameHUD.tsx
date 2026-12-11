"use client";

import React, { useEffect, useState, useRef } from "react";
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
  MessageCircle,
  Clock,
  Sparkles,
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

// Retro Sound Blip for Dialogue Typewriter
function playDialogueBlip(enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(440 + Math.random() * 80, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Ignore if audio blocked
  }
}

// NPC Profiles for Dialogue Box
const NPC_PROFILES: Record<string, { name: string; role: string; avatar: string; color: string }> = {
  about: {
    name: "Pak Budi",
    role: "Penjaga Desa",
    avatar: "👨‍🌾",
    color: "#10b981",
  },
  projects: {
    name: "Bu Sari",
    role: "Pengelola Lumbung Karya",
    avatar: "👩‍🌾",
    color: "#f59e0b",
  },
  skills: {
    name: "Pak Joko",
    role: "Juru Kincir Teknologi",
    avatar: "👴",
    color: "#8b5cf6",
  },
  experience: {
    name: "Pak Hendra",
    role: "Tukang Kayu Senior",
    avatar: "🧔",
    color: "#06b6d4",
  },
  contact: {
    name: "Bu Ani",
    role: "Petugas Pos & Pesan",
    avatar: "👩‍💼",
    color: "#ec4899",
  },
};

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
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Radar position update
  useEffect(() => {
    const interval = setInterval(() => {
      setRadarPos({
        x: playerPosRef.current.x,
        z: playerPosRef.current.z,
      });
    }, 80);
    return () => clearInterval(interval);
  }, [playerPosRef]);

  // Typewriter effect when dialogue opens
  useEffect(() => {
    if (!activeZone) {
      setDisplayedText("");
      setIsTyping(false);
      return;
    }

    const fullText = activeZone.description;
    setDisplayedText("");
    setIsTyping(true);
    let charIndex = 0;

    if (typingTimerRef.current) clearInterval(typingTimerRef.current);

    typingTimerRef.current = setInterval(() => {
      if (charIndex < fullText.length) {
        setDisplayedText(fullText.slice(0, charIndex + 1));
        if (charIndex % 3 === 0) {
          playDialogueBlip(soundEnabled);
        }
        charIndex++;
      } else {
        setIsTyping(false);
        if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      }
    }, 22);

    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, [activeZone, soundEnabled]);

  const setControl = (key: keyof ControlState, value: boolean) => {
    controlsRef.current[key] = value;
  };

  const npc = activeZone ? NPC_PROFILES[activeZone.id] || {
    name: "Warga Desa",
    role: "Penduduk",
    avatar: "🧑‍🌾",
    color: activeZone.color,
  } : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5 font-sans">
      {/* TOP BAR: Harvest Moon Header + Controls */}
      <div className="flex items-start justify-between gap-3">
        {/* Harvest Moon Profile & Town Status Widget */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border-2 border-amber-600/60 bg-amber-950/85 p-3 text-amber-50 shadow-2xl backdrop-blur-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-2xl shadow-inner border border-amber-300/40">
            🤠
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {PLAYER_PROFILE.status}
              </span>
            </div>
            <h1 className="text-sm font-extrabold tracking-tight text-amber-100 sm:text-base">
              {PLAYER_PROFILE.name}
            </h1>
            <div className="flex items-center gap-2 text-[11px] text-amber-200/80">
              <span>🌾 Musim Semi, 14 (Senin)</span>
              <span>•</span>
              <span className="font-mono text-amber-300">100,000 G</span>
            </div>
          </div>
        </div>

        {/* Top Right Actions & Radar */}
        <div className="flex flex-col items-end gap-2.5">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={onToggleSound}
              aria-label="Toggle Sound"
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-amber-600/60 bg-amber-950/85 text-amber-200 shadow-lg backdrop-blur-md transition hover:bg-amber-900 active:scale-95"
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={onToggleNight}
              aria-label="Toggle Day/Night"
              className="flex h-10 items-center gap-2 rounded-xl border-2 border-amber-600/60 bg-amber-950/85 px-3.5 text-xs font-bold text-amber-100 shadow-lg backdrop-blur-md transition hover:bg-amber-900 active:scale-95"
            >
              {isNight ? (
                <>
                  <Sun size={16} className="text-amber-400" />
                  <span className="hidden sm:inline">Siang</span>
                </>
              ) : (
                <>
                  <Moon size={16} className="text-sky-300" />
                  <span className="hidden sm:inline">Malam</span>
                </>
              )}
            </button>
          </div>

          {/* Mini Radar */}
          <div className="pointer-events-auto relative hidden h-28 w-28 overflow-hidden rounded-2xl border-2 border-amber-600/60 bg-amber-950/90 shadow-xl backdrop-blur-md sm:block">
            <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:10px_10px] opacity-25" />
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
                  className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-amber-100/60 transition-transform hover:scale-150"
                />
              );
            })}
            <div
              style={{
                left: `${((radarPos.x + 35) / 70) * 100}%`,
                top: `${((radarPos.z + 35) / 70) * 100}%`,
              }}
              className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-100 shadow-[0_0_10px_#fde68a]"
            />
            <span className="absolute bottom-1 right-2 text-[9px] font-black uppercase tracking-widest text-amber-400/80">
              Peta Desa
            </span>
          </div>
        </div>
      </div>

      {/* MID CONTROLS INSTRUCTION HINT */}
      {!activeZone && (
        <div className="flex justify-center">
          <div className="hidden rounded-full border border-amber-400/30 bg-amber-950/80 px-4 py-1.5 text-xs font-semibold text-amber-200 shadow-md backdrop-blur-md sm:flex items-center gap-2">
            <span>🎮 Kontrol:</span>
            <span className="bg-amber-900/90 px-2 py-0.5 rounded text-amber-100 font-mono">WASD / Panah</span>
            <span>Jalan</span>
            <span>•</span>
            <span className="bg-amber-900/90 px-2 py-0.5 rounded text-amber-100 font-mono">SHIFT</span>
            <span>Lari</span>
            <span>•</span>
            <span className="bg-amber-900/90 px-2 py-0.5 rounded text-amber-100 font-mono">E</span>
            <span>Bicara NPC</span>
          </div>
        </div>
      )}

      {/* BOTTOM AREA: HARVEST MOON DIALOGUE BOX + TELEPORT BAR + TOUCH CONTROLS */}
      <div className="flex flex-col items-center gap-3">
        {/* Authentic Harvest Moon Dialogue Window */}
        {activeZone && npc && (
          <div className="pointer-events-auto relative w-full max-w-2xl rounded-2xl border-4 border-amber-600 bg-gradient-to-b from-amber-950 via-slate-900 to-amber-950 p-4 text-amber-100 shadow-2xl backdrop-blur-xl">
            {/* Ornate Golden Frame Corners */}
            <div className="absolute top-1 left-1 h-3 w-3 border-t-2 border-l-2 border-amber-300" />
            <div className="absolute top-1 right-1 h-3 w-3 border-t-2 border-r-2 border-amber-300" />
            <div className="absolute bottom-1 left-1 h-3 w-3 border-b-2 border-l-2 border-amber-300" />
            <div className="absolute bottom-1 right-1 h-3 w-3 border-b-2 border-r-2 border-amber-300" />

            <div className="flex items-start gap-4">
              {/* NPC Portrait */}
              <div className="flex flex-col items-center">
                <div
                  style={{ borderColor: npc.color }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 bg-slate-950 text-3xl shadow-lg"
                >
                  {npc.avatar}
                </div>
                <span
                  style={{ color: npc.color }}
                  className="mt-1 text-[11px] font-black uppercase tracking-wider"
                >
                  {npc.role}
                </span>
              </div>

              {/* Dialogue Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-amber-300 sm:text-lg">
                    {npc.name} • {activeZone.title}
                  </h3>
                  <button
                    onClick={onCloseZone}
                    className="rounded-lg bg-amber-900/50 p-1 text-amber-300 hover:bg-amber-800 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Typewritten Dialogue Text */}
                <div className="mt-2 min-h-[60px] text-sm leading-relaxed text-amber-50 font-medium">
                  {displayedText}
                  {isTyping && <span className="inline-block h-4 w-1 animate-pulse bg-amber-300 ml-0.5" />}
                </div>

                {/* Tags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeZone.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-amber-500/40 bg-amber-900/50 px-2.5 py-0.5 text-xs text-amber-200 font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Links */}
                {activeZone.links && activeZone.links.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-2 border-t border-amber-800/60 pt-2.5">
                    {activeZone.links.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ backgroundColor: npc.color }}
                        className="inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110 active:scale-95 shadow-md"
                      >
                        <span>{link.label}</span>
                        <ExternalLink size={14} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bouncing Next Dialogue Arrow */}
            <div className="absolute bottom-2 right-4 animate-bounce text-amber-300 text-xs font-bold">
              ▼ Tekan E / Klik X untuk Tutup
            </div>
          </div>
        )}

        {/* Fast Teleport Bar */}
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border-2 border-amber-600/60 bg-amber-950/90 p-1.5 shadow-xl backdrop-blur-md">
          <span className="flex items-center gap-1 px-2 text-xs font-bold text-amber-300">
            <Navigation size={13} />
            <span className="hidden sm:inline">Lokasi Desa:</span>
          </span>
          {PORTFOLIO_ZONES.map((zone) => {
            const isSelected = activeZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => onTeleport(zone.position)}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  isSelected
                    ? "bg-amber-300 text-amber-950 shadow-md"
                    : "text-amber-100 hover:bg-amber-900/70 hover:text-white"
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Virtual Touch Controls for Mobile / Laptop Touchscreens */}
        <div className="pointer-events-auto flex w-full items-center justify-between px-2 sm:hidden">
          {/* D-Pad Directional Movement */}
          <div className="grid grid-cols-3 gap-1 w-36 h-36">
            <div />
            <button
              onTouchStart={() => setControl("forward", true)}
              onTouchEnd={() => setControl("forward", false)}
              className="flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-950/80 text-amber-200 active:bg-amber-500 active:text-slate-950"
            >
              <ArrowUp size={22} />
            </button>
            <div />
            <button
              onTouchStart={() => setControl("left", true)}
              onTouchEnd={() => setControl("left", false)}
              className="flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-950/80 text-amber-200 active:bg-amber-500 active:text-slate-950"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="flex items-center justify-center text-xs font-bold text-amber-400">
              PAD
            </div>
            <button
              onTouchStart={() => setControl("right", true)}
              onTouchEnd={() => setControl("right", false)}
              className="flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-950/80 text-amber-200 active:bg-amber-500 active:text-slate-950"
            >
              <ArrowRight size={22} />
            </button>
            <div />
            <button
              onTouchStart={() => setControl("backward", true)}
              onTouchEnd={() => setControl("backward", false)}
              className="flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-950/80 text-amber-200 active:bg-amber-500 active:text-slate-950"
            >
              <ArrowDown size={22} />
            </button>
            <div />
          </div>

          {/* Action Buttons: Run (Zap) + Speak (Message) */}
          <div className="flex gap-2">
            <button
              onTouchStart={() => setControl("boost", true)}
              onTouchEnd={() => setControl("boost", false)}
              className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-amber-400 bg-amber-500/30 text-amber-300 font-bold active:bg-amber-500 active:text-slate-950"
            >
              <Zap size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
