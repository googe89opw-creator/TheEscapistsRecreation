import { MapDefinition, SecretNote, TileType } from '../types/game';

/**
 * Deterministic 300x300 Metropolis + Outer Ring-Road Highway Escape ("Metro Ring-Road 300").
 * Layout (90,000 tiles total):
 *  - Countryside Rim (Escape Grass): x=0..4, x=295..299, y=0..4, y=295..299
 *  - Highway Guardrail Fence: x=5, x=294, y=5, y=294 (with Nitro-smashable Overpass Ramps & Ring Exits!)
 *  - Giant 8-Lane Outer Ring Road Highway: 6..13 and 286..293 encircling all 4 sides of the 300x300 city!
 *  - Urban Street Grid (4-lane boulevards): bands at 46..49, 80..83, 114..117, 148..151, 182..185, 216..219, 250..253
 *  - Prison Ring Road Loop: 127..131 and 168..172 around the Central Penitentiary
 *  - Central Metro Penitentiary: x=134..165, y=134..165 (Spawn at 150, 150)
 */
const AVENUE_BANDS: [number, number][] = [
  [46, 49],
  [80, 83],
  [114, 117],
  [148, 151],
  [182, 185],
  [216, 219],
  [250, 253],
];

function isInBand(v: number, bands: [number, number][]): boolean {
  for (let i = 0; i < bands.length; i++) {
    if (v >= bands[i][0] && v <= bands[i][1]) return true;
  }
  return false;
}

function buildCity300Tiles(): TileType[][] {
  const W = 300;
  const H = 300;
  const tiles: TileType[][] = Array.from({ length: H }, () =>
    new Array<TileType>(W).fill('floor_yard')
  );

  // 1. Paint Outer Ring Road Highway, Countryside Rim, Fence & City Avenues
  for (let y = 0; y < H; y++) {
    const row = tiles[y];
    const yInAvenue = isInBand(y, AVENUE_BANDS);
    const yInRingRoad = (y >= 6 && y <= 13) || (y >= 286 && y <= 293);
    const yInPrisonLoop = (y >= 127 && y <= 131) || (y >= 168 && y <= 172);

    for (let x = 0; x < W; x++) {
      // Countryside escape grass
      if (x <= 4 || x >= 295 || y <= 4 || y >= 295) {
        row[x] = 'floor_grass';
        continue;
      }
      // Outer highway perimeter guardrail fence
      if (x === 5 || x === 294 || y === 5 || y === 294) {
        row[x] = 'wall_fence';
        continue;
      }
      // Giant 8-Lane Ring Road completely encircling the 300x300 city
      if (yInRingRoad || (x >= 6 && x <= 13) || (x >= 286 && x <= 293)) {
        row[x] = 'floor_road';
        continue;
      }
      // Prison perimeter loop road around Central Penitentiary
      const inPrisonOuterZone = x >= 127 && x <= 172 && y >= 127 && y <= 172;
      if (inPrisonOuterZone && (yInPrisonLoop || (x >= 127 && x <= 131) || (x >= 168 && x <= 172))) {
        row[x] = 'floor_road';
        continue;
      }
      // Major 4-lane City Boulevards
      if (yInAvenue || isInBand(x, AVENUE_BANDS)) {
        row[x] = 'floor_road';
        continue;
      }
      row[x] = 'floor_yard';
    }
  }

  // 2. Populate City Blocks (between avenues: 14..285) with Parks, Skyscrapers, Warehouses & Precints
  const blockStarts = [14, 50, 84, 118, 152, 186, 220, 254];
  const blockEnds = [45, 79, 113, 147, 181, 215, 249, 285];

  for (let by = 0; by < blockStarts.length; by++) {
    for (let bx = 0; bx < blockStarts.length; bx++) {
      const x0 = blockStarts[bx];
      const x1 = blockEnds[bx];
      const y0 = blockStarts[by];
      const y1 = blockEnds[by];

      // Leave central 2x2 prison precinct blocks clear for step 3
      if (x1 >= 126 && x0 <= 173 && y1 >= 126 && y0 <= 173) {
        continue;
      }

      const kind = (bx * 7 + by * 11) % 5;
      if (kind === 0) {
        // City Park & Fountain Plaza
        for (let y = y0 + 2; y <= y1 - 2; y++) {
          for (let x = x0 + 2; x <= x1 - 2; x++) {
            tiles[y][x] = 'floor_grass';
          }
        }
        const mx = Math.floor((x0 + x1) / 2);
        const my = Math.floor((y0 + y1) / 2);
        for (let y = my - 3; y <= my + 3; y++) {
          for (let x = mx - 3; x <= mx + 3; x++) {
            tiles[y][x] = Math.abs(x - mx) <= 1 && Math.abs(y - my) <= 1 ? 'floor_water' : 'floor_marble';
          }
        }
      } else if (kind === 1 || kind === 3) {
        // Downtown Tower / Apartment Building (outer brick/metal walls with street-facing doors/passages)
        const wallT: TileType = kind === 1 ? 'wall_metal' : 'wall_brick';
        const floorT: TileType = kind === 1 ? 'floor_concrete' : 'floor_wood';
        const bx0 = x0 + 4;
        const bx1 = x1 - 4;
        const by0 = y0 + 4;
        const by1 = y1 - 4;
        for (let y = by0; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) {
            if (x === bx0 || x === bx1 || y === by0 || y === by1) {
              tiles[y][x] = wallT;
            } else {
              tiles[y][x] = floorT;
            }
          }
        }
        // Carve 4 open alley entrances into building interior
        const mx = Math.floor((bx0 + bx1) / 2);
        const my = Math.floor((by0 + by1) / 2);
        tiles[by0][mx] = floorT;
        tiles[by0][mx + 1] = floorT;
        tiles[by1][mx] = floorT;
        tiles[by1][mx + 1] = floorT;
        tiles[my][bx0] = floorT;
        tiles[my][bx1] = floorT;
      } else if (kind === 2) {
        // Metro Service Station / Open Garage Forecourt
        for (let y = y0 + 3; y <= y1 - 3; y++) {
          for (let x = x0 + 3; x <= x1 - 3; x++) {
            tiles[y][x] = 'floor_concrete';
          }
        }
        for (let x = x0 + 6; x <= x0 + 18; x++) {
          tiles[y0 + 5][x] = 'wall_metal';
          tiles[y0 + 13][x] = 'wall_metal';
        }
        for (let y = y0 + 5; y <= y0 + 13; y++) {
          tiles[y][x0 + 6] = 'wall_metal';
          tiles[y][x0 + 18] = 'wall_metal';
        }
        for (let y = y0 + 6; y <= y0 + 12; y++) {
          for (let x = x0 + 7; x <= x0 + 17; x++) {
            tiles[y][x] = 'floor_metal';
          }
        }
        // Wide drive-thru garage openings
        tiles[y0 + 13][x0 + 11] = 'floor_metal';
        tiles[y0 + 13][x0 + 12] = 'floor_metal';
        tiles[y0 + 5][x0 + 11] = 'floor_metal';
      } else {
        // Twin Brick Rowhouses with Central Pedestrian Alley
        const mx = Math.floor((x0 + x1) / 2);
        for (let y = y0 + 3; y <= y1 - 3; y++) {
          for (let x = x0 + 3; x <= mx - 2; x++) {
            tiles[y][x] =
              x === x0 + 3 || x === mx - 2 || y === y0 + 3 || y === y1 - 3 ? 'wall_brick' : 'floor_carpet';
          }
          for (let x = mx + 2; x <= x1 - 3; x++) {
            tiles[y][x] =
              x === mx + 2 || x === x1 - 3 || y === y0 + 3 || y === y1 - 3 ? 'wall_stone' : 'floor_concrete';
          }
        }
        const my = Math.floor((y0 + y1) / 2);
        tiles[my][x0 + 3] = 'floor_yard';
        tiles[my][mx - 2] = 'floor_yard';
        tiles[my][mx + 2] = 'floor_yard';
        tiles[my][x1 - 3] = 'floor_yard';
      }
    }
  }

  // 3. Build Central Metro Penitentiary (x=134..165, y=134..165)
  for (let y = 134; y <= 165; y++) {
    for (let x = 134; x <= 165; x++) {
      if (x === 134 || x === 165 || y === 134 || y === 165) {
        tiles[y][x] = 'wall_brick';
      } else {
        tiles[y][x] = 'floor_yard';
      }
    }
  }

  // Inner Prison Buildings: Workshop Wing (137..144, 137..144) & Security Room (155..162, 137..144)
  for (let y = 137; y <= 144; y++) {
    for (let x = 137; x <= 144; x++) {
      tiles[y][x] = x === 137 || x === 144 || y === 137 || y === 144 ? 'wall_metal' : 'floor_concrete';
    }
    for (let x = 155; x <= 162; x++) {
      tiles[y][x] = x === 155 || x === 162 || y === 137 || y === 144 ? 'wall_metal' : 'floor_metal';
    }
  }
  tiles[144][140] = 'floor_concrete'; // Workshop open doorway
  tiles[144][158] = 'floor_metal';    // Security Room open doorway

  // Starting Cell Block (146..153, 146..153)
  for (let y = 146; y <= 153; y++) {
    for (let x = 146; x <= 153; x++) {
      if (x === 146 || x === 153 || y === 146 || y === 153) {
        tiles[y][x] = 'wall_brick';
      } else {
        tiles[y][x] = 'floor_cell';
      }
    }
  }
  tiles[153][150] = 'floor_cell'; // Cell door tile

  // 4 Prison Gates (connecting Prison directly to the surrounding Prison Loop Road!)
  tiles[134][150] = 'floor_concrete'; // North Gate (yellow)
  tiles[165][150] = 'floor_concrete'; // South Gate (green)
  tiles[150][134] = 'floor_concrete'; // West Gate (cyan)
  tiles[150][165] = 'floor_concrete'; // East Gate (red)

  // Secret Prison Dig Tunnel + Weak Wall escape out of the Prison Yard
  tiles[165][138] = 'dirt_diggable'; // South-West Soft Dirt -> (138, 166..168) Road
  tiles[166][138] = 'floor_grass';
  tiles[167][138] = 'floor_grass';
  tiles[134][160] = 'wall_weak';     // North-East Weak Wall -> (160, 132..133) Road
  tiles[133][160] = 'floor_yard';

  // Ensure smooth paved exit aprons right outside the 4 Prison Gates
  for (let i = 132; i <= 133; i++) {
    tiles[i][149] = 'floor_road';
    tiles[i][150] = 'floor_road';
    tiles[i][151] = 'floor_road';
  }
  for (let i = 166; i <= 167; i++) {
    tiles[i][149] = 'floor_road';
    tiles[i][150] = 'floor_road';
    tiles[i][151] = 'floor_road';
  }
  for (let i = 132; i <= 133; i++) {
    tiles[149][i] = 'floor_road';
    tiles[150][i] = 'floor_road';
    tiles[151][i] = 'floor_road';
  }
  for (let i = 166; i <= 167; i++) {
    tiles[149][i] = 'floor_road';
    tiles[150][i] = 'floor_road';
    tiles[151][i] = 'floor_road';
  }

  // 4. Outer Ring-Road Highway Exit Interchanges & Smashable Toll Guardrails
  // Corner Ring-Road Express Exits (smash wall_weak barricades at max speed or cut fence!)
  const cornerExits: [number, number, 'h' | 'v'][] = [
    [10, 5, 'h'],   // NW Beltway Exit Ramp
    [289, 5, 'h'],  // NE Beltway Exit Ramp
    [10, 294, 'h'], // SW Beltway Exit Ramp
    [289, 294, 'h'] // SE Beltway Exit Ramp
  ];
  for (const [cx, cy] of cornerExits) {
    tiles[cy][cx] = 'wall_weak';
    tiles[cy][cx + 1] = 'wall_weak';
    const outY = cy === 5 ? 0 : 295;
    for (let ry = outY; ry < outY + 5; ry++) {
      tiles[ry][cx] = 'floor_road';
      tiles[ry][cx + 1] = 'floor_road';
    }
  }

  // 4 Cardinal Ring-Road Toll Gates (East/West/North/South highway exits on the Ring Road)
  // North Beltway Toll Gate (149..150, 5)
  tiles[5][149] = 'floor_road';
  tiles[5][150] = 'wall_weak';
  for (let ry = 0; ry <= 4; ry++) {
    tiles[ry][149] = 'floor_road';
    tiles[ry][150] = 'floor_road';
  }
  // South Beltway Toll Gate (149..150, 294)
  tiles[294][149] = 'floor_road';
  tiles[294][150] = 'wall_weak';
  for (let ry = 295; ry <= 299; ry++) {
    tiles[ry][149] = 'floor_road';
    tiles[ry][150] = 'floor_road';
  }
  // West Beltway Toll Gate (5, 149..150)
  tiles[149][5] = 'floor_road';
  tiles[150][5] = 'wall_weak';
  for (let rx = 0; rx <= 4; rx++) {
    tiles[149][rx] = 'floor_road';
    tiles[150][rx] = 'floor_road';
  }
  // East Beltway Toll Gate (294, 149..150)
  tiles[149][294] = 'floor_road';
  tiles[150][294] = 'wall_weak';
  for (let rx = 295; rx <= 299; rx++) {
    tiles[149][rx] = 'floor_road';
    tiles[150][rx] = 'floor_road';
  }

  return tiles;
}

const CITY_300_TILES = buildCity300Tiles();

export const METRO_CITY_300_NOTES: SecretNote[] = [
  {
    id: 'note_city300_1',
    mapId: 'metro_city_300',
    title: 'Metro Ring-Road Blueprint',
    author: 'Wheelman Jo',
    category: 'blueprint',
    content:
      'Metro City spans 300×300 blocks! First break out of the Central Prison (lockpick North Gate at 150,134, dig South Dirt at 138,165, or take the Boiler Vent at 161,141). Grab a parked car right outside, race down any major boulevard to the giant 8-lane Ring Road around the perimeter, and smash or unlock any Beltway Exit Ramp!',
    hint: 'Hit M anytime to view the full 300×300 Ring Road on Blueprint Radar! Green dots mark Ring-Road Exits.',
  },
  {
    id: 'note_city300_2',
    mapId: 'metro_city_300',
    title: 'Beltway Nitro Barricades',
    author: 'Street Racer Vex',
    category: 'secret',
    content:
      'Every corner of the 300×300 Outer Ring Road—(10,5), (289,5), (10,294), and (289,294)—has weak crash barriers! Hit BOOST (Space / Turbo button) in any vehicle to smash straight off the beltway onto the Interstate!',
    hint: 'Unlocked Police Cruisers & Sports Cars spawn around the Prison Loop (150,128 / 171,150) and Midtown Garage (184,150).',
  },
  {
    id: 'note_city300_3',
    mapId: 'metro_city_300',
    title: 'Downtown Boiler Duct',
    author: 'Trench Coat Gus',
    category: 'secret',
    content:
      'Why fight four steel prison gates? Pry the Security Wing vent at (161, 141) with a Crowbar to pop out directly in the East Downtown Alley next to two waiting getaway cars!',
    hint: 'Crowbar or crafting parts wait inside the NW Prison Workshop Crate at (141, 139).',
  },
];

export const METRO_CITY_300_MAP: MapDefinition = {
  id: 'metro_city_300',
  name: 'Metro Ring-Road 300',
  subtitle: '300×300 City Beltway Breakout',
  difficulty: 'Extreme',
  category: 'extreme',
  theme: 'metro_city_300',
  environmentSpeed: 0,
  width: 300,
  height: 300,
  spawnTx: 150,
  spawnTy: 150,
  tiles: CITY_300_TILES,
  doors: [
    // Central Prison Cell & 4 Perimeter Gates
    { id: 'mc_d_cell', tx: 150, ty: 153, orientation: 'h', lockColor: 'none' },
    { id: 'mc_gate_n', tx: 150, ty: 134, orientation: 'h', lockColor: 'yellow' },
    { id: 'mc_gate_w', tx: 134, ty: 150, orientation: 'v', lockColor: 'cyan' },
    { id: 'mc_gate_s', tx: 150, ty: 165, orientation: 'h', lockColor: 'green' },
    { id: 'mc_gate_e', tx: 165, ty: 150, orientation: 'v', lockColor: 'red' },

    // Outer 300x300 Ring-Road Highway Exit Toll Gates
    { id: 'mc_toll_n', tx: 149, ty: 5, orientation: 'h', lockColor: 'yellow', isExit: true },
    { id: 'mc_toll_s', tx: 149, ty: 294, orientation: 'h', lockColor: 'green', isExit: true },
    { id: 'mc_toll_w', tx: 5, ty: 149, orientation: 'v', lockColor: 'cyan', isExit: true },
    { id: 'mc_toll_e', tx: 294, ty: 149, orientation: 'v', lockColor: 'red', isExit: true },
  ],
  props: [
    // Starting Cell (147..152, 147..152)
    { id: 'mc_bed', type: 'bed', tx: 147, ty: 147, label: 'Metro Bunk' },
    { id: 'mc_toilet', type: 'toilet', tx: 152, ty: 147 },
    {
      id: 'mc_cell_desk',
      type: 'desk',
      tx: 147,
      ty: 151,
      loot: ['plastic_spoon', 'duct_tape', 'metal_file', 'energy_drink'],
      label: 'Cell Desk',
    },
    { id: 'mc_note_1', type: 'secret_note', tx: 148, ty: 150, noteId: 'note_city300_1' },

    // Prison Yard & Interior Wings
    { id: 'mc_work', type: 'work_station', tx: 139, ty: 139, label: 'Prison Workshop' },
    {
      id: 'mc_work_crate',
      type: 'crate',
      tx: 141,
      ty: 139,
      loot: ['crowbar', 'wire_cutters', 'lockpick', 'sturdy_shovel'],
      label: 'Workshop Contraband Crate',
    },
    { id: 'mc_book', type: 'bookshelf', tx: 143, ty: 139 },
    { id: 'mc_console', type: 'security_console', tx: 157, ty: 139, label: 'Prison Cam Control' },
    { id: 'mc_gen', type: 'generator', tx: 160, ty: 139, label: 'Prison Main Dynamo' },
    {
      id: 'mc_sec_crate',
      type: 'crate',
      tx: 157,
      ty: 142,
      loot: ['emp_device', 'guard_outfit', 'stun_taser', 'adrenaline_shot'],
    },
    {
      id: 'mc_vent_prison',
      type: 'vent',
      tx: 161,
      ty: 141,
      ventTargetTx: 174,
      ventTargetTy: 146,
      label: 'Alley Utility Duct',
    },
    { id: 'mc_gym', type: 'gym_bench', tx: 140, ty: 158 },
    { id: 'mc_infirmary', type: 'medical_bed', tx: 138, ty: 161 },
    { id: 'mc_vend', type: 'vending_machine', tx: 158, ty: 158 },
    { id: 'mc_cam_n', type: 'camera', tx: 150, ty: 136, cameraAngle: Math.PI / 2 },
    { id: 'mc_cam_s', type: 'camera', tx: 150, ty: 163, cameraAngle: -Math.PI / 2 },
    { id: 'mc_note_2', type: 'secret_note', tx: 155, ty: 155, noteId: 'note_city300_2' },
    { id: 'mc_note_3', type: 'secret_note', tx: 144, ty: 155, noteId: 'note_city300_3' },

    // City Garages & Midtown Escape Supply Stashes
    {
      id: 'mc_vent_alley',
      type: 'vent',
      tx: 174,
      ty: 146,
      ventTargetTx: 161,
      ventTargetTy: 141,
      label: 'Prison Boiler Duct',
    },
    {
      id: 'mc_midtown_crate',
      type: 'crate',
      tx: 180,
      ty: 154,
      loot: ['wire_cutters', 'pickaxe', 'smoke_bomb', 'adrenaline_shot'],
      label: 'Midtown Garage Stash',
    },
    {
      id: 'mc_ring_stash_nw',
      type: 'crate',
      tx: 16,
      ty: 16,
      loot: ['pickaxe', 'lockpick', 'medkit', 'adrenaline_shot'],
      label: 'NW Beltway Rest Stop',
    },
    {
      id: 'mc_ring_stash_ne',
      type: 'crate',
      tx: 283,
      ty: 16,
      loot: ['wire_cutters', 'emp_device', 'medkit', 'energy_drink'],
      label: 'NE Beltway Rest Stop',
    },
    {
      id: 'mc_ring_stash_se',
      type: 'crate',
      tx: 283,
      ty: 283,
      loot: ['red_keycard', 'plated_jacket', 'adrenaline_shot'],
      label: 'SE Ring-Road Depot',
    },
    {
      id: 'mc_ring_stash_sw',
      type: 'crate',
      tx: 16,
      ty: 283,
      loot: ['green_key', 'crowbar', 'smoke_bomb'],
      label: 'SW Ring-Road Depot',
    },

    // 8 Outer Ring-Road Highway Escape Zones (4 Cardinal Exits + 4 Corner Overpass Ramps!)
    { id: 'mc_exit_n', type: 'escape_zone', tx: 149, ty: 2, label: 'North Ring-Road Interstate' },
    { id: 'mc_exit_s', type: 'escape_zone', tx: 149, ty: 297, label: 'South Ring-Road Interstate' },
    { id: 'mc_exit_w', type: 'escape_zone', tx: 2, ty: 149, label: 'West Ring-Road Interstate' },
    { id: 'mc_exit_e', type: 'escape_zone', tx: 297, ty: 149, label: 'East Ring-Road Interstate' },
    { id: 'mc_exit_nw', type: 'escape_zone', tx: 10, ty: 2, label: 'NW Beltway Overpass' },
    { id: 'mc_exit_ne', type: 'escape_zone', tx: 289, ty: 2, label: 'NE Beltway Overpass' },
    { id: 'mc_exit_sw', type: 'escape_zone', tx: 10, ty: 297, label: 'SW Beltway Overpass' },
    { id: 'mc_exit_se', type: 'escape_zone', tx: 289, ty: 297, label: 'SE Beltway Overpass' },
  ],
  vehicles: [
    // Getaway Fleet immediately outside Central Metro Penitentiary
    {
      id: 'mc_veh_north_cruiser',
      kind: 'cruiser',
      label: 'Metro Patrol Cruiser',
      tx: 150,
      ty: 129,
      color: '#1e293b',
      angle: 0,
      locked: false,
    },
    {
      id: 'mc_veh_east_sedan',
      kind: 'sedan',
      label: 'Downtown Taxi Sedan',
      tx: 170,
      ty: 150,
      color: '#facc15',
      angle: Math.PI / 2,
      locked: false,
    },
    {
      id: 'mc_veh_west_van',
      kind: 'van',
      label: 'Channel 4 News Van',
      tx: 129,
      ty: 150,
      color: '#f8fafc',
      angle: -Math.PI / 2,
      locked: false,
    },
    {
      id: 'mc_veh_south_coupe',
      kind: 'sports',
      label: 'Blacktop GT Coupe',
      tx: 150,
      ty: 170,
      color: '#f43f5e',
      angle: Math.PI,
      locked: false,
    },

    // Midtown & Outer Beltway Staged Vehicles
    {
      id: 'mc_veh_midtown_gt',
      kind: 'sports',
      label: 'Midtown Turbo Apex',
      tx: 184,
      ty: 150,
      color: '#38bdf8',
      angle: 0,
      locked: false,
    },
    {
      id: 'mc_veh_ring_n',
      kind: 'sports',
      label: 'North Beltway Interceptor',
      tx: 149,
      ty: 10,
      color: '#f97316',
      angle: 0,
      locked: false,
    },
    {
      id: 'mc_veh_ring_s',
      kind: 'cruiser',
      label: 'South Ring Highway Unit',
      tx: 149,
      ty: 289,
      color: '#1e293b',
      angle: Math.PI,
      locked: false,
    },
    {
      id: 'mc_veh_ring_w',
      kind: 'sedan',
      label: 'West Ring Commuter',
      tx: 10,
      ty: 149,
      color: '#22c55e',
      angle: -Math.PI / 2,
      locked: false,
    },
    {
      id: 'mc_veh_ring_e',
      kind: 'sports',
      label: 'East Ring Twin-Turbo',
      tx: 289,
      ty: 149,
      color: '#a855f7',
      angle: Math.PI / 2,
      locked: false,
    },
    {
      id: 'mc_veh_nw_van',
      kind: 'van',
      label: 'NW Express Courier',
      tx: 48,
      ty: 48,
      color: '#38bdf8',
      angle: 0,
      locked: false,
    },
  ],
  npcs: [
    // Central Prison Guards & Warden
    {
      id: 'mc_warden',
      name: 'Warden Sterling',
      role: 'warden',
      hp: 180,
      maxHp: 180,
      speed: 112,
      waypoints: [{ tx: 156, ty: 150 }, { tx: 163, ty: 150 }, { tx: 158, ty: 158 }],
      dropKey: 'red',
      speech: 'Nobody makes it past the city grid to the Outer Ring Road!',
      shirtColor: '#7f1d1d',
      skinColor: '#eab676',
      hairColor: '#cbd5e1',
      hatColor: '#facc15',
    },
    {
      id: 'mc_g_north',
      name: 'Officer Mercer',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 104,
      waypoints: [{ tx: 145, ty: 138 }, { tx: 153, ty: 138 }, { tx: 150, ty: 144 }],
      dropKey: 'yellow',
      shirtColor: '#2563eb',
      skinColor: '#f1c27d',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mc_g_west',
      name: 'Officer Vance',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 104,
      waypoints: [{ tx: 137, ty: 148 }, { tx: 137, ty: 155 }, { tx: 143, ty: 155 }],
      dropKey: 'cyan',
      shirtColor: '#2563eb',
      skinColor: '#e0ac69',
      hatColor: '#1e3a8a',
    },
    {
      id: 'mc_g_south',
      name: 'Officer Cole',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 105,
      waypoints: [{ tx: 145, ty: 162 }, { tx: 154, ty: 162 }],
      dropKey: 'green',
      shirtColor: '#1d4ed8',
      skinColor: '#d2996c',
      hatColor: '#0f172a',
    },

    // Prison Yard Traders & Informants
    {
      id: 'mc_inmate_yard',
      name: 'Wheelman Jo',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 75,
      waypoints: [{ tx: 145, ty: 157 }, { tx: 152, ty: 157 }],
      speech: 'Get outside the prison walls, hijack a car, and drive straight to the 300×300 Ring Road!',
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
    },
    {
      id: 'mc_trader_prison',
      name: 'Yard Broker Lou',
      role: 'trader',
      hp: 90,
      maxHp: 90,
      speed: 75,
      waypoints: [{ tx: 139, ty: 154 }],
      speech: 'Need a Crowbar for the Alley Duct or Lockpicks for the North Gate?',
      shirtColor: '#f97316',
      skinColor: '#c68642',
      tradeOffers: [
        { giveId: 'crowbar', cost: 34 },
        { giveId: 'lockpick', cost: 24 },
        { giveId: 'wire_cutters', cost: 38 },
        { giveId: 'adrenaline_shot', cost: 35 },
      ],
    },
    {
      id: 'mc_trader_city',
      name: 'Chop-Shop Dex',
      role: 'trader',
      hp: 95,
      maxHp: 95,
      speed: 76,
      waypoints: [{ tx: 183, ty: 153 }],
      speech: 'Take my Turquoise GT Coupe east to the Ring Road Beltway and boost off the ramp!',
      shirtColor: '#10b981',
      skinColor: '#f1c27d',
      tradeOffers: [
        { giveId: 'pickaxe', cost: 48 },
        { giveId: 'emp_device', cost: 45 },
        { giveId: 'smoke_bomb', cost: 28 },
        { giveId: 'medkit', cost: 28 },
      ],
    },

    // Metro Police Highway & Boulevard Patrols
    {
      id: 'mc_cop_ring_n',
      name: 'Highway Unit N-1',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 108,
      waypoints: [{ tx: 138, ty: 11 }, { tx: 160, ty: 11 }],
      dropKey: 'yellow',
      shirtColor: '#1d4ed8',
      skinColor: '#f1c27d',
      hatColor: '#facc15',
    },
    {
      id: 'mc_cop_ring_s',
      name: 'Highway Unit S-2',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 108,
      waypoints: [{ tx: 138, ty: 288 }, { tx: 160, ty: 288 }],
      dropKey: 'green',
      shirtColor: '#1d4ed8',
      skinColor: '#e0ac69',
      hatColor: '#facc15',
    },
    {
      id: 'mc_cop_ring_w',
      name: 'Highway Unit W-3',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 108,
      waypoints: [{ tx: 11, ty: 138 }, { tx: 11, ty: 160 }],
      dropKey: 'cyan',
      shirtColor: '#1d4ed8',
      skinColor: '#d2996c',
      hatColor: '#facc15',
    },
    {
      id: 'mc_cop_ring_e',
      name: 'Highway Unit E-4',
      role: 'guard',
      hp: 115,
      maxHp: 115,
      speed: 112,
      waypoints: [{ tx: 288, ty: 138 }, { tx: 288, ty: 160 }],
      dropKey: 'red',
      shirtColor: '#1d4ed8',
      skinColor: '#f1c27d',
      hatColor: '#facc15',
    },
    {
      id: 'mc_cop_ave_nw',
      name: 'Patrol Officer K9',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 102,
      waypoints: [{ tx: 81, ty: 81 }, { tx: 115, ty: 81 }],
      shirtColor: '#2563eb',
      skinColor: '#f1c27d',
      hatColor: '#0f172a',
    },
    {
      id: 'mc_cop_ave_se',
      name: 'Patrol Officer Duke',
      role: 'guard',
      hp: 100,
      maxHp: 100,
      speed: 102,
      waypoints: [{ tx: 183, ty: 217 }, { tx: 217, ty: 217 }],
      shirtColor: '#2563eb',
      skinColor: '#e0ac69',
      hatColor: '#0f172a',
    },
  ],
  schedule: [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Cellblock Count', targetAreaName: 'Prison Yard', targetTx: 149, targetTy: 156 },
    { startHour: 8, endHour: 13, phase: 'FREE_TIME', label: 'City Hustle', targetAreaName: 'Anywhere', targetTx: 149, targetTy: 156 },
    { startHour: 13, endHour: 17, phase: 'WORK_TIME', label: 'Motor Pool Shift', targetAreaName: 'Workshop', targetTx: 140, targetTy: 142 },
    { startHour: 17, endHour: 22, phase: 'FREE_TIME', label: 'Ring-Road Breakout Hours', targetAreaName: 'Anywhere', targetTx: 149, targetTy: 156 },
    { startHour: 22, endHour: 24, phase: 'LIGHTS_OUT', label: 'City Curfew Sweep', targetAreaName: 'Your Cell', targetTx: 150, targetTy: 150 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'City Curfew Sweep', targetAreaName: 'Your Cell', targetTx: 150, targetTy: 150 },
  ],
  escapeObjective:
    'Break out of the Central Metro Prison, commandeer a getaway car, reach the giant 300×300 Outer Ring Road encircling the city, and blast through a Beltway Exit!',
  escapeRoutes: [
    'Boiler Duct + Turbo Drive: Crowbar Vent (161,141) -> Grab Downtown Sedan/Coupe -> Drive to Outer Ring Road (6..13 / 286..293) & Nitro-Smash any Overpass Barrier!',
    'Main Gate Jailbreak: Lockpick/Key any Central Prison Gate -> Take Patrol Cruiser down the 4-Lane Boulevards to the Ring-Road Toll Exits!',
    'South Yard Dig: Dig Dirt (138,165) -> Steal Blacktop GT Coupe (150,170) -> Race South to South Ring-Road Interstate (149,297)!',
  ],
  accentColor: '#facc15',
  description:
    'A massive 300×300 metropolis with a central super-prison, grid boulevards, drivable cars, and a giant 8-lane Outer Ring Road highway encircling the entire city.',
  customStartMoney: 50,
  customStartHour: 8,
  customStartItems: ['energy_drink', 'lockpick', 'plastic_spoon'],
  customPlayerMaxHp: 115,
};
