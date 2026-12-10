import { MapDefinition, TileType } from '../types/game';

const FROSTSPIRE_CHAR_MAP: Record<string, TileType> = {
  '.': 'floor_snow',
  _: 'floor_concrete',
  w: 'floor_wood',
  c: 'floor_cell',
  m: 'floor_marble',
  p: 'floor_carpet',
  F: 'wall_fence',
  '#': 'wall_brick',
  M: 'wall_metal',
  '=': 'floor_road',
  X: 'wall_weak',
};

// Exact 77x83 architecture from attached custom prison JSON, upgraded into Frostspire Citadel
const RAW_ROWS = [
  '.............................................................................', // 00
  '................................FFFFFFFFFFFFF................................', // 01
  '.............................FFFwwwwwwwwwwwwwFFF.............................', // 02
  '............................FwwwwwwwwwwwwwwwwwwwF............................', // 03
  '...........................FwwwwwwwwwwwwwwwwwwwwwF...........................', // 04
  '...........................FwwwwwwwwwwwwwwwwwwwwwF...........................', // 05
  '..........................FwwwwwwwwwwwwwwwwwwwwwwwF..........................', // 06
  '..........................FwwwwwwwwwwwwwwwwwwwwwwwF..........................', // 07
  '..........................FwwwwwwwwwwwwwwwwwwwwwwwF..........................', // 08
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 09
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 10
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 11
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 12
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 13
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 14
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 15
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 16
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 17
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 18
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 19
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 20
  '.........................FwwwwwwwwwwwwwwwwwwwwwwwwwF.........................', // 21
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 22
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 23
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 24
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 25
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 26
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 27
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 28
  '........................FwwwwwwwwwwwwwwwwwwwwwwwwwwwF........................', // 29
  '.......................FFFF__FFFFFFFFFFFFFFFFFFF__FFFF.......................', // 30
  '....................FFF...............................FFF....................', // 31
  '...................F.....................................F...................', // 32
  '..................F.......................................F..................', // 33
  '.................F.........................................F.................', // 34
  '.................F..........#####################..........F.................', // 35
  '.................F..........#ccc#ccc#ccc#ccc#ccc#..........F.................', // 36
  '................F.....#######ccc#ccc#ccc#ccc#ccc#######.....F................', // 37
  '................F.....#ppppp#ccc#ccc#ccc#ccc#ccc#ppppp#.....F................', // 38
  '................F.....#ppppp##c###c###c###c###c##ppppp#.....F................', // 39
  '................F.....#pppppppcpppcpppcpppcpppcppppppp#.....F................', // 40
  '................F.....#ppppppcccccccccccccccccccccpppppp#.....F................', // 41
  '................F.....#pppppcccccccccccccccccccccppppp#.....F................', // 42
  '................F.....#pppppcccccccccccccccccccccppppp#.....F................', // 43
  '................F.....#pppppcccccccccccccccccccccppppp#.....F................', // 44
  '................F.....#ppppppcccccccccccccccccccpppppp#.....F................', // 45
  '................F.....#ppppppppcccccccccccccccpppppppp#.....F................', // 46
  '................F.....###__###ppppcccccccccpppp###__###.....F................', // 47
  '................_F...........#ppppppppppppppppp#...........F_................', // 48
  '................_F...........###################...........F_................', // 49
  '................_F.........................................F_................', // 50
  '................__F.......................................F__................', // 51
  '................___F.....................................F___................', // 52
  '................____FFF...............................FFF____................', // 53
  '.......................FFFFFFFFFFFFFF__FFFFFFFFFFFFFFF.......................', // 54
  '....................................FwwF.....................................', // 55
  '....................................FwwF.....................................', // 56
  '....................................FwwF.....................................', // 57
  '....................................FwwF.....................................', // 58
  '....................................FwwF.....................................', // 59
  '....................................FwwF.....................................', // 60
  '....................................FwwF.....................................', // 61
  '....................................FwwF.....................................', // 62
  '....................................FwwF.....................................', // 63
  '....................................FwwF.....................................', // 64
  '....................................FwwF.....................................', // 65
  '...............................MMMMMFwwFMMMMM................................', // 66
  '...............................MmmmMFwwFMmmmM................................', // 67
  '...............................MmmmMFwwFMmmmM................................', // 68
  '...............................MmmmMFwwFMmmmM................................', // 69
  '...............................MMmMMFwwFMMmMM................................', // 70
  '..............................MwwwwwwwwwwwwwwM...............................', // 71
  '..............................MwwwwwwwwwwwwwwM...............................', // 72
  '..............................MwwwwwwwwwwwwwwM...............................', // 73
  '..............................MwwwwwwwwwwwwwwM...............................', // 74
  '..............................MwwwwwwwwwwwwwwM...............................', // 75
  '..............................MwwwwwwwwwwwwwwM...............................', // 76
  '..............................MwwwwwwwwwwwwwwM...............................', // 77
  '..............................MwwwwwwwwwwwwwwM...............................', // 78
  '..............................MMMMMMMMMMMMMMMM...............................', // 79
  '.............................................................................', // 80
  '.............................................................................', // 81
  '.............................................................................', // 82
];

function buildFrostspireGrid(): TileType[][] {
  const grid: TileType[][] = RAW_ROWS.map((row) =>
    Array.from(row).map((ch) => FROSTSPIRE_CHAR_MAP[ch] ?? 'floor_snow')
  );

  // Upgrade 1: Bridge Outpost Shack around original lone snow toilet (40,55) + escape vent
  grid[54][40] = 'wall_brick';
  grid[54][41] = 'wall_brick';
  grid[54][42] = 'wall_brick';
  grid[54][43] = 'wall_brick';
  grid[55][39] = 'wall_brick';
  grid[55][40] = 'floor_wood';
  grid[55][41] = 'floor_wood';
  grid[55][42] = 'floor_wood';
  grid[55][43] = 'wall_brick';
  grid[56][39] = 'wall_brick';
  grid[56][40] = 'floor_wood';
  grid[56][41] = 'floor_wood';
  grid[56][42] = 'floor_wood';
  grid[56][43] = 'wall_brick';
  grid[57][39] = 'floor_wood'; // Outpost unlocked door at (39,57)
  grid[57][40] = 'floor_wood';
  grid[57][41] = 'floor_wood';
  grid[57][42] = 'floor_wood';
  grid[57][43] = 'wall_brick';
  grid[58][39] = 'wall_brick';
  grid[58][40] = 'wall_brick';
  grid[58][41] = 'wall_brick';
  grid[58][42] = 'wall_brick';
  grid[58][43] = 'wall_brick';

  // Upgrade 2: South Chalice East Exit Door (45,73) + Weak Wall breach (45,76) + Alpine Snow Highway to Freedom Exit (51,70)
  grid[73][45] = 'floor_wood'; // Cyan Exit Door (45,73)
  grid[76][45] = 'wall_weak'; // Breachable wall at (45,76)

  for (let ty = 72; ty <= 76; ty++) {
    for (let tx = 46; tx <= 57; tx++) {
      grid[ty][tx] = 'floor_road';
    }
  }
  for (let ty = 70; ty <= 71; ty++) {
    for (let tx = 50; tx <= 52; tx++) {
      grid[ty][tx] = 'floor_road';
    }
  }

  return grid;
}

export const FROSTSPIRE_MAP: MapDefinition = {
  id: 'frostspire',
  name: 'Frostspire Citadel',
  subtitle: 'Diamond & Chalice Alpine Fortress',
  difficulty: 'Hard',
  category: 'facility',
  theme: 'frostspire',
  environmentSpeed: 0,
  width: 77,
  height: 83,
  spawnTx: 34,
  spawnTy: 37,
  tiles: buildFrostspireGrid(),
  doors: [
    // Original 5 Cell Doors
    { id: 'fs_d_c1', tx: 30, ty: 39, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_c2', tx: 34, ty: 39, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_c3', tx: 38, ty: 39, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_c4', tx: 42, ty: 39, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_c5', tx: 46, ty: 39, orientation: 'h', lockColor: 'none' },
    // Lounge Side Doors
    { id: 'fs_d_lw1', tx: 25, ty: 47, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_lw2', tx: 26, ty: 47, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_le1', tx: 50, ty: 47, orientation: 'h', lockColor: 'none' },
    { id: 'fs_d_le2', tx: 51, ty: 47, orientation: 'h', lockColor: 'none' },
    // Twin Red Upper Chalet Doors
    { id: 'fs_d_n1', tx: 27, ty: 30, orientation: 'h', lockColor: 'red' },
    { id: 'fs_d_n2', tx: 28, ty: 30, orientation: 'h', lockColor: 'red' },
    { id: 'fs_d_n3', tx: 48, ty: 30, orientation: 'h', lockColor: 'red' },
    { id: 'fs_d_n4', tx: 49, ty: 30, orientation: 'h', lockColor: 'red' },
    // Twin Cyan Bridge Doors
    { id: 'fs_d_b1', tx: 37, ty: 54, orientation: 'h', lockColor: 'cyan' },
    { id: 'fs_d_b2', tx: 38, ty: 54, orientation: 'h', lockColor: 'cyan' },
    // Bridge Outpost Door
    { id: 'fs_d_outpost', tx: 39, ty: 57, orientation: 'v', lockColor: 'none' },
    // Twin Steel Armory Vault Doors
    { id: 'fs_d_vw', tx: 33, ty: 70, orientation: 'h', lockColor: 'red' },
    { id: 'fs_d_ve', tx: 42, ty: 70, orientation: 'h', lockColor: 'red' },
    // Upgraded South Chalice Highway Exit Gate
    { id: 'fs_d_exit', tx: 45, ty: 73, orientation: 'v', lockColor: 'cyan', isExit: true },
  ],
  props: [
    // Original 5 Cells (upgraded varied loot so every route is smooth)
    { id: 'fs_bed_1', type: 'bed', tx: 29, ty: 36 },
    { id: 'fs_toi_1', type: 'toilet', tx: 31, ty: 36 },
    { id: 'fs_dsk_1', type: 'desk', tx: 29, ty: 38, loot: ['plastic_spoon', 'duct_tape', 'metal_file'] },

    { id: 'fs_bed_2', type: 'bed', tx: 33, ty: 36 },
    { id: 'fs_toi_2', type: 'toilet', tx: 35, ty: 36 },
    { id: 'fs_dsk_2', type: 'desk', tx: 33, ty: 38, loot: ['soap', 'sock', 'timber'] },

    { id: 'fs_bed_3', type: 'bed', tx: 37, ty: 36 },
    { id: 'fs_toi_3', type: 'toilet', tx: 39, ty: 36 },
    { id: 'fs_dsk_3', type: 'desk', tx: 37, ty: 38, loot: ['screwdriver', 'sheet_metal', 'battery_cell'] },

    { id: 'fs_bed_4', type: 'bed', tx: 41, ty: 36 },
    { id: 'fs_toi_4', type: 'toilet', tx: 43, ty: 36 },
    { id: 'fs_dsk_4', type: 'desk', tx: 41, ty: 38, loot: ['wire_coil', 'crowbar', 'energy_drink'] },

    { id: 'fs_bed_5', type: 'bed', tx: 45, ty: 36 },
    { id: 'fs_toi_5', type: 'toilet', tx: 47, ty: 36 },
    { id: 'fs_dsk_5', type: 'desk', tx: 45, ty: 38, loot: ['yellow_key', 'lockpick', 'charcoal_powder'] },

    // Cellblock Lounges (West & East Wings)
    { id: 'fs_note_lounge', type: 'secret_note', tx: 24, ty: 41, noteId: 'note_frostspire_2', label: 'Frostspire Blueprint Note' },
    { id: 'fs_work_lounge', type: 'work_station', tx: 24, ty: 45, label: 'Lounge Craft Bench' },
    { id: 'fs_vend_lounge', type: 'vending_machine', tx: 52, ty: 41, label: 'Alpine Cocoa Machine' },
    { id: 'fs_book_lounge', type: 'bookshelf', tx: 52, ty: 45, label: 'Citadel Library Shelf' },
    { id: 'fs_gym_lounge', type: 'gym_bench', tx: 38, ty: 45, label: 'Central Press Bench' },

    // North Diamond Chalet (upgraded from empty shell into full Citadel Atrium)
    { id: 'fs_crate_apex_w', type: 'crate', tx: 35, ty: 3, loot: ['yellow_key', 'cyan_key', 'grappling_hook', 'plated_jacket'], label: 'Apex Vault West' },
    { id: 'fs_note_apex', type: 'secret_note', tx: 38, ty: 4, noteId: 'note_frostspire_1', label: 'Warden Citadel Ledger' },
    { id: 'fs_crate_apex_e', type: 'crate', tx: 41, ty: 3, loot: ['red_keycard', 'master_lockpick', 'medkit', 'adrenaline_shot'], label: 'Apex Vault East' },
    { id: 'fs_med_north', type: 'medical_bed', tx: 29, ty: 5, label: 'Chalet Infirmary Bed' },
    { id: 'fs_gen_north', type: 'generator', tx: 29, ty: 8, label: 'Citadel Main Dynamo' },
    { id: 'fs_console_north', type: 'security_console', tx: 47, ty: 8, label: 'Alpine Surveillance Hub' },
    { id: 'fs_cam_nw', type: 'camera', tx: 34, ty: 11, cameraAngle: Math.PI * 0.5 },
    { id: 'fs_cam_ne', type: 'camera', tx: 42, ty: 11, cameraAngle: Math.PI * 0.5 },
    { id: 'fs_book_n1', type: 'bookshelf', tx: 28, ty: 15 },
    { id: 'fs_book_n2', type: 'bookshelf', tx: 30, ty: 15 },
    { id: 'fs_desk_chalet', type: 'desk', tx: 38, ty: 14, loot: ['crowbar', 'wire_cutters', 'emp_device', 'energy_drink'], label: 'Atrium Quartermaster Desk' },
    { id: 'fs_gym_n1', type: 'gym_bench', tx: 46, ty: 15 },
    { id: 'fs_gym_n2', type: 'gym_bench', tx: 48, ty: 15 },
    { id: 'fs_vend_north', type: 'vending_machine', tx: 38, ty: 20, label: 'Chalet Ration Dispenser' },
    { id: 'fs_table_nw', type: 'table', tx: 35, ty: 23 },
    { id: 'fs_table_ne', type: 'table', tx: 41, ty: 23 },
    { id: 'fs_work_nw', type: 'work_station', tx: 29, ty: 24, label: 'Timber Woodshop' },
    { id: 'fs_work_ne', type: 'work_station', tx: 47, ty: 24, label: 'Metal Forge Bench' },

    // Bridge Outpost Shack (preserving the iconic snow toilet at 40,55 + Vent bypass!)
    { id: 'fs_toilet_bridge', type: 'toilet', tx: 40, ty: 55, label: 'Snow Bridge Outpost Toilet' },
    { id: 'fs_vent_outpost', type: 'vent', tx: 42, ty: 56, ventTargetTx: 42, ventTargetTy: 74, label: 'Sub-Glacier Vent Shaft' },

    // Twin Steel Armory Vaults (preserving exact crates & detectors)
    { id: 'fs_crate_vw1', type: 'crate', tx: 32, ty: 67, loot: ['red_keycard', 'pickaxe', 'medkit'] },
    { id: 'fs_crate_vw2', type: 'crate', tx: 34, ty: 67, loot: ['wire_cutters', 'crowbar', 'emp_device'] },
    { id: 'fs_det_vw', type: 'detector', tx: 33, ty: 69 },

    { id: 'fs_crate_ve1', type: 'crate', tx: 41, ty: 67, loot: ['red_keycard', 'pickaxe', 'medkit'] },
    { id: 'fs_crate_ve2', type: 'crate', tx: 43, ty: 67, loot: ['wire_cutters', 'crowbar', 'emp_device'] },
    { id: 'fs_det_ve', type: 'detector', tx: 42, ty: 69 },

    // South Chalice Supplies & Vent Return
    { id: 'fs_vent_south', type: 'vent', tx: 42, ty: 74, ventTargetTx: 42, ventTargetTy: 56, label: 'Bridge Outpost Shaft' },
    { id: 'fs_crate_south_w', type: 'crate', tx: 32, ty: 73, loot: ['green_key', 'smoke_bomb', 'stun_taser', 'energy_drink'], label: 'South Chalice Locker' },
    { id: 'fs_crate_south_e', type: 'crate', tx: 43, ty: 77, loot: ['sturdy_shovel', 'wire_cutters', 'medkit'], label: 'Alpine Getaway Kit' },

    // Escape Zones
    { id: 'fs_escape_main', type: 'escape_zone', tx: 51, ty: 70, label: 'Freedom Exit' },
    { id: 'fs_escape_highway', type: 'escape_zone', tx: 56, ty: 74, label: 'Alpine Highway Escape' },
  ],
  vehicles: [
    {
      id: 'veh_frost_cruiser',
      kind: 'cruiser',
      label: 'Alpine Patrol Cruiser',
      tx: 48,
      ty: 73,
      color: '#1e293b',
      angle: 0,
      locked: false,
    },
    {
      id: 'veh_frost_coupe',
      kind: 'sports',
      label: 'Warden’s Snow Coupé',
      tx: 53,
      ty: 74,
      color: '#38bdf8',
      angle: 0,
      locked: true,
      keyColor: 'yellow',
    },
  ],
  npcs: [
    {
      id: 'fs_buddy_1',
      name: 'Frosty Jack',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 30, ty: 37 }, { tx: 27, ty: 42 }, { tx: 32, ty: 44 }],
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
      hairColor: '#3b2412',
      speech: 'Heard the South Chalice east wall is weak right by the snow road.',
      tradeOffers: [
        { giveId: 'duct_tape', cost: 14 },
        { giveId: 'metal_file', cost: 18 },
        { giveId: 'lockpick', cost: 26 },
        { giveId: 'energy_drink', cost: 15 },
      ],
    },
    {
      id: 'fs_buddy_2',
      name: 'Tundra Pete',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 38, ty: 37 }, { tx: 36, ty: 43 }, { tx: 40, ty: 45 }],
      shirtColor: '#fb923c',
      skinColor: '#f1c27d',
      hairColor: '#78350f',
      speech: 'The toilet shack on the bridge hides a vent straight to the South Chalice!',
      tradeOffers: [
        { giveId: 'crowbar', cost: 34 },
        { giveId: 'wire_cutters', cost: 40 },
        { giveId: 'soap', cost: 12 },
        { giveId: 'medkit', cost: 28 },
      ],
    },
    {
      id: 'fs_buddy_3',
      name: 'Alpine Ray',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 42, ty: 37 }, { tx: 47, ty: 42 }, { tx: 44, ty: 45 }],
      shirtColor: '#ea580c',
      skinColor: '#d2996c',
      hairColor: '#1e293b',
      speech: 'North Chalet holds the apex red keycard if you can crack those Red Doors.',
      tradeOffers: [
        { giveId: 'pickaxe', cost: 38 },
        { giveId: 'smoke_bomb', cost: 28 },
        { giveId: 'adrenaline_shot', cost: 35 },
      ],
    },
    {
      id: 'fs_buddy_4',
      name: 'Sledder Max',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 46, ty: 37 }, { tx: 49, ty: 44 }, { tx: 42, ty: 42 }],
      shirtColor: '#f59e0b',
      skinColor: '#e0ac69',
      hairColor: '#451a03',
      speech: 'Word is two patrol cars are parked outside the South Chalice gate.',
      tradeOffers: [
        { giveId: 'sturdy_shovel', cost: 32 },
        { giveId: 'brass_knuckles', cost: 30 },
        { giveId: 'contraband_pouch', cost: 26 },
      ],
    },
    {
      id: 'fs_officer_lounge',
      name: 'Officer Kael',
      role: 'guard',
      hp: 95,
      maxHp: 95,
      speed: 105,
      waypoints: [{ tx: 27, ty: 44 }, { tx: 49, ty: 44 }, { tx: 38, ty: 50 }],
      dropKey: 'yellow',
      shirtColor: '#2563eb',
      skinColor: '#f1c27d',
      hairColor: '#1e293b',
      hatColor: '#1e3a8a',
      speech: 'Stay inside the diamond perimeter, inmate.',
    },
    {
      id: 'fs_officer_north',
      name: 'Chalet Sentinel',
      role: 'guard',
      hp: 105,
      maxHp: 105,
      speed: 106,
      waypoints: [{ tx: 29, ty: 12 }, { tx: 47, ty: 12 }, { tx: 47, ty: 26 }, { tx: 29, ty: 26 }],
      dropKey: 'cyan',
      shirtColor: '#1d4ed8',
      skinColor: '#e0ac69',
      hairColor: '#0f172a',
      hatColor: '#1e3a8a',
      speech: 'The North Chalet apex is strictly off-limits!',
    },
    {
      id: 'fs_officer_bridge',
      name: 'Bridge Watchman',
      role: 'guard',
      hp: 95,
      maxHp: 95,
      speed: 104,
      waypoints: [{ tx: 37, ty: 51 }, { tx: 38, ty: 63 }, { tx: 37, ty: 57 }],
      shirtColor: '#2563eb',
      skinColor: '#d2996c',
      hairColor: '#3b2412',
      hatColor: '#1e3a8a',
      speech: 'Keep moving across the snow bridge.',
    },
    {
      id: 'fs_warden_w',
      name: 'Warden Stone',
      role: 'warden',
      hp: 155,
      maxHp: 155,
      speed: 112,
      waypoints: [{ tx: 32, ty: 74 }, { tx: 43, ty: 74 }, { tx: 38, ty: 77 }],
      dropKey: 'red',
      shirtColor: '#7f1d1d',
      skinColor: '#eab676',
      hairColor: '#451a03',
      hatColor: '#facc15',
      speech: 'Nobody breaches the Frostspire Chalice on my watch!',
    },
    {
      id: 'fs_enforcer_s',
      name: 'Vault Enforcer',
      role: 'guard',
      hp: 110,
      maxHp: 110,
      speed: 108,
      waypoints: [{ tx: 32, ty: 77 }, { tx: 43, ty: 77 }, { tx: 37, ty: 72 }],
      dropKey: 'cyan',
      shirtColor: '#1e40af',
      skinColor: '#f1c27d',
      hairColor: '#1e293b',
      hatColor: '#0f172a',
      speech: 'Twin Steel Vaults are wired tight. Step away!',
    },
  ],
  schedule: [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Courtyard Roll Call', targetAreaName: 'Cell Lounge', targetTx: 38, targetTy: 44 },
    { startHour: 8, endHour: 11, phase: 'WORK_TIME', label: 'Workshop & Forge', targetAreaName: 'West Lounge', targetTx: 26, targetTy: 45 },
    { startHour: 11, endHour: 15, phase: 'EXERCISE', label: 'Snow Yard Drill', targetAreaName: 'South Yard', targetTx: 38, targetTy: 51 },
    { startHour: 15, endHour: 20, phase: 'FREE_TIME', label: 'Citadel Free Roam', targetAreaName: 'Cell Lounge', targetTx: 38, targetTy: 42 },
    { startHour: 20, endHour: 22, phase: 'DINNER', label: 'Evening Mess', targetAreaName: 'East Lounge', targetTx: 50, targetTy: 42 },
    { startHour: 22, endHour: 24, phase: 'LIGHTS_OUT', label: 'Alpine Curfew', targetAreaName: 'Your Cell', targetTx: 34, targetTy: 37 },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Alpine Curfew', targetAreaName: 'Your Cell', targetTx: 34, targetTy: 37 },
  ],
  escapeObjective:
    'Escape the symmetric diamond-to-chalice Frostspire Citadel via the North Apex, Snow Bridge Outpost Vent, or South Chalice Highway!',
  escapeRoutes: [
    'Snow Bridge Vent: Snip/unlock Cyan Bridge (37,54), enter Outpost Shack (39,57), pry Vent (42,56) -> South Chalice -> Escape!',
    'South Chalice Breach & Escape Cars: Chip Weak Wall (45,76) or unlock Cyan Gate (45,73) -> hijack Cruiser/Coupe to Freedom Exit (51,70)',
    'Perimeter Wire Cut: Grab Wire Cutters in Vaults/Desks & snip diamond fence segments to hike across the snowfield',
  ],
  accentColor: '#7dd3fc',
  description:
    'A monumental 77×83 diamond-and-chalice alpine fortress upgraded from community architecture—featuring twin steel vaults, an inhabited North Chalet, a snow-bridge vent outpost, and parked getaway cruisers!',
  customStartMoney: 25,
  customStartHour: 7,
};
