import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MAP_ORDER, MAPS } from '../data/maps';
import { THEME_OPTIONS } from '../data/customPrisons';
import {
  ACTOR_ACTION_OPTIONS,
  ACTOR_SHIRT_COLORS,
  CUTSCENE_TEMPLATE_META,
  CutsceneTemplateId,
  EFFECT_OPTIONS,
  HELD_ITEM_COLORS,
  SavedCutsceneProject,
  SHOT_CATALOG,
  SOUND_CUE_OPTIONS,
  SPEAKER_COLORS,
  SPEAKER_ROLE_OPTIONS,
  cloneCutsceneClips,
  createDefaultClip,
  createProjectFromOfficialMap,
  createStarterProject,
  deleteCutsceneFromStorage,
  duplicateCutsceneInStorage,
  loadSavedCutscenes,
  parseImportedCutsceneJson,
  saveCutsceneToStorage,
} from '../data/customCutscenes';
import { GameEngine } from '../engine/gameEngine';
import { soundFX } from '../engine/sound';
import {
  CutsceneActorAction,
  CutsceneClip,
  CutsceneEffect,
  CutsceneShotType,
  CutsceneSoundCue,
  CutsceneSpeaker,
  MapId,
  MapTheme,
} from '../types/game';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Copy,
  Download,
  Film,
  FolderOpen,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Save,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface CutsceneEditorProps {
  initialProject?: SavedCutsceneProject;
  attachedModeLabel?: string;
  onAttachToPrison?: (project: SavedCutsceneProject) => void;
  onExit: () => void;
}

type StudioTab = 'scene' | 'script' | 'actors' | 'library';

function playCueAudio(cue?: CutsceneSoundCue) {
  if (!cue || cue === 'none') return;
  if (cue === 'alarm') soundFX.playAlarm();
  else if (cue === 'unlock') soundFX.playUnlock();
  else if (cue === 'hit') soundFX.playHit();
  else if (cue === 'craft') soundFX.playCraft();
  else if (cue === 'victory') soundFX.playVictory();
  else if (cue === 'blaster') soundFX.playBlaster();
  else soundFX.playPickup();
}

export function CutsceneEditor({
  initialProject,
  attachedModeLabel,
  onAttachToPrison,
  onExit,
}: CutsceneEditorProps) {
  const [project, setProject] = useState<SavedCutsceneProject>(() =>
    initialProject
      ? { ...initialProject, clips: cloneCutsceneClips(initialProject.clips) }
      : createStarterProject('classic_breakout')
  );
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<StudioTab>('scene');
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopClip, setLoopClip] = useState(false);
  const [scrubTime, setScrubTime] = useState(0);
  const [muted, setMuted] = useState(soundFX.muted);
  const [savedList, setSavedList] = useState<SavedCutsceneProject[]>(() => loadSavedCutscenes());
  const [remixMapId, setRemixMapId] = useState<MapId>('prison');
  const [remixKind, setRemixKind] = useState<'intro' | 'escape'>('escape');
  const [toast, setToast] = useState<string | null>(null);
  const [showCinema, setShowCinema] = useState(false);
  const [draggingActor, setDraggingActor] = useState<1 | 2 | null>(null);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cinemaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cinemaEngineRef = useRef<GameEngine | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Refs synced for smooth 60fps canvas loop without recreating engine
  const projectRef = useRef(project);
  projectRef.current = project;
  const selectedIdxRef = useRef(selectedIdx);
  selectedIdxRef.current = selectedIdx;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const loopClipRef = useRef(loopClip);
  loopClipRef.current = loopClip;
  const clipTimerRef = useRef(0);

  const activeClip = project.clips[selectedIdx] ?? project.clips[0];
  const totalDuration = useMemo(
    () => project.clips.reduce((sum, c) => sum + (c.duration || 1), 0),
    [project.clips]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateProject = useCallback((updater: (prev: SavedCutsceneProject) => SavedCutsceneProject) => {
    setProject((prev) => updater(prev));
  }, []);

  const updateActiveClip = useCallback(
    (patch: Partial<CutsceneClip>) => {
      const idx = selectedIdxRef.current;
      setProject((prev) => ({
        ...prev,
        clips: prev.clips.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
      }));
    },
    []
  );

  const selectClip = useCallback((idx: number, triggerSound = false) => {
    const clamped = Math.max(0, Math.min(projectRef.current.clips.length - 1, idx));
    setSelectedIdx(clamped);
    selectedIdxRef.current = clamped;
    clipTimerRef.current = 0;
    setScrubTime(0);
    if (triggerSound) {
      playCueAudio(projectRef.current.clips[clamped]?.soundCue);
    }
  }, []);

  // Live 60fps Studio Canvas Loop
  useEffect(() => {
    const canvas = stageCanvasRef.current;
    const container = stageContainerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const eng = new GameEngine('prison', false, undefined, [], undefined, false);
    eng.paused = true;

    const syncSize = () => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let rafId = 0;
    let lastNow = performance.now();
    let uiTick = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      syncSize();

      const curProj = projectRef.current;
      let curIdx = Math.max(0, Math.min(curProj.clips.length - 1, selectedIdxRef.current));
      const clip = curProj.clips[curIdx];

      if (isPlayingRef.current && clip) {
        clipTimerRef.current += dt;
        if (clipTimerRef.current >= clip.duration) {
          if (loopClipRef.current) {
            clipTimerRef.current = 0;
            playCueAudio(clip.soundCue);
          } else {
            const nextIdx = (curIdx + 1) % curProj.clips.length;
            curIdx = nextIdx;
            selectedIdxRef.current = nextIdx;
            clipTimerRef.current = 0;
            setSelectedIdx(nextIdx);
            playCueAudio(curProj.clips[nextIdx]?.soundCue);
          }
        }
      }

      uiTick += dt;
      if (uiTick >= 0.08) {
        uiTick = 0;
        setScrubTime(Number(clipTimerRef.current.toFixed(2)));
      }

      eng.update(dt);
      eng.previewCutsceneClip(curProj.clips, curIdx, clipTimerRef.current, {
        kind: curProj.kind,
        theme: curProj.theme,
        title: curProj.title,
      });
      eng.render(ctx, canvas.width, canvas.height);

      // Subtle interactive actor handles when dragging on Custom Stage
      const drawnClip = curProj.clips[curIdx];
      if (drawnClip?.shot === 'custom_stage') {
        const sceneAreaBottom = canvas.height - 132;
        const groundY = canvas.height * 0.55;
        if (groundY < sceneAreaBottom) {
          const drawHandle = (normX: number, label: string, color: string) => {
            const hx = canvas.width * normX;
            const hy = Math.min(sceneAreaBottom - 16, groundY + 34);
            ctx.save();
            ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
            ctx.fillRect(hx - 24, hy - 11, 48, 20);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(hx - 24, hy - 11, 48, 20);
            ctx.fillStyle = color;
            ctx.font = 'bold 10px JetBrains Mono, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(label, hx, hy + 3);
            ctx.restore();
          };
          drawHandle(drawnClip.actor1X ?? 0.32, 'DRAG P1', '#fb923c');
          if (drawnClip.showActor2 !== false) {
            drawHandle(drawnClip.actor2X ?? 0.68, 'DRAG P2', '#38bdf8');
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Fullscreen Cinema Player Effect
  useEffect(() => {
    if (!showCinema) {
      cinemaEngineRef.current = null;
      return;
    }
    const canvas = cinemaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const eng = new GameEngine('prison', false, undefined, [], undefined, false);
    eng.playCustomCutscene(
      project.clips,
      {
        kind: project.kind,
        theme: project.theme,
        title: project.title,
        startClipIndex: 0,
      },
      () => setShowCinema(false)
    );
    cinemaEngineRef.current = eng;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        setShowCinema(false);
      } else if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') {
        e.preventDefault();
        eng.advanceCutsceneClip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      eng.update(dt);
      eng.render(ctx, canvas.width, canvas.height);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      cinemaEngineRef.current = null;
    };
  }, [showCinema, project.clips, project.kind, project.theme, project.title]);

  // Drag-and-drop actors on Custom Stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeClip?.shot !== 'custom_stage') return;
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const normX = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
    const a1x = activeClip.actor1X ?? 0.32;
    const a2x = activeClip.actor2X ?? 0.68;
    const d1 = Math.abs(normX - a1x);
    const d2 = activeClip.showActor2 !== false ? Math.abs(normX - a2x) : Infinity;
    if (d1 > 0.16 && d2 > 0.16) return;
    const picked: 1 | 2 = d1 <= d2 ? 1 : 2;
    setDraggingActor(picked);
    canvas.setPointerCapture(e.pointerId);
    updateActiveClip(picked === 1 ? { actor1X: Number(normX.toFixed(2)) } : { actor2X: Number(normX.toFixed(2)) });
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingActor || activeClip?.shot !== 'custom_stage') return;
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const normX = Number(Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width)).toFixed(2));
    updateActiveClip(draggingActor === 1 ? { actor1X: normX } : { actor2X: normX });
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingActor) return;
    stageCanvasRef.current?.releasePointerCapture(e.pointerId);
    setDraggingActor(null);
  };

  // Filmstrip Actions
  const handleAddClip = (shot: CutsceneShotType = 'custom_stage') => {
    const newClip = createDefaultClip(shot);
    const insertAt = selectedIdx + 1;
    updateProject((prev) => {
      const next = [...prev.clips];
      next.splice(insertAt, 0, newClip);
      return { ...prev, clips: next };
    });
    setSelectedIdx(insertAt);
    selectedIdxRef.current = insertAt;
    clipTimerRef.current = 0;
    setScrubTime(0);
    showToast(`Added "${newClip.title}" clip`);
  };

  const handleDuplicateClip = (idx: number) => {
    const src = project.clips[idx];
    if (!src) return;
    const copy: CutsceneClip = { ...src, title: `${src.title} Copy` };
    updateProject((prev) => {
      const next = [...prev.clips];
      next.splice(idx + 1, 0, copy);
      return { ...prev, clips: next };
    });
    selectClip(idx + 1);
    showToast('Duplicated clip');
  };

  const handleDeleteClip = (idx: number) => {
    if (project.clips.length <= 1) {
      showToast('Cutscene needs at least 1 clip');
      return;
    }
    const nextLen = project.clips.length - 1;
    updateProject((prev) => ({
      ...prev,
      clips: prev.clips.filter((_, i) => i !== idx),
    }));
    const nextIdx = Math.min(idx, nextLen - 1);
    selectClip(nextIdx);
  };

  const handleMoveClip = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= project.clips.length) return;
    updateProject((prev) => {
      const next = [...prev.clips];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, clips: next };
    });
    selectClip(target);
  };

  // Save / Load / Export / Import
  const handleSave = (asNew = false) => {
    const saved = saveCutsceneToStorage(project, asNew);
    setProject(saved);
    setSavedList(loadSavedCutscenes());
    showToast(asNew ? `Saved as "${saved.title}"` : `Saved "${saved.title}"`);
    return saved;
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(project.title || 'cutscene').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Cutscene JSON');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedCutsceneJson(text);
      if (!imported) {
        showToast('Invalid Cutscene JSON file');
        return;
      }
      setProject(imported);
      selectClip(0);
      showToast(`Imported "${imported.title}"`);
    } catch {
      showToast('Failed to read JSON file');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoadTemplate = (templateId: CutsceneTemplateId) => {
    const fresh = createStarterProject(templateId);
    setProject(fresh);
    selectClip(0, true);
    showToast(`Loaded "${fresh.title}"`);
  };

  const handleRemixOfficial = () => {
    const remixed = createProjectFromOfficialMap(remixMapId, remixKind);
    setProject(remixed);
    selectClip(0, true);
    showToast(`Remixed ${remixed.title}`);
  };

  const toggleMute = () => {
    soundFX.muted = !soundFX.muted;
    setMuted(soundFX.muted);
  };

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    isPlayingRef.current = next;
    if (next) {
      playCueAudio(activeClip?.soundCue);
    }
  };

  const handleScrubChange = (val: number) => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    clipTimerRef.current = val;
    setScrubTime(val);
  };

  const supportsActors =
    activeClip &&
    (activeClip.shot === 'custom_stage' ||
      activeClip.shot === 'tunnel_dig' ||
      activeClip.shot === 'heist_vault' ||
      activeClip.shot === 'boss_standoff' ||
      activeClip.shot === 'riot_brawl');

  const TABS: { id: StudioTab; label: string; icon: typeof Clapperboard }[] = [
    { id: 'scene', label: 'Scene', icon: Sparkles },
    { id: 'script', label: 'Script', icon: MessageSquare },
    { id: 'actors', label: 'Actors', icon: Users },
    { id: 'library', label: 'Movies', icon: FolderOpen },
  ];

  return (
    <div className="h-dvh w-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col select-none">
      {/* TOP DIRECTOR HEADER */}
      <header className="min-h-12 shrink-0 bg-slate-900 border-b border-slate-800 px-2 sm:px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={onExit}
            className="min-h-[38px] px-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{attachedModeLabel ? 'Back' : 'Menu'}</span>
          </button>

          <div className="w-8 h-8 bg-sky-500 border border-sky-300 text-slate-950 flex items-center justify-center shrink-0">
            <Clapperboard className="w-4 h-4" />
          </div>

          <input
            type="text"
            value={project.title}
            maxLength={36}
            onChange={(e) => updateProject((p) => ({ ...p, title: e.target.value }))}
            aria-label="Cutscene Title"
            className="min-w-0 flex-1 max-w-xs px-2.5 py-1.5 bg-slate-950 border border-slate-700 focus:border-amber-400 outline-none font-pixel text-xs text-white"
          />

          <div className="hidden md:flex items-center border border-slate-700 bg-slate-950 shrink-0">
            {(['intro', 'escape'] as const).map((k) => (
              <button
                key={k}
                onClick={() => updateProject((p) => ({ ...p, kind: k }))}
                className={`px-2.5 py-1.5 text-[11px] font-bold uppercase cursor-pointer whitespace-nowrap ${
                  project.kind === k
                    ? k === 'intro'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={toggleMute}
            className="min-h-[38px] min-w-[38px] px-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={() => handleSave(false)}
            className="min-h-[38px] px-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>

          {onAttachToPrison && (
            <button
              onClick={() => {
                const saved = handleSave(false);
                onAttachToPrison(saved);
              }}
              className="min-h-[38px] px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Use in {attachedModeLabel ?? 'Prison'}</span>
            </button>
          )}

          <button
            onClick={() => setShowCinema(true)}
            className="min-h-[38px] px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Watch</span>
          </button>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT / TOP: STAGE PREVIEW + TRANSPORT + STORYBOARD FILMSTRIP */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-slate-950">
          {/* LIVE 2.5D STAGE */}
          <div
            ref={stageContainerRef}
            className="relative h-[36vh] min-h-[210px] lg:h-auto lg:flex-1 bg-slate-950 overflow-hidden border-b border-slate-800"
          >
            <canvas
              ref={stageCanvasRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className={`w-full h-full block touch-none ${
                activeClip?.shot === 'custom_stage' ? 'cursor-ew-resize' : 'cursor-default'
              }`}
            />

            {toast && (
              <div className="absolute top-16 right-3 z-20 bg-slate-900/95 border border-amber-400 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg pointer-events-none">
                {toast}
              </div>
            )}

            {activeClip?.shot === 'custom_stage' && (
              <div className="absolute top-16 left-3 pointer-events-none bg-slate-950/80 border border-slate-700 px-2 py-1 text-[10px] font-mono-num text-sky-300">
                Drag P1 / P2 horizontally on stage
              </div>
            )}
          </div>

          {/* TRANSPORT CONTROLS + SCRUBBER */}
          <div className="shrink-0 bg-slate-900 border-b border-slate-800 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => selectClip(Math.max(0, selectedIdx - 1), true)}
                className="min-h-[36px] min-w-[36px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                title="Previous Clip"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={togglePlay}
                className={`min-h-[36px] px-3 border font-pixel text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isPlaying
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-emerald-500 border-emerald-300 text-slate-950'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
              </button>

              <button
                onClick={() => selectClip((selectedIdx + 1) % project.clips.length, true)}
                className="min-h-[36px] min-w-[36px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                title="Next Clip"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => setLoopClip((v) => !v)}
                className={`min-h-[36px] px-2.5 border text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  loopClip
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
                title="Loop Selected Clip"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{loopClip ? 'Loop Clip' : 'All Clips'}</span>
              </button>
            </div>

            <div className="flex-1 min-w-[140px] flex items-center gap-2">
              <span className="text-[11px] font-mono-num text-amber-300 shrink-0">
                {scrubTime.toFixed(1)}s
              </span>
              <input
                type="range"
                min={0}
                max={activeClip?.duration ?? 4}
                step={0.05}
                value={Math.min(activeClip?.duration ?? 4, scrubTime)}
                onChange={(e) => handleScrubChange(Number(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
                aria-label="Clip Timeline Scrubber"
              />
              <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                {(activeClip?.duration ?? 4).toFixed(1)}s · Total {totalDuration.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* STORYBOARD FILMSTRIP */}
          <div className="shrink-0 bg-slate-950 border-b lg:border-b-0 border-slate-800 p-2 flex items-stretch gap-2 overflow-x-auto">
            {project.clips.map((clip, idx) => {
              const isSelected = idx === selectedIdx;
              const shotMeta = SHOT_CATALOG.find((s) => s.id === clip.shot);
              return (
                <div
                  key={`${idx}-${clip.shot}`}
                  onClick={() => selectClip(idx, false)}
                  className={`w-44 shrink-0 border-2 p-2 flex flex-col justify-between gap-1.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-slate-900 border-amber-400'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-num text-[10px] font-bold text-amber-300">
                      #{idx + 1} · {clip.duration.toFixed(1)}s
                    </span>
                    <span className="text-[10px] font-semibold truncate" style={{ color: clip.speakerColor }}>
                      {clip.speaker}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-white truncate">{clip.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {shotMeta?.label ?? clip.shot}
                      {clip.effect && clip.effect !== 'none' ? ` · ${clip.effect}` : ''}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800">
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveClip(idx, -1);
                        }}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Left"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveClip(idx, 1);
                        }}
                        disabled={idx === project.clips.length - 1}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Right"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateClip(idx);
                        }}
                        className="p-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                        title="Duplicate Clip"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClip(idx);
                        }}
                        className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                        title="Delete Clip"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              onClick={() => handleAddClip('custom_stage')}
              className="w-32 shrink-0 border-2 border-dashed border-amber-500/70 bg-slate-900/50 hover:bg-slate-900 p-2 flex flex-col items-center justify-center gap-1 text-amber-300 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span className="font-pixel text-[10px]">ADD CLIP</span>
            </button>
          </div>
        </div>

        {/* RIGHT / BOTTOM: DIRECTOR INSPECTOR */}
        <aside className="flex-1 lg:flex-none lg:w-96 flex flex-col bg-slate-900 lg:border-l border-slate-800 min-h-0">
          {/* 4 Studio Tabs */}
          <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-950 shrink-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2.5 flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] font-bold border-b-2 cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-amber-400 text-amber-300 bg-slate-900'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
            {/* SCENE TAB */}
            {activeTab === 'scene' && activeClip && (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                      Clip #{selectedIdx + 1} Camera Shot
                    </span>
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!activeClip.titleCard}
                        onChange={(e) => updateActiveClip({ titleCard: e.target.checked })}
                      />
                      <span>Title Card</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHOT_CATALOG.map((shot) => (
                      <button
                        key={shot.id}
                        onClick={() => updateActiveClip({ shot: shot.id })}
                        className={`p-2 text-left border cursor-pointer ${
                          activeClip.shot === shot.id
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="font-bold text-[11px] truncate">{shot.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{shot.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
                  <label className="space-y-1">
                    <span className="text-slate-400">Scene Title</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={activeClip.title}
                      onChange={(e) => updateActiveClip({ title: e.target.value })}
                      className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">
                      Duration ({activeClip.duration.toFixed(1)}s)
                    </span>
                    <input
                      type="range"
                      min={1.5}
                      max={10}
                      step={0.2}
                      value={activeClip.duration}
                      onChange={(e) => updateActiveClip({ duration: Number(e.target.value) })}
                      className="w-full accent-amber-400 mt-2"
                    />
                  </label>
                </div>

                {/* VFX & Sound */}
                <div className="border-t border-slate-800 pt-3 space-y-2.5">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
                      Special Effects (VFX)
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {EFFECT_OPTIONS.map((fx) => (
                        <button
                          key={fx.id}
                          onClick={() => updateActiveClip({ effect: fx.id })}
                          className={`py-1.5 px-1.5 text-[11px] font-semibold border cursor-pointer truncate ${
                            (activeClip.effect ?? 'none') === fx.id
                              ? 'bg-sky-500 border-sky-300 text-slate-950'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {fx.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-slate-400">Sound Cue</span>
                      <div className="flex gap-1">
                        <select
                          value={activeClip.soundCue ?? 'none'}
                          onChange={(e) => {
                            const cue = e.target.value as CutsceneSoundCue;
                            updateActiveClip({ soundCue: cue });
                            playCueAudio(cue);
                          }}
                          className="flex-1 px-2 py-1.5 bg-slate-950 border border-slate-700 text-white"
                        >
                          {SOUND_CUE_OPTIONS.map((cue) => (
                            <option key={cue.id} value={cue.id}>
                              {cue.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>

                    <label className="space-y-1">
                      <span className="text-slate-400">Clip Backdrop</span>
                      <select
                        value={activeClip.themeOverride ?? '__inherit__'}
                        onChange={(e) =>
                          updateActiveClip({
                            themeOverride:
                              e.target.value === '__inherit__'
                                ? undefined
                                : (e.target.value as MapTheme),
                          })
                        }
                        className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 text-white"
                      >
                        <option value="__inherit__">Project ({project.theme})</option>
                        {THEME_OPTIONS.map((th) => (
                          <option key={th.id} value={th.id}>
                            {th.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {/* Camera Controls */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                      Camera Zoom &amp; Pan
                    </span>
                    <button
                      onClick={() => updateActiveClip({ cameraZoom: 1, cameraPanX: 0 })}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-slate-400 font-mono-num">
                        Zoom {(activeClip.cameraZoom ?? 1).toFixed(2)}×
                      </span>
                      <input
                        type="range"
                        min={0.75}
                        max={1.65}
                        step={0.05}
                        value={activeClip.cameraZoom ?? 1}
                        onChange={(e) => updateActiveClip({ cameraZoom: Number(e.target.value) })}
                        className="w-full accent-emerald-400"
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="text-slate-400 font-mono-num">
                        Pan X {activeClip.cameraPanX ?? 0}px
                      </span>
                      <input
                        type="range"
                        min={-160}
                        max={160}
                        step={10}
                        value={activeClip.cameraPanX ?? 0}
                        onChange={(e) => updateActiveClip({ cameraPanX: Number(e.target.value) })}
                        className="w-full accent-emerald-400"
                      />
                    </label>
                  </div>
                </div>
              </>
            )}

            {/* SCRIPT TAB */}
            {activeTab === 'script' && activeClip && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-slate-400">Speaker Name</span>
                    <input
                      type="text"
                      maxLength={24}
                      value={activeClip.speaker}
                      onChange={(e) => updateActiveClip({ speaker: e.target.value })}
                      className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-slate-400">Portrait Character</span>
                    <select
                      value={activeClip.speakerRole}
                      onChange={(e) =>
                        updateActiveClip({ speakerRole: e.target.value as CutsceneSpeaker })
                      }
                      className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
                    >
                      {SPEAKER_ROLE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="space-y-1.5">
                  <span className="text-slate-400">Speaker Name &amp; Frame Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SPEAKER_COLORS.map((col) => (
                      <button
                        key={col}
                        onClick={() => updateActiveClip({ speakerColor: col })}
                        className={`w-7 h-7 border-2 cursor-pointer ${
                          activeClip.speakerColor === col ? 'border-white scale-110' : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: col }}
                        aria-label={`Color ${col}`}
                      />
                    ))}
                  </div>
                </div>

                <label className="block space-y-1 border-t border-slate-800 pt-3">
                  <span className="text-slate-400">Comic Speech Bubble (Floating Over Character)</span>
                  <input
                    type="text"
                    maxLength={22}
                    placeholder="e.g. BREAKOUT!! (blank = shot default)"
                    value={activeClip.bubbleText ?? ''}
                    onChange={(e) => updateActiveClip({ bubbleText: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-400">Subtitle Dialogue Script</span>
                  <textarea
                    rows={4}
                    maxLength={220}
                    value={activeClip.dialogue}
                    onChange={(e) => {
                      clipTimerRef.current = activeClip.duration;
                      updateActiveClip({ dialogue: e.target.value });
                    }}
                    className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white leading-relaxed"
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400">Quick Comic Bubble Chips</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['BREAKOUT!', 'WHAT?!', 'FREEZE!', 'heh.', 'SEEYA!', 'FREEDOM!', 'JACKPOT!'].map(
                      (phrase) => (
                        <button
                          key={phrase}
                          onClick={() => updateActiveClip({ bubbleText: phrase })}
                          className="px-2 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-amber-300 cursor-pointer"
                        >
                          {phrase}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ACTORS TAB */}
            {activeTab === 'actors' && activeClip && (
              <>
                {!supportsActors && (
                  <div className="p-3 bg-slate-950 border border-amber-500/60 space-y-2">
                    <div className="text-amber-200 font-semibold">
                      This preset shot uses fixed choreography.
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Switch this clip to <strong>Custom Stage</strong> to freely position, recolor, and animate both characters (and drag them directly on stage).
                    </p>
                    <button
                      onClick={() => updateActiveClip({ shot: 'custom_stage' })}
                      className="w-full min-h-[38px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer"
                    >
                      Switch Clip to Custom Stage
                    </button>
                  </div>
                )}

                {/* Actor 1 */}
                <div className="p-2.5 bg-slate-950 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">Actor 1 (Lead)</span>
                    <div className="flex border border-slate-700">
                      {(['left', 'right'] as const).map((dir) => (
                        <button
                          key={dir}
                          onClick={() => updateActiveClip({ actor1Facing: dir })}
                          className={`px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                            (activeClip.actor1Facing ?? 'right') === dir
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-400'
                          }`}
                        >
                          {dir}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-slate-400">Character</span>
                      <select
                        value={activeClip.actor1Role ?? 'inmate'}
                        onChange={(e) =>
                          updateActiveClip({ actor1Role: e.target.value as CutsceneSpeaker })
                        }
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                      >
                        {SPEAKER_ROLE_OPTIONS.filter((r) => r.id !== 'narrator').map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-400">Action</span>
                      <select
                        value={activeClip.actor1Action ?? 'idle'}
                        onChange={(e) =>
                          updateActiveClip({ actor1Action: e.target.value as CutsceneActorAction })
                        }
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                      >
                        {ACTOR_ACTION_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400">Outfit Color</span>
                    <div className="flex flex-wrap gap-1.5">
                      {ACTOR_SHIRT_COLORS.map((col) => (
                        <button
                          key={col}
                          onClick={() => updateActiveClip({ actor1Shirt: col })}
                          className={`w-6 h-6 border-2 cursor-pointer ${
                            (activeClip.actor1Shirt ?? '#f97316') === col
                              ? 'border-white scale-110'
                              : 'border-slate-700'
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-end">
                    <label className="space-y-1">
                      <span className="text-slate-400 font-mono-num">
                        Stage X ({Math.round((activeClip.actor1X ?? 0.32) * 100)}%)
                      </span>
                      <input
                        type="range"
                        min={0.08}
                        max={0.92}
                        step={0.02}
                        value={activeClip.actor1X ?? 0.32}
                        onChange={(e) => updateActiveClip({ actor1X: Number(e.target.value) })}
                        className="w-full accent-amber-400"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-400">Held Prop</span>
                      <select
                        value={activeClip.actor1HeldColor ?? ''}
                        onChange={(e) =>
                          updateActiveClip({
                            actor1HeldColor: e.target.value || undefined,
                          })
                        }
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                      >
                        {HELD_ITEM_COLORS.map((item) => (
                          <option key={item.label} value={item.color ?? ''}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {/* Actor 2 */}
                <div className="p-2.5 bg-slate-950 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 font-bold text-sky-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeClip.showActor2 !== false}
                        onChange={(e) => updateActiveClip({ showActor2: e.target.checked })}
                      />
                      <span>Actor 2 (Co-Star)</span>
                    </label>
                    {activeClip.showActor2 !== false && (
                      <div className="flex border border-slate-700">
                        {(['left', 'right'] as const).map((dir) => (
                          <button
                            key={dir}
                            onClick={() => updateActiveClip({ actor2Facing: dir })}
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                              (activeClip.actor2Facing ?? 'left') === dir
                                ? 'bg-sky-500 text-slate-950'
                                : 'text-slate-400'
                            }`}
                          >
                            {dir}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {activeClip.showActor2 !== false && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1">
                          <span className="text-slate-400">Character</span>
                          <select
                            value={activeClip.actor2Role ?? 'warden'}
                            onChange={(e) =>
                              updateActiveClip({ actor2Role: e.target.value as CutsceneSpeaker })
                            }
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                          >
                            {SPEAKER_ROLE_OPTIONS.filter((r) => r.id !== 'narrator').map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-400">Action</span>
                          <select
                            value={activeClip.actor2Action ?? 'idle'}
                            onChange={(e) =>
                              updateActiveClip({ actor2Action: e.target.value as CutsceneActorAction })
                            }
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                          >
                            {ACTOR_ACTION_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="space-y-1">
                        <span className="text-slate-400">Outfit Color</span>
                        <div className="flex flex-wrap gap-1.5">
                          {ACTOR_SHIRT_COLORS.map((col) => (
                            <button
                              key={col}
                              onClick={() => updateActiveClip({ actor2Shirt: col })}
                              className={`w-6 h-6 border-2 cursor-pointer ${
                                (activeClip.actor2Shirt ?? '#1e293b') === col
                                  ? 'border-white scale-110'
                                  : 'border-slate-700'
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 items-end">
                        <label className="space-y-1">
                          <span className="text-slate-400 font-mono-num">
                            Stage X ({Math.round((activeClip.actor2X ?? 0.68) * 100)}%)
                          </span>
                          <input
                            type="range"
                            min={0.08}
                            max={0.92}
                            step={0.02}
                            value={activeClip.actor2X ?? 0.68}
                            onChange={(e) => updateActiveClip({ actor2X: Number(e.target.value) })}
                            className="w-full accent-sky-400"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-slate-400">Held Prop</span>
                          <select
                            value={activeClip.actor2HeldColor ?? ''}
                            onChange={(e) =>
                              updateActiveClip({
                                actor2HeldColor: e.target.value || undefined,
                              })
                            }
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                          >
                            {HELD_ITEM_COLORS.map((item) => (
                              <option key={item.label} value={item.color ?? ''}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {/* LIBRARY / MOVIES TAB */}
            {activeTab === 'library' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-slate-400">Movie Type</span>
                    <div className="grid grid-cols-2 border border-slate-700 bg-slate-950">
                      {(['intro', 'escape'] as const).map((k) => (
                        <button
                          key={k}
                          onClick={() => updateProject((p) => ({ ...p, kind: k }))}
                          className={`py-2 text-xs font-bold uppercase cursor-pointer ${
                            project.kind === k
                              ? k === 'intro'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-emerald-500 text-slate-950'
                              : 'text-slate-400'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-400">Default Backdrop</span>
                    <select
                      value={project.theme}
                      onChange={(e) =>
                        updateProject((p) => ({ ...p, theme: e.target.value as MapTheme }))
                      }
                      className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                    >
                      {THEME_OPTIONS.map((th) => (
                        <option key={th.id} value={th.id}>
                          {th.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Save / JSON Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSave(false)}
                    className="min-h-[38px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Movie</span>
                  </button>
                  <button
                    onClick={() => handleSave(true)}
                    className="min-h-[38px] bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Save As New</span>
                  </button>
                  <button
                    onClick={handleExportJson}
                    className="min-h-[36px] bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    onClick={() => importInputRef.current?.click()}
                    className="min-h-[36px] bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import JSON</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>

                {/* Starter Templates */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                    Starter Movie Templates
                  </div>
                  <div className="space-y-1.5">
                    {CUTSCENE_TEMPLATE_META.map((tpl) => (
                      <button
                        key={tpl.id}
                        onClick={() => handleLoadTemplate(tpl.id)}
                        className="w-full p-2 text-left bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 cursor-pointer"
                      >
                        <div className="font-bold text-white" style={{ color: tpl.accent }}>
                          {tpl.title}
                        </div>
                        <div className="text-[11px] text-slate-400">{tpl.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Remix Official Facility Cutscene */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider">
                    Remix Official Facility Cutscene
                  </div>
                  <div className="flex gap-1.5">
                    <select
                      value={remixMapId}
                      onChange={(e) => setRemixMapId(e.target.value as MapId)}
                      className="flex-1 px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                    >
                      {MAP_ORDER.map((id) => (
                        <option key={id} value={id}>
                          {MAPS[id].name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={remixKind}
                      onChange={(e) => setRemixKind(e.target.value as 'intro' | 'escape')}
                      className="px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                    >
                      <option value="intro">Intro</option>
                      <option value="escape">Escape</option>
                    </select>
                    <button
                      onClick={handleRemixOfficial}
                      className="px-3 bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold cursor-pointer"
                    >
                      Load
                    </button>
                  </div>
                </div>

                {/* Local Saved Movies */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
                    Saved Cutscenes ({savedList.length})
                  </div>
                  {savedList.length === 0 ? (
                    <div className="p-3 bg-slate-950 border border-slate-800 text-slate-400">
                      No saved cutscenes yet. Click Save Movie to store this project locally (and attach it to custom prisons)!
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {savedList.map((rec) => (
                        <div
                          key={rec.id}
                          className={`p-2.5 border ${
                            rec.id === project.id
                              ? 'bg-slate-800/80 border-amber-400'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-white truncate">{rec.title}</span>
                            <span className="text-[10px] font-mono-num text-amber-300 uppercase shrink-0">
                              {rec.kind} · {rec.clips.length} clips
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <button
                              onClick={() => {
                                setProject({ ...rec, clips: cloneCutsceneClips(rec.clips) });
                                selectClip(0, true);
                                showToast(`Loaded "${rec.title}"`);
                              }}
                              className="py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => {
                                duplicateCutsceneInStorage(rec.id);
                                setSavedList(loadSavedCutscenes());
                                showToast(`Cloned "${rec.title}"`);
                              }}
                              className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                            >
                              Clone
                            </button>
                            <button
                              onClick={() => {
                                setSavedList(deleteCutsceneFromStorage(rec.id));
                                showToast(`Deleted "${rec.title}"`);
                              }}
                              className="py-1.5 bg-rose-900/70 hover:bg-rose-700 text-rose-100 font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* FULLSCREEN CINEMA PREVIEW OVERLAY */}
      {showCinema && (
        <div className="fixed inset-0 z-50 bg-slate-950 select-none">
          <canvas ref={cinemaCanvasRef} className="block w-full h-full" />
          <div className="absolute bottom-36 right-4 z-50 flex items-center gap-2">
            <button
              onClick={() => cinemaEngineRef.current?.advanceCutsceneClip()}
              className="pixel-button px-3.5 py-2 bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-xs font-pixel text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              NEXT CLIP
            </button>
            <button
              onClick={() => setShowCinema(false)}
              className="pixel-button px-3.5 py-2 bg-slate-900/95 hover:bg-slate-800 border-2 border-slate-600 text-xs font-pixel text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>EXIT PREVIEW</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
