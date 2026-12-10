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
import { getEscapeCutsceneClips, getIntroCutsceneClips } from './cutscenes';
import { MAPS } from './maps';

export const CUSTOM_CUTSCENES_STORAGE_KEY = 'escapists2_custom_cutscenes_v1';

export interface SavedCutsceneProject {
  id: string;
  title: string;
  kind: 'intro' | 'escape';
  theme: MapTheme;
  clips: CutsceneClip[];
  createdAt: number;
  updatedAt: number;
}

export interface ShotCatalogItem {
  id: CutsceneShotType;
  label: string;
  desc: string;
  supportsFullActors?: boolean;
}

export const SHOT_CATALOG: ShotCatalogItem[] = [
  { id: 'custom_stage', label: 'Custom Stage', desc: 'Full 2-actor choreography & drag positioning', supportsFullActors: true },
  { id: 'cell_lockup', label: 'Cell Lockup', desc: 'Behind iron bars while the Warden lectures' },
  { id: 'guard_patrol', label: 'Guard Patrol', desc: 'Sweeping guard while inmate hides behind crate' },
  { id: 'alarm_breach', label: 'Alarm Breach', desc: 'Flashing sirens as prisoner leaps through wall' },
  { id: 'tunnel_dig', label: 'Tunnel Dig', desc: 'Underground lantern cutaway with flying dirt clods' },
  { id: 'heist_vault', label: 'Laser Vault', desc: 'Crimson laser beams & armored vault door' },
  { id: 'riot_brawl', label: 'Riot Brawl', desc: 'Chaotic cartoon dust clouds & two-actor clash' },
  { id: 'boss_standoff', label: 'Boss Standoff', desc: 'Split-frame confrontation zoom showdown' },
  { id: 'chase_sprint', label: 'Guard Chase', desc: 'High-speed pursuit with dust trail & sirens' },
  { id: 'warden_shock', label: 'Warden Shock', desc: 'Comedic zoomed Warden panic next to escape hole' },
  { id: 'getaway_launch', label: 'Getaway Launch', desc: 'Theme vehicle/craft escaping the perimeter' },
  { id: 'freedom_horizon', label: 'Freedom Horizon', desc: 'Victory cruise into open freedom' },
];

export const EFFECT_OPTIONS: { id: CutsceneEffect; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'siren', label: 'Sirens' },
  { id: 'lightning', label: 'Lightning' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'shake', label: 'Cam Shake' },
  { id: 'rain', label: 'Storm Rain' },
  { id: 'embers', label: 'Fire Embers' },
  { id: 'glitch', label: 'Cyber Glitch' },
  { id: 'speedlines', label: 'Speed Lines' },
];

export const SOUND_CUE_OPTIONS: { id: CutsceneSoundCue; label: string }[] = [
  { id: 'none', label: 'Soft Blip' },
  { id: 'alarm', label: 'Siren Alarm' },
  { id: 'unlock', label: 'Lock Click' },
  { id: 'hit', label: 'Impact Hit' },
  { id: 'craft', label: 'Synth Chime' },
  { id: 'pickup', label: 'Item Pickup' },
  { id: 'blaster', label: 'Blaster Beam' },
  { id: 'victory', label: 'Victory Fanfare' },
];

export const SPEAKER_ROLE_OPTIONS: { id: CutsceneSpeaker; label: string }[] = [
  { id: 'inmate', label: 'Inmate' },
  { id: 'warden', label: 'Warden' },
  { id: 'guard', label: 'Guard' },
  { id: 'trader', label: 'Trader' },
  { id: 'sans', label: 'Sans' },
  { id: 'narrator', label: 'Narrator' },
];

export const ACTOR_ACTION_OPTIONS: { id: CutsceneActorAction; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'walk', label: 'Walk' },
  { id: 'run', label: 'Sprint' },
  { id: 'swing', label: 'Swing' },
  { id: 'jump', label: 'Jump' },
];

export const SPEAKER_COLORS: string[] = [
  '#fb923c',
  '#ef4444',
  '#38bdf8',
  '#34d399',
  '#facc15',
  '#c084fc',
  '#f43f5e',
  '#e2e8f0',
];

export const ACTOR_SHIRT_COLORS: string[] = [
  '#f97316',
  '#2563eb',
  '#1e293b',
  '#dc2626',
  '#10b981',
  '#7c3aed',
  '#eab308',
  '#ec4899',
];

export const HELD_ITEM_COLORS: { label: string; color: string | undefined }[] = [
  { label: 'None', color: undefined },
  { label: 'Gold Tool', color: '#facc15' },
  { label: 'Steel Baton', color: '#94a3b8' },
  { label: 'Neon Tech', color: '#22d3ee' },
  { label: 'Laser Blade', color: '#f43f5e' },
  { label: 'Emerald Key', color: '#34d399' },
];

export type CutsceneTemplateId =
  | 'classic_breakout'
  | 'cyber_heist'
  | 'boss_showdown'
  | 'prison_riot'
  | 'blank_stage';

export const CUTSCENE_TEMPLATE_META: {
  id: CutsceneTemplateId;
  title: string;
  subtitle: string;
  accent: string;
}[] = [
  {
    id: 'classic_breakout',
    title: 'Great Tunnel Breakout',
    subtitle: '5-clip jailbreak with tunnel digging, sirens, chase & getaway',
    accent: '#f59e0b',
  },
  {
    id: 'cyber_heist',
    title: 'Neon Vault Heist',
    subtitle: 'Laser vault infiltration, EMP glitch, standoff & hoverbike dash',
    accent: '#22d3ee',
  },
  {
    id: 'boss_showdown',
    title: 'Sancell Boss Showdown',
    subtitle: 'Bone crypt standoff with lightning, blasters & victory confetti',
    accent: '#38bdf8',
  },
  {
    id: 'prison_riot',
    title: 'Cellblock Chaos Riot',
    subtitle: 'Full yard riot brawl, storm rain, sirens & chopper lift-off',
    accent: '#ef4444',
  },
  {
    id: 'blank_stage',
    title: "Director's Custom Stage",
    subtitle: '2-clip choreographed actors ready for drag & dialogue edits',
    accent: '#34d399',
  },
];

export function cloneCutsceneClips(clips: CutsceneClip[]): CutsceneClip[] {
  return clips.map((c) => ({ ...c }));
}

export function createDefaultClip(shot: CutsceneShotType = 'custom_stage'): CutsceneClip {
  return {
    shot,
    title: shot === 'custom_stage' ? 'Custom Scene' : SHOT_CATALOG.find((s) => s.id === shot)?.label ?? 'New Scene',
    speaker: 'Inmate',
    speakerRole: 'inmate',
    speakerColor: '#fb923c',
    dialogue: 'Keep your head down—when the lights flicker, we make our move!',
    duration: 4.0,
    bubbleText: shot === 'custom_stage' ? 'READY!' : '',
    effect: 'none',
    soundCue: 'none',
    cameraZoom: 1,
    cameraPanX: 0,
    titleCard: false,
    actor1Role: 'inmate',
    actor1Shirt: '#f97316',
    actor1X: 0.32,
    actor1Action: 'idle',
    actor1Facing: 'right',
    actor1HeldColor: '#facc15',
    showActor2: true,
    actor2Role: 'guard',
    actor2Shirt: '#2563eb',
    actor2X: 0.68,
    actor2Action: 'idle',
    actor2Facing: 'left',
  };
}

export function createCutsceneFromTemplate(templateId: CutsceneTemplateId): CutsceneClip[] {
  switch (templateId) {
    case 'classic_breakout':
      return [
        {
          ...createDefaultClip('tunnel_dig'),
          title: 'Midnight Dig',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#fb923c',
          bubbleText: 'ALMOST THROUGH!',
          dialogue: 'Three nights of digging with a sharpened spoon... just one more chunk of bedrock!',
          duration: 3.8,
          effect: 'embers',
          soundCue: 'craft',
          titleCard: true,
        },
        {
          ...createDefaultClip('alarm_breach'),
          title: 'Perimeter Breach',
          speaker: 'PA System',
          speakerRole: 'narrator',
          speakerColor: '#ef4444',
          bubbleText: 'BREAKOUT!!',
          dialogue: 'WARNING: Unauthorized tunnel breach detected in Sector 4! All units converge!',
          duration: 3.6,
          effect: 'siren',
          soundCue: 'alarm',
          cameraZoom: 1.08,
        },
        {
          ...createDefaultClip('chase_sprint'),
          title: 'Searchlight Sprint',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#34d399',
          bubbleText: 'CATCH MY DUST!',
          dialogue: 'Out of the shaft and over the outer fence—too fast for your heavy boots, officers!',
          duration: 4.0,
          effect: 'speedlines',
          soundCue: 'hit',
        },
        {
          ...createDefaultClip('warden_shock'),
          title: 'Warden Meltdown',
          speaker: 'Warden Steele',
          speakerRole: 'warden',
          speakerColor: '#ef4444',
          bubbleText: 'IMPOSSIBLE!!',
          dialogue: 'A PLASTIC SPOON?! They broke through solid concrete with cafeteria cutlery?!',
          duration: 3.8,
          effect: 'shake',
          soundCue: 'alarm',
          cameraZoom: 1.15,
        },
        {
          ...createDefaultClip('freedom_horizon'),
          title: 'Free At Last',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#34d399',
          bubbleText: 'FREEDOM!',
          dialogue: 'Sirens fading in the distance. On to the next impossible prison!',
          duration: 4.2,
          effect: 'confetti',
          soundCue: 'victory',
          titleCard: true,
        },
      ];

    case 'cyber_heist':
      return [
        {
          ...createDefaultClip('heist_vault'),
          title: 'Laser Grid',
          speaker: 'Runner Zero',
          speakerRole: 'inmate',
          speakerColor: '#22d3ee',
          bubbleText: 'EMP ARMED',
          dialogue: 'Bypassing Neo-Tokyo laser sweepers... one pulse and the vault mag-locks drop.',
          duration: 4.0,
          effect: 'glitch',
          soundCue: 'unlock',
          actor1HeldColor: '#22d3ee',
          titleCard: true,
        },
        {
          ...createDefaultClip('boss_standoff'),
          title: 'Cyber Warden',
          speaker: 'Enforcer 88',
          speakerRole: 'warden',
          speakerColor: '#f43f5e',
          bubbleText: 'FREEZE!',
          dialogue: 'You think an EMP glitch can hide you from Omega optics? Hands on the deck!',
          duration: 3.8,
          effect: 'glitch',
          soundCue: 'blaster',
          actor1Shirt: '#0f172a',
          actor2Role: 'warden',
          cameraZoom: 1.12,
        },
        {
          ...createDefaultClip('getaway_launch'),
          title: 'Neon Hyperbike',
          speaker: 'Runner Zero',
          speakerRole: 'inmate',
          speakerColor: '#22d3ee',
          bubbleText: 'LATER!',
          dialogue: 'Vault cracked, keycards secured, and hyperbike roaring across the midnight skyline!',
          duration: 4.2,
          effect: 'speedlines',
          soundCue: 'victory',
          titleCard: true,
        },
      ];

    case 'boss_showdown':
      return [
        {
          ...createDefaultClip('cell_lockup'),
          title: 'Cold Judgement',
          speaker: 'Warden Sans',
          speakerRole: 'sans',
          speakerColor: '#38bdf8',
          bubbleText: 'heh.',
          dialogue: 'nice spoon you got there, pal. hope you saved room for a few thousand gaster blasters.',
          duration: 4.2,
          effect: 'lightning',
          soundCue: 'blaster',
          titleCard: true,
        },
        {
          ...createDefaultClip('boss_standoff'),
          title: 'Final Showdown',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#fb923c',
          bubbleText: 'YOUR MOVE!',
          dialogue: 'No shortcuts this time. Ready to dodge every blue bone in the underground!',
          duration: 4.0,
          effect: 'lightning',
          soundCue: 'blaster',
          actor2Role: 'sans',
          cameraZoom: 1.18,
        },
        {
          ...createDefaultClip('freedom_horizon'),
          title: 'Soul Liberated',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#34d399',
          bubbleText: 'GG!',
          dialogue: 'Cleared the crypt and outlasted the hardest boss behind bars!',
          duration: 4.2,
          effect: 'confetti',
          soundCue: 'victory',
        },
      ];

    case 'prison_riot':
      return [
        {
          ...createDefaultClip('custom_stage'),
          title: 'The Whispered Plan',
          speaker: 'Buddy',
          speakerRole: 'trader',
          speakerColor: '#facc15',
          bubbleText: 'ON THREE!',
          dialogue: 'When I kick the cafeteria tray, every inmate in Cellblock B rushes the gate!',
          duration: 3.8,
          actor1Role: 'inmate',
          actor1Shirt: '#f97316',
          actor1X: 0.34,
          actor1Action: 'walk',
          actor2Role: 'trader',
          actor2Shirt: '#eab308',
          actor2X: 0.62,
          actor2Action: 'idle',
          actor2Facing: 'left',
          soundCue: 'pickup',
          titleCard: true,
        },
        {
          ...createDefaultClip('riot_brawl'),
          title: 'All-Out Riot',
          speaker: 'PA System',
          speakerRole: 'narrator',
          speakerColor: '#ef4444',
          bubbleText: 'CODE RED!!',
          dialogue: 'CODE RED IN THE YARD! Guards overwhelmed—lockdown shutters jamming!',
          duration: 4.2,
          effect: 'siren',
          soundCue: 'hit',
          cameraZoom: 1.1,
        },
        {
          ...createDefaultClip('getaway_launch'),
          title: 'Chopper Extraction',
          speaker: 'You',
          speakerRole: 'inmate',
          speakerColor: '#34d399',
          bubbleText: 'ROLL OUT!',
          dialogue: 'Thank you for the distraction, boys—catching the rope ladder straight into the storm!',
          duration: 4.4,
          effect: 'rain',
          soundCue: 'victory',
          themeOverride: 'volcano',
        },
      ];

    case 'blank_stage':
    default:
      return [
        {
          ...createDefaultClip('custom_stage'),
          title: 'Opening Scene',
          speaker: 'Inmate',
          speakerRole: 'inmate',
          speakerColor: '#fb923c',
          bubbleText: 'LISTEN UP...',
          dialogue: 'Drag either character directly on the stage to block out your custom scene!',
          duration: 4.0,
          actor1Role: 'inmate',
          actor1Shirt: '#f97316',
          actor1X: 0.3,
          actor1Action: 'idle',
          actor1Facing: 'right',
          actor1HeldColor: '#facc15',
          showActor2: true,
          actor2Role: 'warden',
          actor2Shirt: '#1e293b',
          actor2X: 0.7,
          actor2Action: 'idle',
          actor2Facing: 'left',
          titleCard: true,
        },
        {
          ...createDefaultClip('custom_stage'),
          title: 'Dramatic Turn',
          speaker: 'Warden',
          speakerRole: 'warden',
          speakerColor: '#ef4444',
          bubbleText: 'STOP RIGHT THERE!',
          dialogue: 'Swap VFX, camera zoom, sound cues, or per-clip themes in the Inspector!',
          duration: 4.0,
          effect: 'siren',
          soundCue: 'alarm',
          cameraZoom: 1.12,
          actor1Role: 'inmate',
          actor1Shirt: '#f97316',
          actor1X: 0.24,
          actor1Action: 'run',
          actor1Facing: 'right',
          showActor2: true,
          actor2Role: 'warden',
          actor2Shirt: '#1e293b',
          actor2X: 0.64,
          actor2Action: 'swing',
          actor2Facing: 'right',
        },
      ];
  }
}

export function createStarterProject(templateId: CutsceneTemplateId = 'classic_breakout'): SavedCutsceneProject {
  const meta = CUTSCENE_TEMPLATE_META.find((t) => t.id === templateId) ?? CUTSCENE_TEMPLATE_META[0];
  const now = Date.now();
  const theme: MapTheme =
    templateId === 'cyber_heist'
      ? 'cyber'
      : templateId === 'boss_showdown'
      ? 'sancell'
      : templateId === 'prison_riot'
      ? 'inferno'
      : 'prison';
  return {
    id: `cut_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: meta.title,
    kind: templateId === 'classic_breakout' || templateId === 'cyber_heist' ? 'escape' : 'intro',
    theme,
    clips: createCutsceneFromTemplate(templateId),
    createdAt: now,
    updatedAt: now,
  };
}

export function createProjectFromOfficialMap(mapId: MapId, kind: 'intro' | 'escape'): SavedCutsceneProject {
  const mapDef = MAPS[mapId];
  const now = Date.now();
  const clips =
    kind === 'intro'
      ? getIntroCutsceneClips(mapId)
      : getEscapeCutsceneClips(mapId, mapDef.escapeRoutes[0] ?? 'Freedom!');
  return {
    id: `cut_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: `${mapDef.name} ${kind === 'intro' ? 'Intro' : 'Escape'} Remix`,
    kind,
    theme: mapDef.theme,
    clips: cloneCutsceneClips(clips),
    createdAt: now,
    updatedAt: now,
  };
}

export function loadSavedCutscenes(): SavedCutsceneProject[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CUTSCENES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedCutsceneProject[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p) => p && p.id && Array.isArray(p.clips) && p.clips.length > 0);
  } catch {
    return [];
  }
}

export function writeSavedCutscenes(list: SavedCutsceneProject[]): void {
  try {
    localStorage.setItem(CUSTOM_CUTSCENES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveCutsceneToStorage(project: SavedCutsceneProject, forceNewId = false): SavedCutsceneProject {
  const list = loadSavedCutscenes();
  const now = Date.now();
  const id =
    forceNewId || !project.id
      ? `cut_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
      : project.id;

  const clean: SavedCutsceneProject = {
    ...project,
    id,
    title: project.title.trim() || 'Untitled Movie',
    clips: cloneCutsceneClips(project.clips),
    updatedAt: now,
  };

  const idx = list.findIndex((item) => item.id === id);
  if (idx >= 0) {
    clean.createdAt = list[idx].createdAt;
    list[idx] = clean;
  } else {
    clean.createdAt = now;
    list.unshift(clean);
  }
  writeSavedCutscenes(list);
  return clean;
}

export function deleteCutsceneFromStorage(id: string): SavedCutsceneProject[] {
  const next = loadSavedCutscenes().filter((item) => item.id !== id);
  writeSavedCutscenes(next);
  return next;
}

export function duplicateCutsceneInStorage(id: string): SavedCutsceneProject | null {
  const list = loadSavedCutscenes();
  const found = list.find((item) => item.id === id);
  if (!found) return null;
  return saveCutsceneToStorage(
    {
      ...found,
      id: '',
      title: `${found.title} (Copy)`,
      clips: cloneCutsceneClips(found.clips),
    },
    true
  );
}

export function parseImportedCutsceneJson(text: string): SavedCutsceneProject | null {
  try {
    const parsed = JSON.parse(text) as Partial<SavedCutsceneProject>;
    if (!parsed || !Array.isArray(parsed.clips) || parsed.clips.length === 0) return null;
    const now = Date.now();
    return {
      id: `cut_imp_${now.toString(36)}`,
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : 'Imported Cutscene',
      kind: parsed.kind === 'escape' ? 'escape' : 'intro',
      theme: parsed.theme ?? 'prison',
      clips: cloneCutsceneClips(parsed.clips),
      createdAt: now,
      updatedAt: now,
    };
  } catch {
    return null;
  }
}
