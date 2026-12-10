import React, { useEffect, useRef, useState } from 'react';
import { loadSavedPrisons, parseImportedPrisonJson, SavedCustomPrison, savePrisonToStorage } from '../data/customPrisons';
import { MAP_ORDER, MAPS } from '../data/maps';
import { getNotesForMap, SECRET_NOTES } from '../data/notes';
import { DemoClipType, GameEngine } from '../engine/gameEngine';
import { GameMode, MapDefinition, MapId } from '../types/game';
import {
  Anchor,
  BookOpen,
  Box,
  Bus,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Clock,
  Cpu,
  Crown,
  Droplets,
  Film,
  Flame,
  Ghost,
  Grid3X3,
  Hammer,
  Landmark,
  Lock,
  Orbit,
  Pencil,
  Play,
  Plus,
  Rocket,
  ScrollText,
  Search,
  ShieldAlert,
  Ship,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Train,
  Trees,
  Tv,
  Upload,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { soundFX } from '../engine/sound';

interface ClipSpec {
  id: DemoClipType;
  mapId: MapId;
  title: string;
  caption: string;
}

const GAMEPLAY_CLIPS: ClipSpec[] = [
  {
    id: 'prison_dig',
    mapId: 'prison',
    title: 'Center Perks 2.0',
    caption: '3-Hit Tunnel Digging & Perimeter Stealth',
  },
  {
    id: 'train_sprint',
    mapId: 'train',
    title: 'Cougar Creek Express',
    caption: 'High-Speed Canyon Train Car & Vent Heist',
  },
  {
    id: 'airship_sky',
    mapId: 'airship',
    title: 'H.M.S. Zephyr',
    caption: 'Sky Fortress Gondola & Wing-Parachute Bail',
  },
  {
    id: 'space_breach',
    mapId: 'space',
    title: 'Orbital-9 Station',
    caption: 'Weak Bulkhead Breaching & EVA Escape Pods',
  },
  {
    id: 'volcano_heist',
    mapId: 'volcano',
    title: 'Caldera Labs',
    caption: 'Molten Magma Catwalks & Cooling Duct Vents',
  },
  {
    id: 'haunted_crypt',
    mapId: 'haunted',
    title: 'Ravencrest Asylum',
    caption: 'Lightning Manor, Crypt Digging & Occult Lore',
  },
  {
    id: 'cyber_laser',
    mapId: 'cyber',
    title: 'Neo-Tokyo Grid 88',
    caption: 'Optical Cameras, EMP Hacks & Neon Laser Vault',
  },
  {
    id: 'casino_heist',
    mapId: 'casino',
    title: 'Bellagio Vault',
    caption: 'High-Roller Vault Cameras & Getaway Limo Heist',
  },
  {
    id: 'moonbase_eva',
    mapId: 'moonbase',
    title: 'Titan-7 Bio-Dome',
    caption: 'Bioluminescent Alien Dome & Flying Saucer Escape',
  },
  {
    id: 'inferno_hell',
    mapId: 'inferno',
    title: 'Tartarus Block IX (HELL)',
    caption: 'Hair-Trigger Hellhounds, Double Seals & Malphas',
  },
  {
    id: 'sewer_crawl',
    mapId: 'sewer',
    title: 'Blackwater Sewer Pen',
    caption: 'Toxic Sludge Canals, Pipe Vents & Getaway Raft',
  },
  {
    id: 'timevault_warp',
    mapId: 'timevault',
    title: 'Chronos Paradox Vault',
    caption: 'Temporal Gears, Tesla Rods & Chrono-Skiff Escape',
  },
  {
    id: 'abyss_void',
    mapId: 'abyss',
    title: 'Azrael Void Citadel (Nightmare)',
    caption: 'Obsidian Breaches, 7 Guards & Null Warden Azrael',
  },
  {
    id: 'oblivion_site',
    mapId: 'oblivion',
    title: 'Omega Zero (Cataclysm)',
    caption: 'Triple-Sealed Dock, 6 Cameras & Lockdown Hunters',
  },
  {
    id: 'purgatory_omega',
    mapId: 'purgatory',
    title: 'Panopticon Omega (Impossible?)',
    caption: '$0 Start, 35% Heat Floor, 9 Executioners & Vane',
  },
  {
    id: 'boat_brawl',
    mapId: 'boat',
    title: 'H.M.S. Orca',
    caption: 'Ocean Freighter Deck & Lifeboat Breakout',
  },
  {
    id: 'micro_cruise',
    mapId: 'micro_vault',
    title: 'The Box (Micro-Max)',
    caption: 'Tiny 16×12 Ultra-Hard Puzzle Vault — Every Tile Counts',
  },
  {
    id: 'nano_torture',
    mapId: 'nano_cell',
    title: 'Solitary Pinbox (11×9)',
    caption: '99-Tile Micro-Nightmare · 2 Cams · Detector · 50% Lockdown',
  },
  {
    id: 'city300_ringroad',
    mapId: 'metro_city_300',
    title: 'Metro Ring-Road 300',
    caption: '300×300 City Grid & Giant 8-Lane Outer Beltway Highway Escape',
  },
  {
    id: 'frostspire_patrol',
    mapId: 'frostspire',
    title: 'Frostspire Citadel',
    caption: '77×83 Alpine Fortress, Chalice Courtyard & Highway Cars',
  },
  {
    id: 'truman_cruise',
    mapId: 'truman_town',
    title: 'Seahaven Dome (Secret)',
    caption: 'Truman-Style TV Studio Town — Steal Cars & Smash the Sky Wall',
  },
  {
    id: 'sancell_battle',
    mapId: 'sancell',
    title: 'SANCELL (Secret)',
    caption: '60fps Sans Bone Waves & Blaster Battles',
  },
];

type CategoryFilter = 'all' | 'facility' | 'transport' | 'extreme' | 'secret' | 'custom';

const MODE_OPTIONS: {
  id: GameMode;
  label: string;
  shortTag: string;
  summary: string;
  activeClass: string;
}[] = [
  {
    id: 'standard',
    label: 'Standard',
    shortTag: 'STD',
    summary: 'Baseline guard patrol speed, 85% lockdown threshold, and standard shop prices.',
    activeClass: 'bg-emerald-500 border-emerald-300 text-slate-950',
  },
  {
    id: 'hardcore',
    label: 'Hardcore',
    shortTag: 'HC',
    summary: '+20% guard speed · +35% HP · +40% DMG · Lockdown at 70% Heat · +25% prices · $40 bribes.',
    activeClass: 'bg-amber-500 border-amber-300 text-slate-950',
  },
  {
    id: 'nightmare',
    label: 'Nightmare',
    shortTag: 'NM',
    summary: '+34% guard speed · +75% HP/DMG · 25% Heat floor · Lockdown at 55% · No guard bribes · +45% prices.',
    activeClass: 'bg-orange-500 border-orange-300 text-slate-950',
  },
  {
    id: 'apocalypse',
    label: 'Apocalypse ∞',
    shortTag: 'APOC',
    summary: '+48% speed · 2.2x HP/DMG · 45% permanent Heat · Disguises pierced · Lockdown Hunters · $15 start · +75% prices.',
    activeClass: 'bg-rose-600 border-rose-300 text-white',
  },
];

interface MainMenuProps {
  escapedMaps: MapId[];
  bestRanks: Partial<Record<MapId, 'S' | 'A' | 'B' | 'C'>>;
  bestModes: Partial<Record<MapId, GameMode>>;
  gameMode: GameMode;
  onChangeGameMode: (mode: GameMode) => void;
  collectedNotes: string[];
  onStartMap: (mapId: MapId) => void;
  onStartCustomMap: (map: MapDefinition) => void;
  onOpenEditor: (map?: MapDefinition) => void;
  onOpenCutsceneEditor: () => void;
}

export function MainMenu({
  escapedMaps,
  bestRanks,
  bestModes,
  gameMode,
  onChangeGameMode,
  collectedNotes,
  onStartMap,
  onStartCustomMap,
  onOpenEditor,
  onOpenCutsceneEditor,
}: MainMenuProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [clipIdx, setClipIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState<MapId>('tutorial');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedPrisons, setSavedPrisons] = useState<SavedCustomPrison[]>(() => loadSavedPrisons());
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [muted, setMuted] = useState(soundFX.muted);
  const [loadingMap, setLoadingMap] = useState<MapId | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [theaterState, setTheaterState] = useState<{
    mapId: MapId;
    kind: 'intro' | 'escape';
    routeIndex: number;
  } | null>(null);
  const theaterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const theaterEngineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    if (!theaterState) {
      theaterEngineRef.current = null;
      return;
    }
    const canvas = theaterCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const eng = new GameEngine(theaterState.mapId, false, undefined, collectedNotes, undefined, false);
    const routes = MAPS[theaterState.mapId].escapeRoutes;
    const routeLabel = routes[theaterState.routeIndex] ?? routes[0] ?? 'Freedom!';
    eng.playCutscene(theaterState.kind, routeLabel, () => setTheaterState(null));
    theaterEngineRef.current = eng;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        setTheaterState(null);
      } else if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') {
        e.preventDefault();
        eng.advanceCutsceneClip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTime = performance.now();
    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      eng.update(dt);
      eng.render(ctx, canvas.width, canvas.height);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      theaterEngineRef.current = null;
    };
  }, [theaterState, collectedNotes]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClipIdx((prev) => (prev + 1) % GAMEPLAY_CLIPS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clip = GAMEPLAY_CLIPS[clipIdx];
    const engine = new GameEngine(clip.mapId, true, clip.id);

    let rafId = 0;
    let lastTime = performance.now();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      engine.update(dt);
      engine.render(ctx, canvas.width, canvas.height);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [clipIdx]);

  const handleLaunch = (mapId: MapId) => {
    setLoadingMap(mapId);
    setLoadProgress(12);
    soundFX.playCraft();

    const start = performance.now();
    const duration = 750;
    const step = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setLoadProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        onStartMap(mapId);
      }
    };
    requestAnimationFrame(step);
  };

  const toggleMute = () => {
    soundFX.muted = !soundFX.muted;
    setMuted(soundFX.muted);
  };

  const activeClip = GAMEPLAY_CLIPS[clipIdx];
  const mapDef = MAPS[selectedMap];
  const mapNotes = getNotesForMap(selectedMap);
  const mapNotesFound = mapNotes.filter((n) => collectedNotes.includes(n.id)).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMaps = MAP_ORDER.filter((id) => {
    const m = MAPS[id];
    const matchesCategory = categoryFilter === 'all' ? true : m.category === categoryFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      m.name.toLowerCase().includes(normalizedQuery) ||
      m.description.toLowerCase().includes(normalizedQuery) ||
      m.difficulty.toLowerCase().includes(normalizedQuery) ||
      m.escapeRoutes.some((r) => r.toLowerCase().includes(normalizedQuery))
    );
  });

  const filteredCustomPrisons = savedPrisons.filter((rec) =>
    !normalizedQuery
      ? true
      : rec.map.name.toLowerCase().includes(normalizedQuery) ||
        rec.map.theme.toLowerCase().includes(normalizedQuery)
  );

  const handleImportCustomJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedPrisonJson(String(reader.result ?? ''));
      if (!parsed) {
        setImportFeedback('Invalid prison JSON file');
        return;
      }
      const saved = savePrisonToStorage(parsed, true);
      setSavedPrisons(loadSavedPrisons());
      setCategoryFilter('custom');
      setImportFeedback(`Imported "${saved.map.name}" (${saved.map.width}×${saved.map.height})`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getMapIcon = (id: MapId) => {
    if (id === 'tutorial') return <BookOpen className="w-4 h-4 text-emerald-400" />;
    if (id === 'prison') return <ShieldAlert className="w-4 h-4 text-amber-400" />;
    if (id === 'train') return <Train className="w-4 h-4 text-orange-400" />;
    if (id === 'boat') return <Ship className="w-4 h-4 text-sky-400" />;
    if (id === 'bus') return <Bus className="w-4 h-4 text-yellow-400" />;
    if (id === 'airship') return <Wind className="w-4 h-4 text-sky-300" />;
    if (id === 'submarine') return <Anchor className="w-4 h-4 text-cyan-400" />;
    if (id === 'space') return <Rocket className="w-4 h-4 text-indigo-300" />;
    if (id === 'pyramid') return <Sun className="w-4 h-4 text-amber-300" />;
    if (id === 'volcano') return <Flame className="w-4 h-4 text-rose-400" />;
    if (id === 'snow') return <Snowflake className="w-4 h-4 text-sky-200" />;
    if (id === 'frostspire') return <Snowflake className="w-4 h-4 text-cyan-300" />;
    if (id === 'haunted') return <Ghost className="w-4 h-4 text-purple-400" />;
    if (id === 'cyber') return <Cpu className="w-4 h-4 text-cyan-300" />;
    if (id === 'jungle') return <Trees className="w-4 h-4 text-emerald-400" />;
    if (id === 'casino') return <Crown className="w-4 h-4 text-amber-400" />;
    if (id === 'museum') return <Landmark className="w-4 h-4 text-slate-200" />;
    if (id === 'moonbase') return <Orbit className="w-4 h-4 text-purple-300" />;
    if (id === 'inferno') return <Flame className="w-4 h-4 text-rose-500" />;
    if (id === 'sewer') return <Droplets className="w-4 h-4 text-emerald-400" />;
    if (id === 'timevault') return <Clock className="w-4 h-4 text-cyan-300" />;
    if (id === 'abyss') return <Orbit className="w-4 h-4 text-purple-400" />;
    if (id === 'oblivion') return <ShieldAlert className="w-4 h-4 text-cyan-400" />;
    if (id === 'purgatory') return <Skull className="w-4 h-4 text-rose-500" />;
    if (id === 'labyrinth_128') return <Grid3X3 className="w-4 h-4 text-sky-400" />;
    if (id === 'micro_vault') return <Box className="w-4 h-4 text-rose-400" />;
    if (id === 'nano_cell') return <Lock className="w-4 h-4 text-red-500" />;
    if (id === 'metro_city_300') return <Car className="w-4 h-4 text-yellow-400" />;
    if (id === 'truman_town') return <Tv className="w-4 h-4 text-sky-300" />;
    return <Skull className="w-4 h-4 text-cyan-300" />;
  };

  const getDifficultyColor = (diff: string) => {
    if (diff === 'Impossible?') return 'text-rose-500 font-bold';
    if (diff === 'Cataclysm') return 'text-cyan-400 font-bold';
    if (diff === 'Nightmare') return 'text-purple-400 font-bold';
    if (diff === 'Hell') return 'text-rose-400 font-bold';
    if (diff === 'Secret') return 'text-sky-300 font-bold';
    return 'text-sky-300';
  };

  const getLoadingLabel = (id: MapId) => {
    switch (id) {
      case 'sancell':
        return 'ENTERING SANCELL...';
      case 'truman_town':
        return 'TUNING INTO SEAHAVEN DOME...';
      case 'micro_vault':
        return 'SEALING THE MICRO-MAX BOX...';
      case 'nano_cell':
        return 'LOCKING SOLITARY PINBOX (11×9)...';
      case 'metro_city_300':
        return 'GENERATING 300×300 METRO RING-ROAD...';
      case 'frostspire':
        return 'ASCENDING TO FROSTSPIRE CITADEL...';
      case 'train':
        return 'BOARDING COUGAR EXPRESS...';
      case 'boat':
        return 'BOARDING H.M.S. ORCA...';
      case 'bus':
        return 'LOCKING IN CONVOY...';
      case 'airship':
        return 'ASCENDING TO H.M.S. ZEPHYR...';
      case 'submarine':
        return 'DIVING TO K-19 ABYSS...';
      case 'space':
        return 'DOCKING AT ORBITAL-9...';
      case 'pyramid':
        return 'ENTERING PHARAOH’S VAULT...';
      case 'volcano':
        return 'DESCENDING TO CALDERA LABS...';
      case 'snow':
        return 'BRAVING FROSTBITE GULAG...';
      case 'haunted':
        return 'ENTERING RAVENCREST ASYLUM...';
      case 'cyber':
        return 'JACKING INTO NEO-TOKYO GRID 88...';
      case 'jungle':
        return 'CLIMBING CANOPY STOCKADE...';
      case 'casino':
        return 'INFILTRATING BELLAGIO VAULT...';
      case 'museum':
        return 'SNEAKING INTO LOUVRE WING...';
      case 'moonbase':
        return 'LANDING ON TITAN-7 BIO-DOME...';
      case 'inferno':
        return 'DESCENDING INTO TARTARUS BLOCK IX...';
      case 'abyss':
        return 'ENTERING AZRAEL VOID CITADEL...';
      case 'oblivion':
        return 'INFILTRATING OMEGA ZERO BLACK-SITE...';
      case 'purgatory':
        return 'ENTERING THE PANOPTICON OMEGA...';
      case 'sewer':
        return 'DESCENDING INTO BLACKWATER SEWER...';
      case 'timevault':
        return 'ENTERING CHRONOS PARADOX VAULT...';
      case 'labyrinth_128':
        return 'ENTERING THE 128×128 GRAND LABYRINTH...';
      default:
        return 'LOADING FACILITY...';
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* LIVE 2.5D GAMEPLAY CLIP CANVAS */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Contrast Scrim for crisp legibility while preserving live 2.5D action */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/80 pointer-events-none" />

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col justify-between w-full h-full max-w-6xl mx-auto px-4 py-4 sm:px-8 sm:py-5 overflow-y-auto gap-4">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 border-2 border-slate-900 flex items-center justify-center shadow-[0_4px_0_#090d14]">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h1 className="font-pixel text-lg sm:text-2xl tracking-tight text-white drop-shadow-[0_3px_0_#000]">
                THE ESCAPISTS 2
              </h1>
              <p className="text-xs sm:text-sm text-amber-300 font-semibold tracking-wide font-mono-num">
                BREAKOUT PROTOCOL · {MAP_ORDER.length} FACILITIES · {SECRET_NOTES.length} SECRET NOTES
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenEditor()}
              className="pixel-button flex items-center gap-2 px-3 py-2 bg-amber-500 hover:bg-amber-400 border-2 border-amber-300 text-xs font-bold text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Hammer className="w-4 h-4" />
              <span>Prison Editor</span>
            </button>

            <button
              onClick={onOpenCutsceneEditor}
              className="pixel-button flex items-center gap-2 px-3 py-2 bg-sky-500 hover:bg-sky-400 border-2 border-sky-300 text-xs font-bold text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clapperboard className="w-4 h-4" />
              <span>Cutscene Studio</span>
            </button>

            <button
              onClick={() => setTheaterState({ mapId: selectedMap, kind: 'intro', routeIndex: 0 })}
              className="pixel-button flex items-center gap-2 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 border-2 border-sky-500/70 text-xs font-semibold text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-4 h-4" />
              <span className="hidden sm:inline">Cutscene Theater</span>
            </button>

            <button
              onClick={() => setShowArchive(true)}
              className="pixel-button flex items-center gap-2 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 border-2 border-amber-500/70 text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ScrollText className="w-4 h-4" />
              <span className="font-mono-num">
                Notes {collectedNotes.length}/{SECRET_NOTES.length}
              </span>
            </button>

            <button
              onClick={toggleMute}
              className="pixel-button flex items-center gap-2 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 border-2 border-slate-700 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              title="Toggle Sound"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span className="hidden sm:inline">{muted ? 'Muted' : 'Audio On'}</span>
            </button>
          </div>
        </header>

        {/* Center Hero + Live Clip Indicator */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            {/* Compact Live Clip Switcher */}
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-slate-950/90 border border-slate-700/80 p-1.5 backdrop-blur-sm max-w-full">
              <span className="px-2 text-[11px] font-mono-num font-bold text-rose-400 shrink-0">
                LIVE {clipIdx + 1}/{GAMEPLAY_CLIPS.length}
              </span>
              <button
                onClick={() => setClipIdx((prev) => (prev - 1 + GAMEPLAY_CLIPS.length) % GAMEPLAY_CLIPS.length)}
                className="min-h-[32px] min-w-[32px] bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                title="Previous Live Clip"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <select
                value={clipIdx}
                onChange={(e) => {
                  const nextIdx = Number(e.target.value);
                  setClipIdx(nextIdx);
                  const clipMap = GAMEPLAY_CLIPS[nextIdx]?.mapId;
                  if (clipMap) setSelectedMap(clipMap);
                }}
                className="min-h-[32px] px-2.5 bg-slate-900 border border-amber-500/60 text-xs font-semibold text-amber-300 max-w-[210px] sm:max-w-none cursor-pointer"
              >
                {GAMEPLAY_CLIPS.map((clip, i) => (
                  <option key={clip.id} value={i}>
                    {clip.title}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setClipIdx((prev) => (prev + 1) % GAMEPLAY_CLIPS.length)}
                className="min-h-[32px] min-w-[32px] bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                title="Next Live Clip"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950/85 border border-slate-800/90 p-4 sm:p-5 backdrop-blur-sm">
              <div className="text-xs font-semibold text-amber-400 mb-1 truncate">
                Previewing: {activeClip.title} — {activeClip.caption}
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                <h2 className="font-pixel text-xl sm:text-3xl text-white leading-snug">
                  {mapDef.name}
                </h2>
                <span className={`text-xs font-mono-num ${getDifficultyColor(mapDef.difficulty)}`}>
                  {mapDef.difficulty} · {mapDef.width}×{mapDef.height} · {mapNotesFound}/{mapNotes.length} Notes
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-3">
                {mapDef.description}
              </p>

              <div className="text-xs text-emerald-300 bg-slate-900/90 border border-slate-800 px-3 py-2 mb-3 flex flex-wrap items-center justify-between gap-2">
                <span>Routes: {mapDef.escapeRoutes.join('  /  ')}</span>
                {(mapDef.vehicles?.length ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-sky-300 font-bold shrink-0">
                    <Car className="w-3.5 h-3.5" />
                    {mapDef.vehicles!.length} Drivable Cars
                  </span>
                )}
              </div>

              {/* Difficulty Mode Selector */}
              <div className="mb-3 space-y-1.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {MODE_OPTIONS.map((opt) => {
                    const active = gameMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => onChangeGameMode(opt.id)}
                        className={`min-h-[34px] px-2 border text-[11px] font-bold cursor-pointer transition-colors ${
                          active
                            ? opt.activeClass
                            : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="text-[11px] text-slate-400">
                  {MODE_OPTIONS.find((o) => o.id === gameMode)?.summary}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => handleLaunch(selectedMap)}
                  className="pixel-button flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{selectedMap === 'tutorial' ? 'START TUTORIAL' : 'PLAY FACILITY'}</span>
                </button>

                <button
                  onClick={() => setTheaterState({ mapId: selectedMap, kind: 'intro', routeIndex: 0 })}
                  className="pixel-button flex items-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="w-4 h-4" />
                  <span>WATCH CUTSCENES</span>
                </button>

                {selectedMap !== 'tutorial' && (
                  <button
                    onClick={() => handleLaunch('tutorial')}
                    className="pixel-button flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 text-slate-100 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    <span>Play Tutorial</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Escaped Progress Summary */}
          <div className="bg-slate-950/85 border border-slate-800 p-4 backdrop-blur-sm lg:w-72 shrink-0 space-y-2.5">
            <div>
              <div className="text-xs font-semibold text-slate-400">Breakout Record</div>
              <div className="flex items-baseline justify-between">
                <span className="font-pixel text-2xl text-white font-mono-num">
                  {escapedMaps.length}/{MAP_ORDER.length}
                </span>
                <span className="text-xs text-emerald-400 font-semibold">Facilities Cleared</span>
              </div>
            </div>
            <div className="border-t border-slate-800 pt-2">
              <div className="flex items-baseline justify-between">
                <span className="font-pixel text-lg text-amber-300 font-mono-num">
                  {collectedNotes.length}/{SECRET_NOTES.length}
                </span>
                <span className="text-xs text-amber-400 font-semibold">Secret Notes</span>
              </div>
            </div>
            <div className="text-xs text-slate-400 space-y-1 border-t border-slate-800 pt-2">
              <div>• Crowbar Air Vents &amp; Lockpicks</div>
              <div>• Weak Walls, Fences &amp; 3-Hit Digging</div>
              <div>• Blueprint Radar (M) &amp; Notes (N)</div>
            </div>
          </div>
        </div>

        {/* Bottom Facility & Secret Map Selector */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${MAP_ORDER.length})` },
                  { id: 'facility', label: 'Facilities' },
                  { id: 'transport', label: 'Transport' },
                  { id: 'extreme', label: 'Extreme' },
                  { id: 'secret', label: 'Secret' },
                  { id: 'custom', label: `Custom (${savedPrisons.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-950/85 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search prisons or routes..."
                  className="w-full min-h-[36px] pl-8 pr-7 py-1.5 bg-slate-950/90 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    title="Clear Search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <span className="hidden md:inline text-[11px] text-slate-400 whitespace-nowrap">
                {categoryFilter === 'custom'
                  ? 'Custom blueprints & JSON'
                  : `${filteredMaps.length} shown · Double-click to play`}
              </span>
            </div>
          </div>

          {importFeedback && (
            <div className="px-3 py-2 bg-emerald-950/85 border border-emerald-500/70 text-xs text-emerald-200 flex items-center justify-between">
              <span>{importFeedback}</span>
              <button onClick={() => setImportFeedback(null)} className="text-emerald-300 hover:text-white cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {categoryFilter === 'custom' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <button
                onClick={() => onOpenEditor()}
                className="text-left p-3.5 border-2 border-dashed border-amber-400/70 bg-slate-950/85 hover:bg-slate-900 flex items-center gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-pixel text-xs text-amber-300">BUILD NEW PRISON</div>
                  <div className="text-[11px] text-slate-400">Open full 2.5D editor &amp; templates</div>
                </div>
              </button>

              <label className="text-left p-3.5 border-2 border-dashed border-sky-400/70 bg-slate-950/85 hover:bg-slate-900 flex items-center gap-3 cursor-pointer">
                <div className="w-10 h-10 bg-sky-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-pixel text-xs text-sky-300">IMPORT JSON MAP</div>
                  <div className="text-[11px] text-slate-400">Load .json prison into custom list</div>
                </div>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportCustomJson}
                  className="hidden"
                />
              </label>

              {filteredCustomPrisons.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 border-2 border-slate-700 bg-slate-950/90 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel text-xs text-white truncate">{rec.map.name}</span>
                      <span className="text-[10px] font-mono-num text-amber-300 shrink-0">
                        {rec.map.width}×{rec.map.height}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {rec.map.theme} · {rec.map.npcs.length} NPCs · {rec.map.vehicles?.length ?? 0} cars
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onStartCustomMap(rec.map)}
                      className="flex-1 min-h-[38px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play</span>
                    </button>
                    <button
                      onClick={() => onOpenEditor(rec.map)}
                      className="flex-1 min-h-[38px] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMaps.length === 0 ? (
            <div className="p-4 bg-slate-950/90 border border-slate-800 text-xs text-slate-400 text-center">
              No facilities match &ldquo;{searchQuery}&rdquo;. Try clearing the search filter.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {filteredMaps.map((id) => {
                const m = MAPS[id];
                const isSelected = selectedMap === id;
                const cleared = escapedMaps.includes(id);
                const nList = getNotesForMap(id);
                const nFound = nList.filter((n) => collectedNotes.includes(n.id)).length;
                const carCount = m.vehicles?.length ?? 0;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setSelectedMap(id);
                      const matchingClip = GAMEPLAY_CLIPS.findIndex((c) => c.mapId === id);
                      if (matchingClip !== -1) setClipIdx(matchingClip);
                    }}
                    onDoubleClick={() => handleLaunch(id)}
                    className={`text-left p-3 border-2 transition-transform cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-amber-400 -translate-y-0.5 shadow-[0_5px_0_#000]'
                        : 'bg-slate-950/85 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1">
                        {getMapIcon(id)}
                        {carCount > 0 && <Car className="w-3 h-3 text-sky-400" />}
                      </div>
                      <span className={`text-[10px] font-bold ${getDifficultyColor(m.difficulty)}`}>
                        {m.difficulty}
                      </span>
                    </div>
                    <div className="font-pixel text-xs text-white truncate mb-0.5">{m.name}</div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="truncate font-mono-num">
                        {m.width}×{m.height} · {nFound}/{nList.length} notes
                      </span>
                      {cleared && (
                        <span className="flex items-center gap-1 shrink-0">
                          {bestModes[id] && bestModes[id] !== 'standard' && (
                            <span
                              className={`text-[9px] font-mono-num font-bold ${
                                bestModes[id] === 'apocalypse'
                                  ? 'text-rose-400'
                                  : bestModes[id] === 'nightmare'
                                  ? 'text-orange-400'
                                  : 'text-amber-400'
                              }`}
                            >
                              {MODE_OPTIONS.find((opt) => opt.id === bestModes[id])?.shortTag}
                            </span>
                          )}
                          {bestRanks[id] && (
                            <span className="text-[10px] font-pixel text-amber-300">{bestRanks[id]}</span>
                          )}
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* SECRET NOTES ARCHIVE MODAL */}
      {showArchive && (
        <div className="absolute inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl pixel-panel p-5 max-h-[86vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="font-pixel text-base text-amber-400">SECRET NOTES ARCHIVE</h3>
                <p className="text-xs text-slate-400">
                  Collected {collectedNotes.length} of {SECRET_NOTES.length} hidden blueprints &amp; lore scrolls across {MAP_ORDER.length} facilities
                </p>
              </div>
              <button
                onClick={() => setShowArchive(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1">
              {MAP_ORDER.map((id) => {
                const notes = getNotesForMap(id);
                if (notes.length === 0) return null;
                return (
                  <div key={id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-sky-300 border-b border-slate-800 pb-1">
                      <span>{MAPS[id].name}</span>
                      <span className="font-mono-num text-slate-400">
                        {notes.filter((n) => collectedNotes.includes(n.id)).length}/{notes.length}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {notes.map((note) => {
                        const found = collectedNotes.includes(note.id);
                        return (
                          <div
                            key={note.id}
                            className={`p-3 border ${
                              found ? 'bg-slate-900 border-amber-500/60' : 'bg-slate-950 border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className={`text-xs font-bold truncate ${found ? 'text-amber-300' : 'text-slate-500'}`}>
                                {found ? note.title : 'Locked Note'}
                              </span>
                              {!found && <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                            </div>
                            {found ? (
                              <>
                                <p className="text-[11px] text-slate-300 leading-snug">{note.content}</p>
                                <p className="text-[10px] text-sky-400 mt-1 font-semibold">Tip: {note.hint}</p>
                              </>
                            ) : (
                              <p className="text-[11px] text-slate-500">
                                Search {MAPS[id].name} for glowing parchment notes.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CUTSCENE THEATER FULLSCREEN VIEWER */}
      {theaterState && (
        <div className="fixed inset-0 z-50 bg-slate-950 select-none">
          <canvas ref={theaterCanvasRef} className="block w-full h-full" />

          <div className="absolute bottom-36 left-4 right-4 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-slate-950/90 border border-slate-700 p-1.5">
              <button
                onClick={() =>
                  setTheaterState((prev) => (prev ? { ...prev, kind: 'intro' } : null))
                }
                className={`px-3 py-1.5 text-xs font-pixel whitespace-nowrap shrink-0 cursor-pointer ${
                  theaterState.kind === 'intro'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                INTRO (3 CLIPS)
              </button>
              <button
                onClick={() =>
                  setTheaterState((prev) => (prev ? { ...prev, kind: 'escape' } : null))
                }
                className={`px-3 py-1.5 text-xs font-pixel whitespace-nowrap shrink-0 cursor-pointer ${
                  theaterState.kind === 'escape'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                ESCAPE (5 CLIPS)
              </button>

              {theaterState.kind === 'escape' &&
                MAPS[theaterState.mapId].escapeRoutes.length > 1 &&
                MAPS[theaterState.mapId].escapeRoutes.map((route, rIdx) => (
                  <button
                    key={route}
                    onClick={() =>
                      setTheaterState((prev) => (prev ? { ...prev, routeIndex: rIdx } : null))
                    }
                    className={`px-2.5 py-1.5 text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                      theaterState.routeIndex === rIdx
                        ? 'bg-sky-500 border-sky-300 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {route}
                  </button>
                ))}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={() => theaterEngineRef.current?.advanceCutsceneClip()}
                className="pixel-button px-3.5 py-2 bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-xs font-pixel text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
              >
                NEXT CLIP
              </button>
              <button
                onClick={() => setTheaterState(null)}
                className="pixel-button px-3.5 py-2 bg-slate-900/95 hover:bg-slate-800 border-2 border-slate-600 text-xs font-pixel text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>CLOSE</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANIMATED LOAD-IN OVERLAY */}
      {loadingMap && (
        <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-md pixel-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-sm text-amber-400">
                {getLoadingLabel(loadingMap)}
              </span>
              <span className="font-mono-num text-xs text-slate-300">{loadProgress}%</span>
            </div>
            <div className="w-full h-4 bg-slate-900 border border-slate-700 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-75"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400">
              {MAPS[loadingMap].escapeObjective}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
