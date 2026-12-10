export type MapId =
  | 'tutorial'
  | 'prison'
  | 'train'
  | 'boat'
  | 'bus'
  | 'airship'
  | 'submarine'
  | 'space'
  | 'pyramid'
  | 'volcano'
  | 'snow'
  | 'haunted'
  | 'cyber'
  | 'jungle'
  | 'casino'
  | 'museum'
  | 'moonbase'
  | 'inferno'
  | 'sewer'
  | 'timevault'
  | 'abyss'
  | 'oblivion'
  | 'purgatory'
  | 'cage_of_hell'
  | 'bullet_train'
  | 'cargo_ship'
  | 'armored_copter'
  | 'sancell'
  | 'labyrinth_128'
  | 'micro_vault'
  | 'truman_town'
  | 'frostspire'
  | 'nano_cell'
  | 'metro_city_300';

export type MapTheme =
  | 'prison'
  | 'train'
  | 'boat'
  | 'bus'
  | 'airship'
  | 'submarine'
  | 'space'
  | 'pyramid'
  | 'volcano'
  | 'snow'
  | 'haunted'
  | 'cyber'
  | 'jungle'
  | 'casino'
  | 'museum'
  | 'moonbase'
  | 'inferno'
  | 'sewer'
  | 'timevault'
  | 'abyss'
  | 'oblivion'
  | 'purgatory'
  | 'cage_of_hell'
  | 'bullet_train'
  | 'cargo_ship'
  | 'armored_copter'
  | 'sancell'
  | 'labyrinth_128'
  | 'micro_vault'
  | 'truman_town'
  | 'frostspire'
  | 'nano_cell'
  | 'metro_city_300';

export type KeyColor = 'yellow' | 'cyan' | 'green' | 'red' | 'bone';

export type GameMode = 'standard' | 'hardcore' | 'nightmare' | 'apocalypse';

export type ItemCategory = 'tool' | 'weapon' | 'material' | 'consumable' | 'key' | 'outfit' | 'contraband';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  color: string;
  accentColor?: string;
  contraband: boolean;
  digPower?: number;
  damage?: number;
  heal?: number;
  stamina?: number;
  keyColor?: KeyColor;
  price: number;
  iconType:
    | 'spoon'
    | 'shovel'
    | 'pickaxe'
    | 'crowbar'
    | 'cutter'
    | 'baton'
    | 'bone_blade'
    | 'lockpick'
    | 'tape'
    | 'timber'
    | 'metal'
    | 'file'
    | 'soap'
    | 'sock'
    | 'food'
    | 'medkit'
    | 'ketchup'
    | 'energy'
    | 'key'
    | 'keycard'
    | 'outfit'
    | 'bone'
    | 'soul'
    | 'note'
    | 'smoke_bomb'
    | 'emp'
    | 'shield'
    | 'taser'
    | 'wire_coil'
    | 'battery'
    | 'charcoal'
    | 'adrenaline'
    | 'knuckles'
    | 'grapple'
    | 'flashbang'
    | 'master_key'
    | 'heavy_vest'
    | 'tesla_rod';
  customAction?:
    | 'none'
    | 'heal_buff'
    | 'stealth_emp'
    | 'stun_guards'
    | 'unlock_doors'
    | 'teleport_escape'
    | 'teleport_spawn'
    | 'disguise_cash';
  customCutsFence?: boolean;
  customPriesVent?: boolean;
  customUnlockColors?: KeyColor[];
  customSpeedBoostSec?: number;
  customArmorGain?: number;
  customSmokeSec?: number;
  customEmpSec?: number;
  customHeatDrop?: number;
  customStunSec?: number;
  customCashGain?: number;
  customDisguiseGuard?: boolean;
  customConsumeOnUse?: boolean;
}

export interface CraftingRecipe {
  id: string;
  resultId: string;
  ingredients: { itemId: string; count: number }[];
  requiredIntellect: number;
}

export type TileType =
  | 'void'
  | 'floor_concrete'
  | 'floor_cell'
  | 'floor_yard'
  | 'floor_grass'
  | 'floor_wood'
  | 'floor_metal'
  | 'floor_carpet'
  | 'floor_sand'
  | 'floor_water'
  | 'floor_road'
  | 'floor_bone'
  | 'floor_soul'
  | 'floor_snow'
  | 'floor_ice'
  | 'floor_space'
  | 'floor_sandstone'
  | 'floor_lava'
  | 'floor_sky'
  | 'floor_abyss'
  | 'floor_starfield'
  | 'floor_marble'
  | 'floor_neon'
  | 'floor_alien'
  | 'floor_jungle'
  | 'floor_void_storm'
  | 'floor_skyline'
  | 'floor_nebula'
  | 'floor_brimstone'
  | 'floor_magma_rift'
  | 'floor_sludge'
  | 'floor_chrono'
  | 'wall_brick'
  | 'wall_stone'
  | 'wall_metal'
  | 'wall_wood'
  | 'wall_fence'
  | 'wall_bars'
  | 'wall_bone'
  | 'wall_skull'
  | 'wall_sandstone'
  | 'wall_ice'
  | 'wall_obsidian'
  | 'wall_laser'
  | 'wall_gothic'
  | 'wall_neon'
  | 'wall_bamboo'
  | 'wall_gold'
  | 'wall_marble'
  | 'wall_bio'
  | 'wall_hellstone'
  | 'wall_sewer'
  | 'wall_chrono'
  | 'wall_weak'
  | 'dirt_diggable';

export type PropType =
  | 'desk'
  | 'bed'
  | 'toilet'
  | 'table'
  | 'chair'
  | 'gym_bench'
  | 'work_station'
  | 'bookshelf'
  | 'medical_bed'
  | 'crate'
  | 'vent'
  | 'brazier_bone'
  | 'secret_note'
  | 'escape_zone'
  | 'boss_altar'
  | 'camera'
  | 'vending_machine'
  | 'security_console'
  | 'generator'
  | 'detector';

export interface DoorData {
  id: string;
  tx: number;
  ty: number;
  orientation: 'h' | 'v';
  lockColor: KeyColor | 'none' | 'staff';
  openProgress: number;
  isOpen: boolean;
  openTimer: number;
  isExit?: boolean;
}

export interface PropData {
  id: string;
  type: PropType;
  tx: number;
  ty: number;
  loot?: string[];
  searched?: boolean;
  label?: string;
  noteId?: string;
  ventTargetTx?: number;
  ventTargetTy?: number;
  ventOpened?: boolean;
  cameraAngle?: number;
  disabledTimer?: number;
  detectorCooldown?: number;
  customNoteTitle?: string;
  customNoteAuthor?: string;
  customNoteContent?: string;
  customNoteHint?: string;
}

export interface SecretNote {
  id: string;
  mapId: MapId;
  title: string;
  author: string;
  category: 'blueprint' | 'lore' | 'secret';
  content: string;
  hint: string;
}

export type RoutinePhase =
  | 'ROLL_CALL'
  | 'BREAKFAST'
  | 'FREE_TIME'
  | 'WORK_TIME'
  | 'EXERCISE'
  | 'DINNER'
  | 'LIGHTS_OUT';

export interface ScheduleSlot {
  startHour: number;
  endHour: number;
  phase: RoutinePhase;
  label: string;
  targetAreaName: string;
  targetTx: number;
  targetTy: number;
}

export interface Waypoint {
  tx: number;
  ty: number;
}

export type NPCRole = 'guard' | 'warden' | 'inmate' | 'trader' | 'skeleton_guard' | 'sans_boss';

export interface InmateTask {
  id: string;
  giverId: string;
  giverName: string;
  title: string;
  description: string;
  type: 'deliver_item' | 'ko_guard' | 'dig_tiles' | 'work_shifts';
  requiredItemId?: string;
  targetCount: number;
  progress: number;
  rewardMoney: number;
  completed: boolean;
}

export interface NPCEntity {
  id: string;
  name: string;
  role: NPCRole;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: 'down' | 'up' | 'left' | 'right';
  hp: number;
  maxHp: number;
  speed: number;
  state: 'patrol' | 'chase' | 'attack' | 'ko' | 'wander' | 'idle';
  koTimer: number;
  waypoints: Waypoint[];
  wpIndex: number;
  attackCooldown: number;
  walkPhase: number;
  swingTimer: number;
  dropKey?: KeyColor;
  looted?: boolean;
  bribedTimer?: number;
  distractTimer?: number;
  distractTargetX?: number;
  distractTargetY?: number;
  allyTimer?: number;
  brawlTargetId?: string;
  koAlerted?: boolean;
  tradeOffers?: { giveId: string; cost: number }[];
  taskOffer?: Omit<InmateTask, 'giverId' | 'giverName' | 'progress' | 'completed'>;
  speech?: string;
  speechTimer: number;
  shirtColor: string;
  skinColor: string;
  hairColor?: string;
  hatColor?: string;
  triggersBattle?: boolean;
}

export interface DigTileState {
  stages: number;
  maxStages: number;
}

export interface DroppedItem {
  id: string;
  itemId: string;
  x: number;
  y: number;
  bobOffset: number;
  pickupCooldown?: number;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  checkType: 'move' | 'routine' | 'search' | 'craft' | 'dig3' | 'unlock_door' | 'escape';
  targetTx?: number;
  targetTy?: number;
}

export interface MapDefinition {
  id: MapId;
  name: string;
  subtitle: string;
  difficulty: 'Tutorial' | 'Normal' | 'Hard' | 'Extreme' | 'Hell' | 'Nightmare' | 'Cataclysm' | 'Impossible?' | 'Secret';
  category: 'facility' | 'transport' | 'extreme' | 'secret';
  theme: MapTheme;
  environmentSpeed: number;
  width: number;
  height: number;
  spawnTx: number;
  spawnTy: number;
  tiles: TileType[][];
  doors: Omit<DoorData, 'openProgress' | 'isOpen' | 'openTimer'>[];
  props: PropData[];
  npcs: Omit<
    NPCEntity,
    'x' | 'y' | 'vx' | 'vy' | 'dir' | 'state' | 'koTimer' | 'wpIndex' | 'attackCooldown' | 'walkPhase' | 'swingTimer' | 'speechTimer'
  >[];
  schedule: ScheduleSlot[];
  escapeObjective: string;
  escapeRoutes: string[];
  secret?: boolean;
  accentColor: string;
  description: string;
  isCustom?: boolean;
  customId?: string;
  updatedAt?: number;
  customStartMoney?: number;
  customStartHour?: number;
  customStartItems?: string[];
  customPlayerMaxHp?: number;
  customLockdownAt?: number;
  customHeatDecayRate?: number;
  customGuardSpeedMul?: number;
  customGuardHpMul?: number;
  customCameraRangeMul?: number;
  customDisableLockdown?: boolean;
  customStartIntellect?: number;
  customStartStrength?: number;
  customItems?: ItemDef[];
  customRecipes?: CraftingRecipe[];
  disabledRecipeIds?: string[];
  customReplaceDefaultRecipes?: boolean;
  customIntroClips?: CutsceneClip[];
  customEscapeClips?: CutsceneClip[];
  vehicles?: VehicleSpawn[];
}

export type VehicleKind = 'sedan' | 'cruiser' | 'sports' | 'van';

export interface VehicleSpawn {
  id: string;
  kind: VehicleKind;
  label: string;
  tx: number;
  ty: number;
  color: string;
  angle?: number;
  locked?: boolean;
  keyColor?: KeyColor;
}

export interface VehicleEntity {
  id: string;
  kind: VehicleKind;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  speed: number;
  maxSpeed: number;
  accel: number;
  color: string;
  locked?: boolean;
  keyColor?: KeyColor;
  sirenOn: boolean;
  nitroTimer: number;
  nitroCooldown: number;
  hornTimer: number;
  occupied: boolean;
}

export interface BattleBone {
  active: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  kind: 'white' | 'blue' | 'orange' | 'blaster_beam';
  life: number;
  maxLife: number;
  warningTimer: number;
}

export interface BattleState {
  active: boolean;
  enemyId: string;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  phase: 'PLAYER_MENU' | 'PLAYER_STRIKE' | 'ENEMY_DODGE' | 'VICTORY' | 'DEFEAT';
  phaseTimer: number;
  turnCount: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  soulX: number;
  soulY: number;
  soulVx: number;
  soulVy: number;
  soulInvuln: number;
  strikeCursor: number;
  strikeDir: number;
  dialogue: string;
  patternIndex: number;
  spareProgress: number;
}

export type CutsceneShotType =
  | 'cell_lockup'
  | 'guard_patrol'
  | 'alarm_breach'
  | 'chase_sprint'
  | 'warden_shock'
  | 'getaway_launch'
  | 'freedom_horizon'
  | 'tunnel_dig'
  | 'heist_vault'
  | 'boss_standoff'
  | 'riot_brawl'
  | 'custom_stage';

export type CutsceneSpeaker = 'inmate' | 'warden' | 'guard' | 'trader' | 'sans' | 'narrator';

export type CutsceneEffect =
  | 'none'
  | 'siren'
  | 'lightning'
  | 'confetti'
  | 'shake'
  | 'rain'
  | 'embers'
  | 'glitch'
  | 'speedlines';

export type CutsceneSoundCue = 'none' | 'alarm' | 'unlock' | 'hit' | 'craft' | 'victory' | 'pickup' | 'blaster';

export type CutsceneActorAction = 'idle' | 'walk' | 'run' | 'swing' | 'jump';

export interface CutsceneClip {
  shot: CutsceneShotType;
  title: string;
  speaker: string;
  speakerRole: CutsceneSpeaker;
  speakerColor: string;
  dialogue: string;
  duration: number;
  themeOverride?: MapTheme;
  bubbleText?: string;
  effect?: CutsceneEffect;
  soundCue?: CutsceneSoundCue;
  cameraZoom?: number;
  cameraPanX?: number;
  titleCard?: boolean;
  actor1Role?: CutsceneSpeaker;
  actor1Shirt?: string;
  actor1X?: number;
  actor1Action?: CutsceneActorAction;
  actor1Facing?: 'left' | 'right';
  actor1HeldColor?: string;
  showActor2?: boolean;
  actor2Role?: CutsceneSpeaker;
  actor2Shirt?: string;
  actor2X?: number;
  actor2Action?: CutsceneActorAction;
  actor2Facing?: 'left' | 'right';
  actor2HeldColor?: string;
}

export interface CutsceneState {
  active: boolean;
  kind: 'intro' | 'escape';
  mapId: MapId;
  timer: number;
  duration: number;
  clipIndex: number;
  clipTimer: number;
  clips: CutsceneClip[];
  theme: MapTheme;
  escapeLabel: string;
  caption: string;
  customTitle?: string;
}

export type NearbyTargetKind =
  | 'desk'
  | 'door'
  | 'dig'
  | 'fence'
  | 'weak_wall'
  | 'vent'
  | 'note'
  | 'bed'
  | 'work'
  | 'gym'
  | 'bookshelf'
  | 'vending'
  | 'console'
  | 'trader'
  | 'inmate'
  | 'guard'
  | 'ko_guard'
  | 'escape'
  | 'boss'
  | 'generator'
  | 'detector'
  | 'vehicle';

export interface NearbyInteractTarget {
  uid: string;
  kind: NearbyTargetKind;
  label: string;
  prompt: string;
  lockedColor?: KeyColor | 'staff' | null;
}

export interface HUDStateSnapshot {
  mapId: MapId;
  mapName: string;
  mode: GameMode;
  day: number;
  hour: number;
  minute: number;
  phase: RoutinePhase;
  phaseLabel: string;
  targetAreaName: string;
  missedRollCall: boolean;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  stamina: number;
  maxStamina: number;
  intellect: number;
  strength: number;
  money: number;
  heat: number;
  lockdown: boolean;
  blackoutTimer: number;
  outfit: string;
  smokeTimer: number;
  speedBoostTimer: number;
  empTimer: number;
  perks: {
    silentBoots: boolean;
    heavyKnuckles: boolean;
    utilityBelt: boolean;
    camJammer: boolean;
  };
  eventBanner: { title: string; detail: string } | null;
  inventory: (string | null)[];
  selectedSlot: number;
  keys: KeyColor[];
  activeTask: InmateTask | null;
  collectedNotes: string[];
  latestNote: SecretNote | null;
  nearbyPrompt: string | null;
  nearbyType:
    | 'desk'
    | 'door'
    | 'dig'
    | 'fence'
    | 'weak_wall'
    | 'vent'
    | 'note'
    | 'bed'
    | 'work'
    | 'gym'
    | 'bookshelf'
    | 'vending'
    | 'console'
    | 'trader'
    | 'inmate'
    | 'guard'
    | 'ko_guard'
    | 'escape'
    | 'boss'
    | 'generator'
    | 'detector'
    | 'vehicle'
    | null;
  nearbyLockedColor?: KeyColor | 'staff' | null;
  nearbyTargets: NearbyInteractTarget[];
  selectedTargetUid: string | null;
  drivingVehicle?: {
    id: string;
    label: string;
    kind: VehicleKind;
    speed: number;
    maxSpeed: number;
    boostPct: number;
    boostReady: boolean;
    sirenOn: boolean;
    nitroActive: boolean;
    nitroCooldown: number;
  } | null;
  tutorialStepIndex: number;
  tutorialComplete: boolean;
  cutscene: CutsceneState | null;
  gameOver: 'escaped' | 'busted' | null;
  escapeMethod: string;
  escapeRank: 'S' | 'A' | 'B' | 'C' | null;
  stats: {
    daysElapsed: number;
    itemsCrafted: number;
    tilesDug: number;
    guardsKO: number;
    battlesWon: number;
    tasksCompleted: number;
    notesFound: number;
  };
  battle: BattleState | null;
  fps: number;
}
