import { useEffect, useRef, useState } from 'react';
import { getRecipesForMap, resolveItemDef } from '../data/customPrisons';
import { MAPS, TUTORIAL_STEPS } from '../data/maps';
import { getNotesForMap, SECRET_NOTES } from '../data/notes';
import { GameEngine } from '../engine/gameEngine';
import { soundFX } from '../engine/sound';
import { isWallTile, TILE_SIZE } from '../engine/sprites';
import { HUDStateSnapshot, MapDefinition, MapId, GameMode, NPCEntity, PropData, SecretNote } from '../types/game';
import { ItemIcon } from './ItemIcon';
import {
  Hammer,
  Heart,
  Zap,
  Coins,
  KeyRound,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Gamepad2,
  RotateCcw,
  Home,
  X,
  Swords,
  Sparkles,
  Hand,
  PackageOpen,
  ClipboardList,
  Lock,
  ScrollText,
  Map as MapIcon,
  Shield,
  CheckCircle2,
  Megaphone,
  Award,
  ArrowDownToLine,
  Pencil,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface GameViewProps {
  mapId: MapId;
  customMap?: MapDefinition;
  collectedNotes: string[];
  onCollectNote: (note: SecretNote) => void;
  onExitToMenu: () => void;
  onReturnToEditor?: () => void;
  onEscapedMap: (mapId: MapId, rank?: 'S' | 'A' | 'B' | 'C' | null) => void;
}

export function GameView({
  mapId,
  customMap,
  collectedNotes,
  onCollectNote,
  onExitToMenu,
  onReturnToEditor,
  onEscapedMap,
}: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapStaticRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [hud, setHud] = useState<HUDStateSnapshot | null>(null);
  const [showCraft, setShowCraft] = useState(false);
  const [showPerks, setShowPerks] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [openDesk, setOpenDesk] = useState<PropData | null>(null);
  const [openTrader, setOpenTrader] = useState<NPCEntity | null>(null);
  const [tradeStatus, setTradeStatus] = useState<{ text: string; ok: boolean } | null>(null);
  const [bribeLine, setBribeLine] = useState('HEY GUARDS! OVER HERE!');
  const [showPause, setShowPause] = useState(false);
  const [muted, setMuted] = useState(soundFX.muted);
  const [touchMode, setTouchMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? 'ontouchstart' in window || window.innerWidth < 900 : false
  );
  const [zoomUi, setZoomUi] = useState(100);
  const [radarExpanded, setRadarExpanded] = useState(false);

  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);
  const pinchPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const applyZoom = (nextZoom: number) => {
    const clamped = Math.max(0.25, Math.min(2.4, nextZoom));
    if (engineRef.current) {
      engineRef.current.targetZoom = clamped;
    }
    setZoomUi(Math.round(clamped * 100));
  };

  const stepZoom = (factor: number) => {
    const cur = engineRef.current?.targetZoom ?? zoomUi / 100;
    applyZoom(cur * factor);
  };

  const initEngine = (targetMap: MapId, playIntro = true) => {
    const eng = new GameEngine(
      targetMap,
      false,
      undefined,
      collectedNotes,
      onCollectNote,
      playIntro && (!customMap || Boolean(customMap.customIntroClips?.length)),
      'standard',
      customMap
    );
    eng.onOpenDesk = (prop) => {
      eng.paused = true;
      setOpenDesk({ ...prop, loot: prop.loot ? [...prop.loot] : [] });
    };
    eng.onOpenTrader = (npc) => {
      eng.paused = true;
      setTradeStatus(null);
      setOpenTrader(npc);
    };
    eng.onOpenCraft = () => {
      eng.paused = true;
      setShowCraft(true);
    };
    engineRef.current = eng;
    setHud(eng.getHUDSnapshot());
    setShowCraft(false);
    setShowPerks(false);
    setShowJournal(false);
    setShowMap(false);
    setOpenDesk(null);
    setOpenTrader(null);
    setShowPause(false);
    setZoomUi(100);
    setRadarExpanded(false);
  };

  useEffect(() => {
    initEngine(mapId, true);
  }, [mapId, customMap]);

  useEffect(() => {
    if (hud?.gameOver === 'escaped' && !customMap) {
      onEscapedMap(mapId, hud.escapeRank);
    }
  }, [hud?.gameOver, hud?.escapeRank, mapId, customMap, onEscapedMap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      const eng = engineRef.current;
      if (eng) {
        eng.update(dt);
        eng.render(ctx, canvas.width, canvas.height);
      }
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    const hudTimer = window.setInterval(() => {
      if (engineRef.current) {
        setHud(engineRef.current.getHUDSnapshot());
      }
    }, 85);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(hudTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;

      if (e.code === 'Escape') {
        if (eng.cutscene?.active) {
          e.preventDefault();
          eng.skipCutscene();
          setHud(eng.getHUDSnapshot());
          return;
        }
        if (showCraft || showPerks || showJournal || showMap || openDesk || openTrader) {
          setShowCraft(false);
          setShowPerks(false);
          setShowJournal(false);
          setShowMap(false);
          setOpenDesk(null);
          setOpenTrader(null);
          eng.paused = false;
        } else {
          setShowPause((p) => {
            eng.paused = !p;
            return !p;
          });
        }
        return;
      }

      if (eng.cutscene?.active && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE')) {
        e.preventDefault();
        eng.advanceCutsceneClip();
        setHud(eng.getHUDSnapshot());
        return;
      }

      if (e.code === 'KeyP' && !eng.gameOver && !eng.cutscene?.active) {
        e.preventDefault();
        setShowPerks((prev) => {
          const next = !prev;
          eng.paused = next;
          if (next) {
            setShowCraft(false);
            setShowJournal(false);
            setShowMap(false);
            setOpenDesk(null);
            setOpenTrader(null);
          }
          return next;
        });
        return;
      }

      if (e.code === 'KeyN' && !eng.gameOver) {
        e.preventDefault();
        setShowJournal((prev) => {
          const next = !prev;
          eng.paused = next;
          if (next) {
            setShowCraft(false);
            setShowPerks(false);
            setShowMap(false);
            setOpenDesk(null);
            setOpenTrader(null);
          }
          return next;
        });
        return;
      }

      if (e.code === 'KeyM' && !eng.gameOver) {
        e.preventDefault();
        setShowMap((prev) => {
          const next = !prev;
          if (next) {
            setShowCraft(false);
            setShowPerks(false);
            setShowJournal(false);
            setOpenDesk(null);
            setOpenTrader(null);
            eng.paused = false;
          }
          return next;
        });
        return;
      }

      if (eng.paused || eng.gameOver) return;

      eng.keysHeld.add(e.code);

      if (e.code === 'Tab') {
        e.preventDefault();
        eng.cycleNearbyTarget(1);
        setHud(eng.getHUDSnapshot());
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        eng.interact();
        setHud(eng.getHUDSnapshot());
      } else if (e.code === 'Space' && eng.getActiveVehicle()) {
        e.preventDefault();
        eng.triggerVehicleBoost();
      } else if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && eng.getActiveVehicle()) {
        e.preventDefault();
        eng.triggerVehicleBoost();
      } else if (e.code === 'KeyF' || e.code === 'Space') {
        e.preventDefault();
        eng.actionOrAttack();
      } else if (e.code === 'KeyQ') {
        e.preventDefault();
        if (eng.dropSelectedItem()) {
          setHud(eng.getHUDSnapshot());
        }
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        eng.paused = true;
        setShowPerks(false);
        setShowCraft(true);
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        stepZoom(1.15);
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        stepZoom(0.86);
      } else if (e.code === 'Digit0' || e.code === 'Numpad0') {
        e.preventDefault();
        applyZoom(1);
      } else if (e.code.startsWith('Digit')) {
        const num = Number(e.code.replace('Digit', ''));
        if (num >= 1 && num <= eng.inventory.length) {
          eng.selectedSlot = num - 1;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.keysHeld.delete(e.code);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [showCraft, showPerks, showJournal, showMap, openDesk, openTrader]);

  useEffect(() => {
    if (!showMap) return;
    const renderMinimap = () => {
      const canvas = minimapCanvasRef.current;
      const eng = engineRef.current;
      if (!canvas || !eng) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const maxDim = Math.max(eng.map.width, eng.map.height);
      const scale = maxDim > 200 ? 2 : maxDim > 90 ? 3 : maxDim > 55 ? 5 : 8;
      const cw = eng.map.width * scale;
      const ch = eng.map.height * scale;
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;

      let digHash = 0;
      eng.digTiles.forEach((d) => {
        if (d.stages >= 3) digHash++;
      });
      const staticKey = `${eng.map.id}:${eng.map.width}x${eng.map.height}:${scale}:${digHash}`;
      if (!minimapStaticRef.current || minimapStaticRef.current.key !== staticKey) {
        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = cw;
        bgCanvas.height = ch;
        const bgCtx = bgCanvas.getContext('2d');
        if (bgCtx) {
          bgCtx.fillStyle = '#020617';
          bgCtx.fillRect(0, 0, cw, ch);
          for (let ty = 0; ty < eng.map.height; ty++) {
            for (let tx = 0; tx < eng.map.width; tx++) {
              const t = eng.map.tiles[ty][tx];
              if (
                t === 'void' ||
                t === 'floor_sky' ||
                t === 'floor_abyss' ||
                t === 'floor_starfield' ||
                t === 'floor_void_storm' ||
                t === 'floor_skyline' ||
                t === 'floor_nebula' ||
                t === 'floor_magma_rift'
              ) continue;
              if (t === 'dirt_diggable' || t === 'wall_weak') {
                const dig = eng.digTiles.get(`${tx},${ty}`);
                bgCtx.fillStyle = dig && dig.stages >= 3 ? '#1e293b' : '#b45309';
              } else if (t === 'wall_fence') {
                bgCtx.fillStyle = '#f59e0b';
              } else if (isWallTile(t)) {
                bgCtx.fillStyle = '#64748b';
              } else if (t === 'floor_road') {
                bgCtx.fillStyle = '#334155';
              } else if (t === 'floor_grass') {
                bgCtx.fillStyle = '#14532d';
              } else if (t === 'floor_lava') {
                bgCtx.fillStyle = '#dc2626';
              } else if (t === 'floor_sludge') {
                bgCtx.fillStyle = '#14532d';
              } else if (t === 'floor_chrono') {
                bgCtx.fillStyle = '#1e1b4b';
              } else if (t === 'floor_water' || t === 'floor_sand') {
                bgCtx.fillStyle = '#0f172a';
              } else {
                bgCtx.fillStyle = '#1e293b';
              }
              bgCtx.fillRect(tx * scale, ty * scale, scale, scale);
            }
          }
          minimapStaticRef.current = { key: staticKey, canvas: bgCanvas };
        }
      }

      if (minimapStaticRef.current) {
        ctx.drawImage(minimapStaticRef.current.canvas, 0, 0);
      } else {
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, cw, ch);
      }

      for (const d of eng.doors) {
        ctx.fillStyle =
          d.lockColor === 'none'
            ? '#94a3b8'
            : d.lockColor === 'yellow'
            ? '#facc15'
            : d.lockColor === 'cyan'
            ? '#22d3ee'
            : d.lockColor === 'green'
            ? '#4ade80'
            : d.lockColor === 'red'
            ? '#f43f5e'
            : '#e2e8f0';
        const ds = Math.max(2, scale - 1);
        ctx.fillRect(d.tx * scale, d.ty * scale, ds, ds);
      }

      for (const p of eng.props) {
        if (p.type === 'escape_zone') {
          ctx.fillStyle = '#10b981';
          const es = maxDim > 180 ? 6 : scale;
          ctx.fillRect(p.tx * scale - (es - scale) / 2, p.ty * scale - (es - scale) / 2, es, es);
        } else if (p.type === 'vent') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(p.tx * scale, p.ty * scale, Math.max(2, scale - 1), Math.max(2, scale - 1));
        } else if (p.type === 'secret_note' && !p.searched) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(p.tx * scale, p.ty * scale, Math.max(2, scale - 1), Math.max(2, scale - 1));
        } else if (p.type === 'security_console' || p.type === 'vending_machine') {
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(p.tx * scale, p.ty * scale, Math.max(2, scale - 1), Math.max(2, scale - 1));
        }
      }

      for (const n of eng.npcs) {
        if (n.state === 'ko') continue;
        ctx.fillStyle =
          n.role === 'trader' || n.role === 'inmate' ? '#fb923c' : '#ef4444';
        ctx.fillRect(
          Math.floor((n.x / TILE_SIZE) * scale) - 2,
          Math.floor((n.y / TILE_SIZE) * scale) - 2,
          4,
          4
        );
      }

      for (const v of eng.vehicles) {
        ctx.fillStyle = v.id === eng.activeVehicleId ? '#22d3ee' : '#60a5fa';
        ctx.fillRect(
          Math.floor((v.x / TILE_SIZE) * scale) - 3,
          Math.floor((v.y / TILE_SIZE) * scale) - 3,
          6,
          6
        );
      }

      const px = Math.floor((eng.px / TILE_SIZE) * scale);
      const py = Math.floor((eng.py / TILE_SIZE) * scale);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(px - 3, py - 3, 6, 6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(px - 3, py - 3, 6, 6);
    };

    renderMinimap();
    const timer = window.setInterval(renderMinimap, 140);
    return () => window.clearInterval(timer);
  }, [showMap]);

  const closeAllModals = () => {
    setShowCraft(false);
    setShowPerks(false);
    setShowJournal(false);
    setShowMap(false);
    setOpenDesk(null);
    setOpenTrader(null);
    setShowPause(false);
    if (engineRef.current) {
      engineRef.current.paused = false;
      setHud(engineRef.current.getHUDSnapshot());
    }
  };

  const handleTakeDeskItem = (index: number) => {
    const eng = engineRef.current;
    if (!eng || !openDesk || !openDesk.loot) return;
    const itemId = openDesk.loot[index];
    if (!itemId) return;
    if (eng.addItem(itemId)) {
      const propInEngine = eng.props.find((p) => p.id === openDesk.id);
      if (propInEngine && propInEngine.loot) {
        propInEngine.loot.splice(index, 1);
        setOpenDesk({ ...propInEngine, loot: [...propInEngine.loot] });
      }
      setHud(eng.getHUDSnapshot());
    }
  };

  const handleTakeAllDesk = () => {
    const eng = engineRef.current;
    if (!eng || !openDesk || !openDesk.loot) return;
    const propInEngine = eng.props.find((p) => p.id === openDesk.id);
    if (!propInEngine || !propInEngine.loot) return;
    while (propInEngine.loot.length > 0) {
      const ok = eng.addItem(propInEngine.loot[0]);
      if (!ok) break;
      propInEngine.loot.shift();
    }
    setOpenDesk({ ...propInEngine, loot: [...propInEngine.loot] });
    setHud(eng.getHUDSnapshot());
  };

  const handleStashItemInDesk = (slotIndex: number) => {
    const eng = engineRef.current;
    if (!eng || !openDesk) return;
    if (eng.stashItemInProp(openDesk.id, slotIndex)) {
      const propInEngine = eng.props.find((p) => p.id === openDesk.id);
      if (propInEngine) {
        setOpenDesk({ ...propInEngine, loot: [...(propInEngine.loot ?? [])] });
      }
      setHud(eng.getHUDSnapshot());
    }
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    const eng = engineRef.current;
    if (!base || !eng) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.4;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    eng.joyX = dx / maxR;
    eng.joyY = dy / maxR;
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    if (engineRef.current) {
      engineRef.current.joyX = 0;
      engineRef.current.joyY = 0;
    }
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const currentTut = hud && hud.mapId === 'tutorial' && !hud.tutorialComplete ? TUTORIAL_STEPS[hud.tutorialStepIndex] : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* MAIN 60FPS 2.5D CANVAS */}
      <canvas
        ref={canvasRef}
        onWheel={(e) => {
          const eng = engineRef.current;
          if (!eng || eng.cutscene?.active || eng.battle?.active || eng.gameOver) return;
          stepZoom(e.deltaY < 0 ? 1.12 : 0.89);
        }}
        onPointerDown={(e) => {
          const mapPtr = pinchPointersRef.current;
          mapPtr.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (mapPtr.size === 2) {
            const pts = Array.from(mapPtr.values());
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            pinchStartRef.current = {
              dist: Math.max(10, dist),
              zoom: engineRef.current?.targetZoom ?? 1,
            };
          }
        }}
        onPointerMove={(e) => {
          const mapPtr = pinchPointersRef.current;
          if (!mapPtr.has(e.pointerId)) return;
          mapPtr.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (mapPtr.size === 2 && pinchStartRef.current) {
            const pts = Array.from(mapPtr.values());
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            const next = pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist);
            applyZoom(next);
          }
        }}
        onPointerUp={(e) => {
          pinchPointersRef.current.delete(e.pointerId);
          if (pinchPointersRef.current.size < 2) pinchStartRef.current = null;
        }}
        onPointerCancel={(e) => {
          pinchPointersRef.current.delete(e.pointerId);
          if (pinchPointersRef.current.size < 2) pinchStartRef.current = null;
        }}
        className="block w-full h-full touch-none"
      />

      {/* CUTSCENE OVERLAY CONTROLS */}
      {hud?.cutscene?.active && (
        <div className="absolute bottom-36 right-4 z-40 flex items-center gap-2">
          <button
            onClick={() => {
              const eng = engineRef.current;
              if (!eng) return;
              eng.advanceCutsceneClip();
              setHud(eng.getHUDSnapshot());
            }}
            className="pixel-button px-3.5 py-2 bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-xs font-pixel text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hud.cutscene.clipIndex + 1 < hud.cutscene.clips.length ? 'NEXT CLIP' : 'FINISH'}
          </button>
          <button
            onClick={() => {
              const eng = engineRef.current;
              if (!eng) return;
              eng.skipCutscene();
              setHud(eng.getHUDSnapshot());
            }}
            className="pixel-button px-3.5 py-2 bg-slate-900/95 hover:bg-slate-800 border-2 border-slate-600 text-xs font-pixel text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            SKIP CUTSCENE
          </button>
        </div>
      )}

      {/* TOP HUD */}
      {hud && !hud.cutscene?.active && (
        <div className="absolute top-0 left-0 right-0 z-20 p-2 sm:p-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-col gap-1.5 pointer-events-auto">
            <div className="bg-slate-950/88 border-2 border-slate-700 px-3 py-2 flex items-center gap-3 shadow-[0_4px_0_#000]">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-amber-400">
                  <span className="font-pixel">{hud.mapName}</span>
                  <span>·</span>
                  <span className="font-mono-num">DAY {hud.day} · {pad2(hud.hour)}:{pad2(hud.minute)}</span>
                </div>
                <div className="text-xs font-semibold text-white">
                  {hud.phaseLabel} <span className="text-slate-400">→ {hud.targetAreaName}</span>
                </div>
              </div>

              <div className="h-7 w-px bg-slate-800 hidden sm:block" />

              <div className="hidden sm:block min-w-[82px]">
                <div className="flex items-center justify-between text-[10px] font-bold mb-0.5">
                  <span className={hud.lockdown ? 'text-rose-400' : 'text-slate-400'}>
                    {hud.lockdown ? 'LOCKDOWN' : 'HEAT'}
                  </span>
                  <span className="font-mono-num text-white">{hud.heat}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 border border-slate-700">
                  <div
                    className={`h-full transition-all ${hud.heat >= 70 ? 'bg-rose-500' : 'bg-amber-500'}`}
                    style={{ width: `${hud.heat}%` }}
                  />
                </div>
              </div>
            </div>

            {hud.outfit === 'guard' && (
              <div className="bg-sky-950/90 border-2 border-sky-400 px-3 py-1 text-[11px] font-bold text-sky-200 flex items-center gap-1.5 shadow-[0_3px_0_#000]">
                <Shield className="w-3.5 h-3.5 text-sky-300" />
                <span>
                  {`GUARD DISGUISE ACTIVE (Stealth up to ${
                    hud.mapId === 'purgatory'
                      ? '42%'
                      : hud.mapId === 'oblivion'
                      ? '38%'
                      : hud.mapId === 'abyss'
                      ? '32%'
                      : hud.mapId === 'inferno'
                      ? '25%'
                      : '75%'
                  } Heat)`}
                </span>
              </div>
            )}

            {(hud.smokeTimer > 0 || hud.speedBoostTimer > 0 || hud.empTimer > 0 || hud.blackoutTimer > 0) && (
              <div className="bg-slate-950/92 border-2 border-cyan-400 px-3 py-1 text-[11px] font-bold text-cyan-200 flex flex-wrap items-center gap-3 shadow-[0_3px_0_#000]">
                {hud.blackoutTimer > 0 && (
                  <span className="text-amber-300 font-mono-num flex items-center gap-1">
                    ⚡ GRID BLACKOUT {hud.blackoutTimer}s
                  </span>
                )}
                {hud.smokeTimer > 0 && <span className="text-slate-200 font-mono-num">SMOKE {hud.smokeTimer}s</span>}
                {hud.speedBoostTimer > 0 && <span className="text-emerald-300 font-mono-num">TURBO {hud.speedBoostTimer}s</span>}
                {hud.empTimer > 0 && <span className="text-cyan-300 font-mono-num">CAMS OFFLINE {hud.empTimer}s</span>}
              </div>
            )}

            {/* Active Coin Task Tracker */}
            {hud.activeTask && !hud.activeTask.completed && (
              <div className="bg-sky-950/90 border-2 border-sky-400 px-3 py-1.5 text-xs flex items-center gap-2 shadow-[0_3px_0_#000]">
                <ClipboardList className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span className="font-bold text-sky-200">{hud.activeTask.title}:</span>
                <span className="text-white font-mono-num">
                  {hud.activeTask.progress}/{hud.activeTask.targetCount}
                </span>
                <span className="text-amber-300 font-bold">+${hud.activeTask.rewardMoney}</span>
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            <div className="bg-slate-950/88 border-2 border-slate-700 px-2.5 py-1.5 flex items-center gap-3 shadow-[0_4px_0_#000]">
              <div className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span className="font-mono-num text-xs font-bold text-white">{hud.hp}</span>
              </div>
              {hud.armor > 0 && (
                <div className="flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-sky-400 fill-sky-400/30" />
                  <span className="font-mono-num text-xs font-bold text-sky-300">{hud.armor}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                <span className="font-mono-num text-xs font-bold text-white">{hud.stamina}</span>
              </div>
              <div className="flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono-num text-xs font-bold text-amber-300">${hud.money}</span>
              </div>
              {hud.keys.length > 0 && (
                <div className="flex items-center gap-1 pl-1 border-l border-slate-800">
                  {hud.keys.map((k) => (
                    <KeyRound
                      key={k}
                      className="w-3.5 h-3.5"
                      style={{
                        color:
                          k === 'yellow'
                            ? '#facc15'
                            : k === 'cyan'
                            ? '#22d3ee'
                            : k === 'green'
                            ? '#4ade80'
                            : k === 'red'
                            ? '#f43f5e'
                            : '#f8fafc',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center bg-slate-900 border-2 border-slate-700 shadow-[0_3px_0_#000]">
              <button
                onClick={() => stepZoom(0.84)}
                className="p-2 hover:bg-slate-800 text-slate-200 border-r border-slate-800 cursor-pointer"
                title="Zoom Out (- or Scroll Down)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => applyZoom(1)}
                className="px-2 py-2 hover:bg-slate-800 text-[11px] font-mono-num font-bold text-sky-300 cursor-pointer"
                title="Reset Zoom to 100% (Press 0)"
              >
                {zoomUi}%
              </button>
              <button
                onClick={() => stepZoom(1.18)}
                className="p-2 hover:bg-slate-800 text-slate-200 border-l border-slate-800 cursor-pointer"
                title="Zoom In (+ or Scroll Up)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                if (engineRef.current) {
                  setShowMap((prev) => {
                    const next = !prev;
                    if (next) {
                      setShowJournal(false);
                      setShowCraft(false);
                      engineRef.current!.paused = false;
                    }
                    return next;
                  });
                }
              }}
              className={`pixel-button px-2.5 py-2 border-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                showMap ? 'bg-sky-500 border-sky-300 text-slate-950' : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
              title="Toggle Facility Blueprint Map (M)"
            >
              <MapIcon className="w-4 h-4" />
              <span className="hidden md:inline font-mono-num">MAP (M)</span>
            </button>

            <button
              onClick={() => {
                if (engineRef.current) {
                  setShowPerks((prev) => {
                    const next = !prev;
                    engineRef.current!.paused = next;
                    if (next) {
                      setShowMap(false);
                      setShowCraft(false);
                      setShowJournal(false);
                    }
                    return next;
                  });
                }
              }}
              className={`pixel-button px-2.5 py-2 border-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                showPerks ? 'bg-purple-500 border-purple-300 text-slate-950' : 'bg-slate-900 border-slate-700 text-purple-300'
              }`}
              title="Breakout Perks Shop (P)"
            >
              <Award className="w-4 h-4" />
              <span className="hidden md:inline font-mono-num">PERKS (P)</span>
            </button>

            <button
              onClick={() => {
                if (engineRef.current) {
                  setShowJournal((prev) => {
                    const next = !prev;
                    engineRef.current!.paused = next;
                    if (next) {
                      setShowMap(false);
                      setShowCraft(false);
                      setShowPerks(false);
                    }
                    return next;
                  });
                }
              }}
              className={`pixel-button px-2.5 py-2 border-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                showJournal ? 'bg-amber-500 border-amber-300 text-slate-950' : 'bg-slate-900 border-slate-700 text-amber-300'
              }`}
              title="Notes & Escape Routes Journal (N)"
            >
              <ScrollText className="w-4 h-4" />
              <span className="hidden sm:inline font-mono-num">
                NOTES ({getNotesForMap(mapId).filter((n) => collectedNotes.includes(n.id)).length}/{getNotesForMap(mapId).length})
              </span>
            </button>

            <button
              onClick={() => setTouchMode((t) => !t)}
              className={`pixel-button p-2 border-2 text-xs cursor-pointer ${
                touchMode ? 'bg-amber-500 border-amber-300 text-slate-950' : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
              title="Toggle Mobile Touch Controls"
            >
              <Gamepad2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                soundFX.muted = !soundFX.muted;
                setMuted(soundFX.muted);
              }}
              className="pixel-button p-2 bg-slate-900 border-2 border-slate-700 text-slate-200 cursor-pointer"
              title="Toggle Audio"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            <button
              onClick={() => {
                if (engineRef.current) {
                  engineRef.current.paused = true;
                  setShowPause(true);
                }
              }}
              className="pixel-button p-2 bg-slate-900 border-2 border-slate-700 text-slate-200 cursor-pointer"
              title="Pause"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* PA DAILY EVENT BANNER */}
      {hud?.eventBanner && !hud.battle && !hud.cutscene?.active && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md pointer-events-none">
          <div className="bg-slate-950/95 border-2 border-amber-400 px-4 py-2.5 shadow-[0_5px_0_#000]">
            <div className="font-pixel text-[11px] text-amber-300">{hud.eventBanner.title}</div>
            <div className="text-xs text-white mt-0.5">{hud.eventBanner.detail}</div>
          </div>
        </div>
      )}

      {/* SECRET NOTE DISCOVERY BANNER */}
      {hud?.latestNote && !hud.battle && !hud.cutscene?.active && (
        <div className="absolute top-20 right-3 z-30 w-80 max-w-[90vw] bg-slate-950/95 border-2 border-amber-400 p-3 shadow-[0_6px_0_#000]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-pixel text-[11px] text-amber-400">SECRET NOTE FOUND</span>
            <span className="text-[10px] font-mono-num text-emerald-400">+5 INT · +$15</span>
          </div>
          <div className="text-xs font-bold text-white">{hud.latestNote.title}</div>
          <div className="text-[11px] text-slate-300 mt-1 leading-snug">{hud.latestNote.content}</div>
          <div className="text-[10px] text-amber-300 mt-1.5 font-semibold">
            Tip: {hud.latestNote.hint} (Press N for Journal)
          </div>
        </div>
      )}

      {/* FACILITY BLUEPRINT MINI-MAP OVERLAY */}
      {showMap && hud && !hud.battle && !hud.cutscene?.active && (
        <div className="absolute top-20 right-3 z-30 bg-slate-950/95 border-2 border-sky-400 p-2.5 shadow-[0_6px_0_#000]">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <span className="font-pixel text-[10px] text-sky-300">BLUEPRINT RADAR (M)</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRadarExpanded((v) => !v)}
                className="px-1.5 py-0.5 text-[10px] font-mono-num bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 cursor-pointer"
                title="Toggle Radar Size"
              >
                {radarExpanded ? '1×' : '2×'}
              </button>
              <button onClick={() => setShowMap(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <canvas
            ref={minimapCanvasRef}
            className={`block border border-slate-800 ${
              radarExpanded ? 'max-w-[min(82vw,460px)] max-h-[min(60vh,460px)]' : 'max-w-[260px] max-h-[260px]'
            }`}
          />
          <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-slate-300">
            <span className="text-emerald-400">■ You / Exit</span>
            <span className="text-blue-400">■ Cars</span>
            <span className="text-yellow-300">■ Notes</span>
            <span className="text-sky-400">■ Vents</span>
            <span className="text-amber-500">■ Dig / Fence</span>
            <span className="text-rose-400">■ Guards</span>
          </div>
        </div>
      )}

      {/* TUTORIAL GUIDANCE BANNER */}
      {currentTut && !hud?.battle && !hud?.cutscene?.active && (
        <div className="absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-lg pointer-events-none">
          <div className="bg-emerald-950/92 border-2 border-emerald-400 px-4 py-2.5 shadow-[0_5px_0_#000]">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 mb-0.5">
              <span>{currentTut.title}</span>
              <span className="font-mono-num">
                STEP {hud!.tutorialStepIndex + 1}/{TUTORIAL_STEPS.length}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-white">{currentTut.instruction}</div>
            <div className="text-[11px] text-emerald-200/80 mt-0.5">{currentTut.hint}</div>
          </div>
        </div>
      )}

      {/* SANCELL BATTLE ACTION BAR */}
      {hud?.battle?.active && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-xl flex flex-col items-center gap-2">
          {hud.battle.phase === 'PLAYER_STRIKE' ? (
            <button
              onClick={() => engineRef.current?.confirmBattleStrike()}
              className="pixel-button px-8 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-pixel text-sm font-bold border-2 border-white cursor-pointer"
            >
              STRIKE NOW! (SPACE)
            </button>
          ) : hud.battle.phase === 'PLAYER_MENU' ? (
            <div className="grid grid-cols-4 gap-2 w-full">
              <button
                onClick={() => engineRef.current?.battleCommand('FIGHT')}
                className="pixel-button flex items-center justify-center gap-1.5 py-3 bg-slate-950 hover:bg-rose-950 border-2 border-orange-400 text-orange-400 font-pixel text-xs cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                <span>FIGHT</span>
              </button>
              <button
                onClick={() => engineRef.current?.battleCommand('ACT')}
                className="pixel-button flex items-center justify-center gap-1.5 py-3 bg-slate-950 hover:bg-sky-950 border-2 border-sky-400 text-sky-400 font-pixel text-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>ACT</span>
              </button>
              <button
                onClick={() => engineRef.current?.battleCommand('ITEM')}
                className="pixel-button flex items-center justify-center gap-1.5 py-3 bg-slate-950 hover:bg-emerald-950 border-2 border-emerald-400 text-emerald-400 font-pixel text-xs cursor-pointer"
              >
                <Heart className="w-4 h-4" />
                <span>ITEM</span>
              </button>
              <button
                onClick={() => engineRef.current?.battleCommand('MERCY')}
                className="pixel-button flex items-center justify-center gap-1.5 py-3 bg-slate-950 hover:bg-amber-950 border-2 border-amber-400 text-amber-400 font-pixel text-xs cursor-pointer"
              >
                <Hand className="w-4 h-4" />
                <span>MERCY</span>
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* NEARBY CONTEXT PROMPT + BOTTOM HOTBAR */}
      {hud && !hud.battle && !hud.cutscene?.active && (
        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none">
          {hud.drivingVehicle && (
            <div className="pointer-events-auto flex items-center gap-3 bg-slate-950/95 border-2 border-cyan-400 px-3.5 py-1.5 text-xs shadow-[0_4px_0_#000]">
              <span className="font-pixel text-[11px] text-cyan-300 uppercase">
                {hud.drivingVehicle.label}
              </span>
              <span className="font-mono-num font-bold text-white">
                {hud.drivingVehicle.speed} MPH
              </span>
              <button
                onClick={() => engineRef.current?.triggerVehicleBoost()}
                className={`px-2 py-0.5 font-pixel text-[10px] border cursor-pointer ${
                  hud.drivingVehicle.nitroActive
                    ? 'bg-cyan-400 border-white text-slate-950'
                    : hud.drivingVehicle.nitroCooldown > 0
                    ? 'bg-slate-800 border-slate-600 text-slate-400'
                    : 'bg-sky-600 hover:bg-sky-500 border-sky-300 text-white'
                }`}
              >
                {hud.drivingVehicle.nitroActive
                  ? 'NITRO!'
                  : hud.drivingVehicle.nitroCooldown > 0
                  ? `${hud.drivingVehicle.nitroCooldown}s`
                  : 'NITRO (SPACE)'}
              </button>
              <button
                onClick={() => engineRef.current?.honkOrActionVehicle()}
                className="px-2 py-0.5 font-pixel text-[10px] bg-amber-600 hover:bg-amber-500 border border-amber-300 text-white cursor-pointer"
              >
                {hud.drivingVehicle.kind === 'cruiser'
                  ? hud.drivingVehicle.sirenOn
                    ? 'SIREN ON (F)'
                    : 'SIREN (F)'
                  : 'HORN (F)'}
              </button>
              <button
                onClick={() => engineRef.current?.exitVehicle()}
                className="px-2 py-0.5 font-pixel text-[10px] bg-rose-700 hover:bg-rose-600 border border-rose-400 text-white cursor-pointer"
              >
                EXIT (E)
              </button>
            </div>
          )}

          {hud.nearbyTargets.length > 1 && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-xl px-2">
              {hud.nearbyTargets.map((t) => {
                const active = t.uid === hud.selectedTargetUid;
                return (
                  <button
                    key={t.uid}
                    onClick={() => {
                      if (!engineRef.current) return;
                      engineRef.current.interact(t.uid);
                      setHud(engineRef.current.getHUDSnapshot());
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-bold border-2 shadow cursor-pointer transition-colors ${
                      t.lockedColor
                        ? active
                          ? 'bg-rose-900 border-rose-300 text-white'
                          : 'bg-rose-950/90 border-rose-700 text-rose-200 hover:border-rose-400'
                        : active
                        ? 'bg-amber-500 border-amber-200 text-slate-950'
                        : 'bg-slate-900/92 border-slate-600 text-slate-200 hover:border-amber-400 hover:text-amber-200'
                    }`}
                    title={`Select & Use: ${t.label}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}

          {hud.nearbyPrompt && (
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                onClick={() => {
                  if (!engineRef.current) return;
                  engineRef.current.interact();
                  setHud(engineRef.current.getHUDSnapshot());
                }}
                className={`px-3.5 py-1.5 text-xs font-bold shadow-lg flex items-center gap-1.5 border-2 cursor-pointer transition-colors ${
                  hud.nearbyLockedColor
                    ? 'bg-rose-950/95 border-rose-400 text-rose-200 hover:bg-rose-900'
                    : 'bg-slate-950/92 border-amber-400 text-amber-300 hover:bg-slate-900'
                }`}
              >
                {hud.nearbyLockedColor && <Lock className="w-3.5 h-3.5 text-rose-400" />}
                <span>{hud.nearbyPrompt}</span>
              </button>
              {hud.nearbyTargets.length > 1 && (
                <button
                  onClick={() => {
                    if (!engineRef.current) return;
                    engineRef.current.cycleNearbyTarget(1);
                    setHud(engineRef.current.getHUDSnapshot());
                  }}
                  title="Switch nearby interactable (Tab)"
                  className="px-2.5 py-1.5 text-[10px] font-pixel bg-slate-900/95 hover:bg-slate-800 border-2 border-slate-500 text-slate-100 cursor-pointer shadow-lg"
                >
                  SWITCH ({hud.nearbyTargets.length})
                </button>
              )}
            </div>
          )}

          <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-950/92 border-2 border-slate-700 p-1.5 shadow-[0_5px_0_#000]">
            {hud.inventory.map((itemId, idx) => {
              const selected = hud.selectedSlot === idx;
              const def = itemId ? resolveItemDef(itemId, customMap?.customItems) : null;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (!engineRef.current) return;
                    if (engineRef.current.selectedSlot === idx) {
                      engineRef.current.useSelectedItem();
                    } else {
                      engineRef.current.selectedSlot = idx;
                    }
                    setHud(engineRef.current.getHUDSnapshot());
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (!engineRef.current) return;
                    if (engineRef.current.dropSelectedItem(idx)) {
                      setHud(engineRef.current.getHUDSnapshot());
                    }
                  }}
                  title={
                    def
                      ? `${def.name} — ${def.description} (Right-click or Q to Drop)`
                      : `Slot ${idx + 1}`
                  }
                  className={`relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center border-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-slate-800 border-amber-400'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span className="absolute top-0.5 left-1 text-[9px] font-mono-num text-slate-500">
                    {idx + 1}
                  </span>
                  {itemId && <ItemIcon itemId={itemId} size={26} customItems={customMap?.customItems} />}
                </button>
              );
            })}

            <button
              disabled={!hud.inventory[hud.selectedSlot]}
              onClick={() => {
                if (engineRef.current?.dropSelectedItem()) {
                  setHud(engineRef.current.getHUDSnapshot());
                }
              }}
              title="Drop Selected Item (Q)"
              className={`pixel-button h-11 sm:h-12 px-2.5 font-pixel text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 ${
                hud.inventory[hud.selectedSlot]
                  ? 'bg-slate-800 hover:bg-slate-700 border border-slate-500 text-slate-100 cursor-pointer'
                  : 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <ArrowDownToLine className="w-4 h-4" />
              <span className="hidden md:inline">DROP (Q)</span>
            </button>

            <button
              onClick={() => {
                if (engineRef.current) {
                  engineRef.current.paused = true;
                  setShowCraft(true);
                }
              }}
              className="pixel-button h-11 sm:h-12 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Hammer className="w-4 h-4" />
              <span className="hidden sm:inline">CRAFT (C)</span>
            </button>
          </div>
        </div>
      )}

      {/* MOBILE VIRTUAL TOUCH CONTROLS */}
      {touchMode && !hud?.gameOver && !hud?.cutscene?.active && (
        <>
          <div
            ref={joyBaseRef}
            onPointerDown={(e) => {
              joyPointerId.current = e.pointerId;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyPointerId.current === e.pointerId) {
                updateJoystick(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
            className="absolute bottom-20 left-4 z-30 w-28 h-28 rounded-full bg-slate-900/55 border-2 border-slate-500/60 flex items-center justify-center touch-none"
          >
            <div
              className="w-12 h-12 rounded-full bg-amber-400/85 border-2 border-white shadow-lg"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            />
          </div>

          {!hud?.battle && hud?.drivingVehicle ? (
            <div className="absolute bottom-20 right-4 z-30 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => engineRef.current?.triggerVehicleBoost()}
                className={`w-16 h-16 rounded-full border-2 text-[10px] font-pixel text-white flex flex-col items-center justify-center shadow-lg ${
                  hud.drivingVehicle.nitroActive
                    ? 'bg-cyan-400 border-white text-slate-950'
                    : hud.drivingVehicle.nitroCooldown > 0
                    ? 'bg-slate-800/90 border-slate-500 text-slate-300'
                    : 'bg-cyan-600/90 active:bg-cyan-500 border-cyan-300'
                }`}
              >
                <span>NITRO</span>
                {hud.drivingVehicle.nitroCooldown > 0 && (
                  <span className="text-[9px] font-mono-num">{hud.drivingVehicle.nitroCooldown}s</span>
                )}
              </button>
              <button
                onClick={() => engineRef.current?.honkOrActionVehicle()}
                className="w-16 h-16 rounded-full bg-amber-600/90 active:bg-amber-500 border-2 border-amber-300 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                {hud.drivingVehicle.kind === 'cruiser' ? 'SIREN' : 'HORN'}
              </button>
              <button
                onClick={() => engineRef.current?.exitVehicle()}
                className="col-span-2 h-12 rounded-full bg-rose-700/90 active:bg-rose-600 border-2 border-rose-300 text-[11px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                EXIT VEHICLE
              </button>
            </div>
          ) : !hud?.battle && (
            <div className="absolute bottom-20 right-4 z-30 grid grid-cols-2 gap-2.5">
              <button
                onPointerDown={() => {
                  if (engineRef.current) engineRef.current.sprinting = true;
                }}
                onPointerUp={() => {
                  if (engineRef.current) engineRef.current.sprinting = false;
                }}
                onPointerLeave={() => {
                  if (engineRef.current) engineRef.current.sprinting = false;
                }}
                className="w-14 h-14 rounded-full bg-sky-600/85 active:bg-sky-500 border-2 border-sky-300 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                RUN
              </button>
              <button
                onClick={() => engineRef.current?.interact()}
                className="w-14 h-14 rounded-full bg-emerald-600/90 active:bg-emerald-500 border-2 border-emerald-300 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                USE
              </button>
              <button
                onClick={() => {
                  if (engineRef.current) {
                    engineRef.current.paused = true;
                    setShowCraft(true);
                  }
                }}
                className="w-14 h-14 rounded-full bg-amber-600/90 active:bg-amber-500 border-2 border-amber-300 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                CRAFT
              </button>
              <button
                onClick={() => engineRef.current?.actionOrAttack()}
                className="w-14 h-14 rounded-full bg-rose-600/90 active:bg-rose-500 border-2 border-rose-300 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                DIG/HIT
              </button>
              <button
                onClick={() => {
                  if (engineRef.current?.dropSelectedItem()) {
                    setHud(engineRef.current.getHUDSnapshot());
                  }
                }}
                className="col-span-2 h-10 rounded-full bg-slate-800/90 active:bg-slate-700 border-2 border-slate-400 text-[10px] font-pixel text-white flex items-center justify-center shadow-lg"
              >
                DROP ITEM
              </button>
            </div>
          )}
        </>
      )}

      {/* CRAFTING MODAL */}
      {showCraft && hud && (
        <div className="absolute inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg pixel-panel p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-pixel text-base text-amber-400">WORKBENCH CRAFTING</h3>
                <p className="text-xs text-slate-400">
                  Intellect: {hud.intellect} · Need parts? Search Desks, work Tasks for Coins, or buy from Traders!
                </p>
              </div>
              <button onClick={closeAllModals} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 overflow-y-auto pr-1">
              {getRecipesForMap(customMap ?? MAPS[mapId]).map((rec) => {
                const res = resolveItemDef(rec.resultId, customMap?.customItems);
                if (!res) return null;
                const canInt = hud.intellect >= rec.requiredIntellect;
                const hasAll = rec.ingredients.every((ing) => {
                  const owned = hud.inventory.filter((id) => id === ing.itemId).length;
                  return owned >= ing.count;
                });
                const canCraft = canInt && hasAll;

                return (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-3 p-3 bg-slate-900 border border-slate-800"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                        <ItemIcon itemId={rec.resultId} size={26} customItems={customMap?.customItems} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{res.name}</div>
                        {res.customAction && res.customAction !== 'none' && (
                          <div className="text-[10px] text-amber-300 truncate">{res.description}</div>
                        )}
                        <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-2">
                          {rec.ingredients.map((ing) => {
                            const ingDef = resolveItemDef(ing.itemId, customMap?.customItems);
                            const owned = hud.inventory.filter((id) => id === ing.itemId).length;
                            const ok = owned >= ing.count;
                            return (
                              <span key={ing.itemId} className={ok ? 'text-emerald-400' : 'text-rose-400'}>
                                {ingDef?.name ?? ing.itemId} ({owned}/{ing.count})
                              </span>
                            );
                          })}
                          <span className={canInt ? 'text-sky-400' : 'text-rose-400'}>
                            · {rec.requiredIntellect} INT
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      disabled={!canCraft}
                      onClick={() => {
                        if (engineRef.current?.craftRecipe(rec.id)) {
                          setHud(engineRef.current.getHUDSnapshot());
                        }
                      }}
                      className={`pixel-button px-3 py-2 text-xs font-pixel shrink-0 cursor-pointer ${
                        canCraft
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      CRAFT
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DESK / CONTAINER SEARCH MODAL */}
      {openDesk && hud && (
        <div className="absolute inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md pixel-panel p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <PackageOpen className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-pixel text-sm text-white">{openDesk.label ?? 'Container'}</h3>
                  <div className="text-[10px] font-mono-num text-slate-400">
                    {openDesk.loot?.length ?? 0}/8 slots used
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {openDesk.loot && openDesk.loot.length > 0 && (
                  <button
                    onClick={handleTakeAllDesk}
                    className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Take All
                  </button>
                )}
                <button onClick={closeAllModals} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1">
              {!openDesk.loot || openDesk.loot.length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">Empty! Nothing left inside.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {openDesk.loot.map((itemId, idx) => {
                    const def = resolveItemDef(itemId, customMap?.customItems);
                    return (
                      <button
                        key={`${itemId}_${idx}`}
                        onClick={() => handleTakeDeskItem(idx)}
                        className="flex items-center gap-2.5 p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-left cursor-pointer"
                      >
                        <ItemIcon itemId={itemId} size={24} customItems={customMap?.customItems} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{def?.name ?? itemId}</div>
                          <div className="text-[10px] text-emerald-400">Tap to Take</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Stash Held Items into Container */}
              {hud.inventory.some(Boolean) && (
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="text-[11px] font-pixel text-sky-300">STASH HELD ITEM</div>
                  <div className="grid grid-cols-2 gap-2">
                    {hud.inventory.map((itemId, idx) => {
                      if (!itemId) return null;
                      const def = resolveItemDef(itemId, customMap?.customItems);
                      return (
                        <button
                          key={`stash_${idx}`}
                          onClick={() => handleStashItemInDesk(idx)}
                          className="flex items-center gap-2 p-2 bg-slate-950 hover:bg-slate-900 border border-slate-700 text-left cursor-pointer"
                        >
                          <ItemIcon itemId={itemId} size={20} customItems={customMap?.customItems} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-200 truncate">{def?.name ?? itemId}</div>
                            <div className="text-[10px] text-sky-400">Slot {idx + 1} · Stash</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INMATE / TRADER SHOP & COIN TASKS MODAL */}
      {openTrader && hud && (
        <div className="absolute inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md pixel-panel p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-pixel text-sm text-amber-400">{openTrader.name}</h3>
                <p className="text-xs text-slate-400">Your Cash: ${hud.money}</p>
              </div>
              <button onClick={closeAllModals} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1">
              {/* Bribe for Custom Distraction / Prison Riot */}
              <div className="p-3 bg-orange-950/55 border-2 border-orange-500/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-pixel text-orange-300">
                    <Megaphone className="w-4 h-4 shrink-0" />
                    <span>BRIBE TO DISTRACT GUARDS</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Tell {openTrader.name} exactly what to shout! Guards will rush over and brawl them while you slip past.
                </p>

                <input
                  type="text"
                  maxLength={48}
                  value={bribeLine}
                  onChange={(e) => setBribeLine(e.target.value)}
                  placeholder="Type custom distraction shout..."
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-orange-400"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[
                    'FIRE IN THE KITCHEN!',
                    'WARDEN DROPPED HIS KEYS!',
                    'FIGHT IN THE YARD!',
                    'PRISON BREAK ON THE ROOF!',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBribeLine(preset)}
                      className="px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {(() => {
                  const priceMul = engineRef.current?.getPriceMultiplier() ?? 1;
                  const cQuick = Math.round(15 * priceMul);
                  const cLoud = Math.round(25 * priceMul);
                  const cRiot = Math.round(45 * priceMul);
                  return (
                    <div className="grid grid-cols-3 gap-2 pt-0.5">
                      <button
                        disabled={hud.money < cQuick}
                        onClick={() => {
                          if (engineRef.current?.bribeFriendlyDistraction(openTrader.id, 'quick', bribeLine)) {
                            closeAllModals();
                          }
                        }}
                        className={`pixel-button py-2 px-2 text-center border text-[11px] font-bold cursor-pointer ${
                          hud.money >= cQuick
                            ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950'
                            : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <div>Diversion</div>
                        <div className="font-mono-num text-[10px]">${cQuick} · 9s</div>
                      </button>
                      <button
                        disabled={hud.money < cLoud}
                        onClick={() => {
                          if (engineRef.current?.bribeFriendlyDistraction(openTrader.id, 'loud', bribeLine)) {
                            closeAllModals();
                          }
                        }}
                        className={`pixel-button py-2 px-2 text-center border text-[11px] font-bold cursor-pointer ${
                          hud.money >= cLoud
                            ? 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-slate-950'
                            : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <div>Loud Brawl</div>
                        <div className="font-mono-num text-[10px]">${cLoud} · 16s</div>
                      </button>
                      <button
                        disabled={hud.money < cRiot}
                        onClick={() => {
                          if (engineRef.current?.bribeFriendlyDistraction(openTrader.id, 'riot', bribeLine)) {
                            closeAllModals();
                          }
                        }}
                        className={`pixel-button py-2 px-2 text-center border text-[11px] font-bold cursor-pointer ${
                          hud.money >= cRiot
                            ? 'bg-rose-500 hover:bg-rose-400 border-rose-300 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <div>Prison Riot</div>
                        <div className="font-mono-num text-[10px]">${cRiot} · -20% Heat</div>
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Coin Task Offer */}
              {openTrader.taskOffer && (
                <div className="p-3 bg-sky-950/70 border-2 border-sky-500 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-pixel text-sky-300">TASK FOR COINS</span>
                    <span className="font-mono-num text-xs font-bold text-amber-300">+${openTrader.taskOffer.rewardMoney}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{openTrader.taskOffer.title}</div>
                  <div className="text-xs text-slate-300">{openTrader.taskOffer.description}</div>
                  {hud.activeTask?.id === openTrader.taskOffer.id ? (
                    <div className="text-xs font-bold text-emerald-400">
                      Active ({hud.activeTask.progress}/{hud.activeTask.targetCount})
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        if (engineRef.current?.acceptTaskFromNPC(openTrader.id)) {
                          setHud(engineRef.current.getHUDSnapshot());
                        }
                      }}
                      className="pixel-button px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-pixel text-[11px] font-bold cursor-pointer"
                    >
                      ACCEPT TASK
                    </button>
                  )}
                </div>
              )}

              {/* Shop Offers */}
              {openTrader.tradeOffers && openTrader.tradeOffers.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                    <span>Trade Stash</span>
                    <span className="font-mono-num text-[11px] text-slate-300">
                      Slots: {hud.inventory.filter(Boolean).length}/{hud.inventory.length}
                    </span>
                  </div>
                  {tradeStatus && (
                    <div
                      className={`px-2.5 py-1.5 text-xs font-bold border ${
                        tradeStatus.ok
                          ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300'
                          : 'bg-rose-950/70 border-rose-500 text-rose-300'
                      }`}
                    >
                      {tradeStatus.text}
                    </div>
                  )}
                  {openTrader.tradeOffers.map((offer, idx) => {
                    const activeCustomItems = engineRef.current?.map.customItems ?? customMap?.customItems;
                    const def = resolveItemDef(offer.giveId, activeCustomItems);
                    const priceMul = engineRef.current?.getPriceMultiplier() ?? 1;
                    const displayCost = Math.round(offer.cost * priceMul);
                    const afford = hud.money >= displayCost;
                    const invFull = !def?.keyColor && hud.inventory.every((slot) => slot !== null);
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ItemIcon itemId={offer.giveId} size={24} customItems={activeCustomItems} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{def?.name ?? offer.giveId}</div>
                            <div className="text-[11px] text-slate-400 truncate">{def?.description}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (!engineRef.current) return;
                            if (!afford) {
                              setTradeStatus({ text: `Need $${displayCost} Coins! (Have $${hud.money})`, ok: false });
                              soundFX.playDoorLocked();
                              return;
                            }
                            if (engineRef.current.buyTradeOffer(openTrader.id, offer.giveId, offer.cost)) {
                              setTradeStatus({ text: `Bought ${def?.name ?? offer.giveId} (-$${displayCost})!`, ok: true });
                              setHud(engineRef.current.getHUDSnapshot());
                            } else if (invFull) {
                              setTradeStatus({ text: 'Inventory Full! Drop an item (Q) or craft first.', ok: false });
                              soundFX.playDoorLocked();
                            }
                          }}
                          className={`pixel-button px-3 py-1.5 text-xs font-mono-num font-bold shrink-0 cursor-pointer ${
                            !afford
                              ? 'bg-slate-800 text-slate-500'
                              : invFull
                              ? 'bg-amber-900/60 border border-amber-600 text-amber-300'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          }`}
                        >
                          {invFull && afford ? `FULL ($${displayCost})` : `$${displayCost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BREAKOUT PERKS SHOP MODAL */}
      {showPerks && hud && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-lg pixel-panel p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-pixel text-base text-purple-300">BREAKOUT PERKS (P)</h3>
                <p className="text-xs text-slate-400">
                  Spend Coins on permanent upgrades for this run · Cash: <span className="text-amber-300 font-bold">${hud.money}</span>
                </p>
              </div>
              <button onClick={closeAllModals} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 overflow-y-auto pr-1">
              {(
                [
                  {
                    key: 'silentBoots',
                    name: 'Silent Boots',
                    cost: 40,
                    desc: 'Reduces all stealth, camera, and breaching Heat gain by 40%.',
                  },
                  {
                    key: 'heavyKnuckles',
                    name: 'Heavy Knuckles',
                    cost: 45,
                    desc: 'Adds +10 melee damage to every strike against guards & wardens.',
                  },
                  {
                    key: 'utilityBelt',
                    name: 'Utility Belt',
                    cost: 55,
                    desc: 'Expands your inventory pockets from 6 slots to 8 slots (keys 1-8).',
                  },
                  {
                    key: 'camJammer',
                    name: 'Pocket Cam Jammer',
                    cost: 65,
                    desc: 'Cuts surveillance camera detection range by 50% automatically.',
                  },
                ] as const
              ).map((perk) => {
                const owned = hud.perks[perk.key];
                const priceMul = engineRef.current?.getPriceMultiplier() ?? 1;
                const displayCost = Math.round(perk.cost * priceMul);
                const afford = hud.money >= displayCost;
                return (
                  <div
                    key={perk.key}
                    className={`flex items-center justify-between gap-3 p-3 border ${
                      owned ? 'bg-purple-950/40 border-purple-500/70' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white">{perk.name}</div>
                      <div className="text-xs text-slate-400">{perk.desc}</div>
                    </div>
                    {owned ? (
                      <span className="px-3 py-1.5 bg-emerald-950 border border-emerald-500/60 text-emerald-300 font-pixel text-[10px] shrink-0">
                        ACTIVE
                      </span>
                    ) : (
                      <button
                        disabled={!afford}
                        onClick={() => {
                          if (engineRef.current?.buyPerk(perk.key, perk.cost)) {
                            setHud(engineRef.current.getHUDSnapshot());
                          }
                        }}
                        className={`pixel-button px-3 py-2 text-xs font-mono-num font-bold shrink-0 cursor-pointer ${
                          afford ? 'bg-purple-500 hover:bg-purple-400 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        ${displayCost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* NOTES & ESCAPE ROUTES JOURNAL MODAL */}
      {showJournal && hud && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-xl pixel-panel p-5 max-h-[86vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-pixel text-base text-amber-400">FACILITY DOSSIER &amp; SECRET NOTES</h3>
                <p className="text-xs text-slate-400">
                  {hud.mapName} · Global Notes Discovered: {collectedNotes.length}/{SECRET_NOTES.length}
                </p>
              </div>
              <button onClick={closeAllModals} className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="p-3 bg-slate-900 border border-slate-700 space-y-2">
                <div className="text-xs font-pixel text-emerald-400">ESCAPE ROUTES</div>
                <p className="text-xs text-slate-300">{(customMap ?? MAPS[mapId]).escapeObjective}</p>
                <div className="space-y-1 pt-1">
                  {(customMap ?? MAPS[mapId]).escapeRoutes.map((route, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-white">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{route}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-pixel text-amber-300">
                  SECRET NOTES IN THIS FACILITY ({getNotesForMap(mapId).filter((n) => collectedNotes.includes(n.id)).length}/{getNotesForMap(mapId).length})
                </div>
                {getNotesForMap(mapId).map((note) => {
                  const found = collectedNotes.includes(note.id);
                  return (
                    <div
                      key={note.id}
                      className={`p-3 border ${
                        found ? 'bg-slate-900 border-amber-500/70' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-xs font-bold ${found ? 'text-amber-300' : 'text-slate-500'}`}>
                          {found ? note.title : 'Undiscovered Secret Note'}
                        </span>
                        <span className="text-[10px] font-mono-num uppercase text-slate-400">
                          {note.category} · {found ? note.author : 'Locked'}
                        </span>
                      </div>
                      {found ? (
                        <>
                          <p className="text-xs text-slate-200 leading-relaxed">{note.content}</p>
                          <p className="text-[11px] text-sky-300 mt-1.5 font-semibold">Hint: {note.hint}</p>
                        </>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Look for glowing parchment scrolls inside this facility (check Blueprint Radar with M) to unlock +5 INT &amp; +$15!
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {showPause && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm pixel-panel p-6 space-y-4 text-center">
            <h3 className="font-pixel text-lg text-white">PAUSED</h3>
            <p className="text-xs text-slate-400">
              WASD / Arrows: Move · E: Interact / Doors / Bribe / Notes · F / Space: Dig, Cut &amp; Attack · Q: Drop Item · C: Craft · P: Perks · M: Radar · N: Notes · 1-8: Select
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={closeAllModals}
                className="pixel-button py-2.5 bg-emerald-500 text-slate-950 font-pixel text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>RESUME</span>
              </button>
              <button
                onClick={() => initEngine(mapId, false)}
                className="pixel-button py-2.5 bg-slate-800 border border-slate-600 text-white font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RESTART FACILITY</span>
              </button>
              {onReturnToEditor && (
                <button
                  onClick={onReturnToEditor}
                  className="pixel-button py-2.5 bg-amber-500 text-slate-950 font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>BACK TO EDITOR</span>
                </button>
              )}
              <button
                onClick={onExitToMenu}
                className="pixel-button py-2.5 bg-rose-600 text-white font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>MAIN MENU</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / BUSTED MODAL */}
      {hud?.gameOver && (
        <div className="absolute inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="w-full max-w-md pixel-panel p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-3">
              <div
                className={`font-pixel text-2xl ${
                  hud.gameOver === 'escaped' ? 'text-emerald-400' : 'text-rose-500'
                }`}
              >
                {hud.gameOver === 'escaped' ? 'ESCAPED!' : 'BUSTED!'}
              </div>
              {hud.gameOver === 'escaped' && hud.escapeRank && (
                <span className="px-2.5 py-1 bg-amber-400 text-slate-950 font-pixel text-sm border-2 border-white">
                  RANK {hud.escapeRank}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300">{hud.escapeMethod}</p>

            <div className="grid grid-cols-2 gap-2 text-left bg-slate-900 border border-slate-800 p-3 text-xs">
              <div>Days Elapsed: <span className="font-mono-num font-bold text-white">{hud.stats.daysElapsed}</span></div>
              <div>Items Crafted: <span className="font-mono-num font-bold text-white">{hud.stats.itemsCrafted}</span></div>
              <div>Tunnels / Walls: <span className="font-mono-num font-bold text-white">{hud.stats.tilesDug}</span></div>
              <div>Tasks Done: <span className="font-mono-num font-bold text-white">{hud.stats.tasksCompleted}</span></div>
              <div>Guards KO: <span className="font-mono-num font-bold text-white">{hud.stats.guardsKO}</span></div>
              <div>Notes Found: <span className="font-mono-num font-bold text-amber-300">{hud.stats.notesFound}</span></div>
            </div>

            {hud.gameOver === 'escaped' && (
              <button
                onClick={() => {
                  const eng = engineRef.current;
                  if (!eng) return;
                  const prevMethod = eng.escapeMethod;
                  eng.gameOver = null;
                  eng.playCutscene('escape', prevMethod, () => {
                    eng.gameOver = 'escaped';
                    eng.escapeMethod = prevMethod;
                    setHud(eng.getHUDSnapshot());
                  });
                  setHud(eng.getHUDSnapshot());
                }}
                className="pixel-button w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>REPLAY ESCAPE CUTSCENE</span>
              </button>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={() => initEngine(mapId, false)}
                className="pixel-button flex-1 py-3 bg-emerald-500 text-slate-950 font-pixel text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                PLAY AGAIN
              </button>
              {onReturnToEditor && (
                <button
                  onClick={onReturnToEditor}
                  className="pixel-button flex-1 py-3 bg-amber-500 text-slate-950 font-pixel text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  EDIT PRISON
                </button>
              )}
              <button
                onClick={onExitToMenu}
                className="pixel-button flex-1 py-3 bg-slate-800 border border-slate-600 text-white font-pixel text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
