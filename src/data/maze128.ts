import { MapDefinition, SecretNote, TileType } from '../types/game';

/**
 * Deterministic 128x128 Mega Maze Prison generator ("The Grand Labyrinth").
 * Layout:
 *  - Outer Grass Escape Ring: x=0, x=126..127, y=0, y=126..127
 *  - Outer Cuttable Fence Rim: x=1, x=125, y=1, y=125
 *  - Outer Courtyard Track: x=2, x=124, y=2, y=124
 *  - 30x30 Maze Cells (3x3 floor rooms + 1-tile walls) spanning x=3..123, y=3..123
 *  - Central Starting Cellblock & Roll Call Atrium carved at gx=13..16, gy=13..16
 */
function buildMaze128Tiles(): TileType[][] {
  const W = 128;
  const H = 128;
  const COLS = 30;
  const ROWS = 30;
  const ORIGIN = 3;

  const getWallTile = (x: number, y: number): TileType => {
    if (x < 64 && y < 64) return 'wall_brick';     // NW Old Brick Block
    if (x >= 64 && y < 64) return 'wall_neon';     // NE Cyber Neon Wing
    if (x < 64 && y >= 64) return 'wall_gothic';   // SW Gothic Crypt Wing
    return 'wall_metal';                           // SE Steel Armory Wing
  };

  const getFloorTile = (x: number, y: number): TileType => {
    if (x < 64 && y < 64) return 'floor_concrete';
    if (x >= 64 && y < 64) return 'floor_neon';
    if (x < 64 && y >= 64) return 'floor_bone';
    return 'floor_metal';
  };

  // Initialize base grid
  const tiles: TileType[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (__, x) => {
      if (x === 0 || y === 0 || x >= 126 || y >= 126) return 'floor_grass';
      if (x === 1 || y === 1 || x === 125 || y === 125) return 'wall_fence';
      if (x === 2 || y === 2 || x === 124 || y === 124) return 'floor_yard';
      return getWallTile(x, y);
    })
  );

  // Carve 3x3 cell centers
  const cellCenter = (g: number) => ORIGIN + g * 4 + 2; // 5 .. 121
  for (let gy = 0; gy < ROWS; gy++) {
    for (let gx = 0; gx < COLS; gx++) {
      const cx = cellCenter(gx);
      const cy = cellCenter(gy);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          tiles[cy + dy][cx + dx] = getFloorTile(cx + dx, cy + dy);
        }
      }
    }
  }

  // Seeded PRNG for reproducible labyrinth layout
  let seed = 12812899;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Randomized Depth-First Search (Recursive Backtracker) over 30x30 cells
  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const openPassage = (gx1: number, gy1: number, gx2: number, gy2: number) => {
    const x1 = cellCenter(gx1);
    const y1 = cellCenter(gy1);
    const x2 = cellCenter(gx2);
    const y2 = cellCenter(gy2);
    if (gx1 === gx2) {
      const wy = (y1 + y2) / 2;
      for (let dx = -1; dx <= 1; dx++) {
        tiles[wy][x1 + dx] = getFloorTile(x1 + dx, wy);
      }
    } else {
      const wx = (x1 + x2) / 2;
      for (let dy = -1; dy <= 1; dy++) {
        tiles[y1 + dy][wx] = getFloorTile(wx, y1 + dy);
      }
    }
  };

  const stack: [number, number][] = [[14, 14]];
  visited[14][14] = true;

  while (stack.length > 0) {
    const [gx, gy] = stack[stack.length - 1];
    const neighbors: [number, number][] = [];
    if (gx > 0 && !visited[gy][gx - 1]) neighbors.push([gx - 1, gy]);
    if (gx < COLS - 1 && !visited[gy][gx + 1]) neighbors.push([gx + 1, gy]);
    if (gy > 0 && !visited[gy - 1][gx]) neighbors.push([gx, gy - 1]);
    if (gy < ROWS - 1 && !visited[gy + 1][gx]) neighbors.push([gx, gy + 1]);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rand() * neighbors.length)];
      visited[pick[1]][pick[0]] = true;
      openPassage(gx, gy, pick[0], pick[1]);
      stack.push(pick);
    }
  }

  // Braid ~9% extra loops so exploration flows nicely without endless dead-end backtracking
  for (let gy = 0; gy < ROWS; gy++) {
    for (let gx = 0; gx < COLS; gx++) {
      if (gx < COLS - 1 && rand() < 0.09) openPassage(gx, gy, gx + 1, gy);
      if (gy < ROWS - 1 && rand() < 0.09) openPassage(gx, gy, gx, gy + 1);
    }
  }

  // Carve Central Atrium & Starter Cellblock (gx=13..16, gy=13..16 => x=56..70, y=56..70)
  for (let y = 56; y <= 70; y++) {
    for (let x = 56; x <= 70; x++) {
      tiles[y][x] = 'floor_yard';
    }
  }
  // Starter cell walls at x=60..66, y=58..63
  for (let x = 60; x <= 66; x++) {
    tiles[58][x] = 'wall_brick';
    tiles[63][x] = 'wall_brick';
  }
  for (let y = 58; y <= 63; y++) {
    tiles[y][60] = 'wall_brick';
    tiles[y][66] = 'wall_brick';
  }
  for (let y = 59; y <= 62; y++) {
    for (let x = 61; x <= 65; x++) {
      tiles[y][x] = 'floor_cell';
    }
  }
  tiles[63][63] = 'floor_cell'; // Unlocked starter cell doorway

  // 4 Cardinal Fortress Exits into Outer Courtyard (y=3, y=123, x=3, x=123)
  tiles[3][65] = 'floor_concrete';  // North Door -> Yellow Key
  tiles[123][61] = 'floor_metal';    // South Door -> Green Key
  tiles[65][3] = 'floor_concrete';   // West Door -> Cyan Key
  tiles[61][123] = 'floor_metal';    // East Grand Exit Door -> Red Keycard
  tiles[61][125] = 'floor_grass';    // Direct grass path outside East Exit Door

  // Hidden Breach Shortcuts in Fortress Outer Wall (for Pickaxe / Shovel / Spoon routes)
  tiles[3][25] = 'dirt_diggable';    // NW Dig Tunnel
  tiles[123][101] = 'dirt_diggable'; // SE Dig Tunnel
  tiles[101][3] = 'wall_weak';       // SW Weak Wall
  tiles[25][123] = 'wall_weak';      // NE Laser/Metal Weak Wall

  // 2 interior weak walls / diggable shortcuts bridging quadrants
  tiles[63][33] = 'wall_weak';
  tiles[33][63] = 'dirt_diggable';
  tiles[93][63] = 'wall_weak';
  tiles[63][93] = 'dirt_diggable';

  return tiles;
}

const MAZE_128_TILES = buildMaze128Tiles();
const c = (g: number) => 5 + g * 4;

export const LABYRINTH_128_NOTES: SecretNote[] = [
  {
    id: 'note_maze_1',
    mapId: 'labyrinth_128',
    title: 'Labyrinth Quadrant Map',
    author: 'The Cartographer',
    category: 'blueprint',
    content: 'Each wing of the 128x128 maze holds a key vault: Yellow in NW Brick, Cyan in NE Neon, Green in SW Crypt, Red Keycard in SE Armory.',
    hint: 'Press M to open Blueprint Radar anytime — color wings keep you oriented!',
  },
  {
    id: 'note_maze_2',
    mapId: 'labyrinth_128',
    title: 'NW Brick Tunnel Lead',
    author: 'Digger Dan',
    category: 'secret',
    content: 'Forget the Yellow Gate! Along the far north wall around (25, 3) the mortar gave way to soft diggable dirt leading straight to the perimeter fence.',
    hint: 'Bring a Shovel or Pickaxe and Wire Cutters to slip out North.',
  },
  {
    id: 'note_maze_3',
    mapId: 'labyrinth_128',
    title: 'Neon Power & Vent Duct',
    author: 'Circuit Ghost',
    category: 'blueprint',
    content: 'Northeast Laser Wing hides an air vent at (112, 17) wired straight across to the Southwest Crypt Wing! Kill the generator to black out patrol cams.',
    hint: 'Craft or pack a Crowbar to pry open the labyrinth vent network.',
  },
  {
    id: 'note_maze_4',
    mapId: 'labyrinth_128',
    title: 'East Grand Gate Keycard',
    author: 'Ex-Guard Hal',
    category: 'lore',
    content: 'The Red Keycard rests inside the deep SE Armory Vault at (113, 113). Unlock (123, 61) to walk straight out to the eastern highway.',
    hint: 'Or smash the weak wall at (123, 25) and cut the perimeter fence!',
  },
];

export const LABYRINTH_128_MAP: MapDefinition = {
  id: 'labyrinth_128',
  name: 'The Grand Labyrinth',
  subtitle: '128×128 Mega Prison Maze',
  difficulty: 'Extreme',
  category: 'extreme',
  theme: 'labyrinth_128',
  environmentSpeed: 0,
  width: 128,
  height: 128,
  spawnTx: 63,
  spawnTy: 61,
  tiles: MAZE_128_TILES,
  doors: [
    { id: 'mz_cell', tx: 63, ty: 63, orientation: 'h', lockColor: 'none' },
    { id: 'mz_north', tx: 65, ty: 3, orientation: 'h', lockColor: 'yellow', isExit: true },
    { id: 'mz_west', tx: 3, ty: 65, orientation: 'v', lockColor: 'cyan', isExit: true },
    { id: 'mz_south', tx: 61, ty: 123, orientation: 'h', lockColor: 'green', isExit: true },
    { id: 'mz_east', tx: 123, ty: 61, orientation: 'v', lockColor: 'red', isExit: true },
  ],
  props: [
    // Center Hub & Starting Cell (x=56..70, y=56..70)
    { id: 'mz_bed', type: 'bed', tx: 61, ty: 59, label: 'Labyrinth Bunk' },
    { id: 'mz_toilet', type: 'toilet', tx: 65, ty: 59 },
    {
      id: 'mz_start_desk',
      type: 'desk',
      tx: 61,
      ty: 61,
      loot: ['plastic_spoon', 'duct_tape', 'energy_drink', 'sock'],
      label: 'Starter Cell Desk',
    },
    { id: 'mz_work', type: 'work_station', tx: 58, ty: 65, label: 'Atrium Workbench' },
    { id: 'mz_gym', type: 'gym_bench', tx: 68, ty: 65, label: 'Atrium Gym' },
    { id: 'mz_book', type: 'bookshelf', tx: 58, ty: 68, label: 'Maze Archive' },
    { id: 'mz_vend', type: 'vending_machine', tx: 68, ty: 68 },
    { id: 'mz_note1', type: 'secret_note', tx: 65, ty: 67, noteId: 'note_maze_1', label: 'Quadrant Map' },
    {
      id: 'mz_vent_center',
      type: 'vent',
      tx: 57,
      ty: 57,
      ventTargetTx: c(2),
      ventTargetTy: c(2),
      label: 'NW Express Vent',
    },

    // NW Old Brick Quadrant Vaults & Caches
    {
      id: 'mz_nw_vault',
      type: 'crate',
      tx: c(2),
      ty: c(2),
      loot: ['yellow_key', 'crowbar', 'sturdy_shovel', 'medkit'],
      label: 'NW Brick Key Vault',
    },
    {
      id: 'mz_nw_cache1',
      type: 'desk',
      tx: c(7),
      ty: c(7),
      loot: ['wire_cutters', 'metal_file', 'timber', 'food_tray'],
      label: 'NW Warden Office Desk',
    },
    {
      id: 'mz_nw_cache2',
      type: 'crate',
      tx: c(10),
      ty: c(3),
      loot: ['duct_tape', 'sheet_metal', 'battery_cell', 'soap'],
      label: 'NW Tool Locker',
    },
    { id: 'mz_note2', type: 'secret_note', tx: c(5), ty: c(4), noteId: 'note_maze_2', label: 'Tunnel Lead' },
    { id: 'mz_nw_vent', type: 'vent', tx: c(2) + 1, ty: c(2) + 1, ventTargetTx: 57, ventTargetTy: 57, label: 'Return to Center' },

    // NE Cyber Neon Quadrant Vaults & Security
    {
      id: 'mz_ne_vault',
      type: 'crate',
      tx: c(27),
      ty: c(2),
      loot: ['cyan_key', 'emp_device', 'pickaxe', 'energy_drink'],
      label: 'NE Neon Key Vault',
    },
    {
      id: 'mz_ne_cache',
      type: 'desk',
      tx: c(22),
      ty: c(7),
      loot: ['wire_coil', 'battery_cell', 'screwdriver', 'adrenaline_shot'],
      label: 'NE Tech Desk',
    },
    { id: 'mz_ne_console', type: 'security_console', tx: c(20), ty: c(4), label: 'NE Cam Terminal' },
    { id: 'mz_ne_gen', type: 'generator', tx: c(25), ty: c(8), label: 'NE Grid Dynamo' },
    { id: 'mz_ne_cam1', type: 'camera', tx: c(19), ty: c(9), cameraAngle: 1.57 },
    { id: 'mz_ne_cam2', type: 'camera', tx: c(25), ty: c(12), cameraAngle: 3.14 },
    { id: 'mz_note3', type: 'secret_note', tx: c(23), ty: c(3), noteId: 'note_maze_3', label: 'Vent Blueprint' },
    { id: 'mz_ne_vent', type: 'vent', tx: c(27) - 1, ty: c(3), ventTargetTx: c(3), ventTargetTy: c(26), label: 'Cross-Wing Duct' },

    // SW Gothic Crypt Quadrant Vaults
    {
      id: 'mz_sw_vault',
      type: 'crate',
      tx: c(2),
      ty: c(27),
      loot: ['green_key', 'wire_cutters', 'smoke_bomb', 'medkit'],
      label: 'SW Crypt Key Vault',
    },
    {
      id: 'mz_sw_cache',
      type: 'desk',
      tx: c(7),
      ty: c(22),
      loot: ['pickaxe', 'guard_outfit', 'bandage', 'charcoal_powder'],
      label: 'SW Guard Locker',
    },
    { id: 'mz_sw_bed', type: 'medical_bed', tx: c(4), ty: c(24), label: 'Crypt Infirmary' },
    { id: 'mz_sw_brazier', type: 'brazier_bone', tx: c(3), ty: c(25) },
    { id: 'mz_sw_vent', type: 'vent', tx: c(3), ty: c(26), ventTargetTx: c(27) - 1, ventTargetTy: c(3), label: 'Cross-Wing Duct' },

    // SE Armory Steel Quadrant Vaults
    {
      id: 'mz_se_vault',
      type: 'crate',
      tx: c(27),
      ty: c(27),
      loot: ['red_keycard', 'tesla_rod', 'plated_jacket', 'medkit'],
      label: 'SE Armory Master Vault',
    },
    {
      id: 'mz_se_cache',
      type: 'crate',
      tx: c(22),
      ty: c(22),
      loot: ['crowbar', 'lockpick', 'heavy_shovel', 'adrenaline_shot'],
      label: 'SE Heavy Supply Crate',
    },
    { id: 'mz_se_gen', type: 'generator', tx: c(24), ty: c(20), label: 'SE Main Dynamo' },
    { id: 'mz_se_cam1', type: 'camera', tx: c(26), ty: c(17), cameraAngle: 2.35 },
    { id: 'mz_se_cam2', type: 'camera', tx: c(20), ty: c(25), cameraAngle: 0.78 },
    { id: 'mz_note4', type: 'secret_note', tx: c(25), ty: c(24), noteId: 'note_maze_4', label: 'Keycard Log' },

    // Mid-Corridor Bonus Supply Desks
    { id: 'mz_mid_w', type: 'desk', tx: c(6), ty: c(14), loot: ['duct_tape', 'sock', 'soap', 'energy_drink'] },
    { id: 'mz_mid_e', type: 'desk', tx: c(23), ty: c(15), loot: ['sheet_metal', 'metal_file', 'timber', 'wire_coil'] },
    { id: 'mz_mid_n', type: 'crate', tx: c(15), ty: c(6), loot: ['crowbar', 'bandage', 'energy_drink'] },
    { id: 'mz_mid_s', type: 'crate', tx: c(14), ty: c(23), loot: ['sturdy_shovel', 'smoke_bomb', 'food_tray'] },

    // 4 Perimeter Escape Zones (North, South, West, East outer grass rim)
    { id: 'mz_exit_e', type: 'escape_zone', tx: 126, ty: 61, label: 'East Highway Escape' },
    { id: 'mz_exit_n', type: 'escape_zone', tx: 65, ty: 0, label: 'North Woods Escape' },
    { id: 'mz_exit_w', type: 'escape_zone', tx: 0, ty: 65, label: 'West Ridge Escape' },
    { id: 'mz_exit_s', type: 'escape_zone', tx: 61, ty: 126, label: 'South Canyon Escape' },
  ],
  npcs: [
    // Helpful Inmates & Traders inside Center / Quadrants
    {
      id: 'mz_inmate_hub',
      name: 'Maze Mapper Leo',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 60, ty: 67 }, { tx: 66, ty: 67 }],
      speech: 'Press M for Radar! Each corner quadrant holds a different colored key.',
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
      hairColor: '#1e293b',
    },
    {
      id: 'mz_trader_nw',
      name: 'Tunnel Tommy',
      role: 'trader',
      hp: 90,
      maxHp: 90,
      speed: 75,
      waypoints: [{ tx: c(8), ty: c(10) }],
      speech: 'Lost in the brick halls? Buy wire cutters or a shovel!',
      shirtColor: '#f97316',
      skinColor: '#c68642',
      hairColor: '#0f172a',
      tradeOffers: [
        { giveId: 'wire_cutters', cost: 40 },
        { giveId: 'sturdy_shovel', cost: 35 },
        { giveId: 'crowbar', cost: 40 },
        { giveId: 'guard_outfit', cost: 50 },
      ],
    },
    {
      id: 'mz_trader_se',
      name: 'Broker Vance',
      role: 'trader',
      hp: 95,
      maxHp: 95,
      speed: 75,
      waypoints: [{ tx: c(20), ty: c(20) }],
      speech: 'High-tech breach tools for smart runners.',
      shirtColor: '#f97316',
      skinColor: '#f1c27d',
      hairColor: '#38bdf8',
      tradeOffers: [
        { giveId: 'pickaxe', cost: 55 },
        { giveId: 'emp_device', cost: 45 },
        { giveId: 'smoke_bomb', cost: 35 },
        { giveId: 'medkit', cost: 30 },
      ],
    },

    // Wing Patrol Guards (placed far from spawn so player starts safely)
    {
      id: 'mz_g_nw1',
      name: 'Officer Brick',
      role: 'guard',
      hp: 95,
      maxHp: 95,
      speed: 98,
      waypoints: [{ tx: c(4), ty: c(6) }, { tx: c(8), ty: c(6) }],
      dropKey: 'yellow',
      shirtColor: '#2563eb',
      skinColor: '#f1c27d',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mz_g_nw2',
      name: 'Guard Wallace',
      role: 'guard',
      hp: 95,
      maxHp: 95,
      speed: 98,
      waypoints: [{ tx: c(12), ty: c(4) }, { tx: c(12), ty: c(9) }],
      shirtColor: '#2563eb',
      skinColor: '#e0ac69',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mz_g_ne1',
      name: 'Cyber Sentry 01',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 104,
      waypoints: [{ tx: c(24), ty: c(5) }, { tx: c(27), ty: c(5) }],
      dropKey: 'cyan',
      shirtColor: '#2563eb',
      skinColor: '#f1c27d',
      hatColor: '#22d3ee',
    },
    {
      id: 'mz_g_ne2',
      name: 'Cyber Sentry 02',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 104,
      waypoints: [{ tx: c(18), ty: c(10) }, { tx: c(22), ty: c(10) }],
      shirtColor: '#2563eb',
      skinColor: '#d8b4fe',
      hatColor: '#22d3ee',
    },
    {
      id: 'mz_g_sw1',
      name: 'Crypt Warden Reed',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 102,
      waypoints: [{ tx: c(5), ty: c(25) }, { tx: c(9), ty: c(25) }],
      dropKey: 'green',
      shirtColor: '#2563eb',
      skinColor: '#cbd5e1',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mz_g_sw2',
      name: 'Guard Hollis',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 100,
      waypoints: [{ tx: c(10), ty: c(19) }, { tx: c(10), ty: c(23) }],
      shirtColor: '#2563eb',
      skinColor: '#e0ac69',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mz_g_se1',
      name: 'Armory Enforcer',
      role: 'guard',
      hp: 120,
      maxHp: 120,
      speed: 108,
      waypoints: [{ tx: c(25), ty: c(25) }, { tx: c(28), ty: c(25) }],
      dropKey: 'red',
      shirtColor: '#1d4ed8',
      skinColor: '#f1c27d',
      hatColor: '#facc15',
    },
    {
      id: 'mz_warden',
      name: 'Warden Daedalus',
      role: 'warden',
      hp: 175,
      maxHp: 175,
      speed: 112,
      waypoints: [{ tx: c(28), ty: c(15) }, { tx: c(28), ty: c(19) }],
      dropKey: 'red',
      speech: 'The 128×128 Labyrinth was built so nobody ever finds the exit!',
      shirtColor: '#7f1d1d',
      skinColor: '#eab676',
      hatColor: '#facc15',
    },
  ],
  schedule: [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Morning Atrium Roll Call', targetAreaName: 'Central Atrium', targetTx: 63, targetTy: 66 },
    { startHour: 8, endHour: 13, phase: 'FREE_TIME', label: 'Labyrinth Free Roam', targetAreaName: 'Anywhere', targetTx: 63, targetTy: 66 },
    { startHour: 13, endHour: 17, phase: 'WORK_TIME', label: 'Workshop & Scavenge', targetAreaName: 'Central Atrium', targetTx: 63, targetTy: 66 },
    { startHour: 17, endHour: 22, phase: 'FREE_TIME', label: 'Evening Labyrinth Roam', targetAreaName: 'Anywhere', targetTx: 63, targetTy: 66 },
    { startHour: 22, endHour: 24, phase: 'LIGHTS_OUT', label: 'Lights Out Patrols', targetAreaName: 'Starting Cell', targetTx: 63, targetTy: 61 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Lights Out Patrols', targetAreaName: 'Starting Cell', targetTx: 63, targetTy: 61 },
  ],
  escapeObjective: 'Navigate the 128×128 4-Wing Labyrinth from the Central Cellblock out to any outer perimeter Escape Zone!',
  escapeRoutes: [
    'SE Armory Red Keycard & East Highway Gate',
    'Dig Dirt / Smash Weak Wall + Cut Perimeter Fence',
    'Crowbar Maze Air Vent Express Shortcut',
  ],
  accentColor: '#38bdf8',
  description: 'A colossal 128×128 labyrinth prison with 900 interconnected rooms across 4 distinct wings, secret vents, hidden dig tunnels, and 4 perimeter escapes.',
  customStartMoney: 60,
  customStartHour: 8,
  customStartItems: ['plastic_spoon', 'energy_drink', 'food_tray'],
  customPlayerMaxHp: 110,
};
