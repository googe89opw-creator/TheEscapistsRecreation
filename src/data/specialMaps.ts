import { MapDefinition, TileType } from '../types/game';

const CHAR_TO_TILE: Record<string, TileType> = {
  ' ': 'void',
  '.': 'floor_concrete',
  c: 'floor_cell',
  y: 'floor_yard',
  g: 'floor_grass',
  w: 'floor_wood',
  m: 'floor_metal',
  r: 'floor_carpet',
  s: 'floor_sand',
  '~': 'floor_water',
  '=': 'floor_road',
  q: 'floor_marble',
  '#': 'wall_brick',
  S: 'wall_stone',
  M: 'wall_metal',
  W: 'wall_wood',
  F: 'wall_fence',
  B: 'wall_bars',
  X: 'wall_weak',
  d: 'dirt_diggable',
};

function parseSpecialGrid(rows: string[]): TileType[][] {
  const width = Math.max(...rows.map((r) => r.length));
  return rows.map((row) =>
    Array.from(row.padEnd(width, ' ')).map((ch) => CHAR_TO_TILE[ch] ?? 'floor_concrete')
  );
}

// =====================================================================
// 1. THE BOX (MICRO-MAX) — 16 x 12 Ultra-Cramped Hardcore Facility
// =====================================================================
// Cols: 0123456789012345 (width 16)
const microVaultGrid = parseSpecialGrid([
  '################', // 0  North solid perimeter
  '#ccc#....Mrrrrr#', // 1  (1..3) Cell | (5..8) Workshop Hall | (10..14) Armory
  '#ccc.mmmm.rrrrr#', // 2  (4,2) Cell Door (none, v) | (9,2) Armory Door (cyan, v)
  '#ccc#....Mrrrrr#', // 3  Camera 1 at (8,3) watches Hall
  '#####.##########', // 4  (5,4) Yard Hatch Door (none, h)
  '#yyyyy...#.....#', // 5  Detector at (5,5) | Console at (8,5) | Camera 2 at (14,5)
  '#yyyyy.........#', // 6  (9,6) Watchroom Door (yellow, v)
  '#yyyyy...###.###', // 7  (12,7) Vault Door (green, h)
  '#d#......#rrrrr#', // 8  (1,8) Soft Dirt! | (7,8) Camera 3 | (14,8) Vent target
  '#F##########.###', // 9  (1,9) Wire Fence! | (12,9) Red Exit Door (red, h, isExit)
  'gggggggggggggggg', // 10 (1,10) Exit A | (12,10) Exit B
  'gggggggggggggggg', // 11
]);

export const MICRO_VAULT_MAP: MapDefinition = {
  id: 'micro_vault',
  name: 'The Box (Micro-Max)',
  subtitle: '16×12 Cramped Supermax',
  difficulty: 'Impossible?',
  category: 'extreme',
  theme: 'micro_vault',
  environmentSpeed: 0,
  width: 16,
  height: 12,
  spawnTx: 2,
  spawnTy: 2,
  tiles: microVaultGrid,
  doors: [
    { id: 'mv_d_cell', tx: 4, ty: 2, orientation: 'v', lockColor: 'none' },
    { id: 'mv_d_hall', tx: 5, ty: 4, orientation: 'h', lockColor: 'none' },
    { id: 'mv_d_armory', tx: 9, ty: 2, orientation: 'v', lockColor: 'cyan' },
    { id: 'mv_d_watch', tx: 9, ty: 6, orientation: 'v', lockColor: 'yellow' },
    { id: 'mv_d_vault', tx: 12, ty: 7, orientation: 'h', lockColor: 'green' },
    { id: 'mv_d_exit', tx: 12, ty: 9, orientation: 'h', lockColor: 'red', isExit: true },
  ],
  props: [
    // Cell (1..3, 1..3)
    { id: 'mv_bed', type: 'bed', tx: 1, ty: 1 },
    { id: 'mv_toilet', type: 'toilet', tx: 1, ty: 3 },
    {
      id: 'mv_cell_desk',
      type: 'desk',
      tx: 3,
      ty: 1,
      loot: ['duct_tape', 'metal_file', 'metal_file', 'soap'],
    },
    { id: 'mv_note_1', type: 'secret_note', tx: 3, ty: 3, noteId: 'note_micro_1' },

    // North Workshop & Armory
    { id: 'mv_work', type: 'work_station', tx: 5, ty: 1 },
    { id: 'mv_book', type: 'bookshelf', tx: 6, ty: 1 },
    {
      id: 'mv_hall_crate',
      type: 'crate',
      tx: 8,
      ty: 1,
      loot: ['timber', 'sheet_metal', 'charcoal_powder', 'energy_drink'],
    },
    { id: 'mv_cam_1', type: 'camera', tx: 8, ty: 3, cameraAngle: Math.PI },
    {
      id: 'mv_armory_crate',
      type: 'crate',
      tx: 13,
      ty: 1,
      loot: ['wire_cutters', 'crowbar', 'adrenaline_shot', 'riot_shield'],
    },
    { id: 'mv_note_2', type: 'secret_note', tx: 11, ty: 1, noteId: 'note_micro_2' },
    { id: 'mv_vent_armory', type: 'vent', tx: 14, ty: 1, ventTargetTx: 14, ventTargetTy: 8, label: 'Armory Chute' },

    // South Yard & Guard Corridor
    { id: 'mv_gym', type: 'gym_bench', tx: 1, ty: 5 },
    { id: 'mv_detector', type: 'detector', tx: 5, ty: 5 },
    { id: 'mv_console', type: 'security_console', tx: 8, ty: 5 },
    { id: 'mv_vending', type: 'vending_machine', tx: 6, ty: 8 },
    { id: 'mv_cam_2', type: 'camera', tx: 14, ty: 5, cameraAngle: Math.PI * 0.75 },
    { id: 'mv_cam_3', type: 'camera', tx: 7, ty: 8, cameraAngle: Math.PI },

    // Warden Vault (10..14, 8)
    {
      id: 'mv_vault_crate',
      type: 'crate',
      tx: 10,
      ty: 8,
      loot: ['stun_taser', 'plated_jacket', 'medkit'],
    },
    { id: 'mv_vent_vault', type: 'vent', tx: 14, ty: 8, ventTargetTx: 14, ventTargetTy: 1, label: 'Vault Chute' },

    // Escape Zones
    { id: 'mv_exit_tunnel', type: 'escape_zone', tx: 1, ty: 10, label: 'Micro-Tunnel & Wire Cut' },
    { id: 'mv_exit_gate', type: 'escape_zone', tx: 12, ty: 10, label: 'Red Vault Breakout' },
  ],
  npcs: [
    {
      id: 'mv_warden',
      name: 'Warden Ironjaw',
      role: 'warden',
      hp: 165,
      maxHp: 165,
      speed: 115,
      waypoints: [{ tx: 11, ty: 6 }, { tx: 13, ty: 6 }, { tx: 6, ty: 6 }],
      dropKey: 'red',
      speech: 'Sixteen tiles wide and STILL zero escapes. Try me.',
      shirtColor: '#7f1d1d',
      skinColor: '#eab676',
      hairColor: '#1e293b',
      hatColor: '#facc15',
    },
    {
      id: 'mv_guard_1',
      name: 'Bunker Guard Jax',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 112,
      waypoints: [{ tx: 6, ty: 2 }, { tx: 7, ty: 7 }, { tx: 3, ty: 7 }],
      dropKey: 'yellow',
      speech: 'Eyes on the corners. Nowhere to hide in The Box!',
      shirtColor: '#1d4ed8',
      skinColor: '#f1c27d',
      hatColor: '#0f172a',
    },
    {
      id: 'mv_guard_2',
      name: 'Armory Guard Rook',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 110,
      waypoints: [{ tx: 10, ty: 5 }, { tx: 13, ty: 5 }, { tx: 11, ty: 3 }],
      dropKey: 'cyan',
      speech: 'Touch that Cyan Armory door and you are finished.',
      shirtColor: '#1e40af',
      skinColor: '#d2996c',
      hatColor: '#0f172a',
    },
    {
      id: 'mv_trader',
      name: 'Tiny Tim',
      role: 'trader',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 3, ty: 6 }],
      speech: 'Tight squeeze, pal. Need Cutters, a Shovel, or Smoke?',
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
      tradeOffers: [
        { giveId: 'wire_cutters', cost: 40 },
        { giveId: 'sturdy_shovel', cost: 32 },
        { giveId: 'smoke_bomb', cost: 28 },
        { giveId: 'lockpick', cost: 26 },
      ],
    },
  ],
  schedule: [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Cell Check', targetAreaName: 'South Yard', targetTx: 4, targetTy: 6 },
    { startHour: 8, endHour: 12, phase: 'WORK_TIME', label: 'Bench Shift', targetAreaName: 'North Hall', targetTx: 5, targetTy: 2 },
    { startHour: 12, endHour: 16, phase: 'EXERCISE', label: 'Yard Grind', targetAreaName: 'South Yard', targetTx: 3, targetTy: 6 },
    { startHour: 16, endHour: 21, phase: 'FREE_TIME', label: 'High Alert Free Time', targetAreaName: 'North Hall', targetTx: 6, targetTy: 2 },
    { startHour: 21, endHour: 24, phase: 'LIGHTS_OUT', label: 'Hard Lockdown', targetAreaName: 'Your Cell', targetTx: 2, targetTy: 2 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Hard Lockdown', targetAreaName: 'Your Cell', targetTx: 2, targetTy: 2 },
  ],
  escapeObjective: 'Crack the ultra-cramped 16×12 micro-vault using two tight layers of contraband & timing.',
  escapeRoutes: [
    'Micro-Tunnel + Wire Cut: Craft/find a Shovel/Spoon + Wire Cutters, dig (1,8) & snip Fence (1,9)',
    'Armory Vent & Red Gate: Lockpick/KO Cyan Armory (9,2) -> Vent (14,1) or defeat Warden Ironjaw -> Red Door (12,9)',
  ],
  accentColor: '#fb7185',
  description:
    'A razor-tight 16×12 micro-maximum bunker packed with 3 cameras, a contraband arch, elite guards, and zero room for mistakes—brutal yet 100% beatable.',
  customStartMoney: 0,
  customStartHour: 6,
  customStartIntellect: 45,
  customStartItems: ['plastic_spoon'],
  customLockdownAt: 55,
  customGuardSpeedMul: 1.15,
};

// =====================================================================
// 2. SEAHAVEN DOME (SECRET TRUMAN-SHOW TOWN WITH DRIVABLE CARS) — 44 x 28
// =====================================================================
// Cols: 0         1         2         3         4
//       01234567890123456789012345678901234567890123  (width 44)
const trumanTownGrid = parseSpecialGrid([
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 0  Painted Sky Studio Wall
  'Mgggggggggg===gggggggggggggg===ggggggggggggM', // 1  North grass + Cross streets
  'M#WWWWWWWW#===#WWWWWWWWWWWW#===#MMMMMMMMMM#M', // 2  NW Police Precinct | Center Diner | NE Control Studio
  'M#........#===#wwwwwwwwwwww#===#rrrrrrrrrr#M', // 3
  'M#........#===#wwwwwwwwwwww#===#rrrrrrrrrr#M', // 4
  'M#........#===#wwwwwwwwwwww#===#rrrrrrrrrr#M', // 5
  'M#####.###.#===#####.#######===#####.######M', // 6  Doors: (6,6) Precinct, (20,6) Diner, (36,6) Studio
  'Mgggggggggg================================M', // 7  North Main Street!
  'Mgggggggggg================================M', // 8
  'Mgggggggggg===gggggggggggggg===ggggggggggggM', // 9
  'M#WWWWWWWW#===gqqqqqqqqqqqqg===gmmmmmmmmmm#M', // 10 Truman House (W) | Plaza Gazebo (C) | Control Wing
  'M#wwwwwwww#===gqqqqqqqqqqqqg===============M', // 11 East Highway straight out!
  'M#wwccccww.===gqqqyyyyyyqqqg===============M', // 12 Spawn in Truman House -> West Ave
  'M#wwwwwwww#===gqqqyyyyyyqqqg===ggggggggggggM', // 13
  'M#wwwwwwww#===gqqqqqqqqqqqqg===#WWWWWWWWWW#M', // 14 SE Neighbor / Garage
  'M#WWWWWWWW#===gqqqqqqqqqqqqg===#wwwwwwwwww#M', // 15
  'Mgggggggggg===gggggggggggggg===#wwwwwwwwww#M', // 16 Gazebo Vent at (21,15) -> Backstage (21,23)!
  'Mgggggggggg===gggggggggggggg===#WW.WWWWWWW#M', // 17 Door (34,17)
  'M==========================================M', // 18 South Boulevard!
  'M==========================================M', // 19
  'Mgggggggggg===gggggggggggggg===ggggggggggggM', // 20
  'Mgggggggggg===#MMMMMMMMMMMM#===#MMMMMMMMMM#M', // 21 Backstage Tunnel (15..26) | Studio Vault (32..41)
  'Mgggggggggg===#mmmmmmmmmmmm#===#rrrrrrrrrr#M', // 22
  'Mgggggggggg===#mmmmmmmmmmmm#===#rrrrrrrrrr#M', // 23
  'Mgggggggggg===#mmmmmmmmmmmm#===#rrrrrrrrrr#M', // 24
  'Mgggggggggg===######.#######===#####.######M', // 25 Stage Exit (20,25) | Broadcast Exit (36,25)
  'Mgggggggggg===gggggggggggggg===ggggggggggggM', // 26 Outer Escape Highway / Studio Catwalk!
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 27
]);

// Make sure East Studio Backdrop Breach at cols 41..42, rows 11..12 is crisp and clean (exact width 44):
trumanTownGrid[11][41] = 'wall_fence';
trumanTownGrid[11][42] = 'floor_road';
trumanTownGrid[12][41] = 'wall_weak';
trumanTownGrid[12][42] = 'floor_road';

export const TRUMAN_TOWN_MAP: MapDefinition = {
  id: 'truman_town',
  name: 'Seahaven Dome',
  subtitle: 'Secret TV-Town Truman Trap',
  difficulty: 'Secret',
  category: 'secret',
  theme: 'truman_town',
  environmentSpeed: 0,
  secret: true,
  width: 44,
  height: 28,
  spawnTx: 5,
  spawnTy: 12,
  tiles: trumanTownGrid,
  doors: [
    { id: 'tr_d_house', tx: 10, ty: 12, orientation: 'v', lockColor: 'none' },
    { id: 'tr_d_precinct', tx: 6, ty: 6, orientation: 'h', lockColor: 'yellow' },
    { id: 'tr_d_diner', tx: 20, ty: 6, orientation: 'h', lockColor: 'none' },
    { id: 'tr_d_studio', tx: 36, ty: 6, orientation: 'h', lockColor: 'cyan' },
    { id: 'tr_d_neighbor', tx: 34, ty: 17, orientation: 'h', lockColor: 'none' },
    { id: 'tr_d_stage_exit', tx: 20, ty: 25, orientation: 'h', lockColor: 'yellow', isExit: true },
    { id: 'tr_d_dome_exit', tx: 36, ty: 25, orientation: 'h', lockColor: 'red', isExit: true },
  ],
  props: [
    // Truman's House (x=2..9, y=11..14)
    { id: 'tr_bed', type: 'bed', tx: 3, ty: 11 },
    { id: 'tr_toilet', type: 'toilet', tx: 3, ty: 14 },
    {
      id: 'tr_house_desk',
      type: 'desk',
      tx: 8,
      ty: 11,
      loot: ['yellow_key', 'duct_tape', 'metal_file', 'energy_drink'],
    },
    { id: 'tr_note_1', type: 'secret_note', tx: 8, ty: 14, noteId: 'note_truman_1' },

    // NW Police Precinct (x=2..9, y=3..5)
    { id: 'tr_book', type: 'bookshelf', tx: 2, ty: 3 },
    { id: 'tr_work', type: 'work_station', tx: 4, ty: 3 },
    { id: 'tr_precinct_console', type: 'security_console', tx: 8, ty: 3 },
    {
      id: 'tr_precinct_crate',
      type: 'crate',
      tx: 2,
      ty: 5,
      loot: ['cyan_key', 'stun_taser', 'riot_shield'],
    },

    // Sunburst Diner & Plaza (x=15..26, y=3..5)
    { id: 'tr_diner_t1', type: 'table', tx: 17, ty: 4 },
    { id: 'tr_diner_t2', type: 'table', tx: 23, ty: 4 },
    { id: 'tr_diner_vend', type: 'vending_machine', tx: 25, ty: 3 },
    {
      id: 'tr_diner_crate',
      type: 'crate',
      tx: 15,
      ty: 3,
      loot: ['crowbar', 'charcoal_powder', 'soap', 'food_tray'],
    },
    { id: 'tr_note_2', type: 'secret_note', tx: 20, ty: 12, noteId: 'note_truman_2' },

    // Gazebo Stage Vent -> Backstage Stage Corridor (21,15) <-> (21,23)
    { id: 'tr_vent_plaza', type: 'vent', tx: 21, ty: 15, ventTargetTx: 21, ventTargetTy: 23, label: 'Stage Crew Trapdoor' },
    { id: 'tr_vent_stage', type: 'vent', tx: 21, ty: 23, ventTargetTx: 21, ventTargetTy: 15, label: 'Gazebo Trapdoor' },
    {
      id: 'tr_stage_crate',
      type: 'crate',
      tx: 17,
      ty: 22,
      loot: ['smoke_bomb', 'wire_cutters', 'adrenaline_shot'],
    },

    // NE Dome Control Studio (x=32..41, y=3..5)
    { id: 'tr_studio_gen', type: 'generator', tx: 33, ty: 3 },
    { id: 'tr_studio_con', type: 'security_console', tx: 35, ty: 3 },
    {
      id: 'tr_studio_crate',
      type: 'crate',
      tx: 40,
      ty: 3,
      loot: ['red_keycard', 'emp_device', 'guard_outfit'],
    },
    { id: 'tr_cam_1', type: 'camera', tx: 29, ty: 7, cameraAngle: Math.PI },
    { id: 'tr_cam_2', type: 'camera', tx: 39, ty: 10, cameraAngle: Math.PI * 0.75 },
    { id: 'tr_cam_3', type: 'camera', tx: 26, ty: 24, cameraAngle: Math.PI },

    // SE Neighbor Garage (x=32..41, y=15..16)
    { id: 'tr_gym', type: 'gym_bench', tx: 33, ty: 15 },
    {
      id: 'tr_neighbor_crate',
      type: 'crate',
      tx: 40,
      ty: 15,
      loot: ['wire_cutters', 'pickaxe', 'medkit', 'lockpick'],
    },

    // SE Backstage Vault (33..40, 22..24)
    { id: 'tr_vent_studio_in', type: 'vent', tx: 39, ty: 5, ventTargetTx: 39, ventTargetTy: 22, label: 'Moon Room Elevator' },
    { id: 'tr_vent_studio_out', type: 'vent', tx: 39, ty: 22, ventTargetTx: 39, ventTargetTy: 5, label: 'Control Room Lift' },

    // Escape Zones!
    { id: 'tr_exit_highway', type: 'escape_zone', tx: 42, ty: 11, label: 'Smash Through Painted Sky!' },
    { id: 'tr_exit_highway2', type: 'escape_zone', tx: 42, ty: 12, label: 'Smash Through Painted Sky!' },
    { id: 'tr_exit_stage', type: 'escape_zone', tx: 20, ty: 26, label: 'Backstage Crew Door' },
    { id: 'tr_exit_dome', type: 'escape_zone', tx: 36, ty: 26, label: 'Studio Moon Room Exit' },
  ],
  vehicles: [
    {
      id: 'veh_sedan',
      kind: 'sedan',
      label: 'Seahaven Sedan',
      tx: 12,
      ty: 13,
      color: '#38bdf8',
      angle: -Math.PI / 2,
      locked: false,
    },
    {
      id: 'veh_van',
      kind: 'van',
      label: 'Channel 8 Camera Van',
      tx: 21,
      ty: 8,
      color: '#f8fafc',
      angle: 0,
      locked: false,
    },
    {
      id: 'veh_cruiser',
      kind: 'cruiser',
      label: 'Seahaven Police Cruiser',
      tx: 12,
      ty: 4,
      color: '#1e293b',
      angle: Math.PI / 2,
      locked: false,
    },
    {
      id: 'veh_sports',
      kind: 'sports',
      label: 'Director’s Turbo Coupe',
      tx: 30,
      ty: 18,
      color: '#f43f5e',
      angle: Math.PI,
      locked: true,
      keyColor: 'yellow',
    },
  ],
  npcs: [
    {
      id: 'tr_christof',
      name: 'Director Christof',
      role: 'warden',
      hp: 170,
      maxHp: 170,
      speed: 110,
      waypoints: [{ tx: 34, ty: 4 }, { tx: 38, ty: 4 }, { tx: 36, ty: 8 }],
      dropKey: 'red',
      speech: 'Cue the rain—do NOT let our star drive through the East Sky Wall!',
      shirtColor: '#312e81',
      skinColor: '#f1c27d',
      hairColor: '#e2e8f0',
      hatColor: '#facc15',
    },
    {
      id: 'tr_cop_1',
      name: 'Actor Officer Marlon',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 105,
      waypoints: [{ tx: 12, ty: 7 }, { tx: 28, ty: 7 }, { tx: 28, ty: 18 }, { tx: 12, ty: 18 }],
      dropKey: 'yellow',
      speech: 'Good morning! Oh, and in case I don’t see ya—stay off the Boulevard!',
      shirtColor: '#0284c7',
      skinColor: '#f1c27d',
      hatColor: '#1e3a8a',
    },
    {
      id: 'tr_cop_2',
      name: 'Studio Grip Guard',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 108,
      waypoints: [{ tx: 30, ty: 11 }, { tx: 38, ty: 11 }, { tx: 38, ty: 13 }],
      dropKey: 'cyan',
      speech: 'Nothing behind that painted blue horizon wall! Move along!',
      shirtColor: '#2563eb',
      skinColor: '#d2996c',
      hatColor: '#0f172a',
    },
    {
      id: 'tr_trader',
      name: 'Stagehand Sylvia',
      role: 'trader',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 19, ty: 13 }],
      speech: 'This entire town is a TV set! Grab a car and boost straight east!',
      shirtColor: '#fb7185',
      skinColor: '#f1c27d',
      hairColor: '#78350f',
      tradeOffers: [
        { giveId: 'crowbar', cost: 35 },
        { giveId: 'wire_cutters', cost: 40 },
        { giveId: 'lockpick', cost: 25 },
        { giveId: 'adrenaline_shot', cost: 40 },
      ],
    },
    {
      id: 'tr_neighbor',
      name: 'Cheerful Neighbor Ed',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 76,
      waypoints: [{ tx: 24, ty: 13 }, { tx: 17, ty: 13 }],
      speech: 'Nice weather today! (Psst: slip me $25 and I will cause a traffic jam!)',
      shirtColor: '#10b981',
      skinColor: '#e0ac69',
      hairColor: '#92400e',
    },
  ],
  schedule: [
    { startHour: 6, endHour: 9, phase: 'ROLL_CALL', label: 'Morning Broadcast', targetAreaName: 'Central Plaza', targetTx: 21, targetTy: 13 },
    { startHour: 9, endHour: 12, phase: 'WORK_TIME', label: 'Sponsor Commercial', targetAreaName: 'Sunburst Diner', targetTx: 20, targetTy: 4 },
    { startHour: 12, endHour: 17, phase: 'FREE_TIME', label: 'Town Free Roam', targetAreaName: 'Seahaven Streets', targetTx: 14, targetTy: 12 },
    { startHour: 17, endHour: 20, phase: 'DINNER', label: 'Prime Time Dinner', targetAreaName: 'Sunburst Diner', targetTx: 20, targetTy: 4 },
    { startHour: 20, endHour: 24, phase: 'FREE_TIME', label: 'Late Night Drive', targetAreaName: 'Boulevard', targetTx: 29, targetTy: 12 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Studio Curfew', targetAreaName: 'Your House', targetTx: 5, targetTy: 12 },
  ],
  escapeObjective: 'Discover the truth behind Seahaven Dome, hop into drivable cars, and smash through the painted studio border!',
  escapeRoutes: [
    'Nitro Highway Smash: Hop in any Sedan, News Van, Police Cruiser, or Turbo Coupe & Boost through the East Backdrop Wall (41,11)',
    'Stagehand Trapdoor: Grab a Crowbar and pry the Plaza Gazebo Vent (21,15) to Backstage Door (20,25)',
    'Moon Room Keycard: Raid Dome Control Studio for the Red Keycard -> Vent (39,5) -> Broadcast Exit (36,25)',
  ],
  accentColor: '#38bdf8',
  description:
    'A secret sun-drenched suburban town inside a giant TV dome—complete with drivable cars, nitro wall-smashes, police sirens, and Director Christof watching every street!',
  customStartMoney: 45,
  customStartHour: 8,
  customStartItems: ['energy_drink', 'lockpick'],
};

// =====================================================================
// 3. SOLITARY PINBOX (NANO-MAX) — 11 x 9 Ultra-Tiny Torture Prison
// =====================================================================
// Cols: 01234567890 (width 11)
const nanoCellGrid = parseSpecialGrid([
  '###########', // 0  Solid North Brick Wall
  '#cc#...#rr#', // 1  Cell (1..2) | Center Hall (4..6) | Cyan Armory (8..9)
  '#cc.m...rr#', // 2  Cell Door (3,2) | Detector (4,2) | Camera (6,2) | Cyan Door (7,2)
  '####.#M####', // 3  Hall Hatch Door (4,3)
  '#yyy......#', // 4  Yard (1..3,4) open to Guard Hub (4..9,4) | Camera 2 (9,4)
  '#yyy#....##', // 5  (1,5) clear | (2,5) Gym | (3,5) Trader | (6,5) Console | (7,5) Crate | (8,5) Vending
  '#d###..Xrr#', // 6  (1,6) Dirt Dig | (7,6) Weak Wall | (8,6) Vault Crate | (9,6) Vent <-> (9,1)
  '#F#######.#', // 7  (1,7) Wire Fence | (9,7) Red Exit Door (red, h, isExit)
  'ggggggggggg', // 8  Outer Grass Exits: (1,8) Tunnel/Fence | (9,8) Red Vault Gate
]);

export const NANO_CELL_MAP: MapDefinition = {
  id: 'nano_cell',
  name: 'Solitary Pinbox',
  subtitle: '11×9 Nano-Max Nightmare',
  difficulty: 'Impossible?',
  category: 'extreme',
  theme: 'nano_cell',
  environmentSpeed: 0,
  width: 11,
  height: 9,
  spawnTx: 2,
  spawnTy: 2,
  tiles: nanoCellGrid,
  doors: [
    { id: 'nc_d_cell', tx: 3, ty: 2, orientation: 'v', lockColor: 'none' },
    { id: 'nc_d_armory', tx: 7, ty: 2, orientation: 'v', lockColor: 'cyan' },
    { id: 'nc_d_yard', tx: 4, ty: 3, orientation: 'h', lockColor: 'none' },
    { id: 'nc_d_exit', tx: 9, ty: 7, orientation: 'h', lockColor: 'red', isExit: true },
  ],
  props: [
    // Cell (1..2, 1..2)
    { id: 'nc_bed', type: 'bed', tx: 1, ty: 1 },
    {
      id: 'nc_cell_desk',
      type: 'desk',
      tx: 2,
      ty: 1,
      loot: ['plastic_spoon', 'duct_tape', 'metal_file'],
    },
    { id: 'nc_note_1', type: 'secret_note', tx: 1, ty: 2, noteId: 'note_nano_1' },

    // North Hall & Cyan Armory
    { id: 'nc_work', type: 'work_station', tx: 4, ty: 1 },
    {
      id: 'nc_hall_crate',
      type: 'crate',
      tx: 5,
      ty: 1,
      loot: ['metal_file', 'timber', 'sheet_metal', 'energy_drink'],
    },
    { id: 'nc_book', type: 'bookshelf', tx: 6, ty: 1 },
    { id: 'nc_detector', type: 'detector', tx: 4, ty: 2 },
    { id: 'nc_cam_1', type: 'camera', tx: 6, ty: 2, cameraAngle: Math.PI },
    {
      id: 'nc_armory_crate',
      type: 'crate',
      tx: 8,
      ty: 1,
      loot: ['crowbar', 'pickaxe', 'stun_taser', 'adrenaline_shot'],
    },
    { id: 'nc_note_2', type: 'secret_note', tx: 8, ty: 2, noteId: 'note_nano_2' },
    { id: 'nc_vent_armory', type: 'vent', tx: 9, ty: 1, ventTargetTx: 9, ventTargetTy: 6, label: 'Vault Drop Chute' },

    // Yard & Guard Hub (rows 4..6)
    { id: 'nc_gym', type: 'gym_bench', tx: 2, ty: 5 },
    { id: 'nc_cam_2', type: 'camera', tx: 9, ty: 4, cameraAngle: Math.PI },
    { id: 'nc_console', type: 'security_console', tx: 6, ty: 5 },
    {
      id: 'nc_hub_crate',
      type: 'crate',
      tx: 7,
      ty: 5,
      loot: ['sock', 'soap', 'charcoal_powder', 'smoke_bomb'],
    },
    { id: 'nc_vend', type: 'vending_machine', tx: 8, ty: 5 },

    // Red Vault (8..9, 6)
    {
      id: 'nc_vault_crate',
      type: 'crate',
      tx: 8,
      ty: 6,
      loot: ['medkit', 'plated_jacket', 'adrenaline_shot'],
    },
    { id: 'nc_vent_vault', type: 'vent', tx: 9, ty: 6, ventTargetTx: 9, ventTargetTy: 1, label: 'Armory Ascent' },

    // Perimeter Escape Zones
    { id: 'nc_exit_tunnel', type: 'escape_zone', tx: 1, ty: 8, label: 'Pinbox Tunnel & Fence' },
    { id: 'nc_exit_gate', type: 'escape_zone', tx: 9, ty: 8, label: 'Red Vault Breakout' },
  ],
  npcs: [
    {
      id: 'nc_warden',
      name: 'Warden Razor',
      role: 'warden',
      hp: 175,
      maxHp: 175,
      speed: 118,
      waypoints: [{ tx: 5, ty: 4 }, { tx: 8, ty: 4 }, { tx: 6, ty: 6 }],
      dropKey: 'red',
      speech: 'Eleven tiles wide. Two cameras. One detector. Zero mercy.',
      shirtColor: '#7f1d1d',
      skinColor: '#eab676',
      hairColor: '#0f172a',
      hatColor: '#facc15',
    },
    {
      id: 'nc_guard_1',
      name: 'Pinbox Guard Spike',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 115,
      waypoints: [{ tx: 5, ty: 2 }, { tx: 5, ty: 5 }, { tx: 2, ty: 4 }],
      dropKey: 'cyan',
      speech: 'Every single step is inside my patrol loop!',
      shirtColor: '#1d4ed8',
      skinColor: '#f1c27d',
      hatColor: '#0f172a',
    },
    {
      id: 'nc_guard_2',
      name: 'Guard Lockjaw',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 112,
      waypoints: [{ tx: 4, ty: 1 }, { tx: 6, ty: 2 }, { tx: 7, ty: 4 }],
      dropKey: 'yellow',
      speech: 'Don’t even think about touching that Workbench.',
      shirtColor: '#1e40af',
      skinColor: '#d2996c',
      hatColor: '#0f172a',
    },
    {
      id: 'nc_trader',
      name: 'Squeak',
      role: 'trader',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 3, ty: 5 }],
      speech: 'Smallest box on earth. Grab Cutters or a Contraband Pouch fast!',
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
      tradeOffers: [
        { giveId: 'wire_cutters', cost: 40 },
        { giveId: 'crowbar', cost: 34 },
        { giveId: 'contraband_pouch', cost: 45 },
        { giveId: 'smoke_bomb', cost: 28 },
      ],
    },
  ],
  schedule: [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Tight Check', targetAreaName: 'Yard Corner', targetTx: 2, targetTy: 4 },
    { startHour: 8, endHour: 12, phase: 'WORK_TIME', label: 'Hall Inspection', targetAreaName: 'Center Hall', targetTx: 5, targetTy: 2 },
    { startHour: 12, endHour: 16, phase: 'EXERCISE', label: 'Yard Grind', targetAreaName: 'Yard Corner', targetTx: 2, targetTy: 4 },
    { startHour: 16, endHour: 21, phase: 'FREE_TIME', label: 'Max Surveillance', targetAreaName: 'Center Hall', targetTx: 5, targetTy: 2 },
    { startHour: 21, endHour: 24, phase: 'LIGHTS_OUT', label: 'Zero Mercy Lockdown', targetAreaName: 'Your Cell', targetTx: 2, targetTy: 2 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Zero Mercy Lockdown', targetAreaName: 'Your Cell', targetTx: 2, targetTy: 2 },
  ],
  escapeObjective: 'Survive 99 cramped tiles of guards, cameras, and detectors to slip out of Solitary Pinbox.',
  escapeRoutes: [
    'Micro-Tunnel & Snip: Gather Metal Files + Duct Tape -> Craft Wire Cutters -> Dig (1,6) & Cut Fence (1,7)',
    'Armory Drop / Weak Wall: KO Spike or Lockpick Cyan Armory (7,2) -> Vent (9,1) or Smash Weak Wall (7,6) + Beat Warden Razor -> Red Exit (9,7)',
  ],
  accentColor: '#ef4444',
  description:
    'The smallest prison imaginable at just 11×9 tiles—crammed with 2 cameras, a contraband detector, 50% lockdown heat threshold, and 1.25× speed patrols.',
  customStartMoney: 0,
  customStartHour: 6,
  customStartIntellect: 15,
  customStartItems: ['plastic_spoon'],
  customLockdownAt: 50,
  customGuardSpeedMul: 1.25,
  customGuardHpMul: 1.15,
  customCameraRangeMul: 1.15,
  customHeatDecayRate: 0.9,
};

