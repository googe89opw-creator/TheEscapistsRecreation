import { getRecipesForMap, resolveItemDef } from '../data/customPrisons';
import { ITEMS } from '../data/items';
import { getEscapeCutsceneClips, getIntroCutsceneClips } from '../data/cutscenes';
import { MAPS, TUTORIAL_STEPS } from '../data/maps';
import { NOTES_BY_ID } from '../data/notes';
import {
  BattleBone,
  BattleState,
  CraftingRecipe,
  CutsceneActorAction,
  CutsceneClip,
  CutsceneSpeaker,
  CutsceneState,
  DigTileState,
  DoorData,
  DroppedItem,
  GameMode,
  HUDStateSnapshot,
  InmateTask,
  ItemDef,
  KeyColor,
  MapDefinition,
  MapId,
  MapTheme,
  NearbyInteractTarget,
  NPCEntity,
  PropData,
  ScheduleSlot,
  SecretNote,
  VehicleEntity,
} from '../types/game';
import { soundFX } from './sound';
import {
  bakeFloorCanvas,
  drawAnimatedEnvironment,
  drawCharacter25D,
  drawDigTile,
  drawDoor25D,
  drawFloorTile,
  drawProp25D,
  drawVehicle25D,
  drawWall25D,
  isWallTile,
  TILE_SIZE,
} from './sprites';

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

export type DemoClipType =
  | 'prison_dig'
  | 'train_sprint'
  | 'boat_brawl'
  | 'airship_sky'
  | 'space_breach'
  | 'volcano_heist'
  | 'haunted_crypt'
  | 'cyber_laser'
  | 'casino_heist'
  | 'moonbase_eva'
  | 'inferno_hell'
  | 'sewer_crawl'
  | 'timevault_warp'
  | 'abyss_void'
  | 'oblivion_site'
  | 'purgatory_omega'
  | 'sancell_battle'
  | 'micro_cruise'
  | 'truman_cruise'
  | 'frostspire_patrol'
  | 'nano_torture'
  | 'city300_ringroad';

const MAX_PARTICLES = 140;
const MAX_FLOATING = 24;
const MAX_BONES = 64;

export class GameEngine {
  public map: MapDefinition;
  private floorCanvas: HTMLCanvasElement | null;
  public time = 0;
  public envOffset = 0;

  // Player state
  public px = 0;
  public py = 0;
  public pvx = 0;
  public pvy = 0;
  public pDir: 'down' | 'up' | 'left' | 'right' = 'down';
  public pWalkPhase = 0;
  public pSwingTimer = 0;
  public pInvuln = 0;
  public hp = 100;
  public maxHp = 100;
  public armor = 0;
  public maxArmor = 60;
  public stamina = 100;
  public maxStamina = 100;
  public intellect = 15;
  public strength = 15;
  public money = 35;
  public heat = 0;
  public lockdown = false;
  public outfit = 'inmate';
  public smokeTimer = 0;
  public speedBoostTimer = 0;
  public empTimer = 0;
  public blackoutTimer = 0;
  public eventBanner: { title: string; detail: string } | null = null;
  private eventBannerTimer = 0;
  private cameraCooldown = 0;
  private midDayEventDay = -1;
  private skirmishCooldown = 14;
  private lockdownSpawnTimer = 18;
  public mode: GameMode = 'standard';
  public perks: HUDStateSnapshot['perks'] = {
    silentBoots: false,
    heavyKnuckles: false,
    utilityBelt: false,
    camJammer: false,
  };
  public inventory: (string | null)[] = ['plastic_spoon', 'food_tray', null, null, null, null];
  public selectedSlot = 0;
  public keys: Set<KeyColor> = new Set();
  private permanentKeys: Set<KeyColor> = new Set();

  // Clock & Routine
  public day = 1;
  public gameMinutes = 8 * 60;
  public missedRollCall = false;
  private rollCallCheckedToday = false;

  // Entities & World state
  public doors: DoorData[] = [];
  public props: PropData[] = [];
  public npcs: NPCEntity[] = [];
  public vehicles: VehicleEntity[] = [];
  public activeVehicleId: string | null = null;
  public digTiles: Map<string, DigTileState> = new Map();
  public droppedItems: DroppedItem[] = [];
  public activeTask: InmateTask | null = null;
  private selectedTargetUid: string | null = null;

  // Tutorial, Cutscene & Outcome
  public tutorialStepIndex = 0;
  public tutorialComplete = false;
  public cutscene: CutsceneState | null = null;
  public gameOver: 'escaped' | 'busted' | null = null;
  public escapeMethod = '';
  public escapeRank: 'S' | 'A' | 'B' | 'C' | null = null;
  public paused = false;

  // Stats
  public stats = {
    daysElapsed: 1,
    itemsCrafted: 0,
    tilesDug: 0,
    guardsKO: 0,
    battlesWon: 0,
    tasksCompleted: 0,
    notesFound: 0,
  };

  // Secret Notes
  public collectedNotes: Set<string> = new Set();
  public latestNote: SecretNote | null = null;
  private latestNoteTimer = 0;

  // Input state
  public keysHeld: Set<string> = new Set();
  public joyX = 0;
  public joyY = 0;
  public sprinting = false;
  private stepSoundTimer = 0;
  private attackCooldown = 0;
  private doorBumpCooldown = 0;

  // Camera
  public camX = 0;
  public camY = 0;
  public camZoom = 1;
  public targetZoom = 1;
  private shakeTimer = 0;

  // Zero-GC Pools
  private particles: PooledParticle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, color: '#fff', life: 0, maxLife: 1,
  }));
  private floatingTexts: FloatingText[] = Array.from({ length: MAX_FLOATING }, () => ({
    active: false, x: 0, y: 0, vy: -20, text: '', color: '#fff', life: 0,
  }));
  private battleBones: BattleBone[] = Array.from({ length: MAX_BONES }, () => ({
    active: false, x: 0, y: 0, w: 12, h: 40, vx: 0, vy: 0, kind: 'white', life: 0, maxLife: 3, warningTimer: 0,
  }));

  // Sancell Battle State
  public battle: BattleState | null = null;
  private boneSpawnTimer = 0;

  // FPS tracker
  private fpsFrames = 0;
  private fpsTimer = 0;
  public fps = 60;

  // UI Callbacks
  public onOpenDesk?: (prop: PropData) => void;
  public onOpenTrader?: (npc: NPCEntity) => void;
  public onOpenCraft?: () => void;
  public onCollectNote?: (note: SecretNote) => void;
  public onCutsceneComplete?: () => void;

  // Demo & Intro state
  public isDemo = false;
  private playIntroOnStart = false;
  private isCutscenePreview = false;
  private demoClip: DemoClipType = 'prison_dig';
  private demoActionTimer = 0;

  constructor(
    mapId: MapId,
    isDemo = false,
    demoClip?: DemoClipType,
    initialNotes: string[] = [],
    onCollectNote?: (note: SecretNote) => void,
    playIntro = false,
    mode: GameMode = 'standard',
    customMap?: MapDefinition
  ) {
    this.isDemo = isDemo;
    this.playIntroOnStart = playIntro;
    this.mode = mode;
    if (demoClip) this.demoClip = demoClip;
    this.collectedNotes = new Set(initialNotes);
    this.onCollectNote = onCollectNote;
    const base = customMap ?? MAPS[mapId];
    this.map = {
      ...base,
      tiles: base.tiles.map((row) => [...row]),
      doors: base.doors.map((d) => ({ ...d })),
      props: base.props.map((p) => ({ ...p, loot: p.loot ? [...p.loot] : undefined })),
      npcs: base.npcs.map((n) => ({
        ...n,
        waypoints: n.waypoints.map((w) => ({ ...w })),
        tradeOffers: n.tradeOffers ? n.tradeOffers.map((t) => ({ ...t })) : undefined,
      })),
      schedule: base.schedule.map((s) => ({ ...s })),
      escapeRoutes: [...base.escapeRoutes],
      customItems: base.customItems ? base.customItems.map((i) => ({ ...i })) : undefined,
      customRecipes: base.customRecipes
        ? base.customRecipes.map((r) => ({ ...r, ingredients: r.ingredients.map((ing) => ({ ...ing })) }))
        : undefined,
      disabledRecipeIds: base.disabledRecipeIds ? [...base.disabledRecipeIds] : undefined,
      customIntroClips: base.customIntroClips ? base.customIntroClips.map((c) => ({ ...c })) : undefined,
      customEscapeClips: base.customEscapeClips ? base.customEscapeClips.map((c) => ({ ...c })) : undefined,
      vehicles: base.vehicles ? base.vehicles.map((v) => ({ ...v })) : undefined,
    };
    this.floorCanvas = bakeFloorCanvas(this.map.tiles, this.map.theme);
    this.initWorld();
  }

  public getItemDef(itemId: string): ItemDef | undefined {
    return resolveItemDef(itemId, this.map.customItems);
  }

  public getRecipes(): CraftingRecipe[] {
    return getRecipesForMap(this.map);
  }

  public getModeConfig() {
    const mapId = this.map.id;
    const base = {
      guardSpeedMul: 0.9,
      guardHpMul: 1.0,
      guardDmgMul: 1.0,
      visionBonus: 0,
      heatGainMul: 0.75,
      heatDecayRate: 1.6,
      lockdownAt: 95,
      minHeatFloor: 0,
      koDurationMul: 1.25,
      cameraRangeMul: 0.85,
      cameraCooldown: 4.0,
      canBribeGuards: true,
      guardBribeCost: 20,
      priceMul: 1.0,
      boneSpeedMul: 1.0,
    };

    if (
      this.map.isCustom ||
      this.map.customGuardSpeedMul !== undefined ||
      this.map.customGuardHpMul !== undefined ||
      this.map.customCameraRangeMul !== undefined ||
      this.map.customHeatDecayRate !== undefined ||
      this.map.customLockdownAt !== undefined ||
      this.map.customDisableLockdown
    ) {
      return {
        ...base,
        guardSpeedMul: base.guardSpeedMul * (this.map.customGuardSpeedMul ?? 1.0),
        guardHpMul: base.guardHpMul * (this.map.customGuardHpMul ?? 1.0),
        cameraRangeMul: base.cameraRangeMul * (this.map.customCameraRangeMul ?? 1.0),
        heatDecayRate: this.map.customHeatDecayRate ?? base.heatDecayRate,
        lockdownAt: this.map.customDisableLockdown ? 999 : (this.map.customLockdownAt ?? base.lockdownAt),
      };
    }

    if (mapId === 'purgatory') {
      return {
        ...base,
        guardSpeedMul: base.guardSpeedMul * 1.08,
        guardHpMul: base.guardHpMul * 1.2,
        guardDmgMul: base.guardDmgMul * 1.2,
        visionBonus: base.visionBonus + 0.8,
        heatGainMul: base.heatGainMul * 1.2,
        heatDecayRate: Math.max(0.4, base.heatDecayRate * 0.7),
        lockdownAt: Math.min(base.lockdownAt, 75),
        minHeatFloor: 0,
        koDurationMul: Math.max(0.6, base.koDurationMul * 0.8),
        cameraRangeMul: base.cameraRangeMul * 1.2,
        cameraCooldown: Math.max(1.8, base.cameraCooldown * 0.8),
        canBribeGuards: true,
        guardBribeCost: 45,
        boneSpeedMul: base.boneSpeedMul * 1.15,
      };
    }

    if (mapId === 'oblivion') {
      return {
        ...base,
        guardSpeedMul: base.guardSpeedMul * 1.06,
        guardHpMul: base.guardHpMul * 1.15,
        guardDmgMul: base.guardDmgMul * 1.15,
        visionBonus: base.visionBonus + 0.6,
        heatGainMul: base.heatGainMul * 1.15,
        heatDecayRate: Math.max(0.5, base.heatDecayRate * 0.75),
        lockdownAt: Math.min(base.lockdownAt, 75),
        minHeatFloor: 0,
        koDurationMul: Math.max(0.65, base.koDurationMul * 0.85),
        cameraRangeMul: base.cameraRangeMul * 1.15,
        cameraCooldown: Math.max(2.0, base.cameraCooldown * 0.85),
        canBribeGuards: true,
        guardBribeCost: 40,
        boneSpeedMul: base.boneSpeedMul * 1.1,
      };
    }

    if (mapId === 'abyss') {
      return {
        ...base,
        guardSpeedMul: base.guardSpeedMul * 1.04,
        guardHpMul: base.guardHpMul * 1.1,
        guardDmgMul: base.guardDmgMul * 1.1,
        visionBonus: base.visionBonus + 0.5,
        heatGainMul: base.heatGainMul * 1.1,
        heatDecayRate: Math.max(0.6, base.heatDecayRate * 0.8),
        lockdownAt: Math.min(base.lockdownAt, 80),
        minHeatFloor: 0,
        koDurationMul: Math.max(0.7, base.koDurationMul * 0.9),
        cameraRangeMul: base.cameraRangeMul * 1.1,
        cameraCooldown: Math.max(2.2, base.cameraCooldown * 0.9),
        canBribeGuards: true,
        guardBribeCost: 35,
        boneSpeedMul: base.boneSpeedMul * 1.08,
      };
    }

    if (mapId === 'inferno') {
      return {
        ...base,
        guardSpeedMul: base.guardSpeedMul * 1.02,
        guardHpMul: base.guardHpMul * 1.05,
        guardDmgMul: base.guardDmgMul * 1.05,
        visionBonus: base.visionBonus + 0.4,
        heatGainMul: base.heatGainMul * 1.05,
        heatDecayRate: Math.max(0.7, base.heatDecayRate * 0.85),
        lockdownAt: Math.min(base.lockdownAt, 80),
        minHeatFloor: 0,
        koDurationMul: Math.max(0.75, base.koDurationMul * 0.9),
        cameraRangeMul: base.cameraRangeMul * 1.05,
        cameraCooldown: Math.max(2.4, base.cameraCooldown * 0.9),
        canBribeGuards: true,
        guardBribeCost: 30,
        boneSpeedMul: base.boneSpeedMul * 1.05,
      };
    }

    return base;
  }

  public getPriceMultiplier(): number {
    return this.getModeConfig().priceMul;
  }

  private initWorld() {
    const cfg = this.getModeConfig();
    this.px = (this.map.spawnTx + 0.5) * TILE_SIZE;
    this.py = (this.map.spawnTy + 0.5) * TILE_SIZE;
    this.camX = this.px;
    this.camY = this.py;

    this.doors = this.map.doors.map((d) => ({
      ...d,
      openProgress: 0,
      isOpen: false,
      openTimer: 0,
    }));

    this.props = this.map.props.map((p) => ({
      ...p,
      loot: p.loot ? [...p.loot] : undefined,
      searched: false,
      ventOpened: false,
      disabledTimer: 0,
    }));

    this.vehicles = (this.map.vehicles ?? []).map((v) => ({
      ...v,
      x: (v.tx + 0.5) * TILE_SIZE,
      y: (v.ty + 0.5) * TILE_SIZE,
      vx: 0,
      vy: 0,
      speed: 0,
      maxSpeed: v.kind === 'sports' ? 320 : v.kind === 'cruiser' ? 280 : v.kind === 'van' ? 230 : 255,
      accel: v.kind === 'sports' ? 560 : v.kind === 'cruiser' ? 470 : v.kind === 'van' ? 360 : 440,
      angle: v.angle ?? 0,
      nitroTimer: 0,
      nitroCooldown: 0,
      hornTimer: 0,
      sirenOn: false,
      occupied: false,
    }));
    this.activeVehicleId = null;

    this.armor = 0;
    this.smokeTimer = 0;
    this.speedBoostTimer = 0;
    this.empTimer = 0;
    this.blackoutTimer = 0;
    this.eventBanner = null;
    this.eventBannerTimer = 0;
    this.cameraCooldown = 0;
    this.midDayEventDay = -1;
    this.skirmishCooldown = 14;
    this.lockdownSpawnTimer = 18;
    this.heat = 0;
    this.perks = {
      silentBoots: false,
      heavyKnuckles: false,
      utilityBelt: false,
      camJammer: false,
    };
    this.escapeRank = null;

    const INMATE_TRADE_POOL: { giveId: string; cost: number }[] = [
      { giveId: 'duct_tape', cost: 14 },
      { giveId: 'metal_file', cost: 18 },
      { giveId: 'plastic_spoon', cost: 8 },
      { giveId: 'energy_drink', cost: 15 },
      { giveId: 'lockpick', cost: 28 },
      { giveId: 'crowbar', cost: 34 },
      { giveId: 'wire_cutters', cost: 36 },
      { giveId: 'sturdy_shovel', cost: 32 },
      { giveId: 'smoke_bomb', cost: 26 },
      { giveId: 'medkit', cost: 25 },
      { giveId: 'soap', cost: 10 },
      { giveId: 'sock', cost: 10 },
    ];

    this.npcs = this.map.npcs.map((n, npcIdx) => {
      const isHostile = n.role === 'guard' || n.role === 'warden' || n.role === 'skeleton_guard' || n.role === 'sans_boss';
      const scaledHp = isHostile ? Math.round(n.maxHp * cfg.guardHpMul) : n.maxHp;
      const scaledSpeed = isHostile ? Math.round(n.speed * cfg.guardSpeedMul) : n.speed;
      let tradeOffers = n.tradeOffers;
      if ((n.role === 'inmate' || n.role === 'trader') && tradeOffers === undefined) {
        let h = npcIdx * 31 + 7;
        for (let k = 0; k < n.id.length; k++) h = (h * 33 + n.id.charCodeAt(k)) >>> 0;
        const picked: { giveId: string; cost: number }[] = [];
        for (let j = 0; j < 4; j++) {
          const item = INMATE_TRADE_POOL[(h + j * 3) % INMATE_TRADE_POOL.length];
          if (!picked.some((p) => p.giveId === item.giveId)) picked.push({ ...item });
        }
        tradeOffers = picked;
      }
      return {
        ...n,
        tradeOffers,
        hp: scaledHp,
        maxHp: scaledHp,
        speed: scaledSpeed,
        x: (n.waypoints[0]?.tx ?? 5) * TILE_SIZE + TILE_SIZE * 0.5,
        y: (n.waypoints[0]?.ty ?? 5) * TILE_SIZE + TILE_SIZE * 0.5,
        vx: 0,
        vy: 0,
        dir: 'down',
        state: n.role === 'inmate' || n.role === 'trader' ? 'wander' : 'patrol',
        koTimer: 0,
        wpIndex: 0,
        attackCooldown: 0,
        walkPhase: Math.random() * 6,
        swingTimer: 0,
        speechTimer: 0,
        looted: false,
        bribedTimer: 0,
        allyTimer: 0,
        brawlTargetId: undefined,
        koAlerted: false,
      };
    });

    this.digTiles.clear();
    for (let ty = 0; ty < this.map.height; ty++) {
      for (let tx = 0; tx < this.map.width; tx++) {
        const t = this.map.tiles[ty][tx];
        if (t === 'dirt_diggable' || t === 'wall_weak') {
          this.digTiles.set(`${tx},${ty}`, { stages: 0, maxStages: 3 });
        }
      }
    }

    if (
      this.map.isCustom ||
      this.map.customStartHour !== undefined ||
      this.map.customStartMoney !== undefined ||
      this.map.customStartItems !== undefined ||
      this.map.customPlayerMaxHp !== undefined
    ) {
      const startHour = this.map.customStartHour ?? 6;
      this.gameMinutes = startHour * 60;
      this.money = this.map.customStartMoney ?? 50;
      const customHp = Math.max(25, Math.min(500, this.map.customPlayerMaxHp ?? 100));
      this.maxHp = customHp;
      this.hp = customHp;
      this.intellect = this.map.customStartIntellect ?? 15;
      this.strength = this.map.customStartStrength ?? 15;
      const startItems = this.map.customStartItems ?? ['plastic_spoon', 'food_tray', 'energy_drink'];
      this.inventory = [0, 1, 2, 3, 4, 5].map((idx) => startItems[idx] ?? null);
    } else if (this.map.id === 'tutorial') {
      this.gameMinutes = 10 * 60;
      this.inventory = ['plastic_spoon', 'food_tray', null, null, null, null];
    } else if (this.map.id === 'train') {
      this.gameMinutes = 12 * 60;
      this.money = this.mode === 'apocalypse' ? 20 : 85;
      this.inventory = ['crowbar', 'medkit', 'energy_drink', 'yellow_key', null, null];
    } else if (this.map.id === 'sancell') {
      this.gameMinutes = 12 * 60;
      this.inventory = ['plastic_spoon', 'ketchup', 'bone_shard', null, null, null];
    } else if (this.map.id === 'inferno') {
      this.gameMinutes = 6 * 60;
      this.money = this.mode === 'apocalypse' ? 5 : 15;
      this.inventory = ['plastic_spoon', null, null, null, null, null];
    } else if (this.map.id === 'abyss') {
      this.gameMinutes = 6 * 60;
      this.money = this.mode === 'apocalypse' ? 0 : 10;
      this.inventory = ['plastic_spoon', null, null, null, null, null];
    } else if (this.map.id === 'oblivion') {
      this.gameMinutes = 6 * 60;
      this.money = this.mode === 'apocalypse' ? 0 : 5;
      this.inventory = ['plastic_spoon', null, null, null, null, null];
    } else if (this.map.id === 'purgatory') {
      this.gameMinutes = 6 * 60;
      this.money = 0;
      this.inventory = ['plastic_spoon', null, null, null, null, null];
    } else {
      this.gameMinutes = 6 * 60;
      this.money = this.mode === 'apocalypse' ? 15 : this.mode === 'nightmare' ? 35 : 60;
      this.inventory =
        this.mode === 'apocalypse'
          ? ['plastic_spoon', null, null, null, null, null]
          : ['plastic_spoon', 'food_tray', 'energy_drink', null, null, null];
    }

    // Seed keys set from initial inventory items
    this.keys.clear();
    this.permanentKeys.clear();
    for (const item of this.inventory) {
      if (!item) continue;
      const def = this.getItemDef(item);
      if (def?.keyColor) this.keys.add(def.keyColor);
      if (def?.customUnlockColors) {
        for (const c of def.customUnlockColors) this.keys.add(c);
      }
    }

    if (this.isDemo) {
      this.setupDemoChoreography();
    } else if (this.playIntroOnStart) {
      this.startIntroCutscene();
    }
  }

  private setupDemoChoreography() {
    if (this.demoClip === 'prison_dig') {
      this.px = 5.5 * TILE_SIZE;
      this.py = 18.5 * TILE_SIZE;
      this.inventory[0] = 'sturdy_shovel';
    } else if (this.demoClip === 'train_sprint') {
      this.px = 14.5 * TILE_SIZE;
      this.py = 4.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'boat_brawl') {
      this.px = 16.5 * TILE_SIZE;
      this.py = 5.5 * TILE_SIZE;
      this.inventory[0] = 'sock_mace';
    } else if (this.demoClip === 'airship_sky') {
      this.px = 15.5 * TILE_SIZE;
      this.py = 4.5 * TILE_SIZE;
      this.inventory[0] = 'wire_cutters';
    } else if (this.demoClip === 'space_breach') {
      this.px = 12.5 * TILE_SIZE;
      this.py = 10.5 * TILE_SIZE;
      this.inventory[0] = 'pickaxe';
    } else if (this.demoClip === 'volcano_heist') {
      this.px = 16.5 * TILE_SIZE;
      this.py = 8.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'haunted_crypt') {
      this.px = 6.5 * TILE_SIZE;
      this.py = 14.5 * TILE_SIZE;
      this.inventory[0] = 'sturdy_shovel';
    } else if (this.demoClip === 'cyber_laser') {
      this.px = 15.5 * TILE_SIZE;
      this.py = 8.5 * TILE_SIZE;
      this.inventory[0] = 'stun_taser';
    } else if (this.demoClip === 'casino_heist') {
      this.px = 14.5 * TILE_SIZE;
      this.py = 10.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'moonbase_eva') {
      this.px = 6.5 * TILE_SIZE;
      this.py = 8.5 * TILE_SIZE;
      this.inventory[0] = 'pickaxe';
    } else if (this.demoClip === 'inferno_hell') {
      this.px = 14.5 * TILE_SIZE;
      this.py = 9.5 * TILE_SIZE;
      this.inventory[0] = 'pickaxe';
    } else if (this.demoClip === 'sewer_crawl') {
      this.px = 13.5 * TILE_SIZE;
      this.py = 7.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'timevault_warp') {
      this.px = 12.5 * TILE_SIZE;
      this.py = 9.5 * TILE_SIZE;
      this.inventory[0] = 'tesla_rod';
    } else if (this.demoClip === 'abyss_void') {
      this.px = 14.5 * TILE_SIZE;
      this.py = 9.5 * TILE_SIZE;
      this.inventory[0] = 'pickaxe';
    } else if (this.demoClip === 'oblivion_site') {
      this.px = 15.5 * TILE_SIZE;
      this.py = 9.5 * TILE_SIZE;
      this.inventory[0] = 'emp_device';
    } else if (this.demoClip === 'purgatory_omega') {
      this.px = 16.5 * TILE_SIZE;
      this.py = 9.5 * TILE_SIZE;
      this.inventory[0] = 'tesla_rod';
    } else if (this.demoClip === 'micro_cruise') {
      this.px = 7.5 * TILE_SIZE;
      this.py = 6.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'truman_cruise') {
      const demoCar = this.vehicles.find((v) => v.id === 'veh_sedan') ?? this.vehicles[0];
      if (demoCar) {
        demoCar.locked = false;
        demoCar.sirenOn = true;
        this.activeVehicleId = demoCar.id;
        demoCar.x = 14.5 * TILE_SIZE;
        demoCar.y = 7.8 * TILE_SIZE;
        demoCar.angle = 0;
        this.px = demoCar.x;
        this.py = demoCar.y;
        this.camX = demoCar.x;
        this.camY = demoCar.y;
      }
    } else if (this.demoClip === 'frostspire_patrol') {
      this.px = 38.5 * TILE_SIZE;
      this.py = 44.5 * TILE_SIZE;
      this.inventory[0] = 'crowbar';
    } else if (this.demoClip === 'nano_torture') {
      this.px = 5.5 * TILE_SIZE;
      this.py = 4.5 * TILE_SIZE;
      this.inventory[0] = 'wire_cutters';
    } else if (this.demoClip === 'city300_ringroad') {
      const demoCar = this.vehicles.find((v) => v.id === 'mc_veh_ring_n') ?? this.vehicles[0];
      if (demoCar) {
        demoCar.locked = false;
        this.activeVehicleId = demoCar.id;
        demoCar.x = 149.5 * TILE_SIZE;
        demoCar.y = 9.5 * TILE_SIZE;
        demoCar.angle = 0;
        this.px = demoCar.x;
        this.py = demoCar.y;
        this.camX = demoCar.x;
        this.camY = demoCar.y;
      }
    } else if (this.demoClip === 'sancell_battle') {
      this.px = 20.5 * TILE_SIZE;
      this.py = 13.5 * TILE_SIZE;
      this.inventory[0] = 'bone_blade';
      const sans = this.npcs.find((n) => n.role === 'sans_boss');
      if (sans) {
        this.startBattle(sans);
        if (this.battle) {
          this.battle.phase = 'ENEMY_DODGE';
          this.battle.phaseTimer = 999;
        }
      }
    }
  }

  public hasKey(color: KeyColor): boolean {
    if (this.keys.has(color)) return true;
    for (const item of this.inventory) {
      if (!item) continue;
      const def = this.getItemDef(item);
      if (def?.keyColor === color || def?.customUnlockColors?.includes(color)) return true;
    }
    return false;
  }

  public getCurrentSchedule(): ScheduleSlot {
    const hour = Math.floor(this.gameMinutes / 60) % 24;
    for (const s of this.map.schedule) {
      if (hour >= s.startHour && hour < s.endHour) {
        return s;
      }
    }
    return this.map.schedule[0];
  }

  public getHeldItemId(): string | null {
    return this.inventory[this.selectedSlot] ?? null;
  }

  public addItem(itemId: string): boolean {
    const def = this.getItemDef(itemId);
    if (def?.keyColor) {
      this.keys.add(def.keyColor);
    }
    if (def?.customUnlockColors) {
      for (const c of def.customUnlockColors) this.keys.add(c);
    }
    const emptyIdx = this.inventory.findIndex((s) => s === null);
    if (emptyIdx === -1) {
      if (def?.keyColor) {
        this.permanentKeys.add(def.keyColor);
        this.spawnFloatingText(this.px, this.py - 28, `+${def.name} (Keyring)`, def.color);
        soundFX.playUnlock();
        return true;
      }
      this.spawnFloatingText(this.px, this.py - 24, 'Inventory Full! (Press Q to Drop)', '#ef4444');
      return false;
    }
    this.inventory[emptyIdx] = itemId;
    soundFX.playPickup();
    this.spawnFloatingText(this.px, this.py - 24, `+${def?.name ?? itemId}`, def?.color ?? '#fbbf24');
    return true;
  }

  private syncKeysFromInventory() {
    this.keys = new Set(this.permanentKeys);
    for (const item of this.inventory) {
      if (!item) continue;
      const def = this.getItemDef(item);
      if (def?.keyColor) this.keys.add(def.keyColor);
      if (def?.customUnlockColors) {
        for (const c of def.customUnlockColors) this.keys.add(c);
      }
    }
  }

  public dropSelectedItem(slotIndex?: number): boolean {
    const idx = slotIndex ?? this.selectedSlot;
    const itemId = this.inventory[idx];
    if (!itemId) return false;
    const def = this.getItemDef(itemId);
    this.inventory[idx] = null;
    this.syncKeysFromInventory();

    const offset = TILE_SIZE * 0.65;
    const dx = this.pDir === 'left' ? -offset : this.pDir === 'right' ? offset : 0;
    const dy = this.pDir === 'up' ? -offset : this.pDir === 'down' ? offset : 0;
    const dropX = !this.isSolidAtPixel(this.px + dx, this.py + dy) ? this.px + dx : this.px;
    const dropY = !this.isSolidAtPixel(this.px + dx, this.py + dy) ? this.py + dy : this.py;

    this.droppedItems.push({
      id: `drop_${Date.now()}_${Math.random()}`,
      itemId,
      x: dropX,
      y: dropY,
      bobOffset: Math.random() * 6,
      pickupCooldown: 1.6,
    });
    soundFX.playStep();
    this.spawnFloatingText(dropX, dropY - 20, `Dropped ${def?.name ?? itemId}`, '#cbd5e1');
    return true;
  }

  public stashItemInProp(propId: string, slotIndex: number): boolean {
    const itemId = this.inventory[slotIndex];
    if (!itemId) return false;
    const prop = this.props.find((p) => p.id === propId);
    if (!prop) return false;
    if (!prop.loot) prop.loot = [];
    if (prop.loot.length >= 8) {
      this.spawnFloatingText(this.px, this.py - 24, 'Container is Full!', '#ef4444');
      return false;
    }
    this.inventory[slotIndex] = null;
    this.syncKeysFromInventory();
    prop.loot.push(itemId);
    soundFX.playPickup();
    return true;
  }

  public useSelectedItem(): boolean {
    const itemId = this.getHeldItemId();
    if (!itemId) return false;
    const def = this.getItemDef(itemId);
    if (!def) return false;

    if (def.customAction && def.customAction !== 'none') {
      const consume = def.customConsumeOnUse !== false;
      if (def.customAction === 'heal_buff') {
        this.hp = Math.min(this.maxHp, this.hp + (def.heal ?? 50));
        this.stamina = Math.min(this.maxStamina, this.stamina + (def.stamina ?? 50));
        if (def.customArmorGain) {
          this.maxArmor = Math.max(this.maxArmor, def.customArmorGain);
          this.armor = Math.min(this.maxArmor, this.armor + def.customArmorGain);
        }
        if (def.customSpeedBoostSec) {
          this.speedBoostTimer = Math.max(this.speedBoostTimer, def.customSpeedBoostSec);
        }
        if (consume) this.inventory[this.selectedSlot] = null;
        soundFX.playPickup();
        this.spawnSparkParticles(this.px, this.py, def.color, 18);
        this.spawnFloatingText(this.px, this.py - 28, `Used ${def.name}!`, def.color);
        return true;
      }
      if (def.customAction === 'stealth_emp') {
        const smokeS = def.customSmokeSec ?? 8;
        const empS = def.customEmpSec ?? 30;
        const hDrop = def.customHeatDrop ?? 40;
        this.smokeTimer = Math.max(this.smokeTimer, smokeS);
        this.empTimer = Math.max(this.empTimer, empS);
        this.heat = Math.max(0, this.heat - hDrop);
        for (const p of this.props) {
          if (p.type === 'camera' || p.type === 'security_console' || p.type === 'detector') {
            p.disabledTimer = Math.max(p.disabledTimer ?? 0, empS);
          }
        }
        for (const n of this.npcs) {
          if (n.state === 'chase') n.state = 'patrol';
        }
        if (consume) this.inventory[this.selectedSlot] = null;
        soundFX.playUnlock();
        this.spawnSparkParticles(this.px, this.py, def.color, 24);
        this.spawnFloatingText(this.px, this.py - 28, `${def.name}! Cams Off & -${hDrop}% Heat`, def.color);
        return true;
      }
      if (def.customAction === 'stun_guards') {
        const stunS = def.customStunSec ?? 12;
        const hDrop = def.customHeatDrop ?? 25;
        this.heat = Math.max(0, this.heat - hDrop);
        let hit = 0;
        for (const n of this.npcs) {
          if ((n.role === 'guard' || n.role === 'warden' || n.role === 'skeleton_guard') && n.state !== 'ko') {
            if (Math.hypot(n.x - this.px, n.y - this.py) < TILE_SIZE * 7) {
              n.state = 'ko';
              n.koTimer = stunS;
              n.koAlerted = true;
              hit++;
            }
          }
        }
        if (consume) this.inventory[this.selectedSlot] = null;
        soundFX.playUnlock();
        this.shakeTimer = 0.16;
        this.spawnSparkParticles(this.px, this.py, def.color, 24);
        this.spawnFloatingText(this.px, this.py - 28, `${def.name}! Stunned ${hit} Guards`, def.color);
        return true;
      }
      if (def.customAction === 'unlock_doors') {
        let count = 0;
        for (const d of this.doors) {
          const dist = Math.hypot(this.px - (d.tx + 0.5) * TILE_SIZE, this.py - (d.ty + 0.5) * TILE_SIZE);
          if (dist < TILE_SIZE * 5.5 && d.lockColor !== 'none') {
            d.lockColor = 'none';
            d.isOpen = true;
            d.openTimer = 6.0;
            count++;
          }
        }
        if (consume && count > 0) this.inventory[this.selectedSlot] = null;
        soundFX.playUnlock();
        this.spawnSparkParticles(this.px, this.py, def.color, 20);
        this.spawnFloatingText(
          this.px,
          this.py - 28,
          count > 0 ? `${def.name}: Unlocked ${count} Door(s)!` : 'Stand closer to a locked door!',
          def.color
        );
        return true;
      }
      if (def.customAction === 'teleport_escape') {
        const exit = this.props.find((p) => p.type === 'escape_zone');
        if (exit) {
          this.px = (exit.tx + 0.5) * TILE_SIZE;
          this.py = (exit.ty + 0.5) * TILE_SIZE;
          if (consume) this.inventory[this.selectedSlot] = null;
          soundFX.playVictory();
          this.spawnSparkParticles(this.px, this.py, def.color, 28);
          this.spawnFloatingText(this.px, this.py - 28, `${def.name}: WARPED TO EXIT!`, def.color);
          return true;
        }
      }
      if (def.customAction === 'teleport_spawn') {
        this.px = (this.map.spawnTx + 0.5) * TILE_SIZE;
        this.py = (this.map.spawnTy + 0.5) * TILE_SIZE;
        this.heat = Math.max(0, this.heat - (def.customHeatDrop ?? 40));
        for (const n of this.npcs) {
          if (n.state === 'chase') n.state = 'patrol';
        }
        if (consume) this.inventory[this.selectedSlot] = null;
        soundFX.playUnlock();
        this.spawnSparkParticles(this.px, this.py, def.color, 22);
        this.spawnFloatingText(this.px, this.py - 28, `${def.name}: Recalled to Cell!`, def.color);
        return true;
      }
      if (def.customAction === 'disguise_cash') {
        if (def.customDisguiseGuard !== false) this.outfit = 'guard';
        const cash = def.customCashGain ?? 50;
        this.money += cash;
        if (consume) this.inventory[this.selectedSlot] = null;
        soundFX.playCraft();
        this.spawnFloatingText(this.px, this.py - 28, `${def.name}! +$${cash} & Guard Uniform`, def.color);
        return true;
      }
    }

    if (itemId === 'smoke_bomb') {
      this.smokeTimer = 6.0;
      this.heat = Math.max(0, this.heat - 35);
      for (const n of this.npcs) {
        if (n.state === 'chase') n.state = 'patrol';
      }
      this.inventory[this.selectedSlot] = null;
      soundFX.playUnlock();
      this.spawnSparkParticles(this.px, this.py, '#cbd5e1', 22);
      this.spawnFloatingText(this.px, this.py - 28, 'SMOKE SCREEN! -35% Heat', '#e2e8f0');
      return true;
    }

    if (itemId === 'emp_device') {
      this.empTimer = 35.0;
      this.heat = Math.max(0, this.heat - 15);
      for (const p of this.props) {
        if (p.type === 'camera' || p.type === 'security_console') {
          p.disabledTimer = 35;
        }
      }
      for (const d of this.doors) {
        const dist = Math.hypot(this.px - (d.tx + 0.5) * TILE_SIZE, this.py - (d.ty + 0.5) * TILE_SIZE);
        if (dist < TILE_SIZE * 4.5 && (d.lockColor === 'yellow' || d.lockColor === 'cyan')) {
          d.lockColor = 'none';
          d.isOpen = true;
          d.openTimer = 6.0;
        }
      }
      this.inventory[this.selectedSlot] = null;
      soundFX.playUnlock();
      this.spawnSparkParticles(this.px, this.py, '#22d3ee', 24);
      this.spawnFloatingText(this.px, this.py - 28, 'EMP BLAST! Cams Offline 35s', '#22d3ee');
      return true;
    }

    if (itemId === 'riot_shield') {
      this.armor = this.maxArmor;
      this.inventory[this.selectedSlot] = null;
      soundFX.playCraft();
      this.spawnSparkParticles(this.px, this.py, '#38bdf8', 14);
      this.spawnFloatingText(this.px, this.py - 28, `+${this.maxArmor} Tactical Armor!`, '#38bdf8');
      return true;
    }

    if (itemId === 'flashbang') {
      this.heat = Math.max(0, this.heat - 15);
      let stunnedCount = 0;
      for (const n of this.npcs) {
        if ((n.role === 'guard' || n.role === 'warden' || n.role === 'skeleton_guard') && n.state !== 'ko') {
          if (Math.hypot(n.x - this.px, n.y - this.py) < TILE_SIZE * 6.2) {
            n.state = 'ko';
            n.koTimer = 11;
            n.koAlerted = true;
            n.speech = 'MY EYES!!';
            n.speechTimer = 3.0;
            stunnedCount++;
          }
        }
      }
      for (const p of this.props) {
        if ((p.type === 'camera' || p.type === 'security_console') && Math.hypot((p.tx + 0.5) * TILE_SIZE - this.px, (p.ty + 0.5) * TILE_SIZE - this.py) < TILE_SIZE * 8) {
          p.disabledTimer = Math.max(p.disabledTimer ?? 0, 20);
        }
      }
      this.inventory[this.selectedSlot] = null;
      soundFX.playUnlock();
      this.shakeTimer = 0.16;
      this.spawnSparkParticles(this.px, this.py, '#fef08a', 26);
      this.spawnFloatingText(this.px, this.py - 28, `FLASHBANG! ${stunnedCount} Guards Stunned`, '#fef08a');
      return true;
    }

    if (itemId === 'plated_jacket') {
      this.outfit = 'guard';
      this.maxArmor = 90;
      this.armor = 90;
      this.inventory[this.selectedSlot] = null;
      soundFX.playCraft();
      this.spawnSparkParticles(this.px, this.py, '#38bdf8', 18);
      this.spawnFloatingText(this.px, this.py - 28, 'PLATED ARMOR +90 & GUARD DISGUISE!', '#38bdf8');
      return true;
    }

    if (itemId === 'adrenaline_shot') {
      this.hp = Math.min(this.maxHp, this.hp + (def.heal ?? 60));
      this.stamina = this.maxStamina;
      this.speedBoostTimer = 10.0;
      this.inventory[this.selectedSlot] = null;
      soundFX.playPickup();
      this.spawnSparkParticles(this.px, this.py, '#22c55e', 16);
      this.spawnFloatingText(this.px, this.py - 28, 'ADRENALINE! 10s Turbo', '#22c55e');
      return true;
    }

    if (itemId === 'poster') {
      const digPos = this.findNearestDigTile();
      if (digPos) {
        const key = `${digPos.tx},${digPos.ty}`;
        const digState = this.digTiles.get(key);
        if (digState && digState.stages > 0) {
          digState.stages = 0;
          this.heat = Math.max(0, this.heat - 20);
          this.inventory[this.selectedSlot] = null;
          soundFX.playCraft();
          this.spawnFloatingText(this.px, this.py - 28, 'POSTER HUNG! Breach Concealed · -20 Heat', '#34d399');
          return true;
        }
      }
      this.spawnFloatingText(this.px, this.py - 28, 'Stand near chipped wall to hang poster!', '#fbbf24');
      return true;
    }

    if (itemId === 'fake_vent_cover') {
      const ventProp = this.findNearestProp(TILE_SIZE * 1.5);
      if (ventProp && ventProp.type === 'vent' && ventProp.ventOpened) {
        ventProp.ventOpened = false;
        this.heat = Math.max(0, this.heat - 20);
        this.inventory[this.selectedSlot] = null;
        soundFX.playCraft();
        this.spawnFloatingText(this.px, this.py - 28, 'FAKE VENT COVER INSTALLED! -20 Heat', '#34d399');
        return true;
      }
      this.spawnFloatingText(this.px, this.py - 28, 'Stand near opened vent to place cover!', '#fbbf24');
      return true;
    }

    if (def.category === 'consumable') {
      this.hp = Math.min(this.maxHp, this.hp + (def.heal ?? 0));
      this.stamina = Math.min(this.maxStamina, this.stamina + (def.stamina ?? 0));
      this.inventory[this.selectedSlot] = null;
      soundFX.playPickup();
      this.spawnFloatingText(this.px, this.py - 28, `Used ${def.name}!`, '#34d399');
      return true;
    }
    if (def.category === 'outfit') {
      this.outfit = 'guard';
      this.inventory[this.selectedSlot] = null;
      soundFX.playPickup();
      this.spawnFloatingText(this.px, this.py - 28, 'Disguised as Guard!', '#38bdf8');
      return true;
    }
    return false;
  }

  public craftRecipe(recipeId: string): boolean {
    const recipe = this.getRecipes().find((r) => r.id === recipeId);
    if (!recipe) return false;
    if (this.intellect < recipe.requiredIntellect) {
      this.spawnFloatingText(this.px, this.py - 28, `Need ${recipe.requiredIntellect} INT`, '#ef4444');
      return false;
    }

    const tempInv = [...this.inventory];
    for (const ing of recipe.ingredients) {
      let needed = ing.count;
      for (let i = 0; i < tempInv.length && needed > 0; i++) {
        if (tempInv[i] === ing.itemId) {
          tempInv[i] = null;
          needed--;
        }
      }
      if (needed > 0) return false;
    }

    this.inventory = tempInv;
    const added = this.addItem(recipe.resultId);
    if (added) {
      soundFX.playCraft();
      this.stats.itemsCrafted++;
      this.intellect = Math.min(100, this.intellect + 2);
      this.advanceTutorial('craft');
      return true;
    }
    return false;
  }

  public buyTradeOffer(npcId: string, giveId: string, cost: number): boolean {
    const actualCost = Math.round(cost * this.getPriceMultiplier());
    if (this.money < actualCost) {
      this.spawnFloatingText(this.px, this.py - 26, `Need $${actualCost} Coins!`, '#ef4444');
      return false;
    }
    if (!this.addItem(giveId)) return false;
    this.money -= actualCost;
    soundFX.playCraft();
    const npc = this.npcs.find((n) => n.id === npcId);
    if (npc) {
      npc.speech = 'Pleasure doing business!';
      npc.speechTimer = 2.5;
    }
    return true;
  }

  public acceptTaskFromNPC(npcId: string): boolean {
    const npc = this.npcs.find((n) => n.id === npcId);
    if (!npc?.taskOffer) return false;
    this.activeTask = {
      ...npc.taskOffer,
      giverId: npc.id,
      giverName: npc.name,
      progress: 0,
      completed: false,
    };
    soundFX.playPickup();
    this.spawnFloatingText(this.px, this.py - 30, `Task Accepted: ${npc.taskOffer.title}`, '#38bdf8');
    npc.speech = 'Finish that task and the coins are yours!';
    npc.speechTimer = 3;
    return true;
  }

  public buyPerk(perkKey: keyof HUDStateSnapshot['perks'], cost: number): boolean {
    if (this.perks[perkKey]) return false;
    const actualCost = Math.round(cost * this.getPriceMultiplier());
    if (this.money < actualCost) {
      this.spawnFloatingText(this.px, this.py - 26, `Need $${actualCost} Coins!`, '#ef4444');
      return false;
    }
    this.money -= actualCost;
    this.perks[perkKey] = true;
    if (perkKey === 'utilityBelt') {
      while (this.inventory.length < 8) {
        this.inventory.push(null);
      }
    }
    soundFX.playVictory();
    const labelMap: Record<keyof HUDStateSnapshot['perks'], string> = {
      silentBoots: 'PERK: SILENT BOOTS (-40% HEAT)!',
      heavyKnuckles: 'PERK: HEAVY KNUCKLES (+10 DMG)!',
      utilityBelt: 'PERK: UTILITY BELT (8 SLOTS)!',
      camJammer: 'PERK: POCKET JAMMER (0.5x CAM)!',
    };
    this.spawnSparkParticles(this.px, this.py, '#a855f7', 16);
    this.spawnFloatingText(this.px, this.py - 30, labelMap[perkKey], '#c084fc');
    return true;
  }

  public bribeFriendlyDistraction(npcId: string, tier: 'quick' | 'loud' | 'riot', customLine: string): boolean {
    const npc = this.npcs.find((n) => n.id === npcId && n.state !== 'ko');
    if (!npc) return false;
    const baseCost = tier === 'quick' ? 15 : tier === 'loud' ? 25 : 45;
    const cost = Math.round(baseCost * this.getPriceMultiplier());
    if (this.money < cost) {
      this.spawnFloatingText(this.px, this.py - 28, `Need $${cost} to Bribe!`, '#ef4444');
      soundFX.playDoorLocked();
      return false;
    }
    this.money -= cost;
    const cleanLine = customLine.trim().slice(0, 48) || 'HEY GUARDS! OVER HERE!';

    let nearestGuard: NPCEntity | null = null;
    let bestD = Infinity;
    for (const g of this.npcs) {
      if ((g.role === 'guard' || g.role === 'warden' || g.role === 'skeleton_guard') && g.state !== 'ko') {
        const d = Math.hypot(g.x - npc.x, g.y - npc.y);
        if (d < bestD) {
          bestD = d;
          nearestGuard = g;
        }
      }
    }

    npc.distractTargetX = nearestGuard ? nearestGuard.x : npc.x + 160;
    npc.distractTargetY = nearestGuard ? nearestGuard.y : npc.y;
    npc.speech = cleanLine;
    npc.speechTimer = 6.5;

    if (tier === 'quick') {
      npc.distractTimer = 9;
      this.spawnFloatingText(npc.x, npc.y - 32, `Diversion Hired (-$${cost})`, '#fb923c');
    } else if (tier === 'loud') {
      npc.distractTimer = 16;
      this.spawnFloatingText(npc.x, npc.y - 32, `Loud Brawl Hired (-$${cost})`, '#f97316');
    } else {
      npc.distractTimer = 28;
      npc.allyTimer = 28;
      this.heat = Math.max(this.getModeConfig().minHeatFloor, this.heat - 20);
      let allies = 0;
      for (const other of this.npcs) {
        if (
          other.id !== npc.id &&
          (other.role === 'inmate' || other.role === 'trader') &&
          other.state !== 'ko' &&
          allies < 3 &&
          Math.hypot(other.x - npc.x, other.y - npc.y) < TILE_SIZE * 10
        ) {
          other.allyTimer = 18;
          other.distractTimer = 18;
          other.speech = 'RIOT! GET THE GUARDS!';
          other.speechTimer = 4.5;
          allies++;
        }
      }
      this.spawnFloatingText(npc.x, npc.y - 36, `PRISON RIOT STARTED! -20% Heat`, '#ef4444');
    }
    soundFX.playCraft();
    this.spawnSparkParticles(npc.x, npc.y, '#fb923c', 14);
    return true;
  }

  private addHeat(amount: number) {
    const modeScaled = Math.round(amount * this.getModeConfig().heatGainMul);
    const scaled = this.perks.silentBoots ? Math.max(1, Math.round(modeScaled * 0.6)) : modeScaled;
    this.heat = Math.min(100, this.heat + scaled);
    return scaled;
  }

  private advanceTask(type: InmateTask['type'], amount = 1) {
    if (!this.activeTask || this.activeTask.completed || this.activeTask.type !== type) return;
    this.activeTask.progress = Math.min(this.activeTask.targetCount, this.activeTask.progress + amount);
    if (this.activeTask.progress >= this.activeTask.targetCount) {
      this.activeTask.completed = true;
      this.money += this.activeTask.rewardMoney;
      this.stats.tasksCompleted++;
      soundFX.playVictory();
      this.spawnFloatingText(
        this.px,
        this.py - 36,
        `TASK DONE! +$${this.activeTask.rewardMoney}`,
        '#34d399'
      );
    }
  }

  private advanceTutorial(check: 'move' | 'search' | 'craft' | 'dig3' | 'unlock_door' | 'escape') {
    if (this.map.id !== 'tutorial' || this.tutorialComplete) return;
    const step = TUTORIAL_STEPS[this.tutorialStepIndex];
    if (!step) return;
    if (step.checkType === check) {
      this.tutorialStepIndex++;
      soundFX.playCraft();
      if (this.tutorialStepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialComplete = true;
      }
    }
  }

  private triggerCutsceneCue(clip?: CutsceneClip) {
    if (!clip || this.isDemo) return;
    const cue = clip.soundCue;
    if (!cue || cue === 'none') {
      soundFX.playPickup();
      return;
    }
    if (cue === 'alarm') soundFX.playAlarm();
    else if (cue === 'unlock') soundFX.playUnlock();
    else if (cue === 'hit') soundFX.playHit();
    else if (cue === 'craft') soundFX.playCraft();
    else if (cue === 'victory') soundFX.playVictory();
    else if (cue === 'blaster') soundFX.playBlaster();
    else soundFX.playPickup();
  }

  public startIntroCutscene(preview = false) {
    const customClips = this.map.customIntroClips;
    const clips =
      customClips && customClips.length > 0
        ? customClips.map((c) => ({ ...c }))
        : getIntroCutsceneClips(this.map.id);
    this.isCutscenePreview = preview;
    this.cutscene = {
      active: true,
      kind: 'intro',
      mapId: this.map.id,
      timer: 0,
      duration: clips.reduce((s, c) => s + c.duration, 0),
      clipIndex: 0,
      clipTimer: 0,
      clips,
      theme: this.map.theme,
      escapeLabel: this.map.name,
      caption: clips[0]?.dialogue ?? '',
    };
    if (clips[0]?.soundCue) this.triggerCutsceneCue(clips[0]);
  }

  public playCutscene(kind: 'intro' | 'escape', customLabel?: string, onComplete?: () => void) {
    this.onCutsceneComplete = onComplete;
    if (kind === 'intro') {
      this.startIntroCutscene(true);
      return;
    }
    const label = customLabel ?? this.map.escapeRoutes[0] ?? 'Freedom!';
    const customClips = this.map.customEscapeClips;
    const clips =
      customClips && customClips.length > 0
        ? customClips.map((c) => ({ ...c }))
        : getEscapeCutsceneClips(this.map.id, label);
    this.isCutscenePreview = true;
    this.cutscene = {
      active: true,
      kind: 'escape',
      mapId: this.map.id,
      timer: 0,
      duration: clips.reduce((s, c) => s + c.duration, 0),
      clipIndex: 0,
      clipTimer: 0,
      clips,
      theme: this.map.theme,
      escapeLabel: label,
      caption: clips[0]?.dialogue ?? '',
    };
    if (clips[0]?.soundCue) this.triggerCutsceneCue(clips[0]);
  }

  public playCustomCutscene(
    clips: CutsceneClip[],
    opts: { kind: 'intro' | 'escape'; theme: MapTheme; title: string; startClipIndex?: number },
    onComplete?: () => void
  ) {
    if (!clips || clips.length === 0) return;
    const list = clips.map((c) => ({ ...c }));
    const idx = Math.max(0, Math.min(list.length - 1, opts.startClipIndex ?? 0));
    this.onCutsceneComplete = onComplete;
    this.isCutscenePreview = true;
    this.paused = false;
    this.cutscene = {
      active: true,
      kind: opts.kind,
      mapId: this.map.id,
      timer: 0,
      duration: list.reduce((s, c) => s + c.duration, 0),
      clipIndex: idx,
      clipTimer: 0,
      clips: list,
      theme: opts.theme,
      escapeLabel: opts.title,
      customTitle: opts.title,
      caption: list[idx]?.dialogue ?? '',
    };
    this.triggerCutsceneCue(list[idx]);
  }

  public previewCutsceneClip(
    clips: CutsceneClip[],
    clipIndex: number,
    clipTimer: number,
    opts: { kind: 'intro' | 'escape'; theme: MapTheme; title: string }
  ) {
    if (!clips || clips.length === 0) return;
    const idx = Math.max(0, Math.min(clips.length - 1, clipIndex));
    this.isCutscenePreview = true;
    this.cutscene = {
      active: true,
      kind: opts.kind,
      mapId: this.map.id,
      timer: this.time,
      duration: clips.reduce((s, c) => s + c.duration, 0),
      clipIndex: idx,
      clipTimer,
      clips,
      theme: opts.theme,
      escapeLabel: opts.title,
      customTitle: opts.title,
      caption: clips[idx]?.dialogue ?? '',
    };
  }

  public advanceCutsceneClip() {
    if (!this.cutscene?.active) return;
    const cs = this.cutscene;
    const current = cs.clips[cs.clipIndex];
    if (current && cs.clipTimer < 1.25) {
      cs.clipTimer = 1.3;
      return;
    }
    if (cs.clipIndex + 1 < cs.clips.length) {
      cs.clipIndex++;
      cs.clipTimer = 0;
      cs.caption = cs.clips[cs.clipIndex].dialogue;
      this.triggerCutsceneCue(cs.clips[cs.clipIndex]);
    } else {
      this.skipCutscene();
    }
  }

  public skipCutscene() {
    if (!this.cutscene?.active) return;
    const cs = this.cutscene;
    this.cutscene = null;
    if (this.isCutscenePreview) {
      this.isCutscenePreview = false;
      this.onCutsceneComplete?.();
      return;
    }
    if (cs.kind === 'escape') {
      this.gameOver = 'escaped';
      this.escapeMethod = cs.escapeLabel;
    }
  }

  public update(dtRaw: number) {
    const dt = Math.min(dtRaw, 0.05);
    this.time += dt;
    this.envOffset += this.map.environmentSpeed * dt;

    this.fpsFrames++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsTimer);
      this.fpsFrames = 0;
      this.fpsTimer = 0;
    }

    if (this.paused || this.gameOver) return;

    // Multi-Clip Cutscene Update
    if (this.cutscene?.active) {
      const cs = this.cutscene;
      cs.timer += dt;
      cs.clipTimer += dt;
      const clip = cs.clips[cs.clipIndex];
      if (!clip || cs.clipTimer >= clip.duration) {
        if (cs.clipIndex + 1 < cs.clips.length) {
          cs.clipIndex++;
          cs.clipTimer = 0;
          cs.caption = cs.clips[cs.clipIndex].dialogue;
          this.triggerCutsceneCue(cs.clips[cs.clipIndex]);
        } else {
          this.skipCutscene();
        }
      }
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.pInvuln > 0) this.pInvuln -= dt;
    if (this.pSwingTimer > 0) this.pSwingTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.doorBumpCooldown > 0) this.doorBumpCooldown -= dt;
    if (this.smokeTimer > 0) this.smokeTimer = Math.max(0, this.smokeTimer - dt);
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    if (this.empTimer > 0) this.empTimer = Math.max(0, this.empTimer - dt);
    if (this.blackoutTimer > 0) {
      this.blackoutTimer = Math.max(0, this.blackoutTimer - dt);
      for (const p of this.props) {
        if (p.type === 'camera' || p.type === 'detector') {
          p.disabledTimer = Math.max(p.disabledTimer ?? 0, 1.0);
        }
      }
    }
    if (this.cameraCooldown > 0) this.cameraCooldown = Math.max(0, this.cameraCooldown - dt);
    if (this.eventBannerTimer > 0) {
      this.eventBannerTimer -= dt;
      if (this.eventBannerTimer <= 0) this.eventBanner = null;
    }
    for (const p of this.props) {
      if (p.disabledTimer && p.disabledTimer > 0) {
        p.disabledTimer = Math.max(0, p.disabledTimer - dt);
      }
    }
    if (this.latestNoteTimer > 0) {
      this.latestNoteTimer -= dt;
      if (this.latestNoteTimer <= 0) this.latestNote = null;
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) p.active = false;
    }
    for (let i = 0; i < MAX_FLOATING; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) ft.active = false;
    }

    if (this.battle && this.battle.active) {
      this.updateBattle(dt);
      return;
    }

    if (this.isDemo) {
      this.updateDemoAI(dt);
    }

    if (!this.isDemo) {
      const prevHour = Math.floor(this.gameMinutes / 60) % 24;
      this.gameMinutes += dt * 1.8;
      const newHour = Math.floor(this.gameMinutes / 60) % 24;
      if (newHour < prevHour) {
        this.day++;
        this.stats.daysElapsed++;
        this.rollCallCheckedToday = false;
        this.missedRollCall = false;
        this.triggerDailyPrisonEvent();
      } else if (newHour === 14 && this.midDayEventDay !== this.day) {
        this.midDayEventDay = this.day;
        this.triggerDailyPrisonEvent();
      }

      const sched = this.getCurrentSchedule();
      if (sched.phase === 'ROLL_CALL' && !this.rollCallCheckedToday) {
        const distToYard = Math.hypot(
          this.px - (sched.targetTx + 0.5) * TILE_SIZE,
          this.py - (sched.targetTy + 0.5) * TILE_SIZE
        );
        if (distToYard < TILE_SIZE * 3.5) {
          this.rollCallCheckedToday = true;
          this.heat = Math.max(0, this.heat - 15);
          this.spawnFloatingText(this.px, this.py - 30, 'Roll Call Checked!', '#34d399');
          soundFX.playPickup();
        } else if (newHour >= sched.endHour - 1 && !this.missedRollCall) {
          this.missedRollCall = true;
          this.heat = Math.min(100, this.heat + 25);
          soundFX.playAlarm();
          this.spawnFloatingText(this.px, this.py - 30, 'Missed Roll Call! +25 Heat', '#ef4444');
        }
      }
    }

    for (const drop of this.droppedItems) {
      if (drop.pickupCooldown && drop.pickupCooldown > 0) {
        drop.pickupCooldown = Math.max(0, drop.pickupCooldown - dt);
      }
    }

    const cfg = this.getModeConfig();
    const isExtremeTier =
      this.map.id === 'inferno' ||
      this.map.id === 'abyss' ||
      this.map.id === 'oblivion' ||
      this.map.id === 'purgatory';
    const isApexTier = this.map.id === 'abyss' || this.map.id === 'oblivion' || this.map.id === 'purgatory';
    if (this.heat > cfg.minHeatFloor && !this.lockdown && cfg.heatDecayRate > 0) {
      this.heat = Math.max(cfg.minHeatFloor, this.heat - dt * cfg.heatDecayRate);
    } else if (this.heat < cfg.minHeatFloor) {
      this.heat = cfg.minHeatFloor;
    }
    this.lockdown = this.heat >= cfg.lockdownAt;

    // In Apocalypse mode, Hell+, or Nightmare/Cataclysm/Impossible?, spawn relentless Lockdown Hunters!
    if (
      !this.isDemo &&
      this.lockdown &&
      (this.mode === 'apocalypse' || isApexTier || (this.map.id === 'inferno' && this.mode !== 'standard'))
    ) {
      this.lockdownSpawnTimer -= dt;
      if (this.lockdownSpawnTimer <= 0) {
        this.lockdownSpawnTimer = this.map.id === 'purgatory' ? 16 : this.mode === 'apocalypse' ? 18 : 24;
        const activeStalkers = this.npcs.filter((n) => n.id.startsWith('stalker_') && n.state !== 'ko').length;
        const baseGuard = this.npcs.find((n) => n.role === 'guard' && n.waypoints.length > 0);
        if (activeStalkers < (this.map.id === 'purgatory' ? 3 : 2) && baseGuard) {
          const sx = (baseGuard.waypoints[0].tx + 0.5) * TILE_SIZE;
          const sy = (baseGuard.waypoints[0].ty + 0.5) * TILE_SIZE;
          this.npcs.push({
            id: `stalker_${Date.now()}_${Math.random()}`,
            name:
              this.map.id === 'purgatory'
                ? 'Omega Hunter'
                : this.map.id === 'oblivion'
                ? 'Black-Site Hunter'
                : this.map.id === 'abyss'
                ? 'Void Hunter'
                : this.mode === 'apocalypse'
                ? 'Apocalypse Hunter'
                : 'Hellfire Stalker',
            role: 'guard',
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            dir: 'down',
            hp: Math.round(155 * cfg.guardHpMul),
            maxHp: Math.round(155 * cfg.guardHpMul),
            speed: Math.round(120 * cfg.guardSpeedMul),
            state: 'chase',
            koTimer: 0,
            waypoints: [...baseGuard.waypoints],
            wpIndex: 0,
            attackCooldown: 0,
            walkPhase: 0,
            swingTimer: 0,
            speech: 'NO ESCAPE!',
            speechTimer: 3.5,
            looted: false,
            bribedTimer: 0,
            allyTimer: 0,
            koAlerted: false,
            shirtColor: '#7f1d1d',
            skinColor: '#fca5a5',
            hatColor: '#f43f5e',
          });
          soundFX.playAlarm();
          this.spawnFloatingText(this.px, this.py - 40, 'LOCKDOWN REINFORCEMENTS DEPLOYED!', '#f43f5e');
        }
      }
    }

    // Surveillance Camera Detection Check
    if (!this.isDemo && this.cameraCooldown <= 0 && this.smokeTimer <= 0 && this.empTimer <= 0 && this.blackoutTimer <= 0) {
      const disguiseCap =
        this.map.id === 'purgatory'
          ? 42
          : this.map.id === 'oblivion'
          ? 38
          : this.map.id === 'abyss'
          ? 32
          : this.map.id === 'inferno'
          ? 25
          : this.mode === 'nightmare'
          ? 35
          : 75;
      const disguised =
        this.outfit === 'guard' &&
        !this.lockdown &&
        this.mode !== 'apocalypse' &&
        this.heat < disguiseCap;
      if (!disguised) {
        const sched = this.getCurrentSchedule();
        const isLightsOut = sched.phase === 'LIGHTS_OUT';
        const heldId = this.getHeldItemId();
        const isHoldingContraband = Boolean(heldId && this.getItemDef(heldId)?.contraband);
        const isCommittingSuspiciousAct = this.pSwingTimer > 0 || isHoldingContraband;

        // In normal daily routine (Roll Call, Meals, Work, Exercise, Free Time), peaceful inmates walking aren't flagged!
        if (isCommittingSuspiciousAct || isLightsOut || this.lockdown) {
          for (const prop of this.props) {
            if (prop.type !== 'camera' || (prop.disabledTimer ?? 0) > 0) continue;
            const cx = (prop.tx + 0.5) * TILE_SIZE;
            const cy = (prop.ty + 0.5) * TILE_SIZE;
            const dist = Math.hypot(this.px - cx, this.py - cy);
            const camRange = TILE_SIZE * 2.65 * cfg.cameraRangeMul * (this.perks.camJammer ? 0.5 : 1.0);
            if (dist < camRange) {
              const ang = (prop.cameraAngle ?? 0) + Math.sin(this.time * (isExtremeTier ? 2.1 : 1.45) + prop.tx) * 0.85;
              const toPlayer = Math.atan2(this.py - cy, this.px - cx);
              const diff = Math.abs(Math.atan2(Math.sin(toPlayer - ang), Math.cos(toPlayer - ang)));
              if (diff < (isExtremeTier || this.mode === 'apocalypse' ? 0.55 : 0.42)) {
                const appliedHeat = this.addHeat(isExtremeTier ? 25 : 20);
                this.cameraCooldown = cfg.cameraCooldown;
                soundFX.playAlarm();
                this.spawnFloatingText(this.px, this.py - 32, `CAUGHT ON CAMERA! +${appliedHeat} Heat`, '#f43f5e');
                for (const n of this.npcs) {
                  if ((n.role === 'guard' || n.role === 'warden') && n.state !== 'ko') {
                    if (Math.hypot(n.x - this.px, n.y - this.py) < TILE_SIZE * (isExtremeTier || this.mode === 'apocalypse' ? 14 : 8)) {
                      n.state = 'chase';
                    }
                  }
                }
                break;
              }
            }
          }
        }
      }
    }

    // Contraband Detector Security Arches
    if (!this.isDemo && this.smokeTimer <= 0 && this.blackoutTimer <= 0 && this.empTimer <= 0) {
      const ptx = Math.floor(this.px / TILE_SIZE);
      const pty = Math.floor(this.py / TILE_SIZE);
      for (const prop of this.props) {
        if (prop.type === 'detector') {
          if (prop.detectorCooldown && prop.detectorCooldown > 0) {
            prop.detectorCooldown = Math.max(0, prop.detectorCooldown - dt);
          }
          if (prop.tx === ptx && prop.ty === pty) {
            if ((!prop.disabledTimer || prop.disabledTimer <= 0) && (!prop.detectorCooldown || prop.detectorCooldown <= 0)) {
              const hasContraband = this.inventory.some((id) => id && this.getItemDef(id)?.contraband);
              if (hasContraband) {
                const hasPouch = this.inventory.includes('contraband_pouch');
                if (hasPouch) {
                  prop.detectorCooldown = 2.5;
                  this.spawnFloatingText(this.px, this.py - 24, '🛡️ CONTRABAND SHIELDED BY POUCH', '#10b981');
                  soundFX.playCraft();
                } else {
                  prop.detectorCooldown = 3.5;
                  const appliedHeat = this.addHeat(30);
                  soundFX.playAlarm();
                  this.spawnSparkParticles(this.px, this.py, '#ef4444', 20);
                  this.spawnFloatingText(this.px, this.py - 24, `🚨 CONTRABAND DETECTED! +${appliedHeat} Heat`, '#ef4444');
                  for (const n of this.npcs) {
                    if ((n.role === 'guard' || n.role === 'warden' || n.role === 'skeleton_guard') && n.state !== 'ko') {
                      if (Math.hypot(n.x - this.px, n.y - this.py) < TILE_SIZE * 10) {
                        n.state = 'chase';
                        n.speech = 'DROP THE CONTRABAND!';
                        n.speechTimer = 2.5;
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    for (const v of this.vehicles) {
      if (v.nitroTimer > 0) v.nitroTimer = Math.max(0, v.nitroTimer - dt);
      if (v.nitroCooldown > 0) v.nitroCooldown = Math.max(0, v.nitroCooldown - dt);
    }

    if (this.activeVehicleId) {
      this.updateVehicleDriving(dt);
    } else {
      this.updatePlayerMovement(dt);
    }
    this.updateDoors(dt);

    if (!this.isDemo || this.demoClip !== 'prison_dig') {
      this.updateNPCs(dt);
    }

    const ptx = Math.floor(this.px / TILE_SIZE);
    const pty = Math.floor(this.py / TILE_SIZE);
    if (this.map.id === 'tutorial' && this.tutorialStepIndex === 0) {
      const step = TUTORIAL_STEPS[0];
      if (step.targetTx !== undefined && step.targetTy !== undefined) {
        if (Math.hypot(ptx - step.targetTx, pty - step.targetTy) <= 2.2) {
          this.advanceTutorial('move');
        }
      }
    }

    if (!this.isDemo) {
      const exitRadius = this.activeVehicleId ? TILE_SIZE * 1.15 : TILE_SIZE * 0.72;
      for (const prop of this.props) {
        if (prop.type === 'escape_zone') {
          const ex = (prop.tx + 0.5) * TILE_SIZE;
          const ey = (prop.ty + 0.5) * TILE_SIZE;
          if (Math.hypot(this.px - ex, this.py - ey) < exitRadius) {
            this.triggerEscape(prop.label ?? 'Freedom!');
            break;
          }
        }
      }
    }
  }

  private triggerDailyPrisonEvent() {
    if (this.map.id === 'tutorial' || this.map.id === 'sancell') return;
    if (this.mode === 'apocalypse') {
      this.addHeat(16);
      this.eventBanner = {
        title: 'PA: APOCALYPSE SWEEP',
        detail: 'Zero-mercy perimeter sweep! Heat spiked +16%.',
      };
      soundFX.playAlarm();
      this.eventBannerTimer = 6.5;
      return;
    }
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) {
      this.heat = Math.max(this.getModeConfig().minHeatFloor, this.heat - 25);
      this.eventBanner = {
        title: 'PA: SHIFT ROTATION',
        detail: 'Guards swapped shifts! Security Heat dropped by 25%.',
      };
      soundFX.playPickup();
    } else if (roll === 1) {
      this.money += 25;
      this.eventBanner = {
        title: 'PA: YARD SMUGGLE DROP',
        detail: 'Inmate stash paid out! +$25 Coins added to pocket.',
      };
      soundFX.playCraft();
    } else if (roll === 2) {
      this.empTimer = Math.max(this.empTimer, 18);
      for (const p of this.props) {
        if (p.type === 'camera') p.disabledTimer = Math.max(p.disabledTimer ?? 0, 18);
      }
      this.eventBanner = {
        title: 'PA: POWER SURGE',
        detail: 'All security cameras glitched offline for 18 seconds!',
      };
      soundFX.playUnlock();
    } else {
      this.addHeat(12);
      this.eventBanner = {
        title: 'PA: SURPRISE INSPECTION',
        detail: 'Warden ordered sweep patrols! +12% Heat — keep cool!',
      };
      soundFX.playAlarm();
    }
    this.eventBannerTimer = 6.5;
  }

  private updateDemoAI(dt: number) {
    this.demoActionTimer += dt;
    this.joyX = 0;
    this.joyY = 0;
    if (this.demoClip === 'prison_dig') {
      if (this.demoActionTimer > 1.2) {
        this.demoActionTimer = 0;
        const key = '6,20';
        const state = this.digTiles.get(key);
        if (state) {
          state.stages = (state.stages + 1) % 4;
          this.pSwingTimer = 0.28;
          this.spawnDirtParticles(6.5 * TILE_SIZE, 20.5 * TILE_SIZE, 10);
          this.spawnFloatingText(6.5 * TILE_SIZE, 20 * TILE_SIZE, state.stages === 0 ? 'Resetting...' : `Dig ${state.stages}/3!`, '#facc15');
        }
      }
      this.px = 6.5 * TILE_SIZE + Math.sin(this.time * 1.4) * 26;
      this.py = 19.2 * TILE_SIZE;
      this.pDir = 'down';
      this.pWalkPhase += dt * 5;
    } else if (this.demoClip === 'train_sprint') {
      this.px = 19 * TILE_SIZE + Math.sin(this.time * 1.1) * 280;
      this.py = 4.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.1) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 11;
    } else if (this.demoClip === 'boat_brawl') {
      this.px = 18 * TILE_SIZE + Math.cos(this.time * 1.2) * 140;
      this.py = 5.5 * TILE_SIZE + Math.sin(this.time * 2.0) * 45;
      this.pDir = 'right';
      this.pWalkPhase += dt * 9;
      if (this.demoActionTimer > 1.6) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 20, this.py, '#facc15', 8);
      }
    } else if (this.demoClip === 'airship_sky') {
      this.px = 17.5 * TILE_SIZE + Math.sin(this.time * 1.15) * 190;
      this.py = 4.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.15) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 10;
    } else if (this.demoClip === 'space_breach') {
      this.px = 14.5 * TILE_SIZE + Math.sin(this.time * 1.3) * 130;
      this.py = 10.5 * TILE_SIZE + Math.cos(this.time * 1.7) * 35;
      this.pDir = Math.cos(this.time * 1.3) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 8;
      if (this.demoActionTimer > 1.4) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#38bdf8', 8);
      }
    } else if (this.demoClip === 'volcano_heist') {
      this.px = 17.5 * TILE_SIZE + Math.sin(this.time * 1.1) * 160;
      this.py = 8.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.1) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 9;
    } else if (this.demoClip === 'haunted_crypt') {
      this.px = 14.5 * TILE_SIZE + Math.sin(this.time * 1.0) * 180;
      this.py = 14.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.0) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 8;
    } else if (this.demoClip === 'cyber_laser') {
      this.px = 16.5 * TILE_SIZE + Math.sin(this.time * 1.35) * 150;
      this.py = 8.5 * TILE_SIZE + Math.cos(this.time * 1.6) * 28;
      this.pDir = Math.cos(this.time * 1.35) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 11;
      if (this.demoActionTimer > 1.3) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 12, this.py, '#22d3ee', 10);
      }
    } else if (this.demoClip === 'casino_heist') {
      this.px = 16.5 * TILE_SIZE + Math.sin(this.time * 1.15) * 165;
      this.py = 10.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.15) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 9;
    } else if (this.demoClip === 'moonbase_eva') {
      this.px = 10.5 * TILE_SIZE + Math.sin(this.time * 1.25) * 110;
      this.py = 8.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.25) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 8;
      if (this.demoActionTimer > 1.5) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#c084fc', 10);
      }
    } else if (this.demoClip === 'inferno_hell') {
      this.px = 18.5 * TILE_SIZE + Math.sin(this.time * 1.35) * 210;
      this.py = 9.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.35) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 11;
      if (this.demoActionTimer > 1.2) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#f97316', 12);
      }
    } else if (this.demoClip === 'sewer_crawl') {
      this.px = 15.5 * TILE_SIZE + Math.sin(this.time * 1.15) * 165;
      this.py = 7.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.15) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 9;
      if (this.demoActionTimer > 1.4) {
        this.demoActionTimer = 0;
        this.spawnSparkParticles(this.px + 12, this.py, '#4ade80', 9);
      }
    } else if (this.demoClip === 'timevault_warp') {
      this.px = 15.5 * TILE_SIZE + Math.sin(this.time * 1.3) * 165;
      this.py = 9.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.3) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 10;
      if (this.demoActionTimer > 1.2) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#22d3ee', 12);
      }
    } else if (this.demoClip === 'abyss_void') {
      this.px = 18.5 * TILE_SIZE + Math.sin(this.time * 1.45) * 210;
      this.py = 9.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.45) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 11;
      if (this.demoActionTimer > 1.1) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#a855f7', 14);
      }
    } else if (this.demoClip === 'oblivion_site') {
      this.px = 19.5 * TILE_SIZE + Math.sin(this.time * 1.5) * 220;
      this.py = 9.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.5) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 12;
      if (this.demoActionTimer > 1.0) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#22d3ee', 14);
      }
    } else if (this.demoClip === 'micro_cruise') {
      this.px = 7.0 * TILE_SIZE + Math.sin(this.time * 1.7) * 55;
      this.py = 6.5 * TILE_SIZE + Math.cos(this.time * 1.3) * 18;
      this.pDir = Math.cos(this.time * 1.7) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 11;
    } else if (this.demoClip === 'truman_cruise') {
      const demoCar = this.vehicles.find((v) => v.id === this.activeVehicleId) ?? this.vehicles[0];
      if (demoCar) {
        const tCycle = this.time * 0.9;
        demoCar.x = 22.5 * TILE_SIZE + Math.sin(tCycle) * (11.5 * TILE_SIZE);
        demoCar.y = 7.8 * TILE_SIZE;
        demoCar.angle = Math.cos(tCycle) >= 0 ? 0 : Math.PI;
        demoCar.speed = 210;
        this.px = demoCar.x;
        this.py = demoCar.y;
        if (this.demoActionTimer > 0.16) {
          this.demoActionTimer = 0;
          this.spawnSparkParticles(
            demoCar.x - Math.cos(demoCar.angle) * 20,
            demoCar.y - Math.sin(demoCar.angle) * 20,
            '#38bdf8',
            4
          );
        }
      }
    } else if (this.demoClip === 'frostspire_patrol') {
      this.px = 38.5 * TILE_SIZE + Math.sin(this.time * 1.2) * (6.5 * TILE_SIZE);
      this.py = 44.5 * TILE_SIZE + Math.cos(this.time * 0.9) * 28;
      this.pDir = Math.cos(this.time * 1.2) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 10;
    } else if (this.demoClip === 'nano_torture') {
      this.px = 5.5 * TILE_SIZE + Math.sin(this.time * 2.2) * (2.6 * TILE_SIZE);
      this.py = 4.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 2.2) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 14;
    } else if (this.demoClip === 'city300_ringroad') {
      const demoCar = this.vehicles.find((v) => v.id === this.activeVehicleId) ?? this.vehicles[0];
      if (demoCar) {
        const tCycle = this.time * 0.55;
        demoCar.x = 149.5 * TILE_SIZE + Math.sin(tCycle) * (18 * TILE_SIZE);
        demoCar.y = 9.5 * TILE_SIZE;
        demoCar.angle = Math.cos(tCycle) >= 0 ? 0 : Math.PI;
        demoCar.speed = 310;
        this.px = demoCar.x;
        this.py = demoCar.y;
        if (this.demoActionTimer > 0.12) {
          this.demoActionTimer = 0;
          this.spawnSparkParticles(
            demoCar.x - Math.cos(demoCar.angle) * 20,
            demoCar.y - Math.sin(demoCar.angle) * 20,
            '#facc15',
            4
          );
        }
      }
    } else if (this.demoClip === 'purgatory_omega') {
      this.px = 20.5 * TILE_SIZE + Math.sin(this.time * 1.65) * 240;
      this.py = 9.5 * TILE_SIZE;
      this.pDir = Math.cos(this.time * 1.65) > 0 ? 'right' : 'left';
      this.pWalkPhase += dt * 13;
      if (this.demoActionTimer > 0.9) {
        this.demoActionTimer = 0;
        this.pSwingTimer = 0.25;
        this.spawnSparkParticles(this.px + 14, this.py, '#f43f5e', 16);
      }
    }
  }

  private updatePlayerMovement(dt: number) {
    let ix = this.joyX;
    let iy = this.joyY;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) iy -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) iy += 1;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) ix -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) ix += 1;

    const len = Math.hypot(ix, iy);
    if (len > 0.05) {
      ix /= Math.max(1, len);
      iy /= Math.max(1, len);
      if (Math.abs(ix) > Math.abs(iy)) {
        this.pDir = ix < 0 ? 'left' : 'right';
      } else {
        this.pDir = iy < 0 ? 'up' : 'down';
      }

      const wantSprint = this.sprinting || this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight');
      const canSprint = wantSprint && (this.stamina > 4 || this.speedBoostTimer > 0);
      const boostMul = this.speedBoostTimer > 0 ? 1.38 : 1.0;
      const baseSpeed = (canSprint ? 215 : 148) * boostMul;
      if (canSprint && this.speedBoostTimer <= 0) {
        this.stamina = Math.max(0, this.stamina - dt * 22);
      } else {
        this.stamina = Math.min(this.maxStamina, this.stamina + dt * 14);
      }

      this.moveEntityWithCollision(ix * baseSpeed * dt, iy * baseSpeed * dt);
      this.pWalkPhase += dt * (canSprint ? 15 : 10);
      this.stepSoundTimer -= dt;
      if (this.stepSoundTimer <= 0 && !this.isDemo) {
        soundFX.playStep();
        this.stepSoundTimer = canSprint ? 0.22 : 0.32;
      }
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 18);
    }

    const lerp = 1 - Math.exp(-10 * dt);
    this.camX += (this.px - this.camX) * lerp;
    this.camY += (this.py - this.camY) * lerp;
    this.camZoom += (this.targetZoom - this.camZoom) * Math.min(1, dt * 14);

    for (let i = this.droppedItems.length - 1; i >= 0; i--) {
      const drop = this.droppedItems[i];
      if (drop.pickupCooldown && drop.pickupCooldown > 0) continue;
      if (Math.hypot(this.px - drop.x, this.py - drop.y) < 30) {
        if (this.addItem(drop.itemId)) {
          this.droppedItems.splice(i, 1);
        }
      }
    }
  }

  private checkDoorCollisionMessage(x: number, y: number) {
    if (this.isDemo || this.doorBumpCooldown > 0) return;
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    const door = this.doors.find((d) => d.tx === tx && d.ty === ty && d.openProgress < 0.65);
    if (door && door.lockColor !== 'none') {
      this.doorBumpCooldown = 1.1;
      soundFX.playDoorLocked();
      this.spawnFloatingText(
        (door.tx + 0.5) * TILE_SIZE,
        door.ty * TILE_SIZE - 10,
        `Locked! Need ${door.lockColor.toUpperCase()} Key (Press E)`,
        '#f43f5e'
      );
    }
  }

  private isHazardOrExteriorTile(t: MapDefinition['tiles'][number][number]): boolean {
    return (
      t === 'void' ||
      t === 'floor_water' ||
      t === 'floor_sand' ||
      (t === 'floor_road' && this.map.theme === 'bus') ||
      t === 'floor_sky' ||
      t === 'floor_abyss' ||
      t === 'floor_starfield' ||
      t === 'floor_lava' ||
      t === 'floor_void_storm' ||
      t === 'floor_skyline' ||
      t === 'floor_nebula' ||
      t === 'floor_magma_rift' ||
      t === 'floor_sludge' ||
      t === 'floor_chrono'
    );
  }

  private isSolidAtPixel(x: number, y: number): boolean {
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= this.map.width || ty >= this.map.height) return true;
    const t = this.map.tiles[ty][tx];

    if (t === 'dirt_diggable' || t === 'wall_weak') {
      const dig = this.digTiles.get(`${tx},${ty}`);
      return !dig || dig.stages < 3;
    }

    if (this.isHazardOrExteriorTile(t)) return true;
    if (isWallTile(t)) return true;

    const door = this.doors.find((d) => d.tx === tx && d.ty === ty);
    if (door && door.openProgress < 0.65) {
      return true;
    }

    const prop = this.props.find((p) => p.tx === tx && p.ty === ty);
    if (
      prop &&
      prop.type !== 'escape_zone' &&
      prop.type !== 'boss_altar' &&
      prop.type !== 'vent' &&
      prop.type !== 'secret_note' &&
      prop.type !== 'camera' &&
      prop.type !== 'detector'
    ) {
      return true;
    }

    return false;
  }

  private moveEntityWithCollision(dx: number, dy: number) {
    const r = 11;
    const nx = this.px + dx;
    const hitX =
      this.isSolidAtPixel(nx - r, this.py - r) ||
      this.isSolidAtPixel(nx + r, this.py - r) ||
      this.isSolidAtPixel(nx - r, this.py + r) ||
      this.isSolidAtPixel(nx + r, this.py + r);
    if (!hitX) {
      this.px = nx;
    } else {
      this.checkDoorCollisionMessage(nx + Math.sign(dx) * r, this.py);
    }

    const ny = this.py + dy;
    const hitY =
      this.isSolidAtPixel(this.px - r, ny - r) ||
      this.isSolidAtPixel(this.px + r, ny - r) ||
      this.isSolidAtPixel(this.px - r, ny + r) ||
      this.isSolidAtPixel(this.px + r, ny + r);
    if (!hitY) {
      this.py = ny;
    } else {
      this.checkDoorCollisionMessage(this.px, ny + Math.sign(dy) * r);
    }
  }

  public getActiveVehicle(): VehicleEntity | null {
    if (!this.activeVehicleId) return null;
    return this.vehicles.find((v) => v.id === this.activeVehicleId) ?? null;
  }

  private findNearestVehicle(range: number): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = range;
    for (const v of this.vehicles) {
      const d = Math.hypot(this.px - v.x, this.py - v.y);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  public enterVehicle(v: VehicleEntity): boolean {
    if (v.locked && v.keyColor && !this.hasKey(v.keyColor)) {
      const masterIdx =
        v.keyColor === 'yellow' || v.keyColor === 'cyan' || v.keyColor === 'green'
          ? this.hasItemInInventory('master_lockpick')
          : -1;
      const pickIdx =
        v.keyColor === 'yellow' || v.keyColor === 'cyan'
          ? this.hasItemInInventory('lockpick')
          : -1;
      if (masterIdx !== -1) {
        v.locked = false;
        soundFX.playUnlock();
        this.spawnFloatingText(v.x, v.y - 26, `Master-Picked ${v.label}!`, '#facc15');
      } else if (pickIdx !== -1) {
        this.inventory[pickIdx] = null;
        v.locked = false;
        soundFX.playUnlock();
        this.spawnFloatingText(v.x, v.y - 26, `Lockpicked ${v.label}!`, '#38bdf8');
      } else {
        soundFX.playDoorLocked();
        this.spawnFloatingText(v.x, v.y - 26, `Locked! Need ${v.keyColor.toUpperCase()} Key`, '#f43f5e');
        return false;
      }
    }
    this.activeVehicleId = v.id;
    v.occupied = true;
    this.px = v.x;
    this.py = v.y;
    if (!this.isDemo) soundFX.playEngineRev();
    this.spawnFloatingText(v.x, v.y - 28, `Driving ${v.label}! SPACE: Nitro · E: Exit`, '#38bdf8');
    return true;
  }

  public exitVehicle() {
    const v = this.getActiveVehicle();
    this.activeVehicleId = null;
    if (!v) return;
    v.occupied = false;
    v.vx = 0;
    v.vy = 0;
    v.speed = 0;
    const dirs = [
      { dx: 0, dy: TILE_SIZE * 0.9 },
      { dx: 0, dy: -TILE_SIZE * 0.9 },
      { dx: -TILE_SIZE * 0.9, dy: 0 },
      { dx: TILE_SIZE * 0.9, dy: 0 },
    ];
    let placed = false;
    for (const d of dirs) {
      const tx = v.x + d.dx;
      const ty = v.y + d.dy;
      if (!this.isSolidAtPixel(tx, ty)) {
        this.px = tx;
        this.py = ty;
        placed = true;
        break;
      }
    }
    if (!placed) {
      this.px = v.x;
      this.py = v.y;
    }
    soundFX.playDoorOpen();
    this.spawnFloatingText(this.px, this.py - 24, `Exited ${v.label}`, '#cbd5e1');
  }

  public triggerVehicleBoost(): boolean {
    const v = this.getActiveVehicle();
    if (!v) return false;
    if (v.nitroCooldown > 0) {
      this.spawnFloatingText(v.x, v.y - 28, `Nitro Recharging (${v.nitroCooldown.toFixed(1)}s)`, '#fbbf24');
      return true;
    }
    v.nitroTimer = 1.45;
    v.nitroCooldown = 3.2;
    soundFX.playEngineRev();
    this.shakeTimer = 0.14;
    this.spawnSparkParticles(v.x, v.y, '#38bdf8', 18);
    this.spawnFloatingText(v.x, v.y - 30, 'NITRO BOOST!!', '#22d3ee');
    return true;
  }

  public honkOrActionVehicle(): boolean {
    const v = this.getActiveVehicle();
    if (!v) return false;
    soundFX.playHorn();
    if (v.kind === 'cruiser') {
      v.sirenOn = !v.sirenOn;
      this.spawnFloatingText(v.x, v.y - 30, v.sirenOn ? 'SIREN ON!' : 'SIREN OFF', '#60a5fa');
    } else {
      this.spawnFloatingText(v.x, v.y - 30, 'HONK! HONK!', '#facc15');
    }
    return true;
  }

  private tryVehicleSmashFront(v: VehicleEntity) {
    const frontX = v.x + Math.cos(v.angle) * 24;
    const frontY = v.y + Math.sin(v.angle) * 24;
    const tx = Math.floor(frontX / TILE_SIZE);
    const ty = Math.floor(frontY / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= this.map.width || ty >= this.map.height) return;

    const tile = this.map.tiles[ty][tx];
    if (tile === 'wall_fence' || tile === 'wall_weak') {
      if (tile === 'wall_fence') {
        const floorReplace =
          this.map.theme === 'frostspire' || this.map.theme === 'snow'
            ? 'floor_snow'
            : this.map.theme === 'truman_town'
            ? 'floor_road'
            : 'floor_grass';
        this.map.tiles[ty][tx] = floorReplace;
        this.floorCanvas = bakeFloorCanvas(this.map.tiles, this.map.theme);
      } else {
        this.digTiles.set(`${tx},${ty}`, { stages: 3, maxStages: 3 });
      }
      soundFX.playCrash();
      this.shakeTimer = 0.24;
      this.addHeat(16);
      this.spawnSparkParticles(frontX, frontY, '#fb923c', 26);
      this.spawnFloatingText(frontX, frontY - 22, 'NITRO SMASH!!', '#facc15');
    }
  }

  private updateVehicleDriving(dt: number) {
    const v = this.getActiveVehicle();
    if (!v) {
      this.activeVehicleId = null;
      return;
    }

    let ix = this.joyX;
    let iy = this.joyY;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) iy -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) iy += 1;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) ix -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) ix += 1;

    const baseMax = v.kind === 'sports' ? 320 : v.kind === 'cruiser' ? 280 : v.kind === 'van' ? 230 : 255;
    const wantBoost = v.nitroTimer > 0;
    const maxSpd = baseMax * (wantBoost ? 1.68 : 1.0);
    const inputLen = Math.hypot(ix, iy);

    if (inputLen > 0.08) {
      const targetAngle = Math.atan2(iy, ix);
      const diff = Math.atan2(Math.sin(targetAngle - v.angle), Math.cos(targetAngle - v.angle));
      v.angle += diff * Math.min(1, dt * 10.5);
      v.speed = Math.min(maxSpd, v.speed + (wantBoost ? 640 : 420) * dt);
    } else if (wantBoost) {
      v.speed = Math.min(maxSpd, v.speed + 540 * dt);
    } else {
      v.speed *= Math.exp(-6.5 * dt);
      if (Math.abs(v.speed) < 4) v.speed = 0;
    }

    v.vx = Math.cos(v.angle) * v.speed;
    v.vy = Math.sin(v.angle) * v.speed;

    if (wantBoost || Math.abs(v.speed) > baseMax * 0.95) {
      this.tryVehicleSmashFront(v);
      if (Math.random() < dt * 28) {
        this.spawnSparkParticles(
          v.x - Math.cos(v.angle) * 20,
          v.y - Math.sin(v.angle) * 20,
          wantBoost ? '#22d3ee' : '#cbd5e1',
          2
        );
      }
    }

    const r = 13;
    const nx = v.x + v.vx * dt;
    const hitX =
      this.isSolidAtPixel(nx - r, v.y - r) ||
      this.isSolidAtPixel(nx + r, v.y - r) ||
      this.isSolidAtPixel(nx - r, v.y + r) ||
      this.isSolidAtPixel(nx + r, v.y + r);
    if (!hitX) {
      v.x = nx;
    } else {
      if (Math.abs(v.speed) > 150 && !this.isDemo) {
        soundFX.playCrash();
        this.shakeTimer = 0.1;
      }
      v.speed *= 0.35;
      this.checkDoorCollisionMessage(nx + Math.sign(v.vx) * r, v.y);
    }

    const ny = v.y + v.vy * dt;
    const hitY =
      this.isSolidAtPixel(v.x - r, ny - r) ||
      this.isSolidAtPixel(v.x + r, ny - r) ||
      this.isSolidAtPixel(v.x - r, ny + r) ||
      this.isSolidAtPixel(v.x + r, ny + r);
    if (!hitY) {
      v.y = ny;
    } else {
      if (Math.abs(v.speed) > 150 && !this.isDemo) {
        soundFX.playCrash();
        this.shakeTimer = 0.1;
      }
      v.speed *= 0.35;
      this.checkDoorCollisionMessage(v.x, ny + Math.sign(v.vy) * r);
    }

    // Ramming NPCs with speeding vehicle knocks them out!
    if (Math.abs(v.speed) > 135 && !this.isDemo) {
      for (const npc of this.npcs) {
        if (npc.state === 'ko' || npc.triggersBattle) continue;
        if (Math.hypot(npc.x - v.x, npc.y - v.y) < 34) {
          npc.hp = 0;
          npc.state = 'ko';
          npc.koTimer = 30;
          npc.koAlerted = true;
          soundFX.playCrash();
          this.shakeTimer = 0.14;
          this.spawnSparkParticles(npc.x, npc.y, '#ef4444', 14);
          this.spawnFloatingText(npc.x, npc.y - 30, 'RAMMED KO!', '#facc15');
          if (npc.role === 'guard' || npc.role === 'warden') {
            this.stats.guardsKO++;
            this.addHeat(18);
          }
          if (npc.dropKey) {
            const keyItemId =
              npc.dropKey === 'yellow'
                ? 'yellow_key'
                : npc.dropKey === 'cyan'
                ? 'cyan_key'
                : npc.dropKey === 'green'
                ? 'green_key'
                : npc.dropKey === 'bone'
                ? 'bone_key'
                : 'red_keycard';
            this.addItem(keyItemId);
            npc.dropKey = undefined;
          }
        }
      }
    }

    this.px = v.x;
    this.py = v.y;
    const lerp = 1 - Math.exp(-10 * dt);
    this.camX += (this.px - this.camX) * lerp;
    this.camY += (this.py - this.camY) * lerp;
    this.camZoom += (this.targetZoom - this.camZoom) * Math.min(1, dt * 14);
  }

  private updateDoors(dt: number) {
    const ptx = Math.floor(this.px / TILE_SIZE);
    const pty = Math.floor(this.py / TILE_SIZE);

    for (const d of this.doors) {
      const playerNear = Math.hypot(this.px - (d.tx + 0.5) * TILE_SIZE, this.py - (d.ty + 0.5) * TILE_SIZE) < TILE_SIZE * 1.15;
      const npcNear = this.npcs.some(
        (n) => n.state !== 'ko' && Math.hypot(n.x - (d.tx + 0.5) * TILE_SIZE, n.y - (d.ty + 0.5) * TILE_SIZE) < TILE_SIZE * 1.15
      );

      if (d.lockColor === 'none' && (playerNear || npcNear)) {
        if (!d.isOpen && playerNear && !this.isDemo) soundFX.playDoorOpen();
        d.isOpen = true;
        d.openTimer = 1.6;
      }

      if (d.isOpen) {
        d.openProgress = Math.min(1, d.openProgress + dt * 5.2);
        if (d.openTimer > 0) {
          d.openTimer -= dt;
        } else if (!(ptx === d.tx && pty === d.ty)) {
          d.isOpen = false;
        }
      } else {
        d.openProgress = Math.max(0, d.openProgress - dt * 4.5);
      }
    }
  }

  private updateNPCs(dt: number) {
    // Periodic autonomous prison yard skirmishes between inmates/guards so the prison feels alive!
    if (!this.isDemo) {
      this.skirmishCooldown -= dt;
      if (this.skirmishCooldown <= 0) {
        this.skirmishCooldown = 16 + Math.random() * 8;
        const candidates = this.npcs.filter(
          (n) =>
            n.role === 'inmate' &&
            n.state !== 'ko' &&
            !(n.allyTimer && n.allyTimer > 0) &&
            !(n.distractTimer && n.distractTimer > 0) &&
            !n.brawlTargetId
        );
        for (const n1 of candidates) {
          const target = this.npcs.find(
            (n2) =>
              n2.id !== n1.id &&
              n2.state !== 'ko' &&
              (n2.role === 'inmate' || n2.role === 'guard') &&
              !(n2.bribedTimer && n2.bribedTimer > 0) &&
              Math.hypot(n2.x - n1.x, n2.y - n1.y) < TILE_SIZE * 3.4
          );
          if (target) {
            n1.brawlTargetId = target.id;
            n1.distractTimer = 7.5;
            n1.speech = target.role === 'inmate' ? 'Hey! Watch where you step!' : 'Back off, officer!';
            n1.speechTimer = 3.2;
            if (target.role === 'inmate') {
              target.brawlTargetId = n1.id;
              target.distractTimer = 7.5;
              target.speech = 'You want a piece of me?!';
              target.speechTimer = 3.2;
            }
            break;
          }
        }
      }
    }

    const activeDistractors = this.npcs.filter(
      (n) =>
        (n.role === 'inmate' || n.role === 'trader') &&
        n.state !== 'ko' &&
        ((n.distractTimer && n.distractTimer > 0) || (n.allyTimer && n.allyTimer > 0) || Boolean(n.brawlTargetId))
    );

    for (const npc of this.npcs) {
      if (npc.speechTimer > 0) npc.speechTimer -= dt;
      if (npc.swingTimer > 0) npc.swingTimer -= dt;
      if (npc.attackCooldown > 0) npc.attackCooldown -= dt;
      if (npc.bribedTimer && npc.bribedTimer > 0) npc.bribedTimer -= dt;
      if (npc.allyTimer && npc.allyTimer > 0) {
        npc.allyTimer = Math.max(0, npc.allyTimer - dt);
      }
      if (npc.distractTimer && npc.distractTimer > 0) {
        npc.distractTimer = Math.max(0, npc.distractTimer - dt);
        if (npc.distractTimer <= 0 && !(npc.allyTimer && npc.allyTimer > 0)) {
          npc.brawlTargetId = undefined;
        }
      }

      if (npc.state === 'ko') {
        npc.koTimer -= dt;
        if (npc.koTimer <= 0) {
          npc.state = npc.role === 'inmate' || npc.role === 'trader' ? 'wander' : 'patrol';
          npc.hp = npc.maxHp;
          npc.looted = false;
          npc.koAlerted = false;
          npc.brawlTargetId = undefined;
          npc.allyTimer = 0;
        }
        continue;
      }

      // Friendly NPCs (Inmates & Traders) interacting, distracting, brawling, or rioting vs guards!
      if (npc.role === 'inmate' || npc.role === 'trader') {
        if (npc.allyTimer && npc.allyTimer > 0) {
          // Riot ally: actively hunts and punches guards!
          let guardTarget: NPCEntity | null = null;
          let bestGd = Infinity;
          for (const g of this.npcs) {
            if ((g.role === 'guard' || g.role === 'warden' || g.role === 'skeleton_guard') && g.state !== 'ko') {
              const d = Math.hypot(g.x - npc.x, g.y - npc.y);
              if (d < bestGd) {
                bestGd = d;
                guardTarget = g;
              }
            }
          }
          if (guardTarget) {
            const ang = Math.atan2(guardTarget.y - npc.y, guardTarget.x - npc.x);
            if (bestGd > 34) {
              this.moveNPC(npc, Math.cos(ang) * npc.speed * 1.32 * dt, Math.sin(ang) * npc.speed * 1.32 * dt);
            } else if (npc.attackCooldown <= 0) {
              npc.swingTimer = 0.25;
              npc.attackCooldown = 0.9;
              const dmg = 18;
              guardTarget.hp -= dmg;
              this.spawnSparkParticles(guardTarget.x, guardTarget.y, '#fb923c', 8);
              this.spawnFloatingText(guardTarget.x, guardTarget.y - 24, `-${dmg}`, '#fb923c');
              if (guardTarget.hp <= 0) {
                guardTarget.hp = 0;
                guardTarget.state = 'ko';
                guardTarget.koTimer = 28;
                this.stats.guardsKO++;
                this.advanceTask('ko_guard', 1);
                this.spawnFloatingText(guardTarget.x, guardTarget.y - 38, 'RIOT KO!', '#facc15');
                if (guardTarget.dropKey) {
                  const keyItemId =
                    guardTarget.dropKey === 'yellow'
                      ? 'yellow_key'
                      : guardTarget.dropKey === 'cyan'
                      ? 'cyan_key'
                      : guardTarget.dropKey === 'green'
                      ? 'green_key'
                      : guardTarget.dropKey === 'bone'
                      ? 'bone_key'
                      : 'red_keycard';
                  this.droppedItems.push({
                    id: `drop_${Date.now()}_${Math.random()}`,
                    itemId: keyItemId,
                    x: guardTarget.x,
                    y: guardTarget.y,
                    bobOffset: Math.random() * 6,
                  });
                  guardTarget.dropKey = undefined;
                }
              }
            }
            continue;
          }
        }

        if (npc.brawlTargetId) {
          const target = this.npcs.find((n) => n.id === npc.brawlTargetId && n.state !== 'ko');
          if (!target) {
            npc.brawlTargetId = undefined;
          } else {
            const distB = Math.hypot(target.x - npc.x, target.y - npc.y);
            const ang = Math.atan2(target.y - npc.y, target.x - npc.x);
            if (distB > 34) {
              this.moveNPC(npc, Math.cos(ang) * npc.speed * 1.2 * dt, Math.sin(ang) * npc.speed * 1.2 * dt);
            } else if (npc.attackCooldown <= 0) {
              npc.swingTimer = 0.25;
              npc.attackCooldown = 1.05;
              target.hp -= 8;
              this.spawnSparkParticles(target.x, target.y, '#fbbf24', 6);
              this.spawnFloatingText(target.x, target.y - 24, '-8', '#fbbf24');
              if (target.hp <= 0) {
                target.hp = 0;
                target.state = 'ko';
                target.koTimer = 14;
                target.brawlTargetId = undefined;
                npc.brawlTargetId = undefined;
                npc.distractTimer = 0;
                this.spawnFloatingText(target.x, target.y - 36, 'KNOCKED OUT!', '#f87171');
              }
            }
            continue;
          }
        }

        if (npc.distractTimer && npc.distractTimer > 0 && npc.distractTargetX !== undefined && npc.distractTargetY !== undefined) {
          const nearGuard = this.npcs.find(
            (g) =>
              (g.role === 'guard' || g.role === 'warden' || g.role === 'skeleton_guard') &&
              g.state !== 'ko' &&
              Math.hypot(g.x - npc.x, g.y - npc.y) < 38
          );
          if (nearGuard && npc.attackCooldown <= 0) {
            npc.swingTimer = 0.25;
            npc.attackCooldown = 1.1;
            nearGuard.hp -= 10;
            this.spawnSparkParticles(nearGuard.x, nearGuard.y, '#fb923c', 6);
            this.spawnFloatingText(nearGuard.x, nearGuard.y - 24, '-10', '#fb923c');
            if (nearGuard.hp <= 0) {
              nearGuard.hp = 0;
              nearGuard.state = 'ko';
              nearGuard.koTimer = 24;
              this.spawnFloatingText(nearGuard.x, nearGuard.y - 36, 'GUARD KO!', '#facc15');
            }
          } else {
            const ang = Math.atan2(npc.distractTargetY - npc.y, npc.distractTargetX - npc.x);
            const dist = Math.hypot(npc.distractTargetX - npc.x, npc.distractTargetY - npc.y);
            if (dist > 44) {
              this.moveNPC(npc, Math.cos(ang) * npc.speed * 1.25 * dt, Math.sin(ang) * npc.speed * 1.25 * dt);
            }
          }
          continue;
        }
      }

      const distToPlayer = Math.hypot(this.px - npc.x, this.py - npc.y);

      const isHostileRole = npc.role === 'guard' || npc.role === 'warden' || npc.role === 'skeleton_guard' || npc.role === 'sans_boss';
      if (isHostileRole && !this.isDemo && !(npc.bribedTimer && npc.bribedTimer > 0)) {
        // React to unseen KO'd fellow guards!
        const fallenGuard = this.npcs.find(
          (o) =>
            o.id !== npc.id &&
            o.state === 'ko' &&
            !o.koAlerted &&
            (o.role === 'guard' || o.role === 'warden') &&
            Math.hypot(o.x - npc.x, o.y - npc.y) < TILE_SIZE * 4.5
        );
        if (fallenGuard) {
          fallenGuard.koAlerted = true;
          npc.speech = 'OFFICER DOWN!!';
          npc.speechTimer = 3.2;
          this.addHeat(12);
          soundFX.playAlarm();
          this.spawnFloatingText(npc.x, npc.y - 32, 'GUARD SPOTTED KO OFFICER! +Heat', '#f43f5e');
        }

        // Intercept & fight distracted / rioting / brawling inmates!
        const playerIsCloseThreat = npc.state === 'chase' && distToPlayer < TILE_SIZE * 3.2;
        if (!playerIsCloseThreat && activeDistractors.length > 0 && npc.role !== 'sans_boss') {
          let targetInmate: NPCEntity | null = null;
          let bestInmD = Infinity;
          for (const dInm of activeDistractors) {
            const pullRange = dInm.allyTimer && dInm.allyTimer > 0 ? TILE_SIZE * 10.5 : TILE_SIZE * 7.5;
            const d = Math.hypot(dInm.x - npc.x, dInm.y - npc.y);
            if (d < pullRange && d < bestInmD) {
              bestInmD = d;
              targetInmate = dInm;
            }
          }
          if (targetInmate) {
            npc.state = 'patrol';
            if (npc.speechTimer <= 0) {
              npc.speech = targetInmate.brawlTargetId ? 'BREAK IT UP!' : 'FREEZE, INMATE!';
              npc.speechTimer = 2.4;
            }
            const ang = Math.atan2(targetInmate.y - npc.y, targetInmate.x - npc.x);
            if (bestInmD > 34) {
              this.moveNPC(npc, Math.cos(ang) * npc.speed * 1.18 * dt, Math.sin(ang) * npc.speed * 1.18 * dt);
            } else if (npc.attackCooldown <= 0) {
              npc.swingTimer = 0.25;
              npc.attackCooldown = 0.95;
              const dmg = npc.role === 'warden' ? 20 : 14;
              targetInmate.hp -= dmg;
              this.spawnSparkParticles(targetInmate.x, targetInmate.y, '#ef4444', 8);
              this.spawnFloatingText(targetInmate.x, targetInmate.y - 24, `-${dmg}`, '#f87171');
              if (targetInmate.hp <= 0) {
                targetInmate.hp = 0;
                targetInmate.state = 'ko';
                targetInmate.koTimer = 20;
                targetInmate.allyTimer = 0;
                targetInmate.distractTimer = 0;
                targetInmate.brawlTargetId = undefined;
                this.spawnFloatingText(targetInmate.x, targetInmate.y - 36, 'INMATE KO!', '#facc15');
              }
            }
            continue;
          }
        }

        // Wardens regenerate in Hell, Void Citadel, Black-Site, and Panopticon Omega!
        if (npc.role === 'warden' && npc.hp < npc.maxHp) {
          const regen =
            this.map.id === 'purgatory'
              ? 8
              : this.map.id === 'oblivion'
              ? 6
              : this.map.id === 'abyss'
              ? 5
              : this.map.id === 'inferno'
              ? 4
              : 0;
          if (regen > 0) npc.hp = Math.min(npc.maxHp, npc.hp + dt * regen);
        }

        const cfg = this.getModeConfig();
        if (this.smokeTimer <= 0) {
          const seesPlayer = distToPlayer < TILE_SIZE * (4.2 + cfg.visionBonus);
          const disguiseCap = 75;
          const disguised =
            this.outfit === 'guard' &&
            !this.lockdown &&
            this.mode !== 'apocalypse' &&
            this.heat < disguiseCap;

          const sched = this.getCurrentSchedule();
          const isLightsOut = sched.phase === 'LIGHTS_OUT';
          const distToBed = Math.hypot(
            this.px - (this.map.spawnTx + 0.5) * TILE_SIZE,
            this.py - (this.map.spawnTy + 0.5) * TILE_SIZE
          );
          const curfewViolation = isLightsOut && distToBed > TILE_SIZE * 3.5;

          const heatChaseThreshold = 95; // Guards never chase peaceful inmates walking during routine
          const heatViolation = this.heat >= heatChaseThreshold;

          const suspicious =
            !disguised &&
            (this.lockdown ||
              heatViolation ||
              curfewViolation ||
              (npc.role === 'sans_boss' && distToPlayer < TILE_SIZE * 3.0));

          if (suspicious && seesPlayer) {
            npc.state = 'chase';
          } else if (npc.state === 'chase' && (distToPlayer > TILE_SIZE * (6.0 + cfg.visionBonus) || this.smokeTimer > 0)) {
            npc.state = 'patrol';
          }
        } else if (npc.state === 'chase') {
          npc.state = 'patrol';
        }
      } else if (((npc.bribedTimer && npc.bribedTimer > 0) || this.smokeTimer > 0) && npc.state === 'chase') {
        npc.state = 'patrol';
      }

      if (npc.state === 'chase') {
        const cfg = this.getModeConfig();
        const angle = Math.atan2(this.py - npc.y, this.px - npc.x);
        // Fair chase speed: slightly faster than patrol, completely escapable by player sprint (150)
        const speed = npc.speed * 1.08;
        if (distToPlayer > 32) {
          this.moveNPC(npc, Math.cos(angle) * speed * dt, Math.sin(angle) * speed * dt);
        } else if (npc.attackCooldown <= 0) {
          if (npc.triggersBattle) {
            this.startBattle(npc);
            return;
          }
          npc.swingTimer = 0.25;
          const baseAtkCd =
            this.map.id === 'purgatory'
              ? 0.52
              : this.map.id === 'oblivion' || this.map.id === 'abyss'
              ? 0.58
              : this.map.id === 'inferno'
              ? 0.65
              : 0.9;
          npc.attackCooldown = Math.max(0.4, baseAtkCd / Math.sqrt(cfg.guardSpeedMul));
          const baseDmg = npc.role === 'warden' ? 20 : 13;
          const dmg = Math.round(baseDmg * cfg.guardDmgMul);
          this.damagePlayer(dmg);
        }
      } else {
        const wp = npc.waypoints[npc.wpIndex];
        if (wp) {
          const wx = (wp.tx + 0.5) * TILE_SIZE;
          const wy = (wp.ty + 0.5) * TILE_SIZE;
          const dist = Math.hypot(wx - npc.x, wy - npc.y);
          if (dist < 8) {
            npc.wpIndex = (npc.wpIndex + 1) % npc.waypoints.length;
          } else {
            const ang = Math.atan2(wy - npc.y, wx - npc.x);
            this.moveNPC(npc, Math.cos(ang) * npc.speed * dt, Math.sin(ang) * npc.speed * dt);
          }
        }
      }
    }
  }

  private isNPCSolidAt(x: number, y: number): boolean {
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= this.map.width || ty >= this.map.height) return true;
    const t = this.map.tiles[ty][tx];
    if (t === 'dirt_diggable' || t === 'wall_weak') {
      const dig = this.digTiles.get(`${tx},${ty}`);
      return !dig || dig.stages < 3;
    }
    if (this.isHazardOrExteriorTile(t)) return true;
    if (isWallTile(t)) return true;
    const door = this.doors.find((d) => d.tx === tx && d.ty === ty);
    if (door && door.lockColor !== 'none' && door.openProgress < 0.65) return true;
    const prop = this.props.find((p) => p.tx === tx && p.ty === ty);
    if (
      prop &&
      prop.type !== 'escape_zone' &&
      prop.type !== 'boss_altar' &&
      prop.type !== 'vent' &&
      prop.type !== 'secret_note' &&
      prop.type !== 'camera' &&
      prop.type !== 'detector'
    ) {
      return true;
    }
    return false;
  }

  private moveNPC(npc: NPCEntity, dx: number, dy: number) {
    if (Math.abs(dx) > Math.abs(dy)) {
      npc.dir = dx < 0 ? 'left' : 'right';
    } else if (Math.abs(dy) > 0.01) {
      npc.dir = dy < 0 ? 'up' : 'down';
    }
    npc.walkPhase += Math.hypot(dx, dy) * 0.12;
    const r = 9;
    let moved = false;

    const nx = npc.x + dx;
    const hitX =
      this.isNPCSolidAt(nx - r, npc.y - r) ||
      this.isNPCSolidAt(nx + r, npc.y - r) ||
      this.isNPCSolidAt(nx - r, npc.y + r) ||
      this.isNPCSolidAt(nx + r, npc.y + r);
    if (!hitX) {
      npc.x = nx;
      moved = true;
    }

    const ny = npc.y + dy;
    const hitY =
      this.isNPCSolidAt(npc.x - r, ny - r) ||
      this.isNPCSolidAt(npc.x + r, ny - r) ||
      this.isNPCSolidAt(npc.x - r, ny + r) ||
      this.isNPCSolidAt(npc.x + r, ny + r);
    if (!hitY) {
      npc.y = ny;
      moved = true;
    }

    if (!moved && npc.state !== 'chase') {
      npc.wpIndex = (npc.wpIndex + 1) % Math.max(1, npc.waypoints.length);
    }
  }

  private hasItemInInventory(itemId: string): number {
    if (this.getHeldItemId() === itemId) return this.selectedSlot;
    return this.inventory.findIndex((id) => id === itemId);
  }

  private collectSecretNote(prop: PropData): boolean {
    const customNote: SecretNote | undefined =
      prop.customNoteContent || prop.customNoteTitle
        ? {
            id: prop.noteId ?? `custom_note_${prop.id}`,
            mapId: this.map.id,
            title: prop.customNoteTitle || 'Hidden Note',
            author: prop.customNoteAuthor || 'Inmate',
            category: 'secret',
            content: prop.customNoteContent || 'A secret scribbled on torn paper.',
            hint: prop.customNoteHint || 'Explore carefully!',
          }
        : undefined;
    const note = customNote ?? (prop.noteId ? NOTES_BY_ID[prop.noteId] : undefined);
    prop.searched = true;
    if (!note) return false;

    const isNewGlobal = !this.collectedNotes.has(note.id);
    this.collectedNotes.add(note.id);
    this.latestNote = note;
    this.latestNoteTimer = 6.5;
    this.stats.notesFound++;
    this.intellect = Math.min(100, this.intellect + 5);
    this.money += 15;
    soundFX.playVictory();
    this.spawnSparkParticles((prop.tx + 0.5) * TILE_SIZE, (prop.ty + 0.5) * TILE_SIZE, '#facc15', 14);
    this.spawnFloatingText(
      (prop.tx + 0.5) * TILE_SIZE,
      prop.ty * TILE_SIZE - 8,
      isNewGlobal ? `SECRET NOTE! +5 INT +$15` : `Note Read! +5 INT +$15`,
      '#facc15'
    );
    if (this.onCollectNote && !customNote) this.onCollectNote(note);
    return true;
  }

  private tryCutFence(): boolean {
    const fPos = this.findNearestTile('wall_fence', TILE_SIZE * 1.45);
    if (!fPos) return false;
    const hasCutter =
      this.hasItemInInventory('wire_cutters') !== -1 ||
      this.hasItemInInventory('multitool') !== -1 ||
      this.hasItemInInventory('grappling_hook') !== -1 ||
      this.inventory.some((id) => id && this.getItemDef(id)?.customCutsFence);
    if (!hasCutter) {
      soundFX.playDoorLocked();
      this.spawnFloatingText(
        (fPos.tx + 0.5) * TILE_SIZE,
        fPos.ty * TILE_SIZE - 8,
        'Need Wire Cutters or Multitool!',
        '#fbbf24'
      );
      return true;
    }

    const isElectrified =
      this.map.id === 'inferno' ||
      this.map.id === 'abyss' ||
      this.map.id === 'oblivion' ||
      this.map.id === 'purgatory';
    if (isElectrified && this.blackoutTimer <= 0 && this.empTimer <= 0) {
      this.damagePlayer(20);
      this.addHeat(25);
      soundFX.playAlarm();
      this.spawnSparkParticles((fPos.tx + 0.5) * TILE_SIZE, (fPos.ty + 0.5) * TILE_SIZE, '#60a5fa', 24);
      this.spawnFloatingText(
        (fPos.tx + 0.5) * TILE_SIZE,
        fPos.ty * TILE_SIZE - 8,
        '⚡ SHOCKED! Sabotage Generator First!',
        '#38bdf8'
      );
      return true;
    }
    const replacementFloor =
      this.map.theme === 'snow'
        ? 'floor_snow'
        : this.map.theme === 'airship' || this.map.theme === 'jungle'
        ? 'floor_wood'
        : this.map.theme === 'space' || this.map.theme === 'moonbase'
        ? 'floor_space'
        : this.map.theme === 'volcano' || this.map.theme === 'sewer' || this.map.theme === 'abyss' || this.map.theme === 'oblivion'
        ? 'floor_metal'
        : this.map.theme === 'cyber'
        ? 'floor_neon'
        : this.map.theme === 'museum'
        ? 'floor_marble'
        : this.map.theme === 'inferno' || this.map.theme === 'purgatory'
        ? 'floor_brimstone'
        : this.map.theme === 'timevault'
        ? 'floor_space'
        : 'floor_grass';
    this.map.tiles[fPos.ty][fPos.tx] = replacementFloor;
    this.floorCanvas = bakeFloorCanvas(this.map.tiles, this.map.theme);
    this.addHeat(12);
    soundFX.playUnlock();
    this.spawnSparkParticles((fPos.tx + 0.5) * TILE_SIZE, (fPos.ty + 0.5) * TILE_SIZE, '#f59e0b', 16);
    this.spawnFloatingText((fPos.tx + 0.5) * TILE_SIZE, fPos.ty * TILE_SIZE - 8, 'FENCE CUT!', '#34d399');
    return true;
  }

  public selectNearbyTarget(uid: string) {
    this.selectedTargetUid = uid;
  }

  public cycleNearbyTarget(delta = 1): NearbyInteractTarget | null {
    const targets = this.buildNearbyTargets();
    if (targets.length === 0) {
      this.selectedTargetUid = null;
      return null;
    }
    const idx = this.selectedTargetUid ? targets.findIndex((t) => t.uid === this.selectedTargetUid) : 0;
    const baseIdx = idx >= 0 ? idx : 0;
    const nextIdx = ((baseIdx + delta) % targets.length + targets.length) % targets.length;
    this.selectedTargetUid = targets[nextIdx].uid;
    return targets[nextIdx];
  }

  private tryCutFenceAt(tx: number, ty: number): boolean {
    if (ty < 0 || tx < 0 || ty >= this.map.height || tx >= this.map.width) return false;
    if (this.map.tiles[ty][tx] !== 'wall_fence') return false;
    const hasCutter =
      this.hasItemInInventory('wire_cutters') !== -1 ||
      this.hasItemInInventory('multitool') !== -1 ||
      this.hasItemInInventory('grappling_hook') !== -1 ||
      this.inventory.some((id) => id && this.getItemDef(id)?.customCutsFence);
    if (!hasCutter) {
      soundFX.playDoorLocked();
      this.spawnFloatingText(
        (tx + 0.5) * TILE_SIZE,
        ty * TILE_SIZE - 8,
        'Need Wire Cutters or Multitool!',
        '#fbbf24'
      );
      return true;
    }

    const isElectrified =
      this.map.id === 'inferno' ||
      this.map.id === 'abyss' ||
      this.map.id === 'oblivion' ||
      this.map.id === 'purgatory';
    if (isElectrified && this.blackoutTimer <= 0 && this.empTimer <= 0) {
      this.damagePlayer(20);
      this.addHeat(25);
      soundFX.playAlarm();
      this.spawnSparkParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, '#60a5fa', 24);
      this.spawnFloatingText(
        (tx + 0.5) * TILE_SIZE,
        ty * TILE_SIZE - 8,
        '⚡ SHOCKED! Sabotage Generator First!',
        '#38bdf8'
      );
      return true;
    }
    const replacementFloor =
      this.map.theme === 'snow'
        ? 'floor_snow'
        : this.map.theme === 'airship' || this.map.theme === 'jungle'
        ? 'floor_wood'
        : this.map.theme === 'space' || this.map.theme === 'moonbase'
        ? 'floor_space'
        : this.map.theme === 'volcano' || this.map.theme === 'sewer' || this.map.theme === 'abyss' || this.map.theme === 'oblivion'
        ? 'floor_metal'
        : this.map.theme === 'cyber'
        ? 'floor_neon'
        : this.map.theme === 'museum'
        ? 'floor_marble'
        : this.map.theme === 'inferno' || this.map.theme === 'purgatory'
        ? 'floor_brimstone'
        : this.map.theme === 'timevault'
        ? 'floor_space'
        : 'floor_grass';
    this.map.tiles[ty][tx] = replacementFloor;
    this.floorCanvas = bakeFloorCanvas(this.map.tiles, this.map.theme);
    this.addHeat(12);
    soundFX.playUnlock();
    this.spawnSparkParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, '#f59e0b', 16);
    this.spawnFloatingText((tx + 0.5) * TILE_SIZE, ty * TILE_SIZE - 8, 'FENCE CUT!', '#34d399');
    return true;
  }

  private tryDigTileAt(tx: number, ty: number): boolean {
    const key = `${tx},${ty}`;
    const digState = this.digTiles.get(key);
    if (!digState || digState.stages >= 3) return false;
    if (this.stamina < 8 && this.speedBoostTimer <= 0) {
      this.spawnFloatingText(this.px, this.py - 28, 'Too Tired to Dig!', '#ef4444');
      return true;
    }
    const heldId = this.getHeldItemId();
    const heldDigDef = heldId ? this.getItemDef(heldId) : undefined;
    const digPower = (heldDigDef?.digPower ? heldDigDef.digPower : 1) + (this.speedBoostTimer > 0 ? 1 : 0);
    if (this.speedBoostTimer <= 0) this.stamina -= 8;
    digState.stages = Math.min(3, digState.stages + digPower);
    const cx = (tx + 0.5) * TILE_SIZE;
    const cy = (ty + 0.5) * TILE_SIZE;
    soundFX.playDig(digState.stages);
    this.spawnDirtParticles(cx, cy, 12);
    this.shakeTimer = 0.08;

    const isWeakWall = this.map.tiles[ty]?.[tx] === 'wall_weak';
    if (digState.stages < 3) {
      this.spawnFloatingText(
        cx,
        cy - 16,
        isWeakWall ? `Cracking ${digState.stages}/3` : `Digging ${digState.stages}/3`,
        '#fbbf24'
      );
    } else {
      this.stats.tilesDug++;
      this.addHeat(12);
      this.spawnFloatingText(
        cx,
        cy - 16,
        isWeakWall ? 'WALL BREACHED!' : 'TUNNEL BREACHED!',
        '#34d399'
      );
      this.advanceTutorial('dig3');
      this.advanceTask('dig_tiles', 1);
    }
    return true;
  }

  private executeNearbyTarget(uid: string): boolean {
    if (uid.startsWith('note:')) {
      const id = uid.slice(5);
      const prop = this.props.find((p) => p.id === id && p.type === 'secret_note' && !p.searched);
      if (prop) {
        this.collectSecretNote(prop);
        return true;
      }
      return false;
    }

    if (uid.startsWith('veh:')) {
      const id = uid.slice(4);
      const veh = this.vehicles.find((v) => v.id === id);
      if (veh) {
        this.enterVehicle(veh);
        return true;
      }
      return false;
    }

    if (uid.startsWith('npc:')) {
      const id = uid.slice(4);
      const npc = this.npcs.find((n) => n.id === id && n.state !== 'ko');
      if (npc) {
        if (this.onOpenTrader) {
          this.onOpenTrader(npc);
        }
        return true;
      }
      return false;
    }

    if (uid.startsWith('door:')) {
      const id = uid.slice(5);
      const nearDoor = this.doors.find((d) => d.id === id);
      if (!nearDoor) return false;
      if (nearDoor.lockColor === 'none') {
        nearDoor.isOpen = !nearDoor.isOpen;
        nearDoor.openTimer = 3.0;
        soundFX.playDoorOpen();
        return true;
      }
      if (nearDoor.lockColor !== 'staff' && this.hasKey(nearDoor.lockColor)) {
        nearDoor.lockColor = 'none';
        nearDoor.isOpen = true;
        nearDoor.openTimer = 4.0;
        soundFX.playUnlock();
        this.spawnSparkParticles((nearDoor.tx + 0.5) * TILE_SIZE, (nearDoor.ty + 0.5) * TILE_SIZE, '#facc15', 14);
        this.spawnFloatingText((nearDoor.tx + 0.5) * TILE_SIZE, nearDoor.ty * TILE_SIZE, 'Door Unlocked!', '#34d399');
        this.advanceTutorial('unlock_door');
        return true;
      }
      const masterPickIdx =
        nearDoor.lockColor === 'yellow' || nearDoor.lockColor === 'cyan' || nearDoor.lockColor === 'green'
          ? this.hasItemInInventory('master_lockpick')
          : -1;
      if (masterPickIdx !== -1) {
        nearDoor.lockColor = 'none';
        nearDoor.isOpen = true;
        nearDoor.openTimer = 4.0;
        soundFX.playUnlock();
        this.spawnSparkParticles((nearDoor.tx + 0.5) * TILE_SIZE, (nearDoor.ty + 0.5) * TILE_SIZE, '#facc15', 14);
        this.spawnFloatingText((nearDoor.tx + 0.5) * TILE_SIZE, nearDoor.ty * TILE_SIZE, 'Master-Picked Door!', '#facc15');
        this.advanceTutorial('unlock_door');
        return true;
      }
      const lockpickIdx =
        nearDoor.lockColor === 'yellow' || nearDoor.lockColor === 'cyan'
          ? this.hasItemInInventory('lockpick')
          : -1;
      if (lockpickIdx !== -1) {
        this.inventory[lockpickIdx] = null;
        nearDoor.lockColor = 'none';
        nearDoor.isOpen = true;
        nearDoor.openTimer = 4.0;
        soundFX.playUnlock();
        this.spawnSparkParticles((nearDoor.tx + 0.5) * TILE_SIZE, (nearDoor.ty + 0.5) * TILE_SIZE, '#38bdf8', 14);
        this.spawnFloatingText((nearDoor.tx + 0.5) * TILE_SIZE, nearDoor.ty * TILE_SIZE, 'Lockpicked Door!', '#38bdf8');
        this.advanceTutorial('unlock_door');
        return true;
      }
      soundFX.playDoorLocked();
      this.spawnFloatingText(
        (nearDoor.tx + 0.5) * TILE_SIZE,
        nearDoor.ty * TILE_SIZE,
        `Locked! Need ${nearDoor.lockColor.toUpperCase()} Key`,
        '#f43f5e'
      );
      return true;
    }

    if (uid.startsWith('ko:')) {
      const id = uid.slice(3);
      const nearKOGuard = this.npcs.find(
        (n) => n.id === id && n.state === 'ko' && !n.looted
      );
      if (!nearKOGuard) return false;
      nearKOGuard.looted = true;
      this.money += 20;
      soundFX.playUnlock();
      if (nearKOGuard.dropKey) {
        this.keys.add(nearKOGuard.dropKey);
        const keyMap: Record<KeyColor, string> = {
          yellow: 'yellow_key',
          cyan: 'cyan_key',
          green: 'green_key',
          red: 'red_keycard',
          bone: 'bone_key',
        };
        const keyItem = keyMap[nearKOGuard.dropKey];
        if (keyItem) {
          const emptySlot = this.inventory.findIndex((s) => s === null);
          if (emptySlot !== -1) {
            this.inventory[emptySlot] = keyItem;
          }
        }
        this.spawnFloatingText(nearKOGuard.x, nearKOGuard.y - 26, `Looted ${nearKOGuard.dropKey.toUpperCase()} Key + $20!`, '#facc15');
        nearKOGuard.dropKey = undefined;
      } else {
        this.addItem('guard_baton');
        this.spawnFloatingText(nearKOGuard.x, nearKOGuard.y - 26, 'Looted Baton + $20!', '#34d399');
      }
      return true;
    }

    if (uid.startsWith('boss:')) {
      const id = uid.slice(5);
      const nearBoss = this.npcs.find((n) => n.id === id && n.state !== 'ko');
      if (nearBoss) {
        this.startBattle(nearBoss);
        return true;
      }
      return false;
    }

    if (uid.startsWith('guard:')) {
      const id = uid.slice(6);
      const nearGuard = this.npcs.find((n) => n.id === id && n.state !== 'ko');
      if (!nearGuard) return false;
      const cfg = this.getModeConfig();
      if (!cfg.canBribeGuards) {
        nearGuard.speech =
          this.map.id === 'purgatory'
            ? 'ABSOLUTE SILENCE IN OMEGA!'
            : this.map.id === 'oblivion'
            ? 'BLACK-SITE PROTOCOL: NO BRIBES!'
            : this.map.id === 'abyss'
            ? 'THE VOID ACCEPTS NO COINS!'
            : this.map.id === 'inferno'
            ? 'NO MERCY IN TARTARUS!'
            : 'BRIBES DISABLED IN THIS MODE!';
        nearGuard.speechTimer = 2.8;
        soundFX.playDoorLocked();
        this.spawnFloatingText(nearGuard.x, nearGuard.y - 28, 'Guard Refused Bribe!', '#f43f5e');
        return true;
      }
      if (this.money >= cfg.guardBribeCost) {
        this.money -= cfg.guardBribeCost;
        nearGuard.bribedTimer = 28;
        nearGuard.state = 'patrol';
        this.heat = Math.max(cfg.minHeatFloor, this.heat - 25);
        nearGuard.speech = 'Alright inmate, keep it quiet...';
        nearGuard.speechTimer = 3;
        soundFX.playCraft();
        this.spawnFloatingText(nearGuard.x, nearGuard.y - 28, `Bribed Guard (-$${cfg.guardBribeCost})!`, '#34d399');
      } else {
        nearGuard.speech = `Back off, inmate! ($${cfg.guardBribeCost} to bribe)`;
        nearGuard.speechTimer = 2.5;
        soundFX.playDoorLocked();
        this.spawnFloatingText(nearGuard.x, nearGuard.y - 28, `Need $${cfg.guardBribeCost} to Bribe Guard`, '#fbbf24');
      }
      return true;
    }

    if (uid.startsWith('prop:')) {
      const id = uid.slice(5);
      const nearProp = this.props.find((p) => p.id === id);
      if (!nearProp) return false;
      if (nearProp.type === 'secret_note') {
        this.collectSecretNote(nearProp);
        return true;
      }
      if (nearProp.type === 'vent') {
        if (!nearProp.ventOpened) {
          const hasTool =
            this.hasItemInInventory('crowbar') !== -1 ||
            this.hasItemInInventory('metal_file') !== -1 ||
            this.hasItemInInventory('grappling_hook') !== -1 ||
            this.hasItemInInventory('multitool') !== -1 ||
            this.inventory.some((itemId) => itemId && this.getItemDef(itemId)?.customPriesVent);
          if (!hasTool) {
            soundFX.playDoorLocked();
            this.spawnFloatingText(
              (nearProp.tx + 0.5) * TILE_SIZE,
              nearProp.ty * TILE_SIZE - 8,
              'Need Crowbar or File to Open Vent!',
              '#fbbf24'
            );
            return true;
          }
          nearProp.ventOpened = true;
          this.addHeat(8);
          soundFX.playUnlock();
          this.spawnSparkParticles((nearProp.tx + 0.5) * TILE_SIZE, (nearProp.ty + 0.5) * TILE_SIZE, '#34d399', 12);
          this.spawnFloatingText(
            (nearProp.tx + 0.5) * TILE_SIZE,
            nearProp.ty * TILE_SIZE - 8,
            'Vent Opened! Press E to Crawl',
            '#34d399'
          );
          return true;
        }
        if (nearProp.ventTargetTx !== undefined && nearProp.ventTargetTy !== undefined) {
          this.px = (nearProp.ventTargetTx + 0.5) * TILE_SIZE;
          this.py = (nearProp.ventTargetTy + 0.5) * TILE_SIZE;
          soundFX.playDoorOpen();
          this.spawnSparkParticles(this.px, this.py, '#38bdf8', 14);
          this.spawnFloatingText(this.px, this.py - 28, 'Crawled Through Vent!', '#38bdf8');
          return true;
        }
      }
      if (nearProp.type === 'desk' || nearProp.type === 'crate') {
        nearProp.searched = true;
        soundFX.playDoorOpen();
        this.advanceTutorial('search');
        if (this.onOpenDesk) this.onOpenDesk(nearProp);
        return true;
      }
      if (nearProp.type === 'bed') {
        this.hp = Math.min(this.maxHp, this.hp + 35);
        this.stamina = this.maxStamina;
        this.gameMinutes = 6 * 60;
        this.day++;
        this.stats.daysElapsed++;
        this.missedRollCall = false;
        this.rollCallCheckedToday = false;
        this.triggerDailyPrisonEvent();
        soundFX.playPickup();
        this.spawnFloatingText(this.px, this.py - 28, 'Rested until 06:00!', '#38bdf8');
        return true;
      }
      if (nearProp.type === 'medical_bed') {
        this.hp = this.maxHp;
        this.stamina = this.maxStamina;
        soundFX.playPickup();
        this.spawnFloatingText(this.px, this.py - 28, 'Full Recovery!', '#34d399');
        return true;
      }
      if (nearProp.type === 'gym_bench') {
        if (this.stamina < 15) {
          this.spawnFloatingText(this.px, this.py - 28, 'Too Tired!', '#ef4444');
          return true;
        }
        this.stamina -= 15;
        this.strength = Math.min(100, this.strength + 3);
        soundFX.playHit();
        this.spawnFloatingText(this.px, this.py - 28, '+3 Strength!', '#f97316');
        return true;
      }
      if (nearProp.type === 'bookshelf') {
        if (this.stamina < 10) {
          this.spawnFloatingText(this.px, this.py - 28, 'Too Tired to Study!', '#ef4444');
          return true;
        }
        this.stamina -= 10;
        this.intellect = Math.min(100, this.intellect + 6);
        soundFX.playPickup();
        this.spawnFloatingText(this.px, this.py - 28, '+6 Intellect!', '#a855f7');
        return true;
      }
      if (nearProp.type === 'vending_machine') {
        if (this.hp < 80 && this.money >= 25) {
          if (this.addItem('medkit')) {
            this.money -= 25;
            soundFX.playCraft();
            this.spawnFloatingText(this.px, this.py - 28, 'Bought Medkit (-$25)', '#34d399');
          }
        } else if (this.money >= 20) {
          if (this.addItem('energy_drink')) {
            this.money -= 20;
            soundFX.playCraft();
            this.spawnFloatingText(this.px, this.py - 28, 'Bought Energy Drink (-$20)', '#22d3ee');
          }
        } else {
          soundFX.playDoorLocked();
          this.spawnFloatingText(this.px, this.py - 28, 'Need $20 for Vending Machine!', '#fbbf24');
        }
        return true;
      }
      if (nearProp.type === 'security_console') {
        this.heat = Math.max(0, this.heat - 30);
        this.empTimer = Math.max(this.empTimer, 25);
        nearProp.disabledTimer = 25;
        for (const p of this.props) {
          if (p.type === 'camera') p.disabledTimer = Math.max(p.disabledTimer ?? 0, 25);
        }
        soundFX.playUnlock();
        this.spawnSparkParticles((nearProp.tx + 0.5) * TILE_SIZE, (nearProp.ty + 0.5) * TILE_SIZE, '#34d399', 16);
        this.spawnFloatingText(this.px, this.py - 28, 'HACKED! Cams Off 25s · -30% Heat', '#34d399');
        return true;
      }
      if (nearProp.type === 'generator') {
        const hasTool =
          this.hasItemInInventory('wire_cutters') !== -1 ||
          this.hasItemInInventory('multitool') !== -1 ||
          this.hasItemInInventory('crowbar') !== -1 ||
          this.hasItemInInventory('screwdriver') !== -1 ||
          this.hasItemInInventory('emp_device') !== -1;
        if (!hasTool) {
          soundFX.playDoorLocked();
          this.spawnFloatingText(this.px, this.py - 28, 'Need Cutters, Multitool, or Crowbar!', '#fbbf24');
          return true;
        }
        if (this.blackoutTimer > 0) {
          this.spawnFloatingText(this.px, this.py - 28, `Power already offline! (${Math.ceil(this.blackoutTimer)}s left)`, '#60a5fa');
          return true;
        }
        this.blackoutTimer = 45.0;
        this.empTimer = Math.max(this.empTimer, 45.0);
        nearProp.disabledTimer = 45;
        for (const p of this.props) {
          if (p.type === 'camera' || p.type === 'detector') {
            p.disabledTimer = 45;
          }
        }
        soundFX.playAlarm();
        this.shakeTimer = 0.22;
        this.spawnSparkParticles((nearProp.tx + 0.5) * TILE_SIZE, (nearProp.ty + 0.5) * TILE_SIZE, '#f59e0b', 32);
        this.eventBanner = {
          title: '⚡ FACILITY POWER GRID SABOTAGED',
          detail: '45-second Blackout! Detectors, security cameras, and electric perimeter fences are unpowered!',
        };
        this.eventBannerTimer = 6.0;
        this.spawnFloatingText(this.px, this.py - 28, '⚡ 45s FACILITY BLACKOUT TRIGGERED!', '#f59e0b');
        return true;
      }
      if (nearProp.type === 'work_station') {
        if (this.stamina < 10) {
          this.spawnFloatingText(this.px, this.py - 28, 'Need Stamina!', '#ef4444');
          return true;
        }
        this.stamina -= 10;
        this.money += 20;
        this.intellect = Math.min(100, this.intellect + 3);
        soundFX.playCraft();
        this.spawnFloatingText(this.px, this.py - 28, '+$20 Coins & +3 INT', '#fbbf24');
        this.advanceTask('work_shifts', 1);
        return true;
      }
      if (nearProp.type === 'boss_altar') {
        const sans = this.npcs.find((n) => n.role === 'sans_boss' && n.state !== 'ko');
        if (sans) {
          this.startBattle(sans);
        } else {
          this.spawnFloatingText(this.px, this.py - 28, 'The Soul Altar hums quietly...', '#38bdf8');
        }
        return true;
      }
      if (nearProp.type === 'detector') {
        this.spawnFloatingText(
          (nearProp.tx + 0.5) * TILE_SIZE,
          nearProp.ty * TILE_SIZE - 8,
          this.blackoutTimer > 0
            ? 'Detector Offline (Safe!)'
            : this.inventory.includes('contraband_pouch')
            ? 'Shielded by Contraband Pouch'
            : 'Scans Contraband! Sabotage Generator first.',
          '#38bdf8'
        );
        return true;
      }
      return false;
    }

    if (uid.startsWith('dig:')) {
      const [txStr, tyStr] = uid.slice(4).split(',');
      return this.tryDigTileAt(Number(txStr), Number(tyStr));
    }

    if (uid.startsWith('fence:')) {
      const [txStr, tyStr] = uid.slice(6).split(',');
      return this.tryCutFenceAt(Number(txStr), Number(tyStr));
    }

    return false;
  }

  public interact(overrideUid?: string) {
    if (this.gameOver || this.paused) return;
    if (this.cutscene?.active) {
      this.advanceCutsceneClip();
      return;
    }
    if (this.battle?.active) {
      if (this.battle.phase === 'PLAYER_STRIKE') {
        this.confirmBattleStrike();
      }
      return;
    }

    if (this.activeVehicleId) {
      this.exitVehicle();
      return;
    }

    const targets = this.buildNearbyTargets();
    if (targets.length > 0) {
      if (overrideUid) {
        this.selectedTargetUid = overrideUid;
      }
      const chosen =
        (overrideUid ? targets.find((t) => t.uid === overrideUid) : undefined) ??
        (this.selectedTargetUid ? targets.find((t) => t.uid === this.selectedTargetUid) : undefined) ??
        targets[0];
      if (chosen && this.executeNearbyTarget(chosen.uid)) {
        return;
      }
    }

    if (!this.useSelectedItem()) {
      this.actionOrAttack();
    }
  }

  public actionOrAttack() {
    if (this.gameOver || this.paused) return;
    if (this.cutscene?.active) {
      this.advanceCutsceneClip();
      return;
    }
    if (this.battle?.active) {
      if (this.battle.phase === 'PLAYER_STRIKE') {
        this.confirmBattleStrike();
      }
      return;
    }
    if (this.activeVehicleId) {
      this.honkOrActionVehicle();
      return;
    }
    if (this.attackCooldown > 0) return;
    this.attackCooldown = this.speedBoostTimer > 0 ? 0.14 : 0.28;
    this.pSwingTimer = 0.26;

    // 1. Melee attack nearest NPC / Officer FIRST
    let target: NPCEntity | null = null;
    let bestDist = TILE_SIZE * 1.45;
    for (const n of this.npcs) {
      if (n.state === 'ko') continue;
      const d = Math.hypot(n.x - this.px, n.y - this.py);
      if (d < bestDist) {
        bestDist = d;
        target = n;
      }
    }

    const heldId = this.getHeldItemId();

    if (target) {
      if (target.triggersBattle) {
        this.startBattle(target);
        return;
      }
      const isTaser = heldId === 'stun_taser' || heldId === 'tesla_rod' || Boolean(heldId && (this.getItemDef(heldId)?.customStunSec ?? 0) > 0);
      const heldDef = heldId ? this.getItemDef(heldId) : undefined;
      const weaponDmg = heldDef?.damage ? heldDef.damage : 10;
      const perkBonus = this.perks.heavyKnuckles ? 10 : 0;
      const totalDmg = Math.round(weaponDmg + perkBonus + this.strength * 0.35);
      target.hp -= totalDmg;
      target.state = 'chase';
      target.bribedTimer = 0;
      soundFX.playHit();
      this.shakeTimer = 0.09;
      this.spawnSparkParticles(target.x, target.y, isTaser ? '#22d3ee' : '#ef4444', isTaser ? 16 : 10);
      this.spawnFloatingText(target.x, target.y - 26, isTaser ? `-${totalDmg} STUN!` : `-${totalDmg}`, isTaser ? '#22d3ee' : '#f87171');
      this.addHeat(isTaser ? 8 : 16);

      if (target.hp <= 0 || (isTaser && target.hp <= 35)) {
        const koMul = this.getModeConfig().koDurationMul;
        target.hp = 0;
        target.state = 'ko';
        target.koTimer = Math.max(5, Math.round((heldDef?.customStunSec ?? (heldId === 'tesla_rod' ? 36 : isTaser ? 45 : 28)) * koMul));
        this.stats.guardsKO++;
        this.money += 15;
        this.spawnFloatingText(target.x, target.y - 40, isTaser ? 'TASER KO! +$15' : 'KNOCKED OUT! +$15', '#facc15');
        if (target.role === 'guard' || target.role === 'warden') {
          this.advanceTask('ko_guard', 1);
        }
        if (target.dropKey) {
          const keyItemId =
            target.dropKey === 'yellow'
              ? 'yellow_key'
              : target.dropKey === 'cyan'
              ? 'cyan_key'
              : target.dropKey === 'green'
              ? 'green_key'
              : target.dropKey === 'bone'
              ? 'bone_key'
              : 'red_keycard';
          this.droppedItems.push({
            id: `drop_${Date.now()}_${Math.random()}`,
            itemId: keyItemId,
            x: target.x,
            y: target.y,
            bobOffset: Math.random() * 6,
          });
          target.dropKey = undefined;
        }
      }
      return;
    }

    // 2. Check nearby diggable dirt OR weak wall tile
    const digPos = this.findNearestDigTile();
    if (digPos) {
      const key = `${digPos.tx},${digPos.ty}`;
      const digState = this.digTiles.get(key);
      if (digState && digState.stages < 3) {
        if (this.stamina < 8 && this.speedBoostTimer <= 0) {
          this.spawnFloatingText(this.px, this.py - 28, 'Too Tired to Dig!', '#ef4444');
          return;
        }
        const heldDigDef = heldId ? this.getItemDef(heldId) : undefined;
        const digPower = (heldDigDef?.digPower ? heldDigDef.digPower : 1) + (this.speedBoostTimer > 0 ? 1 : 0);
        if (this.speedBoostTimer <= 0) this.stamina -= 8;
        digState.stages = Math.min(3, digState.stages + digPower);
        const cx = (digPos.tx + 0.5) * TILE_SIZE;
        const cy = (digPos.ty + 0.5) * TILE_SIZE;
        soundFX.playDig(digState.stages);
        this.spawnDirtParticles(cx, cy, 12);
        this.shakeTimer = 0.08;

        const isWeakWall = this.map.tiles[digPos.ty][digPos.tx] === 'wall_weak';
        if (digState.stages < 3) {
          this.spawnFloatingText(
            cx,
            cy - 16,
            isWeakWall ? `Cracking ${digState.stages}/3` : `Digging ${digState.stages}/3`,
            '#fbbf24'
          );
        } else {
          this.stats.tilesDug++;
          this.addHeat(12);
          this.spawnFloatingText(
            cx,
            cy - 16,
            isWeakWall ? 'WALL BREACHED!' : 'TUNNEL BREACHED!',
            '#34d399'
          );
          this.advanceTutorial('dig3');
          this.advanceTask('dig_tiles', 1);
        }
        return;
      }
    }

    // 3. Check nearby fence to cut
    if (this.tryCutFence()) {
      return;
    }

    soundFX.playStep();
  }

  private damagePlayer(amount: number) {
    if (this.pInvuln > 0) return;
    this.pInvuln = 0.55;
    const absorbed = Math.min(this.armor, amount);
    this.armor -= absorbed;
    const rem = amount - absorbed;
    this.hp = Math.max(0, this.hp - rem);
    soundFX.playHurt();
    this.shakeTimer = 0.14;
    this.spawnSparkParticles(this.px, this.py, absorbed > 0 && rem === 0 ? '#38bdf8' : '#ef4444', 8);
    if (absorbed > 0 && rem === 0) {
      this.spawnFloatingText(this.px, this.py - 28, `-${absorbed} ARMOR`, '#38bdf8');
    } else if (absorbed > 0) {
      this.spawnFloatingText(this.px, this.py - 28, `-${rem} HP (-${absorbed} AR)`, '#f87171');
    } else {
      this.spawnFloatingText(this.px, this.py - 28, `-${rem} HP`, '#ef4444');
    }
    if (this.hp <= 0) {
      this.gameOver = 'busted';
      this.escapeMethod = 'Knocked out during escape attempt.';
    }
  }

  // ==================== SANCELL 60FPS SOUL BATTLE ENGINE ====================
  public startBattle(enemy: NPCEntity) {
    for (let i = 0; i < MAX_BONES; i++) this.battleBones[i].active = false;
    this.battle = {
      active: true,
      enemyId: enemy.id,
      enemyName: enemy.name,
      enemyHp: enemy.hp,
      enemyMaxHp: enemy.maxHp,
      phase: 'PLAYER_MENU',
      phaseTimer: 0,
      turnCount: 1,
      boxX: 0,
      boxY: 0,
      boxW: 240,
      boxH: 150,
      soulX: 0,
      soulY: 0,
      soulVx: 0,
      soulVy: 0,
      soulInvuln: 0,
      strikeCursor: 0,
      strikeDir: 1,
      dialogue:
        enemy.role === 'sans_boss'
          ? "heya. you've been busy digging tunnels, huh?"
          : `${enemy.name} rattles their bones in challenge!`,
      patternIndex: 0,
      spareProgress: 0,
    };
    soundFX.playAlarm();
  }

  public battleCommand(cmd: 'FIGHT' | 'ACT' | 'ITEM' | 'MERCY') {
    if (!this.battle || this.battle.phase !== 'PLAYER_MENU') return;

    if (cmd === 'FIGHT') {
      this.battle.phase = 'PLAYER_STRIKE';
      this.battle.strikeCursor = 0;
      this.battle.strikeDir = 1;
      this.battle.dialogue = 'Press SPACE / Tap STRIKE near the center!';
    } else if (cmd === 'ACT') {
      this.battle.spareProgress += 35;
      this.battle.dialogue =
        this.battle.enemyName === 'Warden Sans'
          ? 'You tell a bone-chilling pun. Sans grins slightly.'
          : `You compliment ${this.battle.enemyName}'s posture. (+35% Mercy)`;
      soundFX.playPickup();
      this.startEnemyDodgePhase();
    } else if (cmd === 'ITEM') {
      const healIdx = this.inventory.findIndex(
        (id) => id === 'ketchup' || id === 'medkit' || id === 'food_tray' || id === 'energy_drink'
      );
      if (healIdx !== -1) {
        const itemId = this.inventory[healIdx]!;
        const def = this.getItemDef(itemId) ?? ITEMS[itemId];
        this.hp = Math.min(this.maxHp, this.hp + (def?.heal ?? 30));
        this.inventory[healIdx] = null;
        this.battle.dialogue = `Used ${def?.name ?? itemId}! Restored +${def?.heal ?? 30} HP.`;
        soundFX.playCraft();
        this.startEnemyDodgePhase();
      } else {
        this.battle.dialogue = 'No healing items in your pockets!';
        soundFX.playDoorLocked();
      }
    } else if (cmd === 'MERCY') {
      if (this.battle.spareProgress >= 100 || this.battle.enemyHp <= this.battle.enemyMaxHp * 0.25) {
        this.finishBattle(true);
      } else {
        this.battle.dialogue = `${this.battle.enemyName} isn't ready to let you walk yet! (Use ACT or weaken them)`;
        soundFX.playDoorLocked();
      }
    }
  }

  public confirmBattleStrike() {
    if (!this.battle || this.battle.phase !== 'PLAYER_STRIKE') return;
    const accuracy = 1 - Math.abs(this.battle.strikeCursor - 0.5) * 2;
    const heldId = this.getHeldItemId();
    const heldDef = heldId ? this.getItemDef(heldId) : undefined;
    const baseWeapon = heldDef?.damage ? heldDef.damage : 18;
    const dmg = Math.max(8, Math.round((baseWeapon + this.strength * 0.5) * (0.5 + accuracy * 1.1)));
    this.battle.enemyHp = Math.max(0, this.battle.enemyHp - dmg);
    soundFX.playHit();
    this.shakeTimer = 0.12;
    this.battle.dialogue = accuracy > 0.8 ? `CRITICAL HIT! -${dmg} HP!` : `Direct strike! -${dmg} HP!`;

    if (this.battle.enemyHp <= 0) {
      this.finishBattle(false);
    } else {
      this.startEnemyDodgePhase();
    }
  }

  private startEnemyDodgePhase() {
    if (!this.battle) return;
    this.battle.phase = 'ENEMY_DODGE';
    this.battle.phaseTimer = 5.0;
    this.battle.soulX = 0;
    this.battle.soulY = 0;
    this.battle.patternIndex = (this.battle.patternIndex + 1) % 3;
    this.boneSpawnTimer = 0.15;
    for (let i = 0; i < MAX_BONES; i++) this.battleBones[i].active = false;
  }

  private finishBattle(spared: boolean) {
    if (!this.battle) return;
    const enemy = this.npcs.find((n) => n.id === this.battle!.enemyId);
    if (enemy) {
      enemy.state = 'ko';
      enemy.koTimer = 60;
      enemy.hp = 0;
      if (enemy.dropKey) {
        this.keys.add(enemy.dropKey);
        this.spawnFloatingText(this.px, this.py - 36, `Obtained ${enemy.dropKey.toUpperCase()} KEY!`, '#38bdf8');
        enemy.dropKey = undefined;
      }
    }
    this.stats.battlesWon++;
    this.money += 45;
    this.strength = Math.min(100, this.strength + 4);
    soundFX.playVictory();
    this.spawnFloatingText(this.px, this.py - 20, spared ? 'SPARED! +$45' : 'VICTORY! +$45', '#34d399');
    this.battle = null;
    for (let i = 0; i < MAX_BONES; i++) this.battleBones[i].active = false;
  }

  private updateBattle(dt: number) {
    const b = this.battle!;
    if (b.soulInvuln > 0) b.soulInvuln -= dt;

    if (b.phase === 'PLAYER_STRIKE') {
      b.strikeCursor += b.strikeDir * dt * 1.45;
      if (b.strikeCursor >= 1) {
        b.strikeCursor = 1;
        b.strikeDir = -1;
      } else if (b.strikeCursor <= 0) {
        b.strikeCursor = 0;
        b.strikeDir = 1;
      }
      return;
    }

    if (b.phase === 'ENEMY_DODGE') {
      b.phaseTimer -= dt;

      let ix = this.joyX;
      let iy = this.joyY;
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) iy -= 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) iy += 1;
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) ix -= 1;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) ix += 1;
      const len = Math.hypot(ix, iy);
      if (len > 0.05) {
        ix /= Math.max(1, len);
        iy /= Math.max(1, len);
      }
      const soulSpeed = 165;
      b.soulVx = ix * soulSpeed;
      b.soulVy = iy * soulSpeed;
      b.soulX = Math.max(-b.boxW / 2 + 12, Math.min(b.boxW / 2 - 12, b.soulX + b.soulVx * dt));
      b.soulY = Math.max(-b.boxH / 2 + 12, Math.min(b.boxH / 2 - 12, b.soulY + b.soulVy * dt));
      const soulMoving = Math.hypot(b.soulVx, b.soulVy) > 20;

      const bMul = this.getModeConfig().boneSpeedMul;
      this.boneSpawnTimer -= dt;
      if (this.boneSpawnTimer <= 0) {
        if (b.patternIndex === 0) {
          this.boneSpawnTimer = 0.52 / bMul;
          const fromLeft = Math.random() > 0.5;
          const sx = fromLeft ? -b.boxW / 2 - 20 : b.boxW / 2 + 20;
          const vx = (fromLeft ? 135 : -135) * bMul;
          const gapY = (Math.random() - 0.5) * 60;
          this.spawnBone(sx, gapY - 68, 14, 72, vx, 0, 'white', 3.0, 0);
          this.spawnBone(sx, gapY + 68, 14, 72, vx, 0, 'white', 3.0, 0);
        } else if (b.patternIndex === 1) {
          this.boneSpawnTimer = 0.72 / bMul;
          const isBlue = Math.random() > 0.5;
          this.spawnBone(-b.boxW / 2 - 16, 0, 16, b.boxH - 12, 145 * bMul, 0, isBlue ? 'blue' : 'orange', 2.8, 0);
        } else {
          this.boneSpawnTimer = 0.85 / bMul;
          const horizontal = Math.random() > 0.4;
          if (horizontal) {
            const beamY = (Math.random() - 0.5) * (b.boxH - 40);
            this.spawnBone(0, beamY, b.boxW, 24, 0, 0, 'blaster_beam', 1.15, Math.max(0.32, 0.55 / bMul));
          } else {
            const beamX = (Math.random() - 0.5) * (b.boxW - 40);
            this.spawnBone(beamX, 0, 24, b.boxH, 0, 0, 'blaster_beam', 1.15, Math.max(0.32, 0.55 / bMul));
          }
          soundFX.playBlaster();
        }
      }

      for (let i = 0; i < MAX_BONES; i++) {
        const bone = this.battleBones[i];
        if (!bone.active) continue;
        if (bone.warningTimer > 0) {
          bone.warningTimer -= dt;
          continue;
        }
        bone.x += bone.vx * dt;
        bone.y += bone.vy * dt;
        bone.life -= dt;
        if (bone.life <= 0) {
          bone.active = false;
          continue;
        }

        const hitX = Math.abs(b.soulX - bone.x) < bone.w / 2 + 6;
        const hitY = Math.abs(b.soulY - bone.y) < bone.h / 2 + 6;
        if (hitX && hitY && b.soulInvuln <= 0 && !this.isDemo) {
          if (bone.kind === 'blue' && !soulMoving) continue;
          if (bone.kind === 'orange' && soulMoving) continue;
          b.soulInvuln = 0.48;
          this.hp = Math.max(0, this.hp - 10);
          soundFX.playHurt();
          this.shakeTimer = 0.1;
          if (this.hp <= 0) {
            this.battle = null;
            this.gameOver = 'busted';
            this.escapeMethod = `Defeated by ${b.enemyName} in Sancell.`;
            return;
          }
        }
      }

      if (b.phaseTimer <= 0 && !this.isDemo) {
        b.phase = 'PLAYER_MENU';
        b.turnCount++;
        b.dialogue = `${b.enemyName} eyes your Soul. Your turn!`;
        for (let i = 0; i < MAX_BONES; i++) this.battleBones[i].active = false;
      }
    }
  }

  private spawnBone(
    x: number,
    y: number,
    w: number,
    h: number,
    vx: number,
    vy: number,
    kind: BattleBone['kind'],
    life: number,
    warningTimer: number
  ) {
    for (let i = 0; i < MAX_BONES; i++) {
      const b = this.battleBones[i];
      if (!b.active) {
        b.active = true;
        b.x = x;
        b.y = y;
        b.w = w;
        b.h = h;
        b.vx = vx;
        b.vy = vy;
        b.kind = kind;
        b.life = life;
        b.maxLife = life;
        b.warningTimer = warningTimer;
        if (kind !== 'blaster_beam') soundFX.playBoneWhoosh();
        return;
      }
    }
  }

  private triggerEscape(method: string) {
    if (this.gameOver || this.cutscene?.active) return;
    soundFX.playVictory();
    this.advanceTutorial('escape');

    const score =
      100 -
      Math.max(0, this.stats.daysElapsed - 1) * 10 -
      (this.lockdown ? 15 : 0) -
      Math.floor(this.heat * 0.2) +
      this.stats.notesFound * 10 +
      this.stats.tasksCompleted * 8;
    this.escapeRank = score >= 95 ? 'S' : score >= 75 ? 'A' : score >= 50 ? 'B' : 'C';

    const customEscape = this.map.customEscapeClips;
    const clips =
      customEscape && customEscape.length > 0
        ? customEscape.map((c) => ({ ...c }))
        : getEscapeCutsceneClips(this.map.id, method);
    this.isCutscenePreview = false;

    this.cutscene = {
      active: true,
      kind: 'escape',
      mapId: this.map.id,
      timer: 0,
      duration: clips.reduce((s, c) => s + c.duration, 0),
      clipIndex: 0,
      clipTimer: 0,
      clips,
      theme: this.map.theme,
      escapeLabel: method,
      caption: clips[0]?.dialogue ?? '',
    };
  }

  // ==================== HELPERS & POOLED FX ====================
  private findNearestDoor(range: number): DoorData | null {
    let best: DoorData | null = null;
    let bestDist = range;
    for (const d of this.doors) {
      const dist = Math.hypot(this.px - (d.tx + 0.5) * TILE_SIZE, this.py - (d.ty + 0.5) * TILE_SIZE);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best;
  }

  private findNearestProp(range: number): PropData | null {
    let best: PropData | null = null;
    let bestDist = range;
    for (const p of this.props) {
      if (p.type === 'escape_zone') continue;
      const dist = Math.hypot(this.px - (p.tx + 0.5) * TILE_SIZE, this.py - (p.ty + 0.5) * TILE_SIZE);
      if (dist < bestDist) {
        bestDist = dist;
        best = p;
      }
    }
    return best;
  }

  private findNearestDigTile(): { tx: number; ty: number } | null {
    const ptx = Math.floor(this.px / TILE_SIZE);
    const pty = Math.floor(this.py / TILE_SIZE);
    let best: { tx: number; ty: number } | null = null;
    let bestDist = TILE_SIZE * 1.45;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = ptx + dx;
        const ty = pty + dy;
        const state = this.digTiles.get(`${tx},${ty}`);
        if (state && state.stages < 3) {
          const dist = Math.hypot(this.px - (tx + 0.5) * TILE_SIZE, this.py - (ty + 0.5) * TILE_SIZE);
          if (dist < bestDist) {
            bestDist = dist;
            best = { tx, ty };
          }
        }
      }
    }
    return best;
  }

  private findNearestTile(targetType: string, range: number): { tx: number; ty: number } | null {
    const ptx = Math.floor(this.px / TILE_SIZE);
    const pty = Math.floor(this.py / TILE_SIZE);
    let best: { tx: number; ty: number } | null = null;
    let bestDist = range;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = ptx + dx;
        const ty = pty + dy;
        if (ty >= 0 && tx >= 0 && ty < this.map.height && tx < this.map.width) {
          if (this.map.tiles[ty][tx] === targetType) {
            const dist = Math.hypot(this.px - (tx + 0.5) * TILE_SIZE, this.py - (ty + 0.5) * TILE_SIZE);
            if (dist < bestDist) {
              bestDist = dist;
              best = { tx, ty };
            }
          }
        }
      }
    }
    return best;
  }

  private spawnDirtParticles(x: number, y: number, count: number) {
    const colors = ['#78350f', '#92400e', '#b45309', '#451a03'];
    this.spawnBurst(x, y, count, colors);
  }

  private spawnSparkParticles(x: number, y: number, color: string, count: number) {
    this.spawnBurst(x, y, count, [color, '#ffffff']);
  }

  private spawnBurst(x: number, y: number, count: number, palette: string[]) {
    let spawned = 0;
    for (let i = 0; i < MAX_PARTICLES && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 14;
        p.y = y + (Math.random() - 0.5) * 14;
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 110;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd - 45;
        p.size = 3 + Math.floor(Math.random() * 4);
        p.color = palette[spawned % palette.length];
        p.life = 0.35 + Math.random() * 0.25;
        p.maxLife = p.life;
        spawned++;
      }
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string) {
    for (let i = 0; i < MAX_FLOATING; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) {
        ft.active = true;
        ft.x = x;
        ft.y = y;
        ft.vy = -28;
        ft.text = text;
        ft.color = color;
        ft.life = 1.3;
        return;
      }
    }
  }

  private buildNearbyTargets(): NearbyInteractTarget[] {
    const activeVeh = this.getActiveVehicle();
    if (activeVeh) {
      return [
        {
          uid: 'veh_exit',
          kind: 'vehicle',
          label: `Exit ${activeVeh.label}`,
          prompt: `Driving ${activeVeh.label} · SPACE: Nitro · F: Horn${activeVeh.kind === 'cruiser' ? '/Siren' : ''} · E: Exit`,
        },
      ];
    }

    const candidates: { dist: number; prio: number; target: NearbyInteractTarget }[] = [];

    // Secret notes
    for (const p of this.props) {
      if (p.type !== 'secret_note' || p.searched) continue;
      const d = Math.hypot(this.px - (p.tx + 0.5) * TILE_SIZE, this.py - (p.ty + 0.5) * TILE_SIZE);
      if (d < TILE_SIZE * 1.45) {
        candidates.push({
          dist: d,
          prio: 1,
          target: {
            uid: `note:${p.id}`,
            kind: 'note',
            label: `Note: ${p.label ?? 'Blueprint'}`,
            prompt: `Read Secret Note: ${p.label ?? 'Blueprint'} (E)`,
          },
        });
      }
    }

    // Vehicles
    for (const v of this.vehicles) {
      const d = Math.hypot(this.px - v.x, this.py - v.y);
      if (d < TILE_SIZE * 1.65) {
        let prompt = `Drive ${v.label} (E)`;
        let lockedColor: KeyColor | 'staff' | null = null;
        if (v.locked && v.keyColor && !this.hasKey(v.keyColor)) {
          if (
            this.hasItemInInventory('master_lockpick') !== -1 ||
            ((v.keyColor === 'yellow' || v.keyColor === 'cyan') && this.hasItemInInventory('lockpick') !== -1)
          ) {
            prompt = `Pick Lock & Drive ${v.label} (E)`;
          } else {
            lockedColor = v.keyColor;
            prompt = `${v.label} LOCKED — Need ${v.keyColor.toUpperCase()} Key!`;
          }
        }
        candidates.push({
          dist: d,
          prio: 2,
          target: {
            uid: `veh:${v.id}`,
            kind: 'vehicle',
            label: `Drive ${v.label}`,
            prompt,
            lockedColor,
          },
        });
      }
    }

    // Friendly Inmates & Traders (collect ALL nearby so player can choose!)
    for (const n of this.npcs) {
      if ((n.role !== 'trader' && n.role !== 'inmate') || n.state === 'ko') continue;
      const d = Math.hypot(this.px - n.x, this.py - n.y);
      if (d < TILE_SIZE * 1.5) {
        const hasShopOrTask =
          (n.tradeOffers && n.tradeOffers.length > 0) || Boolean(n.taskOffer);
        candidates.push({
          dist: d,
          prio: 3,
          target: {
            uid: `npc:${n.id}`,
            kind: n.role === 'trader' ? 'trader' : 'inmate',
            label: `${n.role === 'trader' ? 'Shop' : 'Inmate'}: ${n.name}`,
            prompt: hasShopOrTask
              ? `Talk / Shop & Bribe — ${n.name} (E)`
              : `Talk / Bribe Distraction — ${n.name} (E)`,
          },
        });
      }
    }

    // Doors
    for (const nearDoor of this.doors) {
      const d = Math.hypot(this.px - (nearDoor.tx + 0.5) * TILE_SIZE, this.py - (nearDoor.ty + 0.5) * TILE_SIZE);
      if (d < TILE_SIZE * 1.45) {
        let prompt = '';
        let lockedColor: KeyColor | 'staff' | null = null;
        if (nearDoor.lockColor === 'none') {
          prompt = nearDoor.isOpen ? 'Close Door (E)' : 'Open Door (E)';
        } else if (nearDoor.lockColor !== 'staff' && this.hasKey(nearDoor.lockColor)) {
          prompt = `Unlock ${nearDoor.lockColor.toUpperCase()} Door (E)`;
        } else if (
          (nearDoor.lockColor === 'yellow' || nearDoor.lockColor === 'cyan' || nearDoor.lockColor === 'green') &&
          this.hasItemInInventory('master_lockpick') !== -1
        ) {
          prompt = `Master-Pick ${nearDoor.lockColor.toUpperCase()} Lock (E)`;
        } else if (
          (nearDoor.lockColor === 'yellow' || nearDoor.lockColor === 'cyan') &&
          this.hasItemInInventory('lockpick') !== -1
        ) {
          prompt = `Pick ${nearDoor.lockColor.toUpperCase()} Lock with Lockpick (E)`;
        } else {
          lockedColor = nearDoor.lockColor;
          prompt = `LOCKED — Need ${nearDoor.lockColor.toUpperCase()} Key!`;
        }
        candidates.push({
          dist: d,
          prio: nearDoor.isOpen ? 6 : 4,
          target: {
            uid: `door:${nearDoor.id}`,
            kind: 'door',
            label: nearDoor.lockColor === 'none' ? (nearDoor.isOpen ? 'Close Door' : 'Open Door') : `${nearDoor.lockColor.toUpperCase()} Door`,
            prompt,
            lockedColor,
          },
        });
      }
    }

    // KO Guards to loot
    for (const n of this.npcs) {
      if (n.state !== 'ko' || n.looted || (n.role !== 'guard' && n.role !== 'warden')) continue;
      const d = Math.hypot(this.px - n.x, this.py - n.y);
      if (d < TILE_SIZE * 1.45) {
        candidates.push({
          dist: d,
          prio: 4,
          target: {
            uid: `ko:${n.id}`,
            kind: 'ko_guard',
            label: `Loot ${n.name}`,
            prompt: `Loot ${n.name} for Key & Coins (E)`,
          },
        });
      }
    }

    // Props (desks, crates, vents, beds, workstations, consoles, generators, etc.)
    for (const p of this.props) {
      if (p.type === 'escape_zone' || p.type === 'camera' || p.type === 'secret_note') continue;
      const d = Math.hypot(this.px - (p.tx + 0.5) * TILE_SIZE, this.py - (p.ty + 0.5) * TILE_SIZE);
      if (d >= TILE_SIZE * 1.45) continue;

      let kind: NearbyInteractTarget['kind'] | null = null;
      let label = '';
      let prompt = '';
      if (p.type === 'vent') {
        kind = 'vent';
        label = `Vent: ${p.label ?? 'Air Vent'}`;
        if (p.ventOpened) {
          prompt = `Crawl Through ${p.label ?? 'Air Vent'} (E)`;
        } else {
          const hasTool =
            this.hasItemInInventory('crowbar') !== -1 ||
            this.hasItemInInventory('metal_file') !== -1 ||
            this.hasItemInInventory('grappling_hook') !== -1 ||
            this.hasItemInInventory('multitool') !== -1 ||
            this.inventory.some((id) => id && this.getItemDef(id)?.customPriesVent);
          prompt = hasTool
            ? `Pry Open ${p.label ?? 'Vent'} (E)`
            : `${p.label ?? 'Bolted Vent'} — Need Crowbar or File`;
        }
      } else if (p.type === 'desk' || p.type === 'crate') {
        kind = 'desk';
        const fallback = p.type === 'crate' ? 'Crate' : 'Desk';
        label = `Search: ${p.label ?? fallback}${p.searched ? ' (Opened)' : ''}`;
        prompt = `Search ${p.label ?? 'Container'} (E)`;
      } else if (p.type === 'bed') {
        kind = 'bed';
        label = 'Sleep (Bed)';
        prompt = 'Sleep & Save (E)';
      } else if (p.type === 'gym_bench') {
        kind = 'gym';
        label = 'Gym (+STR)';
        prompt = 'Train Strength (E)';
      } else if (p.type === 'bookshelf') {
        kind = 'bookshelf';
        label = 'Study (+INT)';
        prompt = `Study ${p.label ?? 'Bookshelf'} +6 INT (E)`;
      } else if (p.type === 'vending_machine') {
        kind = 'vending';
        label = 'Vending Machine';
        prompt = this.hp < 80 ? 'Buy Medkit $25 (E)' : 'Buy Energy Drink $20 (E)';
      } else if (p.type === 'security_console') {
        kind = 'console';
        label = 'Hack Console';
        prompt = `Hack ${p.label ?? 'Security Console'} (E)`;
      } else if (p.type === 'work_station') {
        kind = 'work';
        label = 'Work (+$20)';
        prompt = 'Work Task +$20 Coins (E)';
      } else if (p.type === 'medical_bed') {
        kind = 'bed';
        label = 'Infirmary (Heal)';
        prompt = 'Heal to Full (E)';
      } else if (p.type === 'boss_altar') {
        kind = 'boss';
        label = 'Soul Altar';
        prompt = 'Enter Soul Judgement (E)';
      } else if (p.type === 'generator') {
        kind = 'generator';
        label = 'Power Generator';
        prompt =
          this.blackoutTimer > 0
            ? `⚡ Grid Offline (${Math.ceil(this.blackoutTimer)}s left)`
            : '⚡ Sabotage Power Grid (E)';
      } else if (p.type === 'detector') {
        kind = 'detector';
        label = 'Detector';
        prompt =
          this.blackoutTimer > 0
            ? 'Detector Offline (Safe to Pass)'
            : this.inventory.includes('contraband_pouch')
            ? 'Detector (Contraband Shielded)'
            : 'Detector: Contraband Checkpoint!';
      }

      if (kind) {
        candidates.push({
          dist: d,
          prio: kind === 'detector' ? 9 : 5,
          target: { uid: `prop:${p.id}`, kind, label, prompt },
        });
      }
    }

    // Boss battle NPCs
    for (const n of this.npcs) {
      if (!n.triggersBattle || n.state === 'ko') continue;
      const d = Math.hypot(this.px - n.x, this.py - n.y);
      if (d < TILE_SIZE * 1.6) {
        candidates.push({
          dist: d,
          prio: 5,
          target: {
            uid: `boss:${n.id}`,
            kind: 'boss',
            label: `Battle ${n.name}`,
            prompt: `Battle ${n.name} (E / F)`,
          },
        });
      }
    }

    // Guards (Bribe)
    const cfg = this.getModeConfig();
    for (const n of this.npcs) {
      if ((n.role !== 'guard' && n.role !== 'warden') || n.state === 'ko') continue;
      const d = Math.hypot(this.px - n.x, this.py - n.y);
      if (d < TILE_SIZE * 1.45) {
        candidates.push({
          dist: d,
          prio: 7,
          target: {
            uid: `guard:${n.id}`,
            kind: 'guard',
            label: cfg.canBribeGuards ? `Bribe ${n.name}` : n.name,
            prompt: cfg.canBribeGuards
              ? `Bribe ${n.name} $${cfg.guardBribeCost} (E) or Fight (F)`
              : `${n.name} — Cannot Bribe! Fight (F)`,
          },
        });
      }
    }

    // Diggable dirt & Weak Walls
    const nearDig = this.findNearestDigTile();
    if (nearDig) {
      const dig = this.digTiles.get(`${nearDig.tx},${nearDig.ty}`);
      const isWeakWall = this.map.tiles[nearDig.ty][nearDig.tx] === 'wall_weak';
      const d = Math.hypot(this.px - (nearDig.tx + 0.5) * TILE_SIZE, this.py - (nearDig.ty + 0.5) * TILE_SIZE);
      candidates.push({
        dist: d,
        prio: 6,
        target: {
          uid: `dig:${nearDig.tx},${nearDig.ty}`,
          kind: isWeakWall ? 'weak_wall' : 'dig',
          label: isWeakWall ? `Break Wall (${dig?.stages ?? 0}/3)` : `Dig Dirt (${dig?.stages ?? 0}/3)`,
          prompt: isWeakWall
            ? `Break Weak Wall (${dig?.stages ?? 0}/3) — Press E / F`
            : `Dig Soft Dirt (${dig?.stages ?? 0}/3) — Press E / F`,
        },
      });
    }

    // Cuttable Fences
    const nearFence = this.findNearestTile('wall_fence', TILE_SIZE * 1.45);
    if (nearFence) {
      const canCut =
        this.hasItemInInventory('wire_cutters') !== -1 ||
        this.hasItemInInventory('multitool') !== -1 ||
        this.hasItemInInventory('grappling_hook') !== -1 ||
        this.inventory.some((id) => id && this.getItemDef(id)?.customCutsFence);
      const d = Math.hypot(this.px - (nearFence.tx + 0.5) * TILE_SIZE, this.py - (nearFence.ty + 0.5) * TILE_SIZE);
      candidates.push({
        dist: d,
        prio: 7,
        target: {
          uid: `fence:${nearFence.tx},${nearFence.ty}`,
          kind: 'fence',
          label: 'Cut Fence',
          prompt: canCut
            ? 'Cut Perimeter Fence (E / F)'
            : 'Perimeter Fence — Need Wire Cutters or Multitool',
        },
      });
    }

    candidates.sort((a, b) => a.prio - b.prio || a.dist - b.dist);
    return candidates.map((c) => c.target);
  }

  // ==================== HUD SNAPSHOT ====================
  public getHUDSnapshot(): HUDStateSnapshot {
    const sched = this.getCurrentSchedule();
    const hour = Math.floor(this.gameMinutes / 60) % 24;
    const minute = Math.floor(this.gameMinutes % 60);

    const activeVeh = this.getActiveVehicle();
    const nearbyTargets = this.buildNearbyTargets();
    if (nearbyTargets.length === 0) {
      this.selectedTargetUid = null;
    } else if (!this.selectedTargetUid || !nearbyTargets.some((t) => t.uid === this.selectedTargetUid)) {
      this.selectedTargetUid = nearbyTargets[0].uid;
    }
    const chosenTarget = nearbyTargets.find((t) => t.uid === this.selectedTargetUid) ?? nearbyTargets[0] ?? null;
    const nearbyPrompt = chosenTarget?.prompt ?? null;
    const nearbyType = chosenTarget?.kind ?? null;
    const nearbyLockedColor = chosenTarget?.lockedColor ?? null;

    return {
      mapId: this.map.id,
      mapName: this.map.name,
      mode: this.mode,
      day: this.day,
      hour,
      minute,
      phase: sched.phase,
      phaseLabel: sched.label,
      targetAreaName: sched.targetAreaName,
      missedRollCall: this.missedRollCall,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      armor: Math.round(this.armor),
      maxArmor: this.maxArmor,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      intellect: this.intellect,
      strength: this.strength,
      money: this.money,
      heat: Math.round(this.heat),
      lockdown: this.lockdown,
      blackoutTimer: Math.ceil(this.blackoutTimer),
      outfit: this.outfit,
      smokeTimer: Number(this.smokeTimer.toFixed(1)),
      speedBoostTimer: Number(this.speedBoostTimer.toFixed(1)),
      empTimer: Number(this.empTimer.toFixed(1)),
      eventBanner: this.eventBanner,
      inventory: [...this.inventory],
      selectedSlot: this.selectedSlot,
      keys: Array.from(
        new Set([
          ...Array.from(this.keys),
          ...this.inventory
            .flatMap((id) => {
              if (!id) return [];
              const def = this.getItemDef(id);
              const out: KeyColor[] = [];
              if (def?.keyColor) out.push(def.keyColor);
              if (def?.customUnlockColors) out.push(...def.customUnlockColors);
              return out;
            })
        ])
      ),
      activeTask: this.activeTask ? { ...this.activeTask } : null,
      collectedNotes: Array.from(this.collectedNotes),
      latestNote: this.latestNote,
      nearbyPrompt,
      nearbyType,
      nearbyLockedColor,
      nearbyTargets,
      selectedTargetUid: chosenTarget?.uid ?? null,
      tutorialStepIndex: this.tutorialStepIndex,
      tutorialComplete: this.tutorialComplete,
      cutscene: this.cutscene ? { ...this.cutscene } : null,
      gameOver: this.gameOver,
      escapeMethod: this.escapeMethod,
      escapeRank: this.escapeRank,
      stats: { ...this.stats },
      perks: { ...this.perks },
      battle: this.battle ? { ...this.battle } : null,
      drivingVehicle: activeVeh
        ? {
            id: activeVeh.id,
            kind: activeVeh.kind,
            label: activeVeh.label,
            speed: Math.round(Math.abs(activeVeh.speed) / 4.2),
            maxSpeed: Math.round(activeVeh.maxSpeed / 4.2),
            boostPct: activeVeh.nitroTimer > 0 ? 100 : Math.round(Math.max(0, 1 - activeVeh.nitroCooldown / 3.2) * 100),
            boostReady: activeVeh.nitroCooldown <= 0 && activeVeh.nitroTimer <= 0,
            nitroActive: activeVeh.nitroTimer > 0,
            nitroCooldown: Number(activeVeh.nitroCooldown.toFixed(1)),
            sirenOn: Boolean(activeVeh.sirenOn),
          }
        : null,
      fps: this.fps,
    };
  }

  // ==================== 60FPS 2.5D RENDERER ====================
  public render(ctx: CanvasRenderingContext2D, viewW: number, viewH: number) {
    ctx.imageSmoothingEnabled = false;

    if (this.cutscene?.active) {
      this.renderCutscene(ctx, viewW, viewH);
      return;
    }

    if (this.battle && this.battle.active) {
      this.renderBattleScene(ctx, viewW, viewH);
      return;
    }

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const zoom = Math.max(0.25, Math.min(2.4, this.camZoom));
    const worldViewW = viewW / zoom;
    const worldViewH = viewH / zoom;
    const rawCamLeft = this.camX - worldViewW / 2 + shakeX;
    const rawCamTop = this.camY - worldViewH / 2 + shakeY;
    const camLeft = Math.abs(zoom - 1) < 0.005 ? Math.round(rawCamLeft) : rawCamLeft;
    const camTop = Math.abs(zoom - 1) < 0.005 ? Math.round(rawCamTop) : rawCamTop;

    drawAnimatedEnvironment(ctx, this.map.theme, camLeft, camTop, viewW, viewH, this.time, this.envOffset);

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camLeft, -camTop);

    const startTy = Math.max(0, Math.floor(camTop / TILE_SIZE) - 1);
    const endTy = Math.min(this.map.height - 1, Math.ceil((camTop + worldViewH) / TILE_SIZE) + 1);
    const startTx = Math.max(0, Math.floor(camLeft / TILE_SIZE) - 1);
    const endTx = Math.min(this.map.width - 1, Math.ceil((camLeft + worldViewW) / TILE_SIZE) + 1);

    if (this.floorCanvas) {
      ctx.drawImage(this.floorCanvas, 0, 0);
    } else {
      for (let ty = startTy; ty <= endTy; ty++) {
        for (let tx = startTx; tx <= endTx; tx++) {
          drawFloorTile(ctx, this.map.tiles, tx, ty, this.map.theme);
        }
      }
    }

    for (const [key, dig] of this.digTiles) {
      const [txStr, tyStr] = key.split(',');
      const tx = Number(txStr);
      const ty = Number(tyStr);
      const isWeakWall = this.map.tiles[ty]?.[tx] === 'wall_weak';
      drawDigTile(ctx, tx * TILE_SIZE, ty * TILE_SIZE, dig.stages, isWeakWall);
    }

    if (this.map.id === 'tutorial' && !this.tutorialComplete) {
      const step = TUTORIAL_STEPS[this.tutorialStepIndex];
      if (step?.targetTx !== undefined && step?.targetTy !== undefined) {
        const bx = (step.targetTx + 0.5) * TILE_SIZE;
        const by = (step.targetTy + 0.5) * TILE_SIZE;
        const r = 16 + Math.sin(this.time * 6) * 5;
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (const drop of this.droppedItems) {
      const def = this.getItemDef(drop.itemId);
      const bob = Math.sin(this.time * 5 + drop.bobOffset) * 3;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(drop.x - 7, drop.y + 6, 14, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(drop.x - 8, drop.y - 8 + bob, 16, 16);
      ctx.fillStyle = def?.color ?? '#facc15';
      ctx.fillRect(drop.x - 6, drop.y - 6 + bob, 12, 12);
    }

    // Uses startTy..endTy and startTx..endTx computed above

    for (let ty = startTy; ty <= endTy; ty++) {
      for (let tx = startTx; tx <= endTx; tx++) {
        const t = this.map.tiles[ty][tx];
        if (t !== 'void' && t !== 'wall_weak' && isWallTile(t)) {
          drawWall25D(ctx, t, tx * TILE_SIZE, ty * TILE_SIZE, this.time);
        }
      }

      for (const d of this.doors) {
        if (d.ty === ty && d.tx >= startTx && d.tx <= endTx) {
          drawDoor25D(ctx, d);
        }
      }

      for (const p of this.props) {
        if (p.ty === ty && p.tx >= startTx && p.tx <= endTx) {
          drawProp25D(ctx, p, this.time);
        }
      }

      for (const npc of this.npcs) {
        if (Math.floor(npc.y / TILE_SIZE) === ty) {
          drawCharacter25D(ctx, {
            x: npc.x,
            y: npc.y,
            dir: npc.dir,
            walkPhase: npc.walkPhase,
            swingTimer: npc.swingTimer,
            shirtColor: npc.shirtColor,
            skinColor: npc.skinColor,
            hairColor: npc.hairColor,
            hatColor: npc.hatColor,
            isKO: npc.state === 'ko',
            isSkeleton: npc.role === 'skeleton_guard',
            isSans: npc.role === 'sans_boss',
            name: npc.name,
            hp: npc.hp,
            maxHp: npc.maxHp,
            alerted: npc.state === 'chase',
            bribed: !!(npc.bribedTimer && npc.bribedTimer > 0),
          });
          if (npc.speech && npc.speechTimer > 0) {
            ctx.font = 'bold 10px Outfit, sans-serif';
            const tw = ctx.measureText(npc.speech).width + 12;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(npc.x - tw / 2, npc.y - 60, tw, 18);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            ctx.strokeRect(npc.x - tw / 2, npc.y - 60, tw, 18);
            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'center';
            ctx.fillText(npc.speech, npc.x, npc.y - 48);
          }
        }
      }

      for (const v of this.vehicles) {
        if (Math.floor(v.y / TILE_SIZE) === ty) {
          drawVehicle25D(ctx, v, this.time);
        }
      }

      if (!this.activeVehicleId && Math.floor(this.py / TILE_SIZE) === ty) {
        if (this.smokeTimer > 0) {
          ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
          ctx.beginPath();
          ctx.arc(this.px, this.py, 26 + Math.sin(this.time * 8) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        if (this.speedBoostTimer > 0) {
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(this.px, this.py + 6, 18, 0, Math.PI * 2);
          ctx.stroke();
        }
        const heldId = this.getHeldItemId();
        const heldColor = heldId ? this.getItemDef(heldId)?.color : undefined;
        const blinkSkip = this.pInvuln > 0 && Math.floor(this.time * 20) % 2 === 0;
        if (!blinkSkip) {
          drawCharacter25D(ctx, {
            x: this.px,
            y: this.py,
            dir: this.pDir,
            walkPhase: this.pWalkPhase,
            swingTimer: this.pSwingTimer,
            shirtColor: this.outfit === 'guard' ? '#2563eb' : '#f97316',
            skinColor: '#f1c27d',
            hairColor: '#451a03',
            hatColor: this.outfit === 'guard' ? '#1e3a8a' : undefined,
            heldColor,
          });
        }
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < MAX_FLOATING; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.fillStyle = '#020617';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    const sched = this.getCurrentSchedule();
    if (sched.phase === 'LIGHTS_OUT' && !this.isDemo) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    if (this.lockdown && !this.isDemo) {
      const pulse = 0.25 + 0.25 * Math.sin(this.time * 8);
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(0, 0, viewW, viewH);
    }
  }

  private drawCutsceneComicBubble(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    accent: string
  ) {
    ctx.font = 'bold 12px Silkscreen, monospace';
    const w = Math.max(26, ctx.measureText(text).width + 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - w / 2, y - 22, w, 20);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - w / 2, y - 22, w, 20);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y - 8);
  }

  private wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  private drawCutsceneBackdrop(
    ctx: CanvasRenderingContext2D,
    theme: MapDefinition['theme'],
    viewW: number,
    viewH: number,
    t: number
  ) {
    if (theme === 'sancell') {
      ctx.fillStyle = '#070c18';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
      const pr = 38 + Math.sin(t * 6) * 7;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(viewW * 0.78, viewH * 0.44, pr * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(viewW * 0.78, viewH * 0.44, pr, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === 'boat') {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = '#0ea5e9';
      for (let y = viewH * 0.48; y < viewH; y += 34) {
        for (let x = -((t * 170) % 90); x < viewW; x += 90) {
          ctx.fillRect(x, y + Math.sin(t * 4 + x * 0.02) * 4, 44, 6);
        }
      }
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, viewH * 0.4, viewW, 24);
    } else if (theme === 'submarine') {
      ctx.fillStyle = '#041f31';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      for (let i = 0; i < 20; i++) {
        const bx = ((i * 130 + t * 40) % (viewW + 40)) - 20;
        const by = viewH - ((t * 110 + i * 70) % viewH);
        ctx.fillRect(bx, by, 6, 6);
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, viewH * 0.58, viewW, viewH * 0.42);
    } else if (theme === 'airship') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      for (let i = 0; i < 10; i++) {
        const cx = viewW - (((t * 180 + i * 210) % (viewW + 200)) - 100);
        const cy = (i * 75) % (viewH - 180) + 60;
        ctx.fillRect(cx, cy, 96, 28);
      }
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, viewH * 0.58, viewW, viewH * 0.42);
    } else if (theme === 'space') {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = '#e2e8f0';
      for (let i = 0; i < 55; i++) {
        const sx = ((i * 97 - t * (i % 3 === 0 ? 45 : 15)) % viewW + viewW) % viewW;
        const sy = (i * 53) % viewH;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, viewH * 0.58, viewW, viewH * 0.42);
    } else if (theme === 'pyramid') {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(viewW * 0.08, viewH * 0.55);
      ctx.lineTo(viewW * 0.25, viewH * 0.22);
      ctx.lineTo(viewW * 0.42, viewH * 0.55);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(viewW * 0.55, viewH * 0.55);
      ctx.lineTo(viewW * 0.72, viewH * 0.28);
      ctx.lineTo(viewW * 0.89, viewH * 0.55);
      ctx.fill();
    } else if (theme === 'volcano') {
      ctx.fillStyle = '#270909';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 12; i++) {
        const ex = (i * 137) % viewW;
        const ey = viewH - ((t * 95 + i * 63) % (viewH * 0.6));
        ctx.fillRect(ex, ey, 4, 4);
      }
    } else if (theme === 'snow') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 45; i++) {
        const fx = ((i * 73 - t * 185) % viewW + viewW) % viewW;
        const fy = (i * 59 + t * 95) % viewH;
        ctx.fillRect(fx, fy, 4, 4);
      }
    } else if (theme === 'train') {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(0, 0, viewW, viewH * 0.48);
      ctx.fillStyle = '#c2854c';
      ctx.fillRect(0, viewH * 0.48, viewW, viewH * 0.52);
      ctx.fillStyle = '#451a03';
      for (let x = -((t * 480) % 48); x < viewW; x += 48) {
        ctx.fillRect(x, viewH * 0.64, 14, 24);
      }
    } else if (theme === 'bus') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, viewH * 0.46, viewW, viewH * 0.3);
      ctx.fillStyle = '#facc15';
      for (let x = -((t * 520) % 120); x < viewW; x += 120) {
        ctx.fillRect(x, viewH * 0.6, 64, 8);
      }
    } else if (theme === 'haunted') {
      ctx.fillStyle = '#140c29';
      ctx.fillRect(0, 0, viewW, viewH * 0.56);
      if (Math.sin(t * 2.8) > 0.94) {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.fillRect(0, 0, viewW, viewH);
      }
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const rx = ((i * 93 - t * 180) % viewW + viewW) % viewW;
        const ry = (i * 61 + t * 420) % viewH;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 16);
        ctx.stroke();
      }
    } else if (theme === 'cyber') {
      ctx.fillStyle = '#09091f';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      for (let i = 0; i < 12; i++) {
        const bx = (i * 110) % viewW;
        const bh = 60 + ((i * 37) % 120);
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(bx, viewH * 0.55 - bh, 56, bh);
        ctx.fillStyle = i % 2 === 0 ? '#22d3ee' : '#f43f5e';
        ctx.fillRect(bx + 10, viewH * 0.55 - bh + 16, 12, 6);
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
    } else if (theme === 'jungle') {
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, viewW, viewH * 0.52);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, viewH * 0.52, viewW, viewH * 0.48);
      ctx.fillStyle = '#7dd3fc';
      for (let x = -((t * 160) % 96); x < viewW; x += 96) {
        ctx.fillRect(x, viewH * 0.65, 42, 5);
      }
    } else if (theme === 'casino') {
      ctx.fillStyle = '#18091b';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 18; i++) {
        const lx = ((i * 85 - t * 90) % viewW + viewW) % viewW;
        ctx.fillRect(lx, viewH * 0.48, 8, 8);
      }
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
    } else if (theme === 'museum') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(viewW * 0.82, viewH * 0.22, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
    } else if (theme === 'moonbase') {
      ctx.fillStyle = '#1a0b2e';
      ctx.fillRect(0, 0, viewW, viewH * 0.56);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
      ctx.beginPath();
      ctx.arc(viewW * 0.28, viewH * 0.28, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e1065';
      ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
    } else if (theme === 'inferno') {
      ctx.fillStyle = '#1b0406';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, viewH * 0.68, viewW, viewH * 0.32);
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 18; i++) {
        const ex = (i * 113) % viewW;
        const ey = viewH - ((t * 115 + i * 57) % (viewH * 0.7));
        ctx.fillRect(ex, ey, 4, 4);
      }
    } else if (theme === 'sewer') {
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
      ctx.fillStyle = '#4ade80';
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 127 - t * 120) % viewW + viewW) % viewW;
        ctx.fillRect(sx, viewH * 0.68 + Math.sin(t * 4 + i) * 4, 24, 5);
      }
    } else if (theme === 'timevault') {
      ctx.fillStyle = '#0f0728';
      ctx.fillRect(0, 0, viewW, viewH * 0.56);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 0.34, 68, t, t + Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
    } else if (theme === 'abyss') {
      ctx.fillStyle = '#090418';
      ctx.fillRect(0, 0, viewW, viewH * 0.56);
      ctx.fillStyle = '#2e1065';
      ctx.fillRect(0, viewH * 0.56, viewW, viewH * 0.44);
      ctx.fillStyle = '#c084fc';
      for (let i = 0; i < 18; i++) {
        const ax = ((i * 109 - t * 90) % viewW + viewW) % viewW;
        ctx.fillRect(ax, viewH * 0.66 + Math.sin(t * 4 + i) * 6, 16, 4);
      }
    } else if (theme === 'oblivion') {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      ctx.fillStyle = '#22d3ee';
      for (let i = 0; i < 14; i++) {
        ctx.fillRect(((i * 97 + t * 140) % (viewW + 40)) - 20, viewH * 0.25 + (i % 4) * 28, 22, 2);
      }
    } else if (theme === 'purgatory') {
      ctx.fillStyle = '#140105';
      ctx.fillRect(0, 0, viewW, viewH * 0.55);
      ctx.fillStyle = '#4c0519';
      ctx.fillRect(0, viewH * 0.55, viewW, viewH * 0.45);
      ctx.fillStyle = '#fb7185';
      for (let i = 0; i < 24; i++) {
        const ex = (i * 107) % viewW;
        const ey = viewH - ((t * 140 + i * 53) % (viewH * 0.78));
        ctx.fillRect(ex, ey, 4, 5);
      }
    } else if (theme === 'truman_town') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, viewW, viewH * 0.52);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 180 + t * 24) % (viewW + 140)) - 70;
        ctx.fillRect(cx, 62 + (i % 3) * 32, 74, 20);
      }
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, viewH * 0.52, viewW, viewH * 0.48);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, viewH * 0.62, viewW, viewH * 0.16);
      ctx.fillStyle = '#facc15';
      for (let x = -((t * 280) % 90); x < viewW; x += 90) {
        ctx.fillRect(x, viewH * 0.695, 44, 5);
      }
    } else if (theme === 'frostspire') {
      ctx.fillStyle = '#071426';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
      ctx.fillRect(0, viewH * 0.14 + Math.sin(t * 1.4) * 14, viewW, 38);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        const fx = ((i * 73 - t * 140) % viewW + viewW) % viewW;
        const fy = (i * 59 + t * 90) % viewH;
        ctx.fillRect(fx, fy, 4, 4);
      }
    } else if (theme === 'micro_vault' || theme === 'nano_cell') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      if (Math.floor(t * 4) % 2 === 0) {
        ctx.fillStyle = theme === 'nano_cell' ? 'rgba(239, 68, 68, 0.24)' : 'rgba(244, 63, 94, 0.18)';
        ctx.fillRect(0, 0, viewW, viewH);
      }
    } else if (theme === 'metro_city_300') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, viewW, viewH * 0.54);
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 14; i++) {
        const bx = (i * 92) % (viewW + 40);
        const bh = 60 + ((i * 37) % 110);
        ctx.fillRect(bx, viewH * 0.54 - bh, 56, bh);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      ctx.fillStyle = '#facc15';
      for (let x = -((t * 320) % 90); x < viewW; x += 90) {
        ctx.fillRect(x, viewH * 0.72, 46, 5);
      }
    } else {
      ctx.fillStyle = '#09111e';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.fillStyle = '#285e37';
      ctx.fillRect(0, viewH * 0.54, viewW, viewH * 0.46);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
      ctx.beginPath();
      ctx.moveTo(viewW * 0.18, 0);
      ctx.lineTo(viewW * (0.28 + Math.sin(t * 2.4) * 0.22), viewH * 0.72);
      ctx.lineTo(viewW * (0.42 + Math.sin(t * 2.4) * 0.22), viewH * 0.72);
      ctx.closePath();
      ctx.fill();
    }
  }

  private renderCutscene(ctx: CanvasRenderingContext2D, viewW: number, viewH: number) {
    const cs = this.cutscene!;
    const clip: CutsceneClip = cs.clips[cs.clipIndex] ?? cs.clips[0];
    const t = cs.timer;
    const ct = cs.clipTimer;
    const clipProg = Math.min(1, ct / Math.max(0.1, clip.duration));
    const activeTheme = clip.themeOverride ?? cs.theme;

    this.drawCutsceneBackdrop(ctx, activeTheme, viewW, viewH, t);

    const groundY = viewH * 0.55;
    const wardenColor = activeTheme === 'sancell' ? '#2563eb' : '#1e293b';
    const wardenHat = activeTheme === 'sancell' ? '#38bdf8' : '#ef4444';
    const isSancell = activeTheme === 'sancell';

    const zoom = clip.cameraZoom ?? 1;
    const panX = clip.cameraPanX ?? 0;
    const shakeOffX = clip.effect === 'shake' ? (Math.sin(t * 53) * 5) : 0;
    const shakeOffY = clip.effect === 'shake' ? (Math.cos(t * 47) * 4) : 0;

    ctx.save();
    if (zoom !== 1 || panX !== 0 || shakeOffX !== 0 || shakeOffY !== 0) {
      ctx.translate(viewW / 2 + panX + shakeOffX, groundY + shakeOffY);
      ctx.scale(zoom, zoom);
      ctx.translate(-viewW / 2, -groundY);
    }

    const drawStyledActor = (
      x: number,
      y: number,
      role: CutsceneSpeaker,
      dir: 'left' | 'right',
      walkPhase: number,
      swingTimer: number,
      shirtOverride?: string,
      heldColor?: string,
      scale = 2.4,
      alerted = false
    ) => {
      const shirtColor =
        shirtOverride ||
        (role === 'inmate'
          ? '#f97316'
          : role === 'guard'
          ? '#2563eb'
          : role === 'trader'
          ? '#ea580c'
          : role === 'sans'
          ? '#2563eb'
          : wardenColor);
      const hatColor =
        role === 'guard'
          ? '#1e3a8a'
          : role === 'warden'
          ? wardenHat
          : role === 'sans'
          ? '#38bdf8'
          : undefined;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir,
        walkPhase,
        swingTimer,
        shirtColor,
        skinColor: role === 'sans' || isSancell ? '#f8fafc' : '#f1c27d',
        hairColor: role === 'inmate' ? '#451a03' : undefined,
        hatColor,
        isSans: role === 'sans',
        isSkeleton: role === 'guard' && isSancell,
        heldColor,
        alerted,
      });
      ctx.restore();
    };

    const getBubble = (fallback: string) => (clip.bubbleText !== undefined && clip.bubbleText.trim() !== '' ? clip.bubbleText.trim() : fallback);

    // Draw Dynamic Shot Action!
    if (clip.shot === 'cell_lockup') {
      // Cell bars behind/around inmate on left, Warden lecturing on right
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(viewW * 0.14, groundY - 95, 160, 110);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      for (let bx = viewW * 0.16; bx < viewW * 0.14 + 150; bx += 26) {
        ctx.beginPath();
        ctx.moveTo(bx, groundY - 95);
        ctx.lineTo(bx, groundY + 15);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(viewW * 0.26, groundY);
      ctx.scale(2.4, 2.4);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: clip.speakerRole === 'inmate' ? t * 6 : 0,
        swingTimer: clip.speakerRole === 'inmate' ? 0.15 : 0,
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
        heldColor: '#94a3b8',
      });
      ctx.restore();

      ctx.save();
      ctx.translate(viewW * 0.68, groundY);
      ctx.scale(2.5, 2.5);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'left',
        walkPhase: Math.sin(t * 4) * 0.5,
        swingTimer: clip.speakerRole === 'warden' ? Math.abs(Math.sin(t * 7)) * 0.25 : 0,
        shirtColor: wardenColor,
        skinColor: isSancell ? '#f8fafc' : '#f1c27d',
        hatColor: wardenHat,
        isSans: isSancell,
      });
      ctx.restore();

      if (clip.speakerRole === 'inmate') {
        this.drawCutsceneComicBubble(ctx, viewW * 0.26, groundY - 76, getBubble('HEH.'), '#fb923c');
      } else {
        this.drawCutsceneComicBubble(ctx, viewW * 0.68, groundY - 82, getBubble('LOCKED IN!'), '#ef4444');
      }
    } else if (clip.shot === 'guard_patrol') {
      // Guard patrolling with baton, inmate peeking behind crate
      const gx = viewW * (0.35 + Math.sin(ct * 1.8) * 0.22);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(viewW * 0.16, groundY - 26, 46, 42);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.strokeRect(viewW * 0.16, groundY - 26, 46, 42);

      ctx.save();
      ctx.translate(viewW * 0.18, groundY - 12);
      ctx.scale(2.1, 2.1);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: 0,
        swingTimer: 0,
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
      });
      ctx.restore();

      ctx.save();
      ctx.translate(gx, groundY);
      ctx.scale(2.4, 2.4);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: Math.cos(ct * 1.8) >= 0 ? 'right' : 'left',
        walkPhase: ct * 10,
        swingTimer: 0,
        shirtColor: '#2563eb',
        skinColor: isSancell ? '#f8fafc' : '#f1c27d',
        hatColor: '#1e3a8a',
        isSkeleton: isSancell,
      });
      ctx.restore();
      this.drawCutsceneComicBubble(ctx, gx, groundY - 76, getBubble('ALL CLEAR'), '#38bdf8');
    } else if (clip.shot === 'alarm_breach') {
      // Flashing red/blue siren glow + inmate bursting out!
      const sirenColor = Math.floor(t * 7) % 2 === 0 ? 'rgba(239, 68, 68, 0.22)' : 'rgba(56, 189, 248, 0.22)';
      ctx.fillStyle = sirenColor;
      ctx.fillRect(0, 0, viewW, viewH);

      // Broken breach hole / doorway sparks
      ctx.fillStyle = '#090d14';
      ctx.fillRect(viewW * 0.28, groundY - 72, 68, 86);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(viewW * 0.28, groundY - 72, 68, 86);

      const jumpX = viewW * (0.32 + clipProg * 0.34);
      const jumpY = groundY - Math.sin(Math.min(1, clipProg * 1.4) * Math.PI) * 34;
      ctx.save();
      ctx.translate(jumpX, jumpY);
      ctx.scale(2.5, 2.5);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: ct * 20,
        swingTimer: 0.2,
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
        heldColor: '#facc15',
      });
      ctx.restore();
      this.drawCutsceneComicBubble(ctx, jumpX, jumpY - 78, getBubble('BREAKOUT!'), '#facc15');
    } else if (clip.shot === 'chase_sprint') {
      // Fast side-scrolling pursuit: inmate ahead, 2 officers chasing behind!
      const runnerX = viewW * (0.48 + clipProg * 0.3);
      const guardX = runnerX - 150 + Math.sin(ct * 8) * 10;
      const guard2X = guardX - 85;

      // Speed dust puffs
      ctx.fillStyle = 'rgba(248, 250, 252, 0.45)';
      for (let i = 0; i < 4; i++) {
        const dx = runnerX - 24 - ((ct * 140 + i * 35) % 120);
        ctx.fillRect(dx, groundY + 12 - (i % 2) * 8, 10, 6);
      }

      ctx.save();
      ctx.translate(guard2X, groundY);
      ctx.scale(2.2, 2.2);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: ct * 17,
        swingTimer: Math.abs(Math.sin(ct * 9)) * 0.25,
        shirtColor: '#2563eb',
        skinColor: isSancell ? '#f8fafc' : '#f1c27d',
        hatColor: '#1e3a8a',
        isSkeleton: isSancell,
      });
      ctx.restore();

      ctx.save();
      ctx.translate(guardX, groundY);
      ctx.scale(2.3, 2.3);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: ct * 19,
        swingTimer: Math.abs(Math.cos(ct * 9)) * 0.3,
        shirtColor: wardenColor,
        skinColor: isSancell ? '#f8fafc' : '#f1c27d',
        hatColor: wardenHat,
        isSans: isSancell,
      });
      ctx.restore();
      this.drawCutsceneComicBubble(ctx, guardX, groundY - 76, 'STOP!!', '#ef4444');

      ctx.save();
      ctx.translate(runnerX, groundY - Math.abs(Math.sin(ct * 12)) * 8);
      ctx.scale(2.4, 2.4);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: ct * 24,
        swingTimer: 0,
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
      });
      ctx.restore();
      this.drawCutsceneComicBubble(ctx, runnerX, groundY - 82, getBubble('SEEYA!'), '#34d399');
    } else if (clip.shot === 'warden_shock') {
      // Zoomed comedic Warden freakout next to broken escape hole
      ctx.fillStyle = '#090d14';
      ctx.fillRect(viewW * 0.24, groundY - 40, 88, 56);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.strokeRect(viewW * 0.24, groundY - 40, 88, 56);

      const shake = Math.sin(t * 26) * 3;
      ctx.save();
      ctx.translate(viewW * 0.58 + shake, groundY - 4);
      ctx.scale(3.0, 3.0);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'left',
        walkPhase: 0,
        swingTimer: Math.abs(Math.sin(t * 10)) * 0.3,
        shirtColor: wardenColor,
        skinColor: isSancell ? '#f8fafc' : '#f1c27d',
        hatColor: wardenHat,
        isSans: isSancell,
        alerted: true,
      });
      ctx.restore();
      this.drawCutsceneComicBubble(
        ctx,
        viewW * 0.58,
        groundY - 96,
        getBubble(isSancell ? 'heh.' : 'WHAT?!'),
        '#facc15'
      );
    } else if (clip.shot === 'tunnel_dig') {
      // Underground dig cutaway with lantern glow + flying dirt clods
      const digX = viewW * 0.48;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(viewW * 0.12, groundY - 12, viewW * 0.76, 54);
      ctx.fillStyle = '#1c0f06';
      ctx.fillRect(digX - 18, groundY - 24, 150, 52);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(digX - 18, groundY - 24, 150, 52);

      // Lantern glow
      const glow = 34 + Math.sin(t * 10) * 5;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(digX - 12, groundY - 26, glow, 0, Math.PI * 2);
      ctx.fill();

      // Flying dirt particles
      ctx.fillStyle = '#b45309';
      for (let i = 0; i < 6; i++) {
        const px = digX + 26 + ((ct * 90 + i * 24) % 90);
        const py = groundY - 10 - Math.sin(((ct * 5 + i) % 1) * Math.PI) * 32;
        ctx.fillRect(px, py, 7, 7);
      }
      drawStyledActor(
        digX,
        groundY + 6,
        clip.actor1Role ?? 'inmate',
        'right',
        ct * 8,
        Math.abs(Math.sin(t * 12)) * 0.4,
        clip.actor1Shirt,
        clip.actor1HeldColor ?? '#eab308',
        2.5
      );
      this.drawCutsceneComicBubble(ctx, digX, groundY - 78, getBubble('DIG! DIG!'), '#fbbf24');
    } else if (clip.shot === 'heist_vault') {
      // Vault door + red sweeping laser beams + infiltrator + loot chest
      const vx = viewW * 0.68;
      ctx.fillStyle = '#334155';
      ctx.fillRect(vx - 46, groundY - 96, 92, 112);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.strokeRect(vx - 46, groundY - 96, 92, 112);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(vx, groundY - 40, 18, 0, Math.PI * 2);
      ctx.fill();

      // Lasers
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
      ctx.lineWidth = 2;
      for (let l = 0; l < 3; l++) {
        const ly = groundY - 82 + l * 28 + Math.sin(t * 4 + l) * 6;
        ctx.beginPath();
        ctx.moveTo(viewW * 0.16, ly);
        ctx.lineTo(vx - 48, ly);
        ctx.stroke();
      }
      const sneakX = viewW * (0.2 + clipProg * 0.32);
      drawStyledActor(
        sneakX,
        groundY + 2,
        clip.actor1Role ?? 'inmate',
        'right',
        ct * 6,
        0,
        clip.actor1Shirt,
        clip.actor1HeldColor ?? '#22d3ee',
        2.4
      );
      this.drawCutsceneComicBubble(ctx, sneakX, groundY - 76, getBubble('JACKPOT!'), '#22d3ee');
    } else if (clip.shot === 'boss_standoff') {
      // Split tension slash + two heavy standoffs
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(viewW * 0.54, 0);
      ctx.lineTo(viewW * 0.46, viewH);
      ctx.stroke();

      const pulse = 1 + Math.sin(t * 10) * 0.04;
      drawStyledActor(
        viewW * 0.3,
        groundY,
        clip.actor1Role ?? 'inmate',
        'right',
        0,
        Math.abs(Math.sin(t * 4)) * 0.15,
        clip.actor1Shirt,
        clip.actor1HeldColor ?? '#38bdf8',
        2.7 * pulse
      );
      drawStyledActor(
        viewW * 0.7,
        groundY,
        clip.actor2Role ?? (isSancell ? 'sans' : 'warden'),
        'left',
        0,
        Math.abs(Math.cos(t * 4)) * 0.18,
        clip.actor2Shirt,
        clip.actor2HeldColor ?? '#ef4444',
        2.9 * pulse,
        true
      );
      this.drawCutsceneComicBubble(ctx, viewW * 0.3, groundY - 88, getBubble('BRING IT!'), '#fb923c');
      this.drawCutsceneComicBubble(ctx, viewW * 0.7, groundY - 94, isSancell ? 'bad time.' : 'STAND DOWN!', '#f43f5e');
    } else if (clip.shot === 'riot_brawl') {
      // Swirling brawl clouds & two scrambling actors + siren tint
      for (let i = 0; i < 6; i++) {
        const cx = viewW * 0.5 + Math.cos(t * 6 + i * 1.1) * 58;
        const cy = groundY - 12 + Math.sin(t * 7 + i * 1.3) * 18;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(226, 232, 240, 0.36)' : 'rgba(251, 146, 60, 0.32)';
        ctx.beginPath();
        ctx.arc(cx, cy, 18 + (i % 3) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const x1 = viewW * (0.42 + Math.sin(t * 9) * 0.06);
      const x2 = viewW * (0.58 - Math.sin(t * 9) * 0.06);
      drawStyledActor(
        x1,
        groundY,
        clip.actor1Role ?? 'inmate',
        'right',
        ct * 18,
        Math.abs(Math.sin(t * 14)) * 0.35,
        clip.actor1Shirt,
        clip.actor1HeldColor,
        2.4
      );
      drawStyledActor(
        x2,
        groundY,
        clip.actor2Role ?? 'guard',
        'left',
        ct * 18,
        Math.abs(Math.cos(t * 14)) * 0.35,
        clip.actor2Shirt,
        clip.actor2HeldColor,
        2.4,
        true
      );
      this.drawCutsceneComicBubble(ctx, viewW * 0.5, groundY - 88, getBubble('RIOT!! POW!!'), '#f97316');
    } else if (clip.shot === 'custom_stage') {
      // Fully customizable 2-actor director stage!
      const actMotion = (action: CutsceneActorAction | undefined, baseX: number) => {
        const a = action ?? 'idle';
        const walkPhase = a === 'walk' ? ct * 10 : a === 'run' ? ct * 22 : 0;
        const swing = a === 'swing' ? Math.abs(Math.sin(t * 10)) * 0.35 : 0;
        const jumpY = a === 'jump' ? -Math.abs(Math.sin(t * 7)) * 34 : 0;
        const driftX = a === 'run' ? (clipProg - 0.5) * 90 : a === 'walk' ? Math.sin(ct * 2) * 28 : 0;
        return { x: baseX + driftX, y: groundY + jumpY, walkPhase, swing };
      };
      const m1 = actMotion(clip.actor1Action, viewW * (clip.actor1X ?? 0.32));
      drawStyledActor(
        m1.x,
        m1.y,
        clip.actor1Role ?? clip.speakerRole,
        clip.actor1Facing ?? 'right',
        m1.walkPhase,
        m1.swing,
        clip.actor1Shirt,
        clip.actor1HeldColor,
        2.5
      );
      if (clip.showActor2 !== false) {
        const m2 = actMotion(clip.actor2Action, viewW * (clip.actor2X ?? 0.68));
        drawStyledActor(
          m2.x,
          m2.y,
          clip.actor2Role ?? 'warden',
          clip.actor2Facing ?? 'left',
          m2.walkPhase,
          m2.swing,
          clip.actor2Shirt,
          clip.actor2HeldColor,
          2.5
        );
      }
      if (clip.bubbleText && clip.bubbleText.trim() !== '') {
        this.drawCutsceneComicBubble(ctx, m1.x, m1.y - 82, clip.bubbleText.trim(), clip.speakerColor);
      }
    } else {
      // getaway_launch & freedom_horizon — custom getaway craft per theme!
      const gx = viewW * (0.2 + clipProg * 0.6);
      let gy = groundY;
      if (cs.theme === 'boat') {
        gy = groundY + Math.sin(t * 5) * 6;
        ctx.fillStyle = '#f97316';
        ctx.fillRect(gx - 42, gy + 4, 84, 26);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx - 28, gy + 8, 56, 8);
      } else if (cs.theme === 'submarine') {
        gy = groundY - clipProg * 45;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx - 40, gy - 6, 80, 28);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(gx + 10, gy - 2, 18, 14);
      } else if (cs.theme === 'airship') {
        gy = viewH * 0.38 + Math.sin(t * 3) * 14;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(gx, gy - 44, 38, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - 34, gy - 44);
        ctx.lineTo(gx, gy - 6);
        ctx.moveTo(gx + 34, gy - 44);
        ctx.lineTo(gx, gy - 6);
        ctx.stroke();
      } else if (cs.theme === 'space') {
        gy = viewH * 0.45 + Math.sin(t * 7) * 5;
        ctx.fillStyle = '#f97316';
        ctx.fillRect(gx - 56, gy - 6, 22, 14);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(gx - 34, gy - 14, 68, 28);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(gx + 8, gy - 6, 14, 14);
      } else if (cs.theme === 'volcano') {
        gy = viewH * 0.4 - clipProg * 36;
        ctx.fillStyle = '#334155';
        ctx.fillRect(gx - 36, gy - 10, 72, 24);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(gx - ((t * 420) % 40) - 24, gy - 20, 96, 5);
      } else if (cs.theme === 'snow') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(gx - 34, gy + 2, 68, 18);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx - 38, gy + 18, 76, 8);
      } else if (cs.theme === 'cyber') {
        gy = groundY + Math.sin(t * 8) * 3;
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(gx - 38, gy + 4, 76, 12);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(gx - 54, gy + 6, 18, 7);
      } else if (cs.theme === 'jungle') {
        gy = viewH * 0.42 + Math.sin(t * 3) * 10;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.moveTo(gx - 42, gy - 20);
        ctx.lineTo(gx, gy - 42);
        ctx.lineTo(gx + 42, gy - 20);
        ctx.closePath();
        ctx.fill();
      } else if (cs.theme === 'casino') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx - 54, gy - 4, 108, 26);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx - 48, gy + 6, 96, 4);
      } else if (cs.theme === 'moonbase') {
        gy = viewH * 0.42 + Math.sin(t * 5) * 8;
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.ellipse(gx, gy + 4, 46, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(gx, gy - 6, 20, Math.PI, 0);
        ctx.fill();
      } else if (cs.theme === 'inferno') {
        gy = groundY + Math.sin(t * 6) * 5;
        ctx.fillStyle = '#1f0709';
        ctx.fillRect(gx - 44, gy + 4, 88, 22);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(gx - 38, gy + 10, 76, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx - 54, gy + 12, 16, 4);
      } else if (cs.theme === 'sewer') {
        gy = groundY + Math.sin(t * 5) * 5;
        ctx.fillStyle = '#14532d';
        ctx.fillRect(gx - 42, gy + 4, 84, 18);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(gx - 36, gy + 8, 72, 6);
      } else if (cs.theme === 'timevault') {
        gy = viewH * 0.44 + Math.sin(t * 5) * 8;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx - 40, gy + 4, 80, 14);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(gx - 54, gy + 7, 16, 7);
      } else if (cs.theme === 'abyss') {
        gy = viewH * 0.46 + Math.sin(t * 5.5) * 8;
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(gx - 44, gy + 4, 88, 16);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(gx - 56, gy + 8, 16, 6);
      } else if (cs.theme === 'oblivion') {
        gy = viewH * 0.42 + Math.sin(t * 6) * 7;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx - 46, gy + 3, 92, 16);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(gx - 58, gy + 8, 18, 5);
      } else if (cs.theme === 'purgatory') {
        gy = viewH * 0.44 + Math.sin(t * 6.5) * 8;
        ctx.fillStyle = '#881337';
        ctx.fillRect(gx - 48, gy + 3, 96, 18);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(gx - 62, gy + 8, 18, 6);
      }

      ctx.save();
      ctx.translate(gx, gy - 4);
      ctx.scale(2.3, 2.3);
      drawCharacter25D(ctx, {
        x: 0,
        y: 0,
        dir: 'right',
        walkPhase: cs.theme === 'prison' || cs.theme === 'pyramid' ? t * 20 : 0,
        swingTimer: 0.25,
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
      });
      ctx.restore();
      this.drawCutsceneComicBubble(ctx, gx, gy - 78, getBubble('FREEDOM!'), '#34d399');
    }

    ctx.restore();

    // Per-Clip Cinema VFX Overlays
    const fx = clip.effect ?? 'none';
    if (fx === 'siren') {
      ctx.fillStyle = Math.floor(t * 8) % 2 === 0 ? 'rgba(239, 68, 68, 0.22)' : 'rgba(59, 130, 246, 0.22)';
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (fx === 'lightning') {
      if (Math.sin(t * 17) > 0.86) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
        ctx.fillRect(0, 0, viewW, viewH);
      }
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(viewW * 0.72, 56);
      ctx.lineTo(viewW * 0.67, viewH * 0.25);
      ctx.lineTo(viewW * 0.73, viewH * 0.35);
      ctx.lineTo(viewW * 0.65, groundY);
      ctx.stroke();
    } else if (fx === 'confetti') {
      const colors = ['#facc15', '#34d399', '#38bdf8', '#f43f5e', '#c084fc'];
      for (let i = 0; i < 36; i++) {
        const cx = ((i * 89 + Math.sin(t * 2 + i) * 30) % viewW + viewW) % viewW;
        const cy = ((t * (110 + (i % 4) * 35) + i * 47) % (viewH - 130)) + 56;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(cx, cy, 7, 5);
      }
    } else if (fx === 'rain') {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        const rx = ((i * 73 - t * 180) % viewW + viewW) % viewW;
        const ry = ((i * 61 + t * 520) % (viewH - 140)) + 56;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 18);
        ctx.stroke();
      }
    } else if (fx === 'embers') {
      for (let i = 0; i < 32; i++) {
        const ex = ((i * 97 + Math.sin(t * 3 + i) * 26) % viewW + viewW) % viewW;
        const ey = viewH - 135 - ((t * 95 + i * 37) % Math.max(80, viewH - 200));
        ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#facc15';
        ctx.fillRect(ex, ey, 4, 4);
      }
    } else if (fx === 'glitch') {
      if (Math.floor(t * 14) % 3 === 0) {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
        ctx.fillRect(0, ((t * 310) % (viewH - 160)) + 60, viewW, 14);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
        ctx.fillRect(0, ((t * 530 + 90) % (viewH - 160)) + 60, viewW, 8);
      }
    } else if (fx === 'speedlines') {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const ly = 72 + ((i * 39) % Math.max(120, viewH - 220));
        const lx = ((viewW - ((t * 780 + i * 110) % (viewW + 180))) % (viewW + 180));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 95, ly);
        ctx.stroke();
      }
    }

    if (clip.titleCard) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(viewW * 0.18, viewH * 0.16, viewW * 0.64, 58);
      ctx.strokeStyle = clip.speakerColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(viewW * 0.18, viewH * 0.16, viewW * 0.64, 58);
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px Silkscreen, monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(clip.title.toUpperCase(), viewW / 2, viewH * 0.16 + 37);
    }

    // Top cinema bar
    ctx.fillStyle = '#020409';
    ctx.fillRect(0, 0, viewW, 56);
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Silkscreen, monospace';
    ctx.fillStyle = cs.kind === 'intro' ? '#fbbf24' : '#34d399';
    ctx.fillText(
      cs.customTitle
        ? `${cs.customTitle.toUpperCase()} · ${cs.kind.toUpperCase()}`
        : cs.kind === 'intro'
        ? `${this.map.name.toUpperCase()} · INTRO`
        : `ESCAPED: ${cs.escapeLabel.toUpperCase()}`,
      18,
      34
    );

    ctx.textAlign = 'right';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`CLIP ${cs.clipIndex + 1}/${cs.clips.length} · ${clip.title}`, viewW - 18, 34);

    // Bottom RPG Cinema Dialogue Panel
    const boxH = 132;
    const boxTop = viewH - boxH;
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, boxTop, viewW, boxH);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, boxTop, viewW, 3);

    const padX = Math.max(16, (viewW - Math.min(viewW - 32, 860)) / 2);
    const panelW = Math.min(viewW - 32, 860);

    // Portrait frame on the left
    const portSize = 86;
    const portX = padX;
    const portY = boxTop + 20;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(portX, portY, portSize, portSize);
    ctx.strokeStyle = clip.speakerColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(portX, portY, portSize, portSize);

    ctx.save();
    ctx.beginPath();
    ctx.rect(portX + 2, portY + 2, portSize - 4, portSize - 4);
    ctx.clip();
    ctx.translate(portX + portSize / 2, portY + portSize * 0.72 + Math.sin(t * 7) * 2);
    ctx.scale(2.3, 2.3);
    const pRole = clip.speakerRole;
    drawCharacter25D(ctx, {
      x: 0,
      y: 0,
      dir: 'down',
      walkPhase: 0,
      swingTimer: 0,
      shirtColor:
        pRole === 'inmate'
          ? '#f97316'
          : pRole === 'guard'
          ? '#2563eb'
          : pRole === 'trader'
          ? '#ea580c'
          : pRole === 'sans'
          ? '#2563eb'
          : '#1e293b',
      skinColor: pRole === 'sans' ? '#f8fafc' : '#f1c27d',
      hairColor: pRole === 'inmate' ? '#451a03' : undefined,
      hatColor:
        pRole === 'guard'
          ? '#1e3a8a'
          : pRole === 'warden'
          ? '#ef4444'
          : pRole === 'sans'
          ? '#38bdf8'
          : undefined,
      isSans: pRole === 'sans',
    });
    ctx.restore();

    // Speaker Name + Progress Bar + Typewriter Dialogue
    const textX = portX + portSize + 18;
    const textMaxW = Math.max(180, panelW - portSize - 24);

    ctx.textAlign = 'left';
    ctx.font = 'bold 14px Silkscreen, monospace';
    ctx.fillStyle = clip.speakerColor;
    ctx.fillText(clip.speaker.toUpperCase(), textX, boxTop + 34);

    // Clip timer bar
    const barW = 92;
    const barX = padX + panelW - barW;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, boxTop + 24, barW, 6);
    ctx.fillStyle = clip.speakerColor;
    ctx.fillRect(barX, boxTop + 24, barW * clipProg, 6);

    const revealFrac = Math.min(1, ct / 1.25);
    const shownText = clip.dialogue.slice(0, Math.ceil(revealFrac * clip.dialogue.length));
    ctx.font = '15px Outfit, sans-serif';
    ctx.fillStyle = '#f8fafc';
    const lines = this.wrapCanvasLines(ctx, shownText, textMaxW);
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, textX, boxTop + 60 + idx * 21);
    });

    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SPACE / E: Next Clip  ·  ESC: Skip Cutscene', textX, boxTop + boxH - 12);
  }

  private renderBattleScene(ctx: CanvasRenderingContext2D, viewW: number, viewH: number) {
    const b = this.battle!;
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    const shift = (this.time * 25) % 32;
    for (let x = -shift; x < viewW; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, viewH);
      ctx.stroke();
    }
    for (let y = -shift; y < viewH; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }

    const cx = viewW / 2;
    const bossY = Math.max(85, viewH * 0.2);

    ctx.save();
    ctx.translate(cx, bossY + Math.sin(this.time * 4) * 5);
    ctx.scale(2.4, 2.4);
    drawCharacter25D(ctx, {
      x: 0,
      y: 10,
      dir: 'down',
      walkPhase: this.time * 2,
      swingTimer: b.phase === 'ENEMY_DODGE' ? Math.sin(this.time * 8) * 0.15 : 0,
      shirtColor: b.enemyName === 'Warden Sans' ? '#2563eb' : '#e2e8f0',
      skinColor: '#f8fafc',
      isSans: b.enemyName === 'Warden Sans',
      isSkeleton: b.enemyName !== 'Warden Sans',
    });
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = 'bold 15px Silkscreen, monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(b.enemyName.toUpperCase(), cx, bossY + 56);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - 110, bossY + 66, 220, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 110, bossY + 66, Math.max(0, (b.enemyHp / b.enemyMaxHp) * 220), 10);

    const boxCx = cx;
    const boxCy = Math.min(viewH - 140, Math.max(bossY + 170, viewH * 0.56));
    const left = boxCx - b.boxW / 2;
    const top = boxCy - b.boxH / 2;

    ctx.fillStyle = '#020409';
    ctx.fillRect(left, top, b.boxW, b.boxH);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.strokeRect(left, top, b.boxW, b.boxH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(left + 2, top + 2, b.boxW - 4, b.boxH - 4);
    ctx.clip();

    if (b.phase === 'PLAYER_STRIKE') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(left + 20, boxCy - 18, b.boxW - 40, 36);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(boxCx - 16, boxCy - 18, 32, 36);
      const barX = left + 20 + b.strikeCursor * (b.boxW - 40);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(barX - 3, boxCy - 24, 6, 48);
    } else if (b.phase === 'ENEMY_DODGE') {
      for (let i = 0; i < MAX_BONES; i++) {
        const bone = this.battleBones[i];
        if (!bone.active) continue;
        const bx = boxCx + bone.x - bone.w / 2;
        const by = boxCy + bone.y - bone.h / 2;
        if (bone.warningTimer > 0) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
          ctx.fillRect(bx, by, bone.w, bone.h);
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, bone.w, bone.h);
        } else {
          ctx.fillStyle =
            bone.kind === 'blue'
              ? '#38bdf8'
              : bone.kind === 'orange'
              ? '#f97316'
              : bone.kind === 'blaster_beam'
              ? '#e0f2fe'
              : '#f8fafc';
          ctx.fillRect(bx, by, bone.w, bone.h);
          if (bone.kind !== 'blaster_beam') {
            ctx.fillRect(bx - 3, by, bone.w + 6, 6);
            ctx.fillRect(bx - 3, by + bone.h - 6, bone.w + 6, 6);
          }
        }
      }

      const blink = b.soulInvuln > 0 && Math.floor(this.time * 20) % 2 === 0;
      if (!blink) {
        const sx = boxCx + b.soulX;
        const sy = boxCy + b.soulY;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx - 6, sy - 4, 5, 5);
        ctx.fillRect(sx + 1, sy - 4, 5, 5);
        ctx.fillRect(sx - 7, sy - 1, 14, 5);
        ctx.fillRect(sx - 5, sy + 4, 10, 3);
        ctx.fillRect(sx - 2, sy + 7, 4, 2);
      }
    } else {
      ctx.font = '13px Outfit, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(b.dialogue, boxCx, boxCy + 4, b.boxW - 24);
    }

    ctx.restore();

    ctx.font = '12px JetBrains Mono, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    if (b.phase === 'ENEMY_DODGE') {
      ctx.fillText(`DODGE! ${b.phaseTimer.toFixed(1)}s  ·  BLUE = STAND STILL  ·  ORANGE = MOVE`, cx, top + b.boxH + 22);
    }
  }
}
