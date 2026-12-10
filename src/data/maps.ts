import { MapDefinition, MapId, ScheduleSlot, TileType, TutorialStep } from '../types/game';
import { LABYRINTH_128_MAP } from './maze128';
import { MICRO_VAULT_MAP, NANO_CELL_MAP, TRUMAN_TOWN_MAP } from './specialMaps';
import { METRO_CITY_300_MAP } from './city300';
import { FROSTSPIRE_MAP } from './frostspireMap';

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
  b: 'floor_bone',
  u: 'floor_soul',
  n: 'floor_snow',
  i: 'floor_ice',
  p: 'floor_space',
  a: 'floor_sandstone',
  l: 'floor_lava',
  k: 'floor_sky',
  D: 'floor_abyss',
  '*': 'floor_starfield',
  q: 'floor_marble',
  e: 'floor_neon',
  z: 'floor_alien',
  j: 'floor_jungle',
  h: 'floor_void_storm',
  t: 'floor_skyline',
  v: 'floor_nebula',
  R: 'floor_brimstone',
  '@': 'floor_magma_rift',
  '%': 'floor_sludge',
  '^': 'floor_chrono',
  '#': 'wall_brick',
  S: 'wall_stone',
  M: 'wall_metal',
  W: 'wall_wood',
  F: 'wall_fence',
  B: 'wall_bars',
  O: 'wall_bone',
  K: 'wall_skull',
  A: 'wall_sandstone',
  I: 'wall_ice',
  V: 'wall_obsidian',
  L: 'wall_laser',
  G: 'wall_gothic',
  N: 'wall_neon',
  J: 'wall_bamboo',
  C: 'wall_gold',
  Q: 'wall_marble',
  Z: 'wall_bio',
  H: 'wall_hellstone',
  U: 'wall_sewer',
  P: 'wall_chrono',
  X: 'wall_weak',
  d: 'dirt_diggable',
};

function parseGrid(rows: string[]): TileType[][] {
  const width = Math.max(...rows.map((r) => r.length));
  return rows.map((row) => {
    const padded = row.padEnd(width, ' ');
    return Array.from(padded).map((ch) => CHAR_TO_TILE[ch] ?? 'floor_concrete');
  });
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'tut_move',
    title: '1. Leave Cell & Roll Call',
    instruction: 'Walk through your cell door (4,6) to the glowing Roll Call pad in the yard.',
    hint: 'Use WASD / Arrows (or mobile joystick). Unlocked doors swing open automatically!',
    checkType: 'move',
    targetTx: 12,
    targetTy: 7,
  },
  {
    id: 'tut_search',
    title: '2. Scavenge Desks & Notes',
    instruction: 'Search the Desk in your cell or Supply Room for tools, parts & Secret Notes.',
    hint: 'Stand next to a brown Desk or glowing Note and press E (or tap USE).',
    checkType: 'search',
  },
  {
    id: 'tut_craft',
    title: '3. Craft Gear',
    instruction: 'Press C (or tap CRAFT) and craft a Soap-in-Sock, Lockpick, or Sturdy Shovel.',
    hint: 'Desks in your cell & the north-east supply room hold Sock, Soap, Timber, Metal & Tape.',
    checkType: 'craft',
  },
  {
    id: 'tut_dig',
    title: '4. Dig 3 Times!',
    instruction: 'Stand next to the soft brown dirt block at (17, 9) and press F / DIG 3 times!',
    hint: 'Watch the pit deepen 1/3 -> 2/3 -> 3/3 until the tunnel opens!',
    checkType: 'dig3',
    targetTx: 17,
    targetTy: 9,
  },
  {
    id: 'tut_key',
    title: '5. Unlock the Exit Gate',
    instruction: 'Grab the Yellow Key from the East Guard Desk (23,2) or knock out Officer Miller, then unlock the South Gate!',
    hint: 'Walk up to the Yellow Exit Door at (12, 13) and press E / USE to unlock it.',
    checkType: 'unlock_door',
  },
  {
    id: 'tut_escape',
    title: '6. Make Your Escape!',
    instruction: 'Step onto the glowing Green EXIT pad outside for your escape cutscene!',
    hint: 'Walk through the unlocked South Gate onto (12, 14).',
    checkType: 'escape',
  },
];

const STANDARD_SCHEDULE: ScheduleSlot[] = [
  { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Morning Roll Call', targetAreaName: 'Roll Call Yard', targetTx: 14, targetTy: 11 },
  { startHour: 8, endHour: 10, phase: 'BREAKFAST', label: 'Breakfast Chow', targetAreaName: 'Mess Hall', targetTx: 24, targetTy: 4 },
  { startHour: 10, endHour: 13, phase: 'WORK_TIME', label: 'Workshop Shift', targetAreaName: 'Workshop', targetTx: 14, targetTy: 17 },
  { startHour: 13, endHour: 16, phase: 'EXERCISE', label: 'Yard Exercise', targetAreaName: 'Gym / Yard', targetTx: 5, targetTy: 17 },
  { startHour: 16, endHour: 18, phase: 'FREE_TIME', label: 'Free Time', targetAreaName: 'Cell Block', targetTx: 7, targetTy: 8 },
  { startHour: 18, endHour: 20, phase: 'DINNER', label: 'Evening Meal', targetAreaName: 'Mess Hall', targetTx: 24, targetTy: 4 },
  { startHour: 20, endHour: 22, phase: 'FREE_TIME', label: 'Evening Roll Call', targetAreaName: 'Roll Call Yard', targetTx: 14, targetTy: 11 },
  { startHour: 22, endHour: 24, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: 4, targetTy: 4 },
  { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: 4, targetTy: 4 },
];

// 1. TUTORIAL WING (26 x 16)
const tutorialGrid = parseGrid([
  'gggggggggggggggggggggggggg', // 0
  'g########################g', // 1
  'g#cccccc#........#......#g', // 2
  'g#cccccc#..yyyy..#......#g', // 3
  'g#cccccc...yyyy..#......#g', // 4
  'g#cccccc#..yyyy..#......#g', // 5
  'g###.####..yyyy..####.###g', // 6  <- cell door (4,6) & east room door (21,6)
  'g#.........yyyy..#......#g', // 7
  'g#.........yyyy..#......#g', // 8
  'g#......#........d......#g', // 9  <- diggable dirt wall at (17,9)
  'g#......#........#......#g', // 10
  'g#......#####.####......#g', // 11
  'g#......................#g', // 12
  'g###########.############g', // 13 <- exit gate at (12,13)
  'gggggggggggggggggggggggggg', // 14
  'gggggggggggggggggggggggggg', // 15
]);

// 2. CENTER PERKS 2.0 (36 x 23)
const prisonGrid = parseGrid([
  'gggggggggggggggggggggggggggggggggggg', // 0  <- outside north fence (F on row 1)
  'gFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFg', // 1  <- cuttable fence!
  'g#cccccc#cccccc#..........#.......#g', // 2
  'g#cccccc#cccccc#..rrrrrr..#.......#g', // 3
  'g#cccccc#cccccc#..rrrrrr..........#g', // 4
  'g#cccccc#cccccc#..rrrrrr..#.......#g', // 5
  'g###.######.####..........####.####g', // 6
  'g#........................#.......#g', // 7
  'g#........................#.......#g', // 8
  'g#...yyyyyyyyyyyy.........#.......#g', // 9
  'g#...yyyyyyyyyyyy...###.###.......#g', // 10
  'g#...yyyyyyyyyyyy...#.....#.......#g', // 11
  'g#...yyyyyyyyyyyy...#.....#.......#g', // 12
  'g#...yyyyyyyyyyyy.........#.......#g', // 13
  'g#..................#.....#.......#g', // 14
  'g####.###############.....####.####g', // 15
  'g#........#..........#............#g', // 16
  'g#........#..........#............#g', // 17
  'g#........#.......................#g', // 18
  'g#...................#............#g', // 19
  'g#####d##################.#########g', // 20 -> dig at (6,20), exit at (25,20)
  'gggggggggggggggggggggggggggggggggggg', // 21
  'gggggggggggggggggggggggggggggggggggg', // 22
]);

// 3. COUGAR CREEK EXPRESS (40 x 9)
const trainGrid = parseGrid([
  'ssssssssssssssssssssssssssssssssssssssss', // 0
  'sMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMs', // 1
  'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMs', // 2
  'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMs', // 3
  'sMcccccc.mmmmmmm.rrrrrrr.mmmmmmm.mmmmmMs', // 4 <- Doors at (8,4), (16,4), (24,4), (32,4)
  'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMs', // 5
  'sMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMs', // 6
  'ssssssssssssssssssssssssssssssssssssssss', // 7
  'ssssssssssssssssssssssssssssssssssssssss', // 8
]);

// 4. H.M.S. ORCA (40 x 12)
const boatGrid = parseGrid([
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 0
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 1
  '~~~~MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~~', // 2
  '~~~MwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrM~~~', // 3
  '~~Mwwwwwwwww.wwwwwwww.wwwwwwww.rrrrrrM~~', // 4 <- doors at (12,4), (21,4), (30,4)
  '~~MwwcccccwwMwwmmmmwwMwwrrrrwwMrrrrrrM~~', // 5
  '~~MwwcccccwwMwwmmmmwwMwwrrrrwwMrrrrrrM~~', // 6
  '~~MwwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrrM~~', // 7
  '~~~MwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrM~~~', // 8
  '~~~~MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~~', // 9
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 10
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 11
]);

// 5. IRONCLAD CONVOY BUS (40 x 9)
const busGrid = parseGrid([
  '========================================', // 0
  '========================================', // 1
  '===MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM===', // 2
  '==MccccccMmmmmmmmmmmMrrrrrrrrMmmmmmmmM==', // 3
  '==Mcccccc.mmmmmmmmmm.rrrrrrrr.mmmmmmmM==', // 4 <- doors at (9,4), (20,4), (29,4)
  '==MccccccMmmmmmmmmmmMrrrrrrrrMmmmmmmmM==', // 5
  '===MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM===', // 6
  '========================================', // 7
  '========================================', // 8
]);

// 6. H.M.S. ZEPHYR AIRSHIP (40 x 11)
const airshipGrid = parseGrid([
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', // 0
  'kkkkMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMkkkk', // 1
  'kkkMwwwwwwwMwwwwwwwwMrrrrrrrrMwwwwwMkkkk', // 2
  'kkMwwwwwwwwMwwwwwwwwMrrrrrrrrMwwwwwwMkkk', // 3
  'kkMwwcccccw.wwwwwwww.rrrrrrrr.wwwwwwMkkk', // 4 <- doors at (11,4), (20,4), (29,4)
  'kkMwwcccccwMwwwwwwwwMrrrrrrrrMwwwwwwMkkk', // 5
  'kkkMwwwwwwwMwwwwwwwwMrrrrrrrrMwwwwwMkkkk', // 6
  'kkkkMMMMMMMMMMMMMMFFMMMMMMMMMMMMMMMMkkkk', // 7 <- cuttable fence F at (18..19,7)
  'kkkkkkkkkkkkkkkkkwwwwkkkkkkkkkkkkkkkkkkk', // 8 <- catwalk platform outside fence!
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', // 9
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', // 10
]);

// 7. K-19 ABYSS SUBMARINE (40 x 11)
const submarineGrid = parseGrid([
  'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD', // 0
  'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD', // 1
  'DDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDD', // 2
  'DMccccccMmmmmmmmMmmmmmmmMrrrrrrrrMmmmmmD', // 3 -> fix M on right: col 38 M, col 39 D
  'DMccccccMmmmmmmmMmmmmmmmMrrrrrrrrMmmmmMD', // 4
  'DMcccccc.mmmmmmm.mmmmmmm.rrrrrrrr.mmmmMD', // 5 <- doors at (8,5), (16,5), (24,5), (33,5)
  'DMccccccMmmmmmmmMmmmmmmmMrrrrrrrrMmmmmMD', // 6
  'DMccccccMmmmmmmmMmmmmmmmMrrrrrrrrMmmmmMD', // 7
  'DDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDD', // 8
  'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD', // 9
  'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD', // 10
]);
submarineGrid[3] = parseGrid(['DMccccccMmmmmmmmMmmmmmmmMrrrrrrrrMmmmmMD'])[0];

// 8. ORBITAL-9 SPACE STATION (38 x 16)
const spaceGrid = parseGrid([
  '**************************************', // 0
  '****LLLLLLLLLLLLLLLLLLLLLLLLLLLLLL****', // 1
  '***LppppppLppppppppppLrrrrrrrrrrrrL***', // 2
  '***LppccppLppppppppppLrrrrrrrrrrrrL***', // 3
  '***Lppccpp.pppppppppp.rrrrrrrrrrrrL***', // 4 <- doors (10,4) yellow, (21,4) cyan
  '***LppppppLppppppppppLrrrrrrrrrrrrL***', // 5
  '***LLLLL.LLLLLLLLLLLLLLLLL.LLLLLLLL***', // 6 <- doors (8,6) none, (26,6) green
  '***LppppppppppppppppLmmmmmmmmmmmmmL***', // 7
  '**pXppppppppppppppppLmmmmmmmmmmmmmL***', // 8 <- weak wall X at (3,8) -> EVA pad (2,8)!
  '***Lpppppppppppppppp.mmmmmmmmmmmmmL***', // 9 <- red door at (20,9)
  '***LppppppppppppppppLmmmmmmmmmmmmmL***', // 10
  '***LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL***', // 11
  '**************************************', // 12
  '**************************************', // 13
  '**************************************', // 14
  '**************************************', // 15
]);

// 9. PHARAOH'S VAULT PYRAMID (36 x 19)
const pyramidGrid = parseGrid([
  'ssssssssssssssssssssssssssssssssssss', // 0
  'sAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAs', // 1
  'sAccccccAaaaaaaaaaaAaaaaaaaaaaaaaaAs', // 2
  'sAccccccAaaaaaaaaaaAaaarrrrrrraaaaAs', // 3
  'sAcccccc.aaaaaaaaaa.aaarrrrrrraaaaAs', // 4 <- doors (8,4) none, (19,4) yellow
  'sAccccccAaaaaaaaaaaAaaarrrrrrraaaaAs', // 5
  'sAAAA.AAAAAAAA.AAAAAAAAAAAAAA.AAAAAs', // 6 <- doors (5,6) none, (14,6) cyan, (29,6) none
  'sAaaaaaaaaaaaaaaaaaaAaaaaaaaaaaaaaAs', // 7
  'sAaaaaaarrrrrraaaaaaAaaaaaaaaaaaaaAs', // 8
  'sAaaaaaarrrrrraaaaaa.aaaaaaaaaaaaaAs', // 9 <- door (20,9) green
  'sAaaaaaarrrrrraaaaaaAaaaaaaaaaaaaaAs', // 10
  'sAaaaaaaaaaaaaaaaaaaAaaaaaaaaaaaaaAs', // 11
  'sAAAAAAAAAAAA.AAAAAAAAAAAAA.AAAAAAAs', // 12 <- doors (13,12) none, (27,12) cyan
  'sAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaAs', // 13
  'sAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaAs', // 14
  'sAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaAs', // 15
  'sAAAAdAAAAAAAAAAAAAAAAAAA.AAAAAAAAAs', // 16 <- dig (5,16) oasis tunnel, red exit gate (25,16)
  'ssssgggsssssssssssssssssyyysssssssss', // 17 <- walkable oasis & courtyard exits!
  'ssssssssssssssssssssssssssssssssssss', // 18
]);

// 10. CALDERA LABS VOLCANO (38 x 18)
const volcanoGrid = parseGrid([
  'llllllllllllllllllllllllllllllllllllll', // 0
  'lVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVl', // 1
  'lVccccccVmmmmmmmmmmVmmmmmmmmmmmmmmmmVl', // 2
  'lVccccccVmmmmmmmmmmVmmmmmmmmmmmmmmmmVl', // 3
  'lVcccccc.mmmmmmmmmm.mmmmmmmmmmmmmmmmVl', // 4 <- doors (8,4) none, (19,4) yellow
  'lVccccccVmmmmmmmmmmVmmmmmmmmmmmmmmmmVl', // 5
  'lVVVV.VVVVVVVV.VVVVVVVVVVVVV.VVVVVVVVl', // 6 <- doors (5,6) none, (14,6) cyan, (28,6) green
  'lVmmmmmmmmmmmmmmmmmmVrrrrrrrrrrrrrrrVl', // 7
  'lVmmmmmmmmmmmmmmmmmmVrrrrrrrrrrrrrrrVl', // 8
  'lVmmmmmmmmmmmmmmmmmm.rrrrrrrrrrrrrrrVl', // 9 <- door (20,9) red
  'lVmmmmmmmmmmmmmmmmmmVrrrrrrrrrrrrrrrVl', // 10
  'lVVVVVVVVVV.VVVVVVVVVVVVVVVVVVVVVVVVVl', // 11 <- door (11,11) none
  'lVmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmVl', // 12
  'lVmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmVl', // 13
  'lVmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmVl', // 14
  'lVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV.VVVVVl', // 15 <- red exit gate (31,15)
  'llllllllllllllllllllllllllllllmmmlllll', // 16 <- helipad metal deck at cols 30..32!
  'llllllllllllllllllllllllllllllllllllll', // 17
]);

// 11. FROSTBITE GULAG SNOW (36 x 21)
const snowGrid = parseGrid([
  'nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn', // 0
  'nIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIFn', // 1
  'nIccccccIwwwwwwwwwwIiiiiiiiiiIwwwwIn', // 2
  'nIccccccIwwwwwwwwwwIiiiiiiiiiIwwwwIn', // 3
  'nIcccccc.wwwwwwwwww.iiiiiiiii.wwwwIn', // 4 <- doors (8,4) none, (19,4) yellow, (29,4) cyan
  'nIccccccIwwwwwwwwwwIiiiiiiiiiIwwwwIn', // 5
  'nIIII.IIIIIII.IIIIIIIIII.IIIIIIIIIIn', // 6 <- doors (5,6) none, (13,6) none, (24,6) green
  'nInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnFn', // 7 <- East fence F on col 34!
  'nInnnnnnWWWWWWWWWWWWnnnnnnnnnnnnnnFn', // 8
  'nInnnnnnWwwwwwwwwwwWnnnnnnnnnnnnnnFn', // 9
  'nInnnnnnWwwwwwwwwwwWnnnnnnnnnnnnnnFn', // 10
  'nInnnnnnWWWWWW.WWWWWnnnnnnnnnnnnnnFn', // 11 <- workshop door (14,11) none
  'nInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnFn', // 12
  'nInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnIn', // 13
  'nIIIIIIIIIIIIIIIIIIIIIIIII.IIIIIIIIn', // 14 <- guard yard door (26,14) cyan
  'nIwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwIn', // 15
  'nIwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwIn', // 16
  'nIwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwIn', // 17
  'nIIIIIIIdIIIIIIIIIIIIIIIII.IIIIIIIIn', // 18 <- dig at (8,18), red snowmobile exit (26,18)
  'nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn', // 19
  'nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn', // 20
]);

// 12. SANCELL (40 x 19)
const sancellGrid = parseGrid([
  '                                        ', // 0
  ' OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO ', // 1
  ' ObbbbbbObbbbbbbbOuuuuuuuuObbbbbbbbbbbO ', // 2
  ' ObbbbbbObbbbbbbbOuuuuuuuuObbbbbbbbbbbO ', // 3
  ' Obbbbbb.bbbbbbbb.uuuuuuuu.bbbbbbbbbbbO ', // 4
  ' ObbbbbbObbbbbbbbOuuuuuuuuObbbbbbbbbbbO ', // 5
  ' OOOOO.OOOOOOOOOOOOOO.OOOOOOOOOOOOOOOOO ', // 6 <- doors (6,6) none, (21,6) yellow
  ' ObbbbbbbbbbbbbbbbKbbbbbbbbKbbbbbbbbbbO ', // 7
  ' ObbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbO ', // 8
  ' ObbbbbbbbbbbbbbbbuuuuuuuubbbbbbbbbbbbO ', // 9
  ' ObbbbbbbbbbbbbbbbuuuuuuuubbbbbbbbbbbbO ', // 10
  ' ObbbbbbbbbbbbbbbbuuuuuuuubbbbbbbbbbbbO ', // 11
  ' OOOOOOOOOOOOOOOOOOOO.OOOOOOOOOOOOOOOOO ', // 12 <- sanctum door (21,12) cyan
  ' ObbbbbbObbbbbbbbOuuuuuuuuObbbbbbbbbbbO ', // 13
  ' Obbbbbb.bbbbbbbb.uuuuuuuu.bbbbbbbbbbbO ', // 14
  ' ObbbbbbObbbbbbbbOuuuuuuuuObbbbbbbbbbbO ', // 15
  ' OOOOOOOOOOOOOOOOOdOOOOOOOOOOOOOOOO.OOO ', // 16 <- dig (18,16), bone exit (35,16)
  ' bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb ', // 17
  '                                        ', // 18
]);

// 13. RAVENCREST ASYLUM (HAUNTED, 36 x 20)
const hauntedGrid = parseGrid([
  'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh', // 0
  'hGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGh', // 1
  'hGccccccGwwwwwwwwwwGrrrrrrrrrGmmmmGh', // 2
  'hGccccccGwwwwwwwwwwGrrrrrrrrrGmmmmGh', // 3
  'hGcccccc.wwwwwwwwww.rrrrrrrrr.mmmmGh', // 4 <- doors (8,4) none, (19,4) yellow, (29,4) cyan
  'hGccccccGwwwwwwwwwwGrrrrrrrrrGmmmmGh', // 5
  'hGGGG.GGGGGGG.GGGGGGGGGG.GGGGGGGGGGh', // 6 <- doors (5,6) none, (13,6) none, (24,6) green
  'hGwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwGh', // 7
  'hGwwwwwwGGGGGGwwwwwwwwwwGGGGGGwwwwGh', // 8
  'hGwwwwwwGrrrrGwwwwwwwwwwGrrrrGwwwwGh', // 9
  'hGwwwwww.rrrr.wwwwwwwwww.rrrr.wwwwGh', // 10 <- doors (8,10) none, (13,10) none, (24,10) cyan, (29,10) none
  'hGwwwwwwGGGGGGwwwwwwwwwwGGGGGGwwwwGh', // 11
  'hGwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwGh', // 12
  'hGGGGGGGGGGGGGGGGGG.GGGGGGGGGGGGGGGh', // 13 <- door (19,13) yellow
  'hGmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmGh', // 14
  'hGmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmGh', // 15
  'hGmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmGh', // 16
  'hGGdGGGGGGGGGGGGGGGGGGGGGG.GGGGGGGGh', // 17 <- dig (3,17), red gate (26,17)
  'hhgggghhhhhhhhhhhhhhhhhhhggghhhhhhhh', // 18
  'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh', // 19
]);

// 14. NEO-TOKYO GRID 88 (CYBER, 38 x 18)
const cyberGrid = parseGrid([
  'tttttttttttttttttmmmtttttttttttttttttt', // 0 <- hoverbike pad (17..19,0)
  'tNNNNNNNNNNNNNNNNFFFNNNNNNNNNNNNNNNNNt', // 1 <- cuttable fence F at (17..19,1)
  'tNeeeeeeNeeeeeeeeeeNmmmmmmmmmmmmmmmmNt', // 2
  'tNeeeeeeNeeeeeeeeeeNmmmmmmmmmmmmmmmmNt', // 3
  'tNeeeeee.eeeeeeeeee.mmmmmmmmmmmmmmmmNt', // 4 <- doors (8,4) none, (19,4) yellow
  'tNeeeeeeNeeeeeeeeeeNmmmmmmmmmmmmmmmmNt', // 5
  'tNNNN.NNNNNNN.NNNNNNNNNN.NNNNNNNNNNNNt', // 6 <- doors (5,6) none, (13,6) cyan, (24,6) green
  'tNeeeeeeeeeeeeeeeeNeeeeeeeeeeeeeeeeeNt', // 7
  'mXeeeeeeeeeeeeeeee.eeeeeeeeeeeeeeeeeNt', // 8 <- weak data-wall X at (1,8) -> pod (0,8); door (18,8) cyan
  'tNeeeeeeeeeeeeeeeeNeeeeeeeeeeeeeeeeeNt', // 9
  'tNNNNNNNNNNNN.NNNNNNNNNNNNNN.NNNNNNNNt', // 10 <- doors (13,10) none, (28,10) cyan
  'tNeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeNt', // 11
  'tNeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeNt', // 12
  'tNeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeNt', // 13
  'tNNNNNNNNNNNNNNNNNNNNNNNNNNNN.NNNNNNNt', // 14 <- red exit gate (29,14)
  'ttttttttttttttttttttttttttttmmmttttttt', // 15 <- helipad (28..30,15)
  'tttttttttttttttttttttttttttttttttttttt', // 16
  'tttttttttttttttttttttttttttttttttttttt', // 17
]);

// 15. CANOPY STOCKADE (JUNGLE, 36 x 19)
const jungleGrid = parseGrid([
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 0
  '~JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ~', // 1
  '~JccccccJwwwwwwwwwwJjjjjjjjjjJwwwwJ~', // 2
  '~JccccccJwwwwwwwwwwJjjjjjjjjjJwwwwJ~', // 3
  '~Jcccccc.wwwwwwwwww.jjjjjjjjj.wwwwJ~', // 4 <- doors (8,4) none, (19,4) yellow, (29,4) cyan
  '~JccccccJwwwwwwwwwwJjjjjjjjjjJwwwwJ~', // 5
  '~JJJJ.JJJJJJJ.JJJJJJJJJJ.JJJJJJJJJJ~', // 6 <- doors (5,6) none, (13,6) none, (24,6) green
  '~JjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJ~', // 7
  '~JjjjjjjjWWWWWWWWWWjjjjjjjjjjjjjjjJ~', // 8
  '~JjjjjjjjWwwwwwwwwWjjjjjjjjjjjjjjjJ~', // 9
  '~JjjjjjjjWwwwwwwwwWjjjjjjjjjjjjjjjJ~', // 10
  '~JjjjjjjjWWWW.WWWWWjjjjjjjjjjjjjjjJ~', // 11 <- door (13,11) none
  '~JjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJ~', // 12
  '~JJJJJJJJJJJJJJJJJJJJJJJJJ.JJJJJJJJ~', // 13 <- door (26,13) cyan
  '~JwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwJ~', // 14
  '~JwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwJ~', // 15
  '~JJJJJJFFFJJJJJJJJJJJJJJJJ.JJJJJJJJ~', // 16 <- fence F (7..9,16), red exit (26,16)
  '~~~~~~wwwww~~~~~~~~~~~~~~www~~~~~~~~', // 17 <- zipline & glider piers
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 18
]);

// 16. BELLAGIO VAULT (CASINO, 36 x 20)
const casinoGrid = parseGrid([
  '====================================', // 0
  '=CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC=', // 1
  '=CccccccCqqqqqqqqqqCrrrrrrrrrCmmmmC=', // 2
  '=CccccccCqqqqqqqqqqCrrrrrrrrrCmmmmC=', // 3
  '=Ccccccc.qqqqqqqqqq.rrrrrrrrr.mmmmC=', // 4 <- doors (8,4) none, (19,4) yellow, (29,4) cyan
  '=CccccccCqqqqqqqqqqCrrrrrrrrrCmmmmC=', // 5
  '=CCCC.CCCCCCC.CCCCCCCCCC.CCCCCCCCCC=', // 6 <- doors (5,6) none, (13,6) none, (24,6) green
  '=CqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqC=', // 7
  '=CqqqqqrrrrrrqqqqqqqqqqrrrrrrqqqqqC=', // 8
  '=CqqqqqrrrrrrqqqqqqqqqqrrrrrrqqqqqC=', // 9
  '=CqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqC=', // 10
  '=CCCCCCCCCCCCCC.CCCCCCCCCCCCCCCCCCC=', // 11 <- door (15,11) none
  '=CmmmmmmmmmmmmmmmmmmCrrrrrrrrrrrrrC=', // 12
  '=Cmmmmmmmmmmmmmmmmmm.rrrrrrrrrrrrrC=', // 13 <- door (20,13) cyan
  '=CmmmmmmmmmmmmmmmmmmCrrrrrrrrrrrrrC=', // 14
  '=CmmmmmmmmmmmmmmmmmmCrrrrrrrrrrrrrC=', // 15
  '=CCdCCCCCCCCCCCCCCCCCCCCCC.CCCCCCCC=', // 16 <- dig (3,16), red gate (26,16)
  '==ggg====================ggg========', // 17
  '====================================', // 18
  '====================================', // 19
]);

// 17. LOUVRE DETENTION WING (MUSEUM, 36 x 19)
const museumGrid = parseGrid([
  'tttttttttttttttttttttttttttttttttttt', // 0
  'tQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQt', // 1
  'tQccccccQqqqqqqqqqqQaaaaaaaaaQrrrrQt', // 2
  'tQccccccQqqqqqqqqqqQaaaaaaaaaQrrrrQt', // 3
  'tQcccccc.qqqqqqqqqq.aaaaaaaaa.rrrrQt', // 4 <- doors (8,4) none, (19,4) yellow, (29,4) cyan
  'tQccccccQqqqqqqqqqqQaaaaaaaaaQrrrrQt', // 5
  'tQQQQ.QQQQQQQ.QQQQQQQQQQ.QQQQQQQQQQt', // 6 <- doors (5,6) none, (13,6) none, (24,6) green
  'tQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqQt', // 7
  'tQqqqqqqaaaaaaaaaaqqqqqqrrrrrrrrrrFq', // 8 <- East fence F (34,8..10) -> skylight pad (35,9)
  'tQqqqqqqaaaaaaaaaaqqqqqqrrrrrrrrrrFq', // 9
  'tQqqqqqqaaaaaaaaaaqqqqqqrrrrrrrrrrFq', // 10
  'tQQQQQQQQQQQQQQQQ.QQQQQQQQQQQQQQQQQt', // 11 <- door (17,11) cyan
  'tQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqQt', // 12
  'tQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqQt', // 13
  'tQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqQt', // 14
  'tQQQQQQdQQQQQQQQQQQQQQQQQ.QQQQQQQQQt', // 15 <- dig (7,15), red gate (25,15)
  'ttttttgggtttttttttttttttqqqttttttttt', // 16
  'tttttttttttttttttttttttttttttttttttt', // 17
  'tttttttttttttttttttttttttttttttttttt', // 18
]);

// 18. TITAN-7 BIO-DOME (MOONBASE, 38 x 18)
const moonbaseGrid = parseGrid([
  'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv', // 0
  'vvvvZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZvvvv', // 1
  'vvvZccccccZzzzzzzzzzzZiiiiiiiiiiiiZvvv', // 2
  'vvvZccccccZzzzzzzzzzzZiiiiiiiiiiiiZvvv', // 3
  'vvvZcccccc.zzzzzzzzzz.iiiiiiiiiiiiZvvv', // 4 <- doors (10,4) none, (21,4) yellow
  'vvvZccccccZzzzzzzzzzzZiiiiiiiiiiiiZvvv', // 5
  'vvvZZZZZ.ZZZZZZZZZZZZZZZZ.ZZZZZZZZZvvv', // 6 <- doors (8,6) none, (25,6) cyan
  'vvvZzzzzzzzzzzzzzzzLppppppppppppppZvvv', // 7
  'vvpXzzzzzzzzzzzzzzzLppppppppppppppZvvv', // 8 <- weak dome wall X (3,8) -> saucer (2,8)
  'vvvZzzzzzzzzzzzzzzz.ppppppppppppppZvvv', // 9 <- door (19,9) green
  'vvvZzzzzzzzzzzzzzzzLppppppppppppppZvvv', // 10
  'vvvZZZZZZZZZZZZZZZZZZZZZZZ.ZZZZZZZZvvv', // 11 <- door (26,11) cyan
  'vvvZppppppppppppppppppppppppppppppZvvv', // 12
  'vvvZppppppppppppppppppppppppppppppZvvv', // 13
  'vvvZZZZZZZZZZZZZZZZZZZZZZZZZ.ZZZZZZvvv', // 14 <- red launch gate (28,14)
  'vvvvvvvvvvvvvvvvvvvvvvvvvvvpppvvvvvvvv', // 15 <- shuttle pad (27..29,15)
  'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv', // 16
  'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv', // 17
]);

export const MAPS: Record<MapId, MapDefinition> = {
  labyrinth_128: LABYRINTH_128_MAP,
  micro_vault: MICRO_VAULT_MAP,
  nano_cell: NANO_CELL_MAP,
  metro_city_300: METRO_CITY_300_MAP,
  truman_town: TRUMAN_TOWN_MAP,
  frostspire: FROSTSPIRE_MAP,
  cage_of_hell: {
    id: 'cage_of_hell',
    name: 'The Cage of Hell',
    subtitle: '10-Minute Multi-Layered Abyss (Zero Guards)',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'cage_of_hell',
    environmentSpeed: 100,
    width: 60,
    height: 96,
    spawnTx: 7,
    spawnTy: 5,
    tiles: parseGrid([
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@', // 0
      '@@@@HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH@@@@', // 1
      '@@@@HHHHHHHHHRRRRRRRRRRRRRRRRRRRRHHHHHHHHHHHHHHHHHHHHHRH@@@@', // 2
      '@@@@HcccccccHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 3
      '@@@@HcccccccHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 4
      '@@@@Hccccccc.RRRRRRRRRRRRRRRRRRRR.mmmmmmmmmmmmmmmmmmmHRH@@@@', // 5
      '@@@@HcccccccHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 6
      '@@@@HHHHHHHHHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 7
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 8
      '@@@@HHHHHHHHHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 9
      '@@@@HHmmmmmmHRRRRRRRRRRRRRRRRRRRRHmmmmmmmmmmmmmmmmmmmHRH@@@@', // 10
      '@@@@HHmmmmmmHRRRRRRRRRRRRRRRRRRRRHHHHHHHHHHHHHHHHHHHHHRH@@@@', // 11
      '@@@@HHmmmmmm.RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 12
      '@@@@HHmmmmmmHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 13
      '@@@@HHmmmmmmHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 14
      '@@@@HHHHHHHHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 15
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 16
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 17
      '@@@@HHHHHHHHHHddHHHHHHHHHHHHH.HHHHHHHHHHHHHHHHHHHHHHHHHH@@@@', // 18
      '@@@@SSSSSSSSSSqqSSSSSSSSSSSSSqSSSSSSSSSSSSSSSSSSSSSSSSSS@@@@', // 19
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 20
      '@@@@SqSSSSSSSSSSSSSSSSSSqqqqqqqqqqqSSSSSSSSSSSSSSSSSSSqS@@@@', // 21
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 22
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 23
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 24
      '@@@@SqSrrrrrrrrrrrrrrrr.qqqqqqqqqqq.rrrrrrrrrrrrrrrrrSqS@@@@', // 25
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 26
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 27
      '@@@@SqSrrrrrrrrrrrrrrrrSqqqqqqqqqqqSrrrrrrrrrrrrrrrrrSqS@@@@', // 28
      '@@@@SqSSSSSSSSSSSSSSSSSSqqqqqqqqqqqSSSSSSSSSSSSSSSSSSSqS@@@@', // 29
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 30
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 31
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 32
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 33
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 34
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 35
      '@@@@SqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqS@@@@', // 36
      '@@@@SSSSSSSSSSXXSSSSSSSSSSSSS.SSSSSSSSSSSSSSSSSSSSSSSSSS@@@@', // 37
      '@@@@LLLLLLLLLLeeLLLLLLLLLLLLLeLLLLLLLLLLLLLLLLLLLLLLLLLL@@@@', // 38
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 39
      '@@@@LeLLLLLLLLLLLLLLLLLLeeeeeeeeeeeLLLLLLLLLLLLLLLLLLLeL@@@@', // 40
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 41
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 42
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 43
      '@@@@LeLmmmmmmmmmmmmmmmm.eeeeeeeeeee.mmmmmmmmmmmmmmmmmLeL@@@@', // 44
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 45
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 46
      '@@@@LeLmmmmmmmmmmmmmmmmLeeeeeeeeeeeLmmmmmmmmmmmmmmmmmLeL@@@@', // 47
      '@@@@LeLLLLLLLLLLLLLLLLLLeeeeeeeeeeeLLLLLLLLLLLLLLLLLLLeL@@@@', // 48
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 49
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 50
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 51
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 52
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 53
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 54
      '@@@@LeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeL@@@@', // 55
      '@@@@LLLLLLLLLLFFLLLLLLLLLLLLL.LLLLLLLLLLLLLLLLLLLLLLLLLL@@@@', // 56
      '@@@@VVVVVVVVVViiVVVVVVVVVVVVViVVVVVVVVVVVVVVVVVVVVVVVVVV@@@@', // 57
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 58
      '@@@@ViVVVVVVVVVVVVVVVVVViiiiiiiiiiiVVVVVVVVVVVVVVVVVVViV@@@@', // 59
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 60
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 61
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 62
      '@@@@ViVmmmmmmmmmmmmmmmm.iiiiiiiiiii.mmmmmmmmmmmmmmmmmViV@@@@', // 63
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 64
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 65
      '@@@@ViVmmmmmmmmmmmmmmmmViiiiiiiiiiiVmmmmmmmmmmmmmmmmmViV@@@@', // 66
      '@@@@ViVVVVVVVVVVVVVVVVVViiiiiiiiiiiVVVVVVVVVVVVVVVVVVViV@@@@', // 67
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 68
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 69
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 70
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 71
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 72
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 73
      '@@@@ViiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiV@@@@', // 74
      '@@@@VVVVVVVVVVddVVVVVVVVVVVVV.VVVVVVVVVVVVVVVVVVVVVVVVVV@@@@', // 75
      '@@@@HHHHHHHHHHRRHHHHHHHHHHHHHRHHHHHHHHHHHHHHHHHHHHHHHHHH@@@@', // 76
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 77
      '@@@@HRHHHHHHHHHHHHHHHHHHRRRRRRRRRRRHHHHHHHHHHHHHHHHHHHRH@@@@', // 78
      '@@@@HRHuuuuuuuuuuuuuuuuHRRRRRRRRRRRHuuuuuuuuuuuuuuuuuHRH@@@@', // 79
      '@@@@HRHuuuuuuuuuuuuuuuuHRRRRRRRRRRRHuuuuuuuuuuuuuuuuuHRH@@@@', // 80
      '@@@@HRHuuuuuuuuuuuuuuuuHRRRRRRRRRRRHuuuuuuuuuuuuuuuuuHRH@@@@', // 81
      '@@@@HRHuuuuuuuuuuuuuuuu.RRRRRRRRRRR.uuuuuuuuuuuuuuuuuHRH@@@@', // 82
      '@@@@HRHuuuuuuuuuuuuuuuuHRRRRRRRRRRRHuuuuuuuuuuuuuuuuuHRH@@@@', // 83
      '@@@@HRHuuuuuuuuuuuuuuuuHRRRRRRRRRRRHuuuuuuuuuuuuuuuuuHRH@@@@', // 84
      '@@@@HRHHHHHHHHHHHHHHHHHHRRRRRRRRRRRHHHHHHHHHHHHHHHHHHHRH@@@@', // 85
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 86
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 87
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 88
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 89
      '@@@@HHHHHHHHHHHHHHHHHHHHHHHHH.HHHHHHHHHHHHHHHHHHHHHHHHHH@@@@', // 90
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 91
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 92
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@', // 93
      '@@@@HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH@@@@', // 94
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@', // 95
    ]),
    doors: [
      { id: 'coh_d0', tx: 12, ty: 5, orientation: 'v', lockColor: 'none' },
      { id: 'coh_d1', tx: 29, ty: 18, orientation: 'h', lockColor: 'yellow' },
      { id: 'coh_d2', tx: 29, ty: 37, orientation: 'h', lockColor: 'cyan' },
      { id: 'coh_d3', tx: 29, ty: 56, orientation: 'h', lockColor: 'green' },
      { id: 'coh_d4', tx: 29, ty: 75, orientation: 'h', lockColor: 'red' },
      { id: 'coh_exit', tx: 29, ty: 90, orientation: 'h', lockColor: 'bone', isExit: true },
    ],
    props: [
      { id: 'coh_bed', type: 'bed', tx: 6, ty: 4, label: 'Abyssal Starting Cot' },
      { id: 'coh_desk1', type: 'desk', tx: 9, ty: 4, loot: ['plastic_spoon', 'sheet_metal', 'duct_tape', 'sock', 'wire_coil', 'timber'], label: 'Layer 1 Footlocker' },
      { id: 'coh_work1', type: 'work_station', tx: 16, ty: 4, label: 'Layer 1 Crafting Bench' },
      { id: 'coh_gym1', type: 'gym_bench', tx: 19, ty: 7, label: 'Abyssal Iron Press' },
      { id: 'coh_gen1', type: 'generator', tx: 24, ty: 9, label: 'Layer 1 Sub-Grid Dynamo' },
      { id: 'coh_vend1', type: 'vending_machine', tx: 28, ty: 8, label: 'Abyssal Stim Machine' },
      { id: 'coh_note1', type: 'secret_note', tx: 14, ty: 8, noteId: 'note_coh_1', label: 'Layer 1 Descent Log' },
      { id: 'coh_cache1', type: 'crate', tx: 8, ty: 12, loot: ['screwdriver', 'battery_cell', 'bandage', 'food_tray'], label: 'West Storage Cache' },
      { id: 'coh_crate1', type: 'crate', tx: 43, ty: 5, loot: ['yellow_key', 'crowbar', 'food_tray', 'duct_tape'], label: 'Layer 1 Armory Cache' },
      { id: 'coh_bonus1', type: 'crate', tx: 49, ty: 9, loot: ['wire_cutters', 'energy_drink', 'charcoal_powder', 'soap'], label: 'East Secret Stash' },
      { id: 'coh_det1', type: 'detector', tx: 29, ty: 16, label: 'Layer 1 Checkpoint Arch' },

      { id: 'coh_desk2', type: 'desk', tx: 12, ty: 24, loot: ['cyan_key', 'pickaxe', 'wire_cutters', 'sheet_metal'], label: 'Layer 2 Foundry Locker' },
      { id: 'coh_note2', type: 'secret_note', tx: 16, ty: 26, noteId: 'note_coh_2', label: 'Layer 2 Blueprint' },
      { id: 'coh_vent1', type: 'vent', tx: 9, ty: 27, ventTargetTx: 9, ventTargetTy: 44, label: 'Core Bypass Duct' },
      { id: 'coh_gen2', type: 'generator', tx: 40, ty: 24, label: 'Layer 2 Magma Core Dynamo' },
      { id: 'coh_crate2', type: 'crate', tx: 47, ty: 25, loot: ['sturdy_shovel', 'energy_drink', 'medkit', 'multitool'], label: 'Magma Vault Crate' },
      { id: 'coh_med1', type: 'medical_bed', tx: 44, ty: 27, label: 'Foundry Med-Bay' },
      { id: 'coh_bonus2', type: 'crate', tx: 49, ty: 33, loot: ['smoke_bomb', 'shield_plate', 'adrenaline_shot', 'duct_tape'], label: 'Foundry Defense Stash' },
      { id: 'coh_det2', type: 'detector', tx: 29, ty: 34, label: 'Layer 2 Checkpoint Arch' },

      { id: 'coh_vent2', type: 'vent', tx: 9, ty: 44, ventTargetTx: 9, ventTargetTy: 27, label: 'Bypass Duct Return' },
      { id: 'coh_crate3', type: 'crate', tx: 13, ty: 43, loot: ['green_key', 'contraband_pouch', 'adrenaline_shot', 'wire_cutters'], label: 'Laser Sanctum Cache' },
      { id: 'coh_work2', type: 'work_station', tx: 16, ty: 46, label: 'Laser Calibration Bench' },
      { id: 'coh_gen3', type: 'generator', tx: 40, ty: 43, label: 'Layer 3 High-Voltage Dynamo' },
      { id: 'coh_note3', type: 'secret_note', tx: 47, ty: 43, noteId: 'note_coh_3', label: 'Layer 3 Cipher' },
      { id: 'coh_bonus3', type: 'crate', tx: 48, ty: 46, loot: ['emp_device', 'flashbang', 'brass_knuckles', 'battery_cell'], label: 'High-Voltage Armory Chest' },
      { id: 'coh_det3', type: 'detector', tx: 29, ty: 53, label: 'Laser Security Arch' },

      { id: 'coh_desk3', type: 'desk', tx: 12, ty: 62, loot: ['red_keycard', 'master_lockpick', 'medkit', 'heavy_vest'], label: 'Obsidian Commander Vault' },
      { id: 'coh_note4', type: 'secret_note', tx: 17, ty: 65, noteId: 'note_coh_4', label: 'Layer 4 Final Dossier' },
      { id: 'coh_gen4', type: 'generator', tx: 40, ty: 62, label: 'Layer 4 Cryo-Abyss Core' },
      { id: 'coh_crate4', type: 'crate', tx: 47, ty: 63, loot: ['tesla_rod', 'smoke_bomb', 'adrenaline_shot', 'stun_taser'], label: 'Cryo Armory Stash' },
      { id: 'coh_med2', type: 'medical_bed', tx: 44, ty: 66, label: 'Cryo Med-Pod' },
      { id: 'coh_bonus4', type: 'crate', tx: 8, ty: 71, loot: ['bone_blade', 'emp_device', 'medkit', 'energy_drink'], label: 'Relic Treasure Chest' },
      { id: 'coh_det4', type: 'detector', tx: 29, ty: 72, label: 'Cryo Security Arch' },

      { id: 'coh_crate5', type: 'crate', tx: 12, ty: 81, loot: ['bone_key', 'tesla_rod', 'heavy_vest', 'medkit'], label: 'Outer Gate Vault' },
      { id: 'coh_gen5', type: 'generator', tx: 42, ty: 81, label: 'Master Surface Dynamo' },
      { id: 'coh_bonus5', type: 'crate', tx: 47, ty: 83, loot: ['master_lockpick', 'adrenaline_shot', 'contraband_pouch', 'medkit'], label: 'Leviathan Final Cache' },
      { id: 'coh_escape', type: 'escape_zone', tx: 29, ty: 92, label: 'Surface Abyssal Gateway' },
    ],
    npcs: [],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'THE CAGE OF HELL (FREE ROAM)', targetAreaName: 'All Layers', targetTx: 7, targetTy: 5 },
    ],
    escapeObjective: 'Descend through all 5 gigantic layers (60x96), loot 12+ armory chests, sabotage 5 dynamos, breach tunnels/walls/fences, and unlock the Surface Abyssal Gateway (0 guards)!',
    escapeRoutes: ['5 Sub-Grid Dynamos Sabotage', 'Vault Key Sequence (Yellow->Cyan->Green->Red->Bone)', 'Tunnel Dig, Weak Wall & Fence Breaches', 'Surface Abyssal Gateway'],
    accentColor: '#f43f5e',
    description: 'A colossal 60x96 5-layer subterranean labyrinth packed with armory chests, vents, breaches, and dynamos. Zero guards roam these halls—the fortress itself is your ultimate 10-minute puzzle.',
  },
  bullet_train: {
    id: 'bullet_train',
    name: 'Hyper-Bullet Express',
    subtitle: '250 MPH Overpass Express (Zero Guards)',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'bullet_train',
    environmentSpeed: 140,
    width: 44,
    height: 9,
    spawnTx: 4,
    spawnTy: 4,
    tiles: parseGrid([
      'ssssssssssssssssssssssssssssssssssssssssssss',
      'sMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMs',
      'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmmMmmMs',
      'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmmMmmMs',
      'sMcccccc.mmmmmmm.rrrrrrr.mmmmmmm.mmmmmm.mmMs',
      'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmmMmmMs',
      'sMccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmmMmmMs',
      'sMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMs',
      'ssssssssssssssssssssssssssssssssssssssssssss',
    ]),
    doors: [
      { id: 'bt_d1', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'bt_d2', tx: 16, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'bt_d3', tx: 24, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'bt_d4', tx: 32, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'bt_exit', tx: 39, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'bt_bed', type: 'bed', tx: 5, ty: 3, label: 'Express Berth' },
      { id: 'bt_desk1', type: 'desk', tx: 6, ty: 3, loot: ['yellow_key', 'crowbar', 'duct_tape', 'sheet_metal'], label: 'Passenger Locker' },
      { id: 'bt_gen1', type: 'generator', tx: 12, ty: 2, label: 'Car 2 Sub-Dynamo' },
      { id: 'bt_crate1', type: 'crate', tx: 14, ty: 3, loot: ['cyan_key', 'wire_cutters', 'energy_drink', 'sock'], label: 'Conductor Locker' },
      { id: 'bt_gen2', type: 'generator', tx: 20, ty: 6, label: 'Car 3 Power Grid' },
      { id: 'bt_desk2', type: 'desk', tx: 19, ty: 3, loot: ['green_key', 'multitool', 'adrenaline_shot'], label: 'Dining Car Safe' },
      { id: 'bt_crate2', type: 'crate', tx: 28, ty: 3, loot: ['red_keycard', 'master_lockpick', 'medkit', 'heavy_vest'], label: 'Engine Room Safe' },
      { id: 'bt_escape', type: 'escape_zone', tx: 41, ty: 4, label: 'Locomotive Roof Hatch' },
      { id: 'bt_note1', type: 'secret_note', tx: 10, ty: 3, noteId: 'note_bt_1', label: 'Express Route Note' },
    ],
    npcs: [],
    schedule: [{ startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'BULLET EXPRESS', targetAreaName: 'All Cars', targetTx: 4, targetTy: 4 }],
    escapeObjective: 'Sprint through all 6 hyper-express rail cars at 250 mph, sabotage 2 power dynamos, unlock car doors with colored keys, and leap through the locomotive roof hatch (0 guards)!',
    escapeRoutes: ['Car 1-4 Key Unlock & Generator Sabotage', 'Crowbar Roof Vent', 'Locomotive Roof Hatch Leap'],
    accentColor: '#38bdf8',
    description: 'A lightning-fast bullet train tearing across desert overpass tracks at 250 mph. Zero guards on board—pure high-speed train puzzle navigation and car decoupling!',
  },
  cargo_ship: {
    id: 'cargo_ship',
    name: 'Pacific Titan Megaship',
    subtitle: 'Massive Ocean Container Vessel (Zero Guards)',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'cargo_ship',
    environmentSpeed: 90,
    width: 44,
    height: 14,
    spawnTx: 4,
    spawnTy: 4,
    tiles: parseGrid([
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~',
      '~~MwwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrrrrM~~~~',
      '~~Mwwwwwwwww.wwwwwwww.wwwwwwww.rrrrrrrr.mm~~',
      '~~MwwcccccwwMwwmmmmwwMwwrrrrwwMrrrrrrrrMmm~~',
      '~~MwwcccccwwMwwmmmmwwMwwrrrrwwMrrrrrrrrM~~~~',
      '~~MwwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrrrrM~~~~',
      '~~MwwwwwwwwwMwwwwwwwwMwwwwwwwwMrrrrrrrrM~~~~',
      '~~MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    ]),
    doors: [
      { id: 'cs_d1', tx: 12, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'cs_d2', tx: 21, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'cs_d3', tx: 30, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'cs_exit', tx: 39, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'cs_bed', type: 'bed', tx: 4, ty: 5, label: 'Container Berth' },
      { id: 'cs_desk1', type: 'desk', tx: 7, ty: 5, loot: ['sheet_metal', 'duct_tape', 'wire_coil'], label: 'Hold Locker' },
      { id: 'cs_gen1', type: 'generator', tx: 15, ty: 5, label: 'Main Diesel Generator' },
      { id: 'cs_crate_h2', type: 'crate', tx: 18, ty: 5, loot: ['yellow_key', 'crowbar', 'energy_drink'], label: 'Foreman Locker' },
      { id: 'cs_crate1', type: 'crate', tx: 25, ty: 5, loot: ['cyan_key', 'wire_cutters', 'multitool'], label: 'Captain’s Safe' },
      { id: 'cs_crate_bridge', type: 'crate', tx: 35, ty: 5, loot: ['red_keycard', 'medkit', 'adrenaline_shot'], label: 'Bridge Vault' },
      { id: 'cs_escape', type: 'escape_zone', tx: 41, ty: 4, label: 'Lifeboat Davit' },
      { id: 'cs_note1', type: 'secret_note', tx: 10, ty: 5, noteId: 'note_cs_1', label: 'Megaship Blueprint' },
    ],
    npcs: [],
    schedule: [{ startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'OCEAN VOYAGE', targetAreaName: 'Megaship Deck', targetTx: 4, targetTy: 4 }],
    escapeObjective: 'Navigate the massive stacked container decks of the Pacific Titan, sabotage the main diesel generator, crack the Captain’s Safe for keys, and launch the stern lifeboat (0 guards)!',
    escapeRoutes: ['Diesel Generator Sabotage', 'Captain Safe Key Acquisition', 'Stern Lifeboat Launch'],
    accentColor: '#0ea5e9',
    description: 'A towering ocean-going container ship ploughing through open Pacific swells. Zero guards present—navigate shipping containers, cargo holds, and lifeboat davits.',
  },
  armored_copter: {
    id: 'armored_copter',
    name: 'Sky-Fortress Heavy Copter',
    subtitle: 'Twin-Rotor Airborne Transport (Zero Guards)',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'armored_copter',
    environmentSpeed: 110,
    width: 42,
    height: 9,
    spawnTx: 4,
    spawnTy: 4,
    tiles: parseGrid([
      '##########################################',
      '#MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM#',
      '#MccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMmm#',
      '#MccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMmm#',
      '#Mcccccc.mmmmmmm.rrrrrrr.mmmmmmm.mmmmm.mm#',
      '#MccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMmm#',
      '#MccccccMmmmmmmmMrrrrrrrMmmmmmmmMmmmmmMmm#',
      '#MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM#',
      '##########################################',
    ]),
    doors: [
      { id: 'ac_d1', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'ac_d2', tx: 16, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'ac_d3', tx: 24, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'ac_d4', tx: 32, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'ac_exit', tx: 38, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'ac_bed', type: 'bed', tx: 4, ty: 3, label: 'Troop Cot' },
      { id: 'ac_desk1', type: 'desk', tx: 6, ty: 3, loot: ['sheet_metal', 'wire_coil', 'sock'], label: 'Cabin Locker' },
      { id: 'ac_gen1', type: 'generator', tx: 12, ty: 3, label: 'Rotor Sub-Generator' },
      { id: 'ac_crate_b2', type: 'crate', tx: 14, ty: 3, loot: ['yellow_key', 'crowbar', 'energy_drink'], label: 'Crew Supply Locker' },
      { id: 'ac_crate1', type: 'crate', tx: 20, ty: 3, loot: ['cyan_key', 'wire_cutters', 'medkit'], label: 'Armory Locker' },
      { id: 'ac_crate_b4', type: 'crate', tx: 28, ty: 3, loot: ['green_key', 'multitool', 'adrenaline_shot'], label: 'Avionics Safe' },
      { id: 'ac_crate_b5', type: 'crate', tx: 35, ty: 3, loot: ['red_keycard', 'heavy_vest', 'master_lockpick'], label: 'Cockpit Override Box' },
      { id: 'ac_escape', type: 'escape_zone', tx: 40, ty: 4, label: 'Rear Cargo Ramp' },
      { id: 'ac_note1', type: 'secret_note', tx: 10, ty: 3, noteId: 'note_ac_1', label: 'Rotor Relay Note' },
    ],
    npcs: [],
    schedule: [{ startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'AIRBORNE TRANSPORT', targetAreaName: 'Copter Bay', targetTx: 4, targetTy: 4 }],
    escapeObjective: 'Infiltrate the twin-rotor heavy transport copter, sabotage the rotor power generator, navigate troop bays and cockpit consoles, and deploy the rear cargo ramp escape (0 guards)!',
    escapeRoutes: ['Rotor Generator Sabotage', 'Cockpit Key Override', 'Rear Cargo Ramp Parachute'],
    accentColor: '#10b981',
    description: 'A colossal twin-rotor heavy transport helicopter flying high above mountain storms. Zero guards—pure airborne cargo bay puzzle navigation and ramp extraction.',
  },
  tutorial: {
    id: 'tutorial',
    name: 'Orientation Wing',
    subtitle: 'Interactive Escape Bootcamp',
    difficulty: 'Tutorial',
    category: 'facility',
    theme: 'prison',
    environmentSpeed: 0,
    width: tutorialGrid[0].length,
    height: tutorialGrid.length,
    spawnTx: 4,
    spawnTy: 3,
    tiles: tutorialGrid,
    doors: [
      { id: 'tut_cell_door', tx: 4, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'tut_east_door', tx: 21, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'tut_exit_door', tx: 12, ty: 13, orientation: 'h', lockColor: 'yellow', isExit: true },
    ],
    props: [
      { id: 't_bed', type: 'bed', tx: 2, ty: 2, label: 'Cell Bed' },
      { id: 't_toilet', type: 'toilet', tx: 7, ty: 2, label: 'Toilet' },
      { id: 't_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'sock', 'soap', 'duct_tape'], label: 'Your Desk' },
      { id: 't_desk2', type: 'desk', tx: 19, ty: 2, loot: ['timber', 'sheet_metal', 'duct_tape', 'metal_file'], label: 'Supply Desk' },
      { id: 't_desk3', type: 'desk', tx: 23, ty: 2, loot: ['yellow_key', 'energy_drink', 'food_tray'], label: 'Guard Desk' },
      { id: 't_gym', type: 'gym_bench', tx: 3, ty: 10, label: 'Training Bench' },
      { id: 't_work', type: 'work_station', tx: 10, ty: 10, label: 'Workshop Bench' },
      { id: 't_book', type: 'bookshelf', tx: 2, ty: 8, label: 'Study Bookshelf' },
      { id: 't_vend', type: 'vending_machine', tx: 14, ty: 10, label: 'Snack Vending' },
      { id: 't_note1', type: 'secret_note', tx: 15, ty: 2, noteId: 'note_tut_1', label: 'Chalk Blueprint' },
      { id: 't_note2', type: 'secret_note', tx: 23, ty: 5, noteId: 'note_tut_2', label: 'Secret Note' },
      { id: 't_escape', type: 'escape_zone', tx: 12, ty: 14, label: 'Freedom Gate' },
    ],
    npcs: [
      {
        id: 'tut_guard_1',
        name: 'Officer Miller',
        role: 'guard',
        hp: 55,
        maxHp: 55,
        speed: 78,
        waypoints: [
          { tx: 11, ty: 12 },
          { tx: 16, ty: 12 },
          { tx: 16, ty: 7 },
          { tx: 11, ty: 7 },
        ],
        dropKey: 'yellow',
        shirtColor: '#2563eb',
        skinColor: '#f1c27d',
        hatColor: '#1e3a8a',
      },
      {
        id: 'tut_inmate_1',
        name: 'Veteran Lou',
        role: 'trader',
        hp: 60,
        maxHp: 60,
        speed: 55,
        waypoints: [
          { tx: 10, ty: 3 },
          { tx: 14, ty: 3 },
          { tx: 14, ty: 5 },
        ],
        tradeOffers: [
          { giveId: 'duct_tape', cost: 8 },
          { giveId: 'timber', cost: 8 },
          { giveId: 'sheet_metal', cost: 10 },
          { giveId: 'sturdy_shovel', cost: 25 },
        ],
        taskOffer: {
          id: 'task_tut_work',
          title: 'Workshop Hustle',
          description: 'Complete 2 work shifts at the Workshop Bench.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 35,
        },
        speech: 'Need coins or parts? Talk to me (E)!',
        shirtColor: '#f97316',
        skinColor: '#e0ac69',
        hairColor: '#94a3b8',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Orientation Training', targetAreaName: 'Roll Call Yard', targetTx: 12, targetTy: 7 },
    ],
    escapeObjective: 'Follow the 6 tutorial steps: Move, Scavenge, Craft, Dig 3x, Unlock Yellow Door & Escape!',
    escapeRoutes: ['Yellow Exit Gate (Key / KO Guard)', 'East Yard Dig Tunnel (3 hits)'],
    accentColor: '#10b981',
    description: 'Guided hands-on training wing covering routine, scavenging, Secret Notes, crafting, 3-hit digging, and door unlocking.',
  },

  prison: {
    id: 'prison',
    name: 'Center Perks 2.0',
    subtitle: 'Minimum Security Facility',
    difficulty: 'Normal',
    category: 'facility',
    theme: 'prison',
    environmentSpeed: 0,
    width: prisonGrid[0].length,
    height: prisonGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: prisonGrid,
    doors: [
      { id: 'p_cell1', tx: 4, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'p_cell2', tx: 11, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'p_mess', tx: 30, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'p_yard_door', tx: 5, ty: 15, orientation: 'h', lockColor: 'yellow' },
      { id: 'p_guard_hq', tx: 30, ty: 15, orientation: 'h', lockColor: 'cyan' },
      { id: 'p_exit_gate', tx: 25, ty: 20, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'p_bed1', type: 'bed', tx: 2, ty: 2, label: 'Your Bed' },
      { id: 'p_toilet1', type: 'toilet', tx: 7, ty: 2, label: 'Toilet' },
      { id: 'p_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'duct_tape', 'timber', 'sock'], label: 'Your Desk' },
      { id: 'p_desk2', type: 'desk', tx: 9, ty: 5, loot: ['sheet_metal', 'timber', 'soap', 'food_tray'], label: 'Inmate Desk' },
      { id: 'p_desk3', type: 'desk', tx: 16, ty: 2, loot: ['sheet_metal', 'metal_file', 'duct_tape', 'energy_drink'], label: 'Supply Locker' },
      { id: 'p_table1', type: 'table', tx: 20, ty: 3, label: 'Cafeteria Table' },
      { id: 'p_table2', type: 'table', tx: 22, ty: 3, label: 'Cafeteria Table' },
      { id: 'p_desk_chef', type: 'desk', tx: 33, ty: 2, loot: ['food_tray', 'plastic_spoon', 'timber', 'yellow_key'], label: 'Kitchen Pantry' },
      { id: 'p_gym1', type: 'gym_bench', tx: 4, ty: 18, label: 'Weight Bench' },
      { id: 'p_work1', type: 'work_station', tx: 14, ty: 17, label: 'Metal Shop' },
      { id: 'p_desk_shop', type: 'desk', tx: 18, ty: 18, loot: ['sheet_metal', 'metal_file', 'duct_tape', 'timber'], label: 'Workshop Crate' },
      { id: 'p_med', type: 'medical_bed', tx: 24, ty: 12, label: 'Infirmary Bed' },
      { id: 'p_desk_guard', type: 'desk', tx: 32, ty: 18, loot: ['red_keycard', 'guard_outfit', 'guard_baton', 'medkit'], label: 'Warden Safe' },
      { id: 'p_vent_hq', type: 'vent', tx: 16, ty: 5, ventTargetTx: 17, ventTargetTy: 17, label: 'Kitchen-to-Shop Vent' },
      { id: 'p_note1', type: 'secret_note', tx: 3, ty: 16, noteId: 'note_prison_1', label: 'Tunnel Blueprint' },
      { id: 'p_note2', type: 'secret_note', tx: 19, ty: 11, noteId: 'note_prison_2', label: 'Fence Weak-Spot Note' },
      { id: 'p_note3', type: 'secret_note', tx: 31, ty: 19, noteId: 'note_prison_3', label: 'Warden Memo' },
      { id: 'p_escape1', type: 'escape_zone', tx: 25, ty: 21, label: 'Front Gate Freedom' },
      { id: 'p_escape2', type: 'escape_zone', tx: 6, ty: 21, label: 'South-West Tunnel Freedom' },
      { id: 'p_escape3', type: 'escape_zone', tx: 18, ty: 0, label: 'North Fence Cut Breakout' },
    ],
    npcs: [
      {
        id: 'p_guard1',
        name: 'Officer Vance',
        role: 'guard',
        hp: 75,
        maxHp: 75,
        speed: 86,
        waypoints: [
          { tx: 6, ty: 7 },
          { tx: 23, ty: 7 },
          { tx: 23, ty: 14 },
          { tx: 6, ty: 14 },
        ],
        dropKey: 'yellow',
        shirtColor: '#2563eb',
        skinColor: '#f1c27d',
        hatColor: '#1e3a8a',
      },
      {
        id: 'p_guard2',
        name: 'Officer Briggs',
        role: 'guard',
        hp: 85,
        maxHp: 85,
        speed: 90,
        waypoints: [
          { tx: 28, ty: 8 },
          { tx: 33, ty: 8 },
          { tx: 33, ty: 18 },
          { tx: 28, ty: 18 },
        ],
        dropKey: 'cyan',
        shirtColor: '#2563eb',
        skinColor: '#8d5524',
        hatColor: '#1e3a8a',
      },
      {
        id: 'p_warden',
        name: 'Warden Steele',
        role: 'warden',
        hp: 115,
        maxHp: 115,
        speed: 92,
        waypoints: [
          { tx: 29, ty: 17 },
          { tx: 33, ty: 17 },
          { tx: 33, ty: 19 },
        ],
        dropKey: 'red',
        shirtColor: '#1e293b',
        skinColor: '#f1c27d',
        hatColor: '#f59e0b',
      },
      {
        id: 'p_trader1',
        name: 'Shady Steve',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 55,
        waypoints: [
          { tx: 8, ty: 11 },
          { tx: 14, ty: 11 },
          { tx: 14, ty: 13 },
        ],
        tradeOffers: [
          { giveId: 'duct_tape', cost: 8 },
          { giveId: 'timber', cost: 10 },
          { giveId: 'sheet_metal', cost: 12 },
          { giveId: 'sturdy_shovel', cost: 30 },
          { giveId: 'wire_cutters', cost: 38 },
          { giveId: 'guard_outfit', cost: 40 },
        ],
        taskOffer: {
          id: 'task_prison_guard',
          title: 'Payback Time',
          description: 'Knock out 1 Guard to earn Shady Steve’s bounty.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 50,
        },
        speech: 'Talk to me (E) for tasks or cheap craft parts!',
        shirtColor: '#f97316',
        skinColor: '#c68642',
        hairColor: '#292524',
      },
      {
        id: 'p_inmate2',
        name: 'Biff',
        role: 'inmate',
        hp: 70,
        maxHp: 70,
        speed: 58,
        waypoints: [
          { tx: 4, ty: 17 },
          { tx: 8, ty: 17 },
        ],
        taskOffer: {
          id: 'task_biff_work',
          title: 'Metal Shop Shift',
          description: 'Work 2 shifts at the Metal Shop workstation.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 40,
        },
        speech: 'Press E near me for a coin task!',
        shirtColor: '#ea580c',
        skinColor: '#f1c27d',
        hairColor: '#b45309',
      },
    ],
    schedule: STANDARD_SCHEDULE,
    escapeObjective: '3 Escapes: Dig under SW Gym (6,20), Snip North Fence with Wire Cutters, OR seize the Red Keycard!',
    escapeRoutes: ['SW Gym Tunnel (3-hit dig)', 'North Perimeter Fence (Wire Cutters)', 'Main Front Gate (Red Keycard)'],
    accentColor: '#f59e0b',
    description: 'Classic Escapists 2 prison sandbox with full daily routine, workshop jobs, vents, secret notes, and 3 escape routes.',
  },

  train: {
    id: 'train',
    name: 'Cougar Creek Express',
    subtitle: 'Armored Prisoner Rail Transport',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'train',
    environmentSpeed: 420,
    width: trainGrid[0].length,
    height: trainGrid.length,
    spawnTx: 3,
    spawnTy: 4,
    tiles: trainGrid,
    doors: [
      { id: 'tr_d1', tx: 8, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'tr_d2', tx: 16, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'tr_d3', tx: 24, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'tr_d4', tx: 32, ty: 4, orientation: 'v', lockColor: 'red' },
    ],
    props: [
      { id: 'tr_bed', type: 'bed', tx: 2, ty: 3, label: 'Prisoner Bunk' },
      { id: 'tr_desk1', type: 'desk', tx: 5, ty: 3, loot: ['yellow_key', 'crowbar', 'sock', 'soap', 'duct_tape'], label: 'Caboose Locker' },
      { id: 'tr_crate1', type: 'crate', tx: 11, ty: 3, loot: ['timber', 'sheet_metal', 'duct_tape', 'energy_drink'], label: 'Cargo Crate' },
      { id: 'tr_crate2', type: 'crate', tx: 14, ty: 5, loot: ['cyan_key', 'metal_file', 'sheet_metal'], label: 'Freight Trunk' },
      { id: 'tr_table1', type: 'table', tx: 19, ty: 3, label: 'Dining Booth' },
      { id: 'tr_vent', type: 'vent', tx: 20, ty: 5, ventTargetTx: 34, ventTargetTy: 5, label: 'Roof Duct Vent (Crowbar)' },
      { id: 'tr_desk2', type: 'desk', tx: 22, ty: 5, loot: ['food_tray', 'green_key', 'medkit'], label: 'Conductor Desk' },
      { id: 'tr_desk3', type: 'desk', tx: 28, ty: 3, loot: ['red_keycard', 'guard_baton'], label: 'Armory Locker' },
      { id: 'tr_console', type: 'desk', tx: 35, ty: 3, loot: ['energy_drink', 'medkit'], label: 'Engine Console' },
      { id: 'tr_note1', type: 'secret_note', tx: 10, ty: 5, noteId: 'note_train_1', label: 'Roof Vent Sketch' },
      { id: 'tr_note2', type: 'secret_note', tx: 27, ty: 5, noteId: 'note_train_2', label: 'Coupler Schematic' },
      { id: 'tr_escape', type: 'escape_zone', tx: 37, ty: 4, label: 'Locomotive Decouple Leap' },
    ],
    npcs: [
      {
        id: 'tr_g1',
        name: 'Rail Guard Tex',
        role: 'guard',
        hp: 75,
        maxHp: 75,
        speed: 72,
        waypoints: [
          { tx: 10, ty: 4 },
          { tx: 14, ty: 4 },
        ],
        dropKey: 'cyan',
        shirtColor: '#1d4ed8',
        skinColor: '#f1c27d',
        hatColor: '#78350f',
      },
      {
        id: 'tr_g2',
        name: 'Conductor Colt',
        role: 'guard',
        hp: 90,
        maxHp: 90,
        speed: 75,
        waypoints: [
          { tx: 18, ty: 4 },
          { tx: 22, ty: 4 },
        ],
        dropKey: 'green',
        shirtColor: '#1e293b',
        skinColor: '#e0ac69',
        hatColor: '#0f172a',
      },
      {
        id: 'tr_boss',
        name: 'Chief Marshal Boone',
        role: 'warden',
        hp: 110,
        maxHp: 110,
        speed: 78,
        waypoints: [
          { tx: 26, ty: 4 },
          { tx: 30, ty: 4 },
        ],
        dropKey: 'red',
        shirtColor: '#7f1d1d',
        skinColor: '#f1c27d',
        hatColor: '#b45309',
      },
      {
        id: 'tr_inmate',
        name: 'Dusty Dan',
        role: 'trader',
        hp: 65,
        maxHp: 65,
        speed: 55,
        waypoints: [
          { tx: 4, ty: 5 },
          { tx: 6, ty: 5 },
        ],
        tradeOffers: [
          { giveId: 'crowbar', cost: 25 },
          { giveId: 'lockpick', cost: 24 },
          { giveId: 'duct_tape', cost: 8 },
          { giveId: 'energy_drink', cost: 15 },
        ],
        taskOffer: {
          id: 'task_train_ko',
          title: 'Clear the Rails',
          description: 'Knock out 1 Rail Guard to earn a quick bounty.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 45,
        },
        speech: 'Check the Dining Car Roof Vent with your Crowbar!',
        shirtColor: '#f97316',
        skinColor: '#e0ac69',
        hairColor: '#78350f',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Transit Lockdown', targetAreaName: 'Locomotive', targetTx: 35, targetTy: 4 },
    ],
    escapeObjective: 'Fight & unlock 5 speeding train cars OR pry the Dining Car Roof Vent with a Crowbar to reach the Locomotive!',
    escapeRoutes: ['Locomotive Door Sprint (Red Keycard)', 'Dining Car Roof Vent Bypass (Crowbar)'],
    accentColor: '#f97316',
    description: 'High-speed canyon train convoy! Battle guards through cargo, dining, and sleeper cars or sneak through the roof duct.',
  },

  boat: {
    id: 'boat',
    name: 'H.M.S. Orca',
    subtitle: 'Offshore Cargo Prison Ship',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'boat',
    environmentSpeed: 120,
    width: boatGrid[0].length,
    height: boatGrid.length,
    spawnTx: 5,
    spawnTy: 5,
    tiles: boatGrid,
    doors: [
      { id: 'bt_d1', tx: 12, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'bt_d2', tx: 21, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'bt_d3', tx: 30, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'bt_bed', type: 'bed', tx: 4, ty: 5, label: 'Brig Hammock' },
      { id: 'bt_desk1', type: 'desk', tx: 8, ty: 7, loot: ['yellow_key', 'sock', 'soap', 'duct_tape', 'timber'], label: 'Brig Footlocker' },
      { id: 'bt_crate1', type: 'crate', tx: 15, ty: 3, loot: ['timber', 'sheet_metal', 'metal_file', 'duct_tape'], label: 'Cargo Container' },
      { id: 'bt_crate2', type: 'crate', tx: 18, ty: 7, loot: ['cyan_key', 'crowbar', 'medkit'], label: 'Engine Toolbox' },
      { id: 'bt_table1', type: 'table', tx: 24, ty: 5, label: 'Galley Mess' },
      { id: 'bt_vent', type: 'vent', tx: 26, ty: 7, ventTargetTx: 32, ventTargetTy: 3, label: 'Bilge Raft Vent (Crowbar)' },
      { id: 'bt_desk2', type: 'desk', tx: 28, ty: 3, loot: ['guard_outfit', 'food_tray', 'energy_drink'], label: 'Crew Locker' },
      { id: 'bt_desk3', type: 'desk', tx: 33, ty: 7, loot: ['red_keycard', 'guard_baton'], label: 'Captain Safe' },
      { id: 'bt_note1', type: 'secret_note', tx: 9, ty: 3, noteId: 'note_boat_1', label: 'Bilge Vent Note' },
      { id: 'bt_note2', type: 'secret_note', tx: 25, ty: 3, noteId: 'note_boat_2', label: 'Captain’s Log' },
      { id: 'bt_escape', type: 'escape_zone', tx: 34, ty: 5, label: 'Lifeboat Launch' },
    ],
    npcs: [
      {
        id: 'bt_g1',
        name: 'Bosun Pike',
        role: 'guard',
        hp: 85,
        maxHp: 85,
        speed: 84,
        waypoints: [
          { tx: 14, ty: 4 },
          { tx: 19, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#0284c7',
        skinColor: '#f1c27d',
        hatColor: '#f8fafc',
      },
      {
        id: 'bt_g2',
        name: 'First Mate Kroll',
        role: 'guard',
        hp: 95,
        maxHp: 95,
        speed: 90,
        waypoints: [
          { tx: 23, ty: 4 },
          { tx: 28, ty: 7 },
        ],
        dropKey: 'green',
        shirtColor: '#0369a1',
        skinColor: '#8d5524',
        hatColor: '#f8fafc',
      },
      {
        id: 'bt_capt',
        name: 'Captain Barnaby',
        role: 'warden',
        hp: 130,
        maxHp: 130,
        speed: 92,
        waypoints: [
          { tx: 31, ty: 4 },
          { tx: 34, ty: 7 },
        ],
        dropKey: 'red',
        shirtColor: '#0f172a',
        skinColor: '#f1c27d',
        hatColor: '#eab308',
      },
      {
        id: 'bt_trader',
        name: 'Salty Sam',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 55,
        waypoints: [
          { tx: 6, ty: 7 },
          { tx: 10, ty: 7 },
        ],
        tradeOffers: [
          { giveId: 'guard_outfit', cost: 35 },
          { giveId: 'crowbar', cost: 25 },
          { giveId: 'medkit', cost: 25 },
          { giveId: 'duct_tape', cost: 8 },
        ],
        taskOffer: {
          id: 'task_boat_ko',
          title: 'Mutiny on Deck',
          description: 'Knock out 1 Ship Guard to claim Sam’s stash.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 50,
        },
        speech: 'Hijack the Captain Bridge lifeboat!',
        shirtColor: '#f97316',
        skinColor: '#e0ac69',
        hairColor: '#e2e8f0',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Open Sea Voyage', targetAreaName: 'Captain Bridge', targetTx: 33, targetTy: 5 },
    ],
    escapeObjective: 'Fight & unlock your way to the Captain Bridge Lifeboat OR slip through the Galley Bilge Vent!',
    escapeRoutes: ['Bridge Lifeboat (Red Keycard)', 'Galley Bilge Vent Bypass (Crowbar)'],
    accentColor: '#0ea5e9',
    description: 'Oceanic cargo freighter surrounded by rolling waves. Sneak via vents or brawl to the Bridge Lifeboat.',
  },

  bus: {
    id: 'bus',
    name: 'Ironclad Convoy',
    subtitle: 'Highway Armored Prison Bus',
    difficulty: 'Normal',
    category: 'transport',
    theme: 'bus',
    environmentSpeed: 500,
    width: busGrid[0].length,
    height: busGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: busGrid,
    doors: [
      { id: 'bs_d1', tx: 9, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'bs_d2', tx: 20, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'bs_d3', tx: 29, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'bs_desk1', type: 'desk', tx: 3, ty: 3, loot: ['yellow_key', 'sock', 'soap', 'energy_drink', 'duct_tape'], label: 'Seat Compartment' },
      { id: 'bs_crate1', type: 'crate', tx: 14, ty: 3, loot: ['cyan_key', 'crowbar', 'duct_tape', 'sheet_metal', 'timber'], label: 'Evidence Locker' },
      { id: 'bs_vent', type: 'vent', tx: 16, ty: 5, ventTargetTx: 31, ventTargetTy: 5, label: 'Roof Hatch Vent (Crowbar)' },
      { id: 'bs_desk2', type: 'desk', tx: 25, ty: 5, loot: ['red_keycard', 'medkit', 'guard_baton'], label: 'Guard Armory' },
      { id: 'bs_note1', type: 'secret_note', tx: 6, ty: 3, noteId: 'note_bus_1', label: 'Hatch Note' },
      { id: 'bs_note2', type: 'secret_note', tx: 23, ty: 3, noteId: 'note_bus_2', label: 'Convoy Orders' },
      { id: 'bs_escape', type: 'escape_zone', tx: 35, ty: 4, label: 'Emergency Highway Bail' },
    ],
    npcs: [
      {
        id: 'bs_g1',
        name: 'Escort Guard Ray',
        role: 'guard',
        hp: 75,
        maxHp: 75,
        speed: 85,
        waypoints: [
          { tx: 11, ty: 4 },
          { tx: 18, ty: 4 },
        ],
        dropKey: 'cyan',
        shirtColor: '#2563eb',
        skinColor: '#f1c27d',
        hatColor: '#1e3a8a',
      },
      {
        id: 'bs_driver',
        name: 'Sergeant Gear',
        role: 'warden',
        hp: 105,
        maxHp: 105,
        speed: 90,
        waypoints: [
          { tx: 22, ty: 4 },
          { tx: 28, ty: 4 },
        ],
        dropKey: 'red',
        shirtColor: '#1e293b',
        skinColor: '#8d5524',
        hatColor: '#f59e0b',
      },
      {
        id: 'bs_inmate',
        name: 'Nitro Nate',
        role: 'trader',
        hp: 65,
        maxHp: 65,
        speed: 55,
        waypoints: [
          { tx: 5, ty: 5 },
          { tx: 7, ty: 5 },
        ],
        tradeOffers: [
          { giveId: 'sock_mace', cost: 18 },
          { giveId: 'energy_drink', cost: 12 },
          { giveId: 'metal_file', cost: 12 },
          { giveId: 'crowbar', cost: 24 },
        ],
        taskOffer: {
          id: 'task_bus_ko',
          title: 'Bus Brawl',
          description: 'Knock out Escort Guard Ray for cash.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 40,
        },
        speech: 'Take the bus before it reaches Max Security!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#0f172a',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Highway Transit', targetAreaName: 'Driver Cab', targetTx: 33, targetTy: 4 },
    ],
    escapeObjective: 'Seize the Red Keycard for the Driver Cab OR pry the Cabin Roof Vent with a Crowbar!',
    escapeRoutes: ['Driver Cab Hatch (Red Keycard)', 'Mid-Cabin Roof Vent (Crowbar)'],
    accentColor: '#eab308',
    description: 'Fast-paced armored highway bus transfer. Outwit escort guards or crawl through the roof hatch.',
  },

  airship: {
    id: 'airship',
    name: 'H.M.S. Zephyr',
    subtitle: 'High-Altitude Sky Fortress',
    difficulty: 'Hard',
    category: 'transport',
    theme: 'airship',
    environmentSpeed: 310,
    width: airshipGrid[0].length,
    height: airshipGrid.length,
    spawnTx: 5,
    spawnTy: 4,
    tiles: airshipGrid,
    doors: [
      { id: 'air_d1', tx: 11, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'air_d2', tx: 20, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'air_d3', tx: 29, ty: 4, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'air_bed', type: 'bed', tx: 3, ty: 3, label: 'Sky Brig Cot' },
      { id: 'air_desk1', type: 'desk', tx: 8, ty: 3, loot: ['yellow_key', 'crowbar', 'metal_file', 'duct_tape', 'sock'], label: 'Brig Footlocker' },
      { id: 'air_crate1', type: 'crate', tx: 14, ty: 2, loot: ['cyan_key', 'metal_file', 'wire_cutters', 'timber'], label: 'Turbine Crate' },
      { id: 'air_vent1', type: 'vent', tx: 15, ty: 6, ventTargetTx: 23, ventTargetTy: 6, label: 'Propeller Duct Vent' },
      { id: 'air_table', type: 'table', tx: 24, ty: 4, label: 'Officer Lounge' },
      { id: 'air_desk2', type: 'desk', tx: 27, ty: 2, loot: ['red_keycard', 'guard_outfit', 'medkit'], label: 'Captain Vault' },
      { id: 'air_note1', type: 'secret_note', tx: 18, ty: 6, noteId: 'note_airship_1', label: 'Parachute Plan' },
      { id: 'air_note2', type: 'secret_note', tx: 27, ty: 6, noteId: 'note_airship_2', label: 'Turbine Blueprint' },
      { id: 'air_escape1', type: 'escape_zone', tx: 33, ty: 4, label: 'Cockpit Parachute Bail' },
      { id: 'air_escape2', type: 'escape_zone', tx: 19, ty: 8, label: 'Gondola Fence Wing-Jump' },
    ],
    npcs: [
      {
        id: 'air_g1',
        name: 'Aero Guard Finn',
        role: 'guard',
        hp: 85,
        maxHp: 85,
        speed: 82,
        waypoints: [
          { tx: 13, ty: 3 },
          { tx: 18, ty: 5 },
        ],
        dropKey: 'cyan',
        shirtColor: '#0ea5e9',
        skinColor: '#f1c27d',
        hatColor: '#0369a1',
      },
      {
        id: 'air_warden',
        name: 'Sky Admiral Sterling',
        role: 'warden',
        hp: 125,
        maxHp: 125,
        speed: 88,
        waypoints: [
          { tx: 22, ty: 3 },
          { tx: 27, ty: 5 },
        ],
        dropKey: 'red',
        shirtColor: '#1e293b',
        skinColor: '#e0ac69',
        hatColor: '#facc15',
      },
      {
        id: 'air_trader',
        name: 'Skyjack Sam',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 55,
        waypoints: [
          { tx: 4, ty: 5 },
          { tx: 7, ty: 5 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 32 },
          { giveId: 'crowbar', cost: 22 },
          { giveId: 'energy_drink', cost: 14 },
          { giveId: 'medkit', cost: 25 },
        ],
        taskOffer: {
          id: 'task_air_ko',
          title: 'Turbulence',
          description: 'Knock out 1 Sky Guard over the clouds.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 55,
        },
        speech: 'Cut the South Gondola Fence or hijack the Cockpit!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#92400e',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Stratosphere Cruise', targetAreaName: 'Cockpit', targetTx: 33, targetTy: 4 },
    ],
    escapeObjective: 'Cut the South Gondola Fence (Wire Cutters) for a Wing-Jump OR unlock the Cockpit Parachute!',
    escapeRoutes: ['Cockpit Parachute Bail (Red Keycard)', 'Gondola Fence Wing-Jump (Wire Cutters)'],
    accentColor: '#38bdf8',
    description: 'Soar above rolling clouds aboard a luxury prison dirigible. Cut the exterior sky-rail or take the cockpit!',
  },

  submarine: {
    id: 'submarine',
    name: 'K-19 Abyss',
    subtitle: 'Deep-Sea Nuclear Prison Sub',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'submarine',
    environmentSpeed: 95,
    width: submarineGrid[0].length,
    height: submarineGrid.length,
    spawnTx: 4,
    spawnTy: 5,
    tiles: submarineGrid,
    doors: [
      { id: 'sub_d1', tx: 8, ty: 5, orientation: 'v', lockColor: 'yellow' },
      { id: 'sub_d2', tx: 16, ty: 5, orientation: 'v', lockColor: 'cyan' },
      { id: 'sub_d3', tx: 24, ty: 5, orientation: 'v', lockColor: 'green' },
      { id: 'sub_d4', tx: 33, ty: 5, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'sub_bed', type: 'bed', tx: 2, ty: 3, label: 'Torpedo Bunk' },
      { id: 'sub_desk1', type: 'desk', tx: 6, ty: 3, loot: ['yellow_key', 'crowbar', 'sock', 'soap', 'duct_tape'], label: 'Bilge Locker' },
      { id: 'sub_crate1', type: 'crate', tx: 11, ty: 3, loot: ['cyan_key', 'metal_file', 'sheet_metal', 'timber'], label: 'Reactor Supply' },
      { id: 'sub_crate2', type: 'crate', tx: 19, ty: 7, loot: ['green_key', 'medkit', 'energy_drink'], label: 'Sonar Cabinet' },
      { id: 'sub_vent', type: 'vent', tx: 22, ty: 7, ventTargetTx: 35, ventTargetTy: 7, label: 'Torpedo Tube #4 Vent (Crowbar)' },
      { id: 'sub_desk2', type: 'desk', tx: 28, ty: 3, loot: ['red_keycard', 'guard_outfit', 'guard_baton'], label: 'Commander Safe' },
      { id: 'sub_note1', type: 'secret_note', tx: 19, ty: 3, noteId: 'note_sub_1', label: 'Torpedo Breach Note' },
      { id: 'sub_note2', type: 'secret_note', tx: 29, ty: 7, noteId: 'note_sub_2', label: 'Sonar Log' },
      { id: 'sub_escape', type: 'escape_zone', tx: 36, ty: 5, label: 'Deep-Sea Escape Pod' },
    ],
    npcs: [
      {
        id: 'sub_g1',
        name: 'Diver Guard Volkov',
        role: 'guard',
        hp: 90,
        maxHp: 90,
        speed: 82,
        waypoints: [
          { tx: 10, ty: 4 },
          { tx: 14, ty: 6 },
        ],
        dropKey: 'cyan',
        shirtColor: '#0e7490',
        skinColor: '#f1c27d',
        hatColor: '#164e63',
      },
      {
        id: 'sub_g2',
        name: 'Sonar Chief Orlov',
        role: 'guard',
        hp: 100,
        maxHp: 100,
        speed: 86,
        waypoints: [
          { tx: 18, ty: 4 },
          { tx: 22, ty: 6 },
        ],
        dropKey: 'green',
        shirtColor: '#155e75',
        skinColor: '#e0ac69',
        hatColor: '#0f172a',
      },
      {
        id: 'sub_capt',
        name: 'Commander Krov',
        role: 'warden',
        hp: 135,
        maxHp: 135,
        speed: 90,
        waypoints: [
          { tx: 26, ty: 4 },
          { tx: 31, ty: 6 },
        ],
        dropKey: 'red',
        shirtColor: '#0f172a',
        skinColor: '#f1c27d',
        hatColor: '#f43f5e',
      },
      {
        id: 'sub_trader',
        name: 'Diver Deckard',
        role: 'trader',
        hp: 75,
        maxHp: 75,
        speed: 55,
        waypoints: [
          { tx: 3, ty: 7 },
          { tx: 6, ty: 7 },
        ],
        tradeOffers: [
          { giveId: 'crowbar', cost: 24 },
          { giveId: 'lockpick', cost: 26 },
          { giveId: 'medkit', cost: 25 },
          { giveId: 'guard_outfit', cost: 40 },
        ],
        taskOffer: {
          id: 'task_sub_ko',
          title: 'Depth Charge',
          description: 'Knock out 1 Submarine Guard to fund your escape.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 60,
        },
        speech: 'Torpedo Tube #4 vent skips straight to the Escape Pod!',
        shirtColor: '#f97316',
        skinColor: '#c68642',
        hairColor: '#1e293b',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Abyssal Patrol', targetAreaName: 'Escape Pod Bay', targetTx: 35, targetTy: 5 },
    ],
    escapeObjective: 'Breach Torpedo Tube #4 Vent (Crowbar) OR fight past Commander Krov to launch the Deep-Sea Escape Pod!',
    escapeRoutes: ['Forward Escape Pod (Red Keycard)', 'Torpedo Tube #4 Vent (Crowbar)'],
    accentColor: '#06b6d4',
    description: '4,000 meters beneath the crushing ocean. Navigate nuclear reactor bays and hijack the emergency escape pod.',
  },

  space: {
    id: 'space',
    name: 'Orbital-9 Station',
    subtitle: 'Zero-G Asteroid Detention Ring',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'space',
    environmentSpeed: 65,
    width: spaceGrid[0].length,
    height: spaceGrid.length,
    spawnTx: 6,
    spawnTy: 4,
    tiles: spaceGrid,
    doors: [
      { id: 'sp_d0', tx: 8, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'sp_d1', tx: 10, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'sp_d2', tx: 21, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'sp_d3', tx: 26, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'sp_d4', tx: 20, ty: 9, orientation: 'v', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'sp_bed', type: 'bed', tx: 5, ty: 3, label: 'Stasis Pod' },
      { id: 'sp_desk1', type: 'desk', tx: 4, ty: 5, loot: ['yellow_key', 'plastic_spoon', 'metal_file', 'duct_tape'], label: 'Cryo Locker' },
      { id: 'sp_crate1', type: 'crate', tx: 13, ty: 2, loot: ['cyan_key', 'sheet_metal', 'timber', 'crowbar'], label: 'Hydroponics Crate' },
      { id: 'sp_work', type: 'work_station', tx: 16, ty: 9, label: 'Laser Bench' },
      { id: 'sp_gym', type: 'gym_bench', tx: 10, ty: 9, label: 'Gravity Trainer' },
      { id: 'sp_desk2', type: 'desk', tx: 29, ty: 3, loot: ['green_key', 'guard_outfit', 'energy_drink'], label: 'Lab Console' },
      { id: 'sp_desk3', type: 'desk', tx: 32, ty: 5, loot: ['red_keycard', 'pickaxe', 'medkit'], label: 'Command Armory' },
      { id: 'sp_note1', type: 'secret_note', tx: 14, ty: 4, noteId: 'note_space_1', label: 'EVA Breach Blueprint' },
      { id: 'sp_note2', type: 'secret_note', tx: 26, ty: 10, noteId: 'note_space_2', label: 'AI Override Note' },
      { id: 'sp_escape1', type: 'escape_zone', tx: 31, ty: 9, label: 'Docking Bay Shuttle' },
      { id: 'sp_escape2', type: 'escape_zone', tx: 2, ty: 8, label: 'West EVA Pod Breach' },
    ],
    npcs: [
      {
        id: 'sp_g1',
        name: 'Trooper Rex',
        role: 'guard',
        hp: 90,
        maxHp: 90,
        speed: 86,
        waypoints: [
          { tx: 6, ty: 8 },
          { tx: 18, ty: 8 },
          { tx: 18, ty: 10 },
          { tx: 6, ty: 10 },
        ],
        dropKey: 'cyan',
        shirtColor: '#e2e8f0',
        skinColor: '#f1c27d',
        hatColor: '#38bdf8',
      },
      {
        id: 'sp_warden',
        name: 'Commander Nova',
        role: 'warden',
        hp: 135,
        maxHp: 135,
        speed: 92,
        waypoints: [
          { tx: 23, ty: 3 },
          { tx: 31, ty: 3 },
          { tx: 31, ty: 5 },
        ],
        dropKey: 'red',
        shirtColor: '#312e81',
        skinColor: '#e0ac69',
        hatColor: '#a855f7',
      },
      {
        id: 'sp_trader',
        name: 'Astro-Con Vega',
        role: 'trader',
        hp: 75,
        maxHp: 75,
        speed: 55,
        waypoints: [
          { tx: 12, ty: 3 },
          { tx: 18, ty: 3 },
        ],
        tradeOffers: [
          { giveId: 'pickaxe', cost: 45 },
          { giveId: 'lockpick', cost: 25 },
          { giveId: 'sturdy_shovel', cost: 28 },
          { giveId: 'energy_drink', cost: 14 },
        ],
        taskOffer: {
          id: 'task_space_work',
          title: 'Reactor Calibration',
          description: 'Work 2 shifts at the Laser Bench for Space Credits.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 55,
        },
        speech: 'Crack the weak bulkhead on the West wall (3,8) for an EVA Pod!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#38bdf8',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'ROLL_CALL' ? 14 : s.phase === 'WORK_TIME' ? 16 : s.phase === 'EXERCISE' ? 10 : 6,
      targetTy: s.phase === 'ROLL_CALL' ? 8 : s.phase === 'WORK_TIME' ? 9 : s.phase === 'EXERCISE' ? 9 : 4,
    })),
    escapeObjective: 'Break the Weak West Bulkhead (3,8) in 3 hits for the EVA Pod OR hijack the Docking Bay Shuttle!',
    escapeRoutes: ['West Weak Bulkhead Breach (Dig/Pickaxe)', 'Docking Bay Shuttle (Red Keycard)'],
    accentColor: '#a855f7',
    description: 'High-orbit asteroid penitentiary floating in deep space. Crack weak hull walls or hijack the docking bay shuttle.',
  },

  pyramid: {
    id: 'pyramid',
    name: "Pharaoh's Vault",
    subtitle: 'Ancient Sandstone Tomb Prison',
    difficulty: 'Normal',
    category: 'facility',
    theme: 'pyramid',
    environmentSpeed: 0,
    width: pyramidGrid[0].length,
    height: pyramidGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: pyramidGrid,
    doors: [
      { id: 'py_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'py_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'py_d2', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'py_d3', tx: 14, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'py_d4', tx: 20, ty: 9, orientation: 'v', lockColor: 'green' },
      { id: 'py_d5', tx: 27, ty: 12, orientation: 'h', lockColor: 'cyan' },
      { id: 'py_exit', tx: 25, ty: 16, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'py_bed', type: 'bed', tx: 2, ty: 2, label: 'Sandstone Cot' },
      { id: 'py_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'yellow_key', 'sock', 'soap', 'duct_tape'], label: 'Relic Urn' },
      { id: 'py_crate1', type: 'crate', tx: 11, ty: 2, loot: ['timber', 'sheet_metal', 'metal_file', 'duct_tape'], label: 'Excavation Crate' },
      { id: 'py_desk2', type: 'desk', tx: 23, ty: 2, loot: ['cyan_key', 'sturdy_shovel', 'medkit'], label: 'Treasure Chest' },
      { id: 'py_work', type: 'work_station', tx: 10, ty: 14, label: 'Stone Quarry Bench' },
      { id: 'py_gym', type: 'gym_bench', tx: 16, ty: 14, label: 'Obelisk Weights' },
      { id: 'py_desk3', type: 'desk', tx: 31, ty: 9, loot: ['red_keycard', 'guard_baton', 'energy_drink'], label: 'High Priest Vault' },
      { id: 'py_note1', type: 'secret_note', tx: 6, ty: 4, noteId: 'note_pyramid_1', label: 'Buried Passage Scroll' },
      { id: 'py_note2', type: 'secret_note', tx: 28, ty: 10, noteId: 'note_pyramid_2', label: 'Scarab Orders' },
      { id: 'py_escape1', type: 'escape_zone', tx: 25, ty: 17, label: 'Sun Chariot Gate' },
      { id: 'py_escape2', type: 'escape_zone', tx: 5, ty: 17, label: 'Moonlit Oasis Tunnel' },
    ],
    npcs: [
      {
        id: 'py_g1',
        name: 'Tomb Guard Anubis',
        role: 'guard',
        hp: 80,
        maxHp: 80,
        speed: 82,
        waypoints: [
          { tx: 4, ty: 10 },
          { tx: 15, ty: 10 },
          { tx: 15, ty: 14 },
          { tx: 4, ty: 14 },
        ],
        dropKey: 'cyan',
        shirtColor: '#ca8a04',
        skinColor: '#c68642',
        hatColor: '#eab308',
      },
      {
        id: 'py_warden',
        name: 'High Priest Seti',
        role: 'warden',
        hp: 120,
        maxHp: 120,
        speed: 88,
        waypoints: [
          { tx: 23, ty: 8 },
          { tx: 32, ty: 8 },
          { tx: 32, ty: 14 },
        ],
        dropKey: 'red',
        shirtColor: '#7c2d12',
        skinColor: '#8d5524',
        hatColor: '#facc15',
      },
      {
        id: 'py_trader',
        name: 'Tariq the Raider',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 55,
        waypoints: [
          { tx: 9, ty: 7 },
          { tx: 13, ty: 7 },
        ],
        tradeOffers: [
          { giveId: 'sturdy_shovel', cost: 25 },
          { giveId: 'lockpick', cost: 22 },
          { giveId: 'timber', cost: 8 },
          { giveId: 'medkit', cost: 25 },
        ],
        taskOffer: {
          id: 'task_pyr_dig',
          title: 'Tomb Excavator',
          description: 'Dig through the South Sand Wall (5,16) for freedom.',
          type: 'dig_tiles',
          targetCount: 1,
          rewardMoney: 50,
        },
        speech: 'Dig the soft sand at (5,16) or raid Seti’s Red Ankh!',
        shirtColor: '#f97316',
        skinColor: '#c68642',
        hairColor: '#1c1917',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'ROLL_CALL' ? 12 : s.phase === 'WORK_TIME' ? 10 : s.phase === 'EXERCISE' ? 16 : 4,
      targetTy: s.phase === 'ROLL_CALL' ? 13 : s.phase === 'WORK_TIME' ? 14 : s.phase === 'EXERCISE' ? 14 : 4,
    })),
    escapeObjective: 'Dig through the Buried Sand Wall at (5,16) OR claim the Red Keycard for the Sun Chariot Gate!',
    escapeRoutes: ['South-West Buried Tunnel (3-hit dig)', 'Sun Chariot Gate (Red Keycard)'],
    accentColor: '#eab308',
    description: 'Ancient desert tomb transformed into a gilded prison. Excavate hidden thief tunnels or seize the Priest’s Keycard.',
  },

  volcano: {
    id: 'volcano',
    name: 'Caldera Labs',
    subtitle: 'Volcanic Magma Supermax',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'volcano',
    environmentSpeed: 0,
    width: volcanoGrid[0].length,
    height: volcanoGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: volcanoGrid,
    doors: [
      { id: 'vol_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'vol_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'vol_d2', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'vol_d3', tx: 14, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'vol_d4', tx: 28, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'vol_d5', tx: 20, ty: 9, orientation: 'v', lockColor: 'red' },
      { id: 'vol_exit', tx: 31, ty: 15, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'vol_bed', type: 'bed', tx: 2, ty: 2, label: 'Thermal Bunk' },
      { id: 'vol_desk1', type: 'desk', tx: 2, ty: 5, loot: ['yellow_key', 'crowbar', 'sock', 'soap', 'duct_tape'], label: 'Cell Locker' },
      { id: 'vol_crate1', type: 'crate', tx: 11, ty: 2, loot: ['cyan_key', 'metal_file', 'sheet_metal', 'timber'], label: 'Hazmat Crate' },
      { id: 'vol_vent', type: 'vent', tx: 26, ty: 4, ventTargetTx: 31, ventTargetTy: 13, label: 'Cooling Duct Vent (Crowbar)' },
      { id: 'vol_work', type: 'work_station', tx: 8, ty: 13, label: 'Obsidian Forge' },
      { id: 'vol_med', type: 'medical_bed', tx: 16, ty: 13, label: 'Burn Ward Bed' },
      { id: 'vol_desk2', type: 'desk', tx: 25, ty: 8, loot: ['red_keycard', 'guard_outfit', 'guard_baton', 'medkit'], label: 'Dr. Cinder Safe' },
      { id: 'vol_note1', type: 'secret_note', tx: 15, ty: 4, noteId: 'note_volcano_1', label: 'Cooling Duct Map' },
      { id: 'vol_note2', type: 'secret_note', tx: 22, ty: 12, noteId: 'note_volcano_2', label: 'Obsidian Telemetry' },
      { id: 'vol_escape', type: 'escape_zone', tx: 31, ty: 16, label: 'Magma Helipad Chopper' },
    ],
    npcs: [
      {
        id: 'vol_g1',
        name: 'Hazmat Guard Ash',
        role: 'guard',
        hp: 95,
        maxHp: 95,
        speed: 86,
        waypoints: [
          { tx: 6, ty: 8 },
          { tx: 16, ty: 8 },
          { tx: 16, ty: 10 },
        ],
        dropKey: 'cyan',
        shirtColor: '#ea580c',
        skinColor: '#f1c27d',
        hatColor: '#7c2d12',
      },
      {
        id: 'vol_warden',
        name: 'Warden Cinder',
        role: 'warden',
        hp: 140,
        maxHp: 140,
        speed: 92,
        waypoints: [
          { tx: 23, ty: 8 },
          { tx: 33, ty: 8 },
          { tx: 33, ty: 10 },
        ],
        dropKey: 'red',
        shirtColor: '#450a0a',
        skinColor: '#e0ac69',
        hatColor: '#ef4444',
      },
      {
        id: 'vol_trader',
        name: 'Pyro Pete',
        role: 'trader',
        hp: 75,
        maxHp: 75,
        speed: 55,
        waypoints: [
          { tx: 4, ty: 12 },
          { tx: 6, ty: 14 },
        ],
        tradeOffers: [
          { giveId: 'crowbar', cost: 24 },
          { giveId: 'medkit', cost: 24 },
          { giveId: 'lockpick', cost: 26 },
          { giveId: 'guard_outfit', cost: 38 },
        ],
        taskOffer: {
          id: 'task_vol_ko',
          title: 'Meltdown',
          description: 'Knock out 1 Hazmat Guard for $65.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 65,
        },
        speech: 'Use the Cooling Duct Vent in the North-East Lab (26,4)!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#dc2626',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 8 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 13 : 4,
    })),
    escapeObjective: 'Pry the NE Cooling Duct Vent (26,4) with a Crowbar OR steal the Red Keycard for the Magma Helipad!',
    escapeRoutes: ['Magma Helipad Gate (Red Keycard)', 'NE Cooling Duct Vent (Crowbar)'],
    accentColor: '#ef4444',
    description: 'Surrounded by molten magma inside an active volcano. Bribe guards, dodge lava, and hijack the escape chopper.',
  },

  snow: {
    id: 'snow',
    name: 'Frostbite Gulag',
    subtitle: 'Arctic Blizzard Compound',
    difficulty: 'Hard',
    category: 'facility',
    theme: 'snow',
    environmentSpeed: 220,
    width: snowGrid[0].length,
    height: snowGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: snowGrid,
    doors: [
      { id: 'sn_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'sn_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'sn_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'sn_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'sn_d4', tx: 29, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'sn_d5', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'sn_d6', tx: 14, ty: 11, orientation: 'h', lockColor: 'none' },
      { id: 'sn_d7', tx: 26, ty: 14, orientation: 'h', lockColor: 'cyan' },
      { id: 'sn_exit', tx: 26, ty: 18, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'sn_bed', type: 'bed', tx: 2, ty: 2, label: 'Thermal Bunk' },
      { id: 'sn_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'yellow_key', 'sock', 'soap', 'duct_tape'], label: 'Barracks Footlocker' },
      { id: 'sn_crate1', type: 'crate', tx: 11, ty: 2, loot: ['timber', 'sheet_metal', 'metal_file', 'duct_tape'], label: 'Supply Crate' },
      { id: 'sn_desk2', type: 'desk', tx: 22, ty: 2, loot: ['cyan_key', 'metal_file', 'wire_cutters'], label: 'Ice Locker' },
      { id: 'sn_work', type: 'work_station', tx: 11, ty: 9, label: 'Timber Workshop' },
      { id: 'sn_gym', type: 'gym_bench', tx: 16, ty: 9, label: 'Cold-Iron Bench' },
      { id: 'sn_med', type: 'medical_bed', tx: 31, ty: 3, label: 'Frost Infirmary' },
      { id: 'sn_desk3', type: 'desk', tx: 30, ty: 16, loot: ['red_keycard', 'guard_outfit', 'medkit', 'energy_drink'], label: 'Kommandant Safe' },
      { id: 'sn_note1', type: 'secret_note', tx: 16, ty: 4, noteId: 'note_snow_1', label: 'Arctic Escape Map' },
      { id: 'sn_note2', type: 'secret_note', tx: 20, ty: 12, noteId: 'note_snow_2', label: 'Patrol Schedule' },
      { id: 'sn_escape1', type: 'escape_zone', tx: 26, ty: 19, label: 'Snowmobile Gate Escape' },
      { id: 'sn_escape2', type: 'escape_zone', tx: 8, ty: 19, label: 'South Ice Tunnel' },
      { id: 'sn_escape3', type: 'escape_zone', tx: 35, ty: 10, label: 'East Fence Tundra Bail' },
    ],
    npcs: [
      {
        id: 'sn_g1',
        name: 'Guard Boris',
        role: 'guard',
        hp: 85,
        maxHp: 85,
        speed: 82,
        waypoints: [
          { tx: 4, ty: 12 },
          { tx: 24, ty: 12 },
          { tx: 24, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#475569',
        skinColor: '#f1c27d',
        hatColor: '#f8fafc',
      },
      {
        id: 'sn_warden',
        name: 'Kommandant Frost',
        role: 'warden',
        hp: 125,
        maxHp: 125,
        speed: 90,
        waypoints: [
          { tx: 14, ty: 16 },
          { tx: 29, ty: 16 },
        ],
        dropKey: 'red',
        shirtColor: '#1e293b',
        skinColor: '#f1c27d',
        hatColor: '#38bdf8',
      },
      {
        id: 'sn_trader',
        name: 'Frosty Yuri',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 55,
        waypoints: [
          { tx: 3, ty: 9 },
          { tx: 6, ty: 11 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 32 },
          { giveId: 'sturdy_shovel', cost: 28 },
          { giveId: 'lockpick', cost: 24 },
          { giveId: 'energy_drink', cost: 12 },
        ],
        taskOffer: {
          id: 'task_snow_work',
          title: 'Chop Firewood',
          description: 'Work 2 shifts at the Timber Workshop.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 45,
        },
        speech: '3 ways out: Snowmobile Gate, East Fence, or South Ice Tunnel!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#e2e8f0',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 11 : s.phase === 'EXERCISE' ? 16 : s.phase === 'ROLL_CALL' ? 15 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 9 : s.phase === 'EXERCISE' ? 9 : s.phase === 'ROLL_CALL' ? 12 : 4,
    })),
    escapeObjective: '3 Escapes: Cut the East Fence, Dig the South Ice Wall (8,18), OR hijack the Snowmobile Gate!',
    escapeRoutes: ['Snowmobile Gate (Red Keycard)', 'East Perimeter Fence (Wire Cutters)', 'South Ice Tunnel (3-hit dig)'],
    accentColor: '#bae6fd',
    description: 'Frozen arctic detention camp swept by howling snowstorms. 3 distinct escape paths across ice, fences, and snowmobiles.',
  },

  sancell: {
    id: 'sancell',
    name: 'SANCELL',
    subtitle: 'Secret Bone Dungeon & Soul Arena',
    difficulty: 'Secret',
    category: 'secret',
    theme: 'sancell',
    environmentSpeed: 0,
    width: sancellGrid[0].length,
    height: sancellGrid.length,
    spawnTx: 4,
    spawnTy: 3,
    tiles: sancellGrid,
    doors: [
      { id: 'sc_cell', tx: 6, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'sc_hall', tx: 21, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'sc_sanctum', tx: 21, ty: 12, orientation: 'h', lockColor: 'cyan' },
      { id: 'sc_exit', tx: 35, ty: 16, orientation: 'h', lockColor: 'bone', isExit: true },
    ],
    props: [
      { id: 'sc_bed', type: 'bed', tx: 2, ty: 2, label: 'Ribcage Bunk' },
      { id: 'sc_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'bone_shard', 'soul_core', 'ketchup'], label: 'Bone Locker' },
      { id: 'sc_desk2', type: 'desk', tx: 11, ty: 3, loot: ['bone_shard', 'soul_core', 'yellow_key', 'ketchup'], label: 'Skull Reliquary' },
      { id: 'sc_brazier1', type: 'brazier_bone', tx: 16, ty: 7, label: 'Blue Soul Brazier' },
      { id: 'sc_brazier2', type: 'brazier_bone', tx: 28, ty: 7, label: 'Blue Soul Brazier' },
      { id: 'sc_desk3', type: 'desk', tx: 22, ty: 3, loot: ['cyan_key', 'bone_shard', 'soul_core', 'medkit'], label: 'Judgement Chest' },
      { id: 'sc_altar', type: 'boss_altar', tx: 20, ty: 10, label: 'Judgement Hall' },
      { id: 'sc_desk4', type: 'desk', tx: 33, ty: 14, loot: ['ketchup', 'bone_blade'], label: 'Secret Armory' },
      { id: 'sc_note1', type: 'secret_note', tx: 9, ty: 8, noteId: 'note_sancell_1', label: 'Soul Battle Guide' },
      { id: 'sc_note2', type: 'secret_note', tx: 30, ty: 14, noteId: 'note_sancell_2', label: 'sans’s sticky note' },
      { id: 'sc_escape', type: 'escape_zone', tx: 35, ty: 17, label: 'Surface Soul Portal' },
    ],
    npcs: [
      {
        id: 'sc_skel1',
        name: 'Bone Sentry',
        role: 'skeleton_guard',
        hp: 85,
        maxHp: 85,
        speed: 82,
        waypoints: [
          { tx: 11, ty: 8 },
          { tx: 16, ty: 8 },
          { tx: 16, ty: 11 },
          { tx: 11, ty: 11 },
        ],
        dropKey: 'cyan',
        shirtColor: '#38bdf8',
        skinColor: '#f8fafc',
        triggersBattle: true,
      },
      {
        id: 'sc_papyrus',
        name: 'Captain Papyrus',
        role: 'skeleton_guard',
        hp: 110,
        maxHp: 110,
        speed: 88,
        waypoints: [
          { tx: 26, ty: 8 },
          { tx: 34, ty: 8 },
          { tx: 34, ty: 11 },
        ],
        dropKey: 'yellow',
        shirtColor: '#ef4444',
        skinColor: '#f8fafc',
        triggersBattle: true,
      },
      {
        id: 'sc_sans',
        name: 'Warden Sans',
        role: 'sans_boss',
        hp: 160,
        maxHp: 160,
        speed: 96,
        waypoints: [
          { tx: 20, ty: 14 },
          { tx: 24, ty: 14 },
        ],
        dropKey: 'bone',
        speech: "it's a beautiful day outside... ready for a bad time?",
        shirtColor: '#2563eb',
        skinColor: '#f8fafc',
        hatColor: '#38bdf8',
        triggersBattle: true,
      },
      {
        id: 'sc_trader',
        name: 'Grillby Spirit',
        role: 'trader',
        hp: 80,
        maxHp: 80,
        speed: 50,
        waypoints: [
          { tx: 7, ty: 8 },
          { tx: 9, ty: 10 },
        ],
        tradeOffers: [
          { giveId: 'ketchup', cost: 20 },
          { giveId: 'bone_shard', cost: 15 },
          { giveId: 'soul_core', cost: 20 },
          { giveId: 'bone_blade', cost: 55 },
          { giveId: 'sturdy_shovel', cost: 25 },
        ],
        taskOffer: {
          id: 'task_sancell_dig',
          title: 'Bone Excavator',
          description: 'Dig through the South Bone Wall (3 hits) or defeat a Skeleton.',
          type: 'dig_tiles',
          targetCount: 1,
          rewardMoney: 60,
        },
        speech: 'Stock up on Ketchup before facing Warden Sans!',
        shirtColor: '#f97316',
        skinColor: '#fbbf24',
      },
    ],
    schedule: [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Judgement Hour', targetAreaName: 'Soul Sanctum', targetTx: 20, targetTy: 10 },
    ],
    escapeObjective: 'Challenge Bone Sentries & Warden Sans in 60fps Soul Dodge Battles for the Bone Key—OR dig the South Bone Wall (18,16)!',
    escapeRoutes: ['Warden Sans Master Bone Key', 'South Bone Wall Tunnel (3-hit dig)'],
    secret: true,
    accentColor: '#38bdf8',
    description: 'SECRET LEVEL: A skeletal fortress built of bone walls and skull pillars. Survive Sans-style bone wave & blaster battles at 60fps!',
  },

  haunted: {
    id: 'haunted',
    name: 'Ravencrest Asylum',
    subtitle: 'Gothic Thunderstorm Manor',
    difficulty: 'Hard',
    category: 'extreme',
    theme: 'haunted',
    environmentSpeed: 95,
    width: hauntedGrid[0].length,
    height: hauntedGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: hauntedGrid,
    doors: [
      { id: 'ha_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'ha_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ha_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ha_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'ha_d4', tx: 29, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'ha_d5', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'ha_d6', tx: 8, ty: 10, orientation: 'v', lockColor: 'none' },
      { id: 'ha_d7', tx: 13, ty: 10, orientation: 'v', lockColor: 'none' },
      { id: 'ha_d8', tx: 24, ty: 10, orientation: 'v', lockColor: 'cyan' },
      { id: 'ha_d9', tx: 29, ty: 10, orientation: 'v', lockColor: 'none' },
      { id: 'ha_d10', tx: 19, ty: 13, orientation: 'h', lockColor: 'yellow' },
      { id: 'ha_exit', tx: 26, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'ha_bed', type: 'bed', tx: 2, ty: 2, label: 'Asylum Cot' },
      { id: 'ha_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'yellow_key', 'charcoal_powder', 'soap', 'duct_tape'], label: 'Patient Trunk' },
      { id: 'ha_book', type: 'bookshelf', tx: 10, ty: 2, label: 'Occult Bookshelf' },
      { id: 'ha_crate1', type: 'crate', tx: 16, ty: 2, loot: ['timber', 'sheet_metal', 'metal_file', 'crowbar'], label: 'Attic Crate' },
      { id: 'ha_desk2', type: 'desk', tx: 22, ty: 2, loot: ['cyan_key', 'battery_cell', 'wire_coil', 'duct_tape'], label: 'Seance Locker' },
      { id: 'ha_med', type: 'medical_bed', tx: 31, ty: 3, label: 'Asylum Ward' },
      { id: 'ha_vent1', type: 'vent', tx: 10, ty: 9, ventTargetTx: 27, ventTargetTy: 15, label: 'Chapel Attic Vent' },
      { id: 'ha_work', type: 'work_station', tx: 16, ty: 8, label: 'Boiler Workbench' },
      { id: 'ha_gym', type: 'gym_bench', tx: 3, ty: 12, label: 'Iron Chains Bench' },
      { id: 'ha_vend', type: 'vending_machine', tx: 32, ty: 12, label: 'Apothecary Machine' },
      { id: 'ha_cam1', type: 'camera', tx: 18, ty: 7, cameraAngle: 0, label: 'Hallway Eye Camera' },
      { id: 'ha_console', type: 'security_console', tx: 26, ty: 9, label: 'Manor Fusebox' },
      { id: 'ha_desk3', type: 'desk', tx: 30, ty: 15, loot: ['red_keycard', 'guard_outfit', 'adrenaline_shot'], label: 'Doctor Safe' },
      { id: 'ha_note1', type: 'secret_note', tx: 11, ty: 15, noteId: 'note_haunted_1', label: 'Crypt Blueprint' },
      { id: 'ha_note2', type: 'secret_note', tx: 26, ty: 3, noteId: 'note_haunted_2', label: 'Occult Memo' },
      { id: 'ha_escape1', type: 'escape_zone', tx: 26, ty: 18, label: 'Phantom Carriage Gate' },
      { id: 'ha_escape2', type: 'escape_zone', tx: 3, ty: 18, label: 'Graveyard Crypt Tunnel' },
    ],
    npcs: [
      {
        id: 'ha_g1',
        name: 'Orderly Grimm',
        role: 'guard',
        hp: 85,
        maxHp: 85,
        speed: 82,
        waypoints: [
          { tx: 4, ty: 7 },
          { tx: 22, ty: 7 },
          { tx: 22, ty: 12 },
          { tx: 4, ty: 12 },
        ],
        dropKey: 'cyan',
        shirtColor: '#334155',
        skinColor: '#e2e8f0',
        hatColor: '#7c3aed',
      },
      {
        id: 'ha_warden',
        name: 'Dr. Blackwood',
        role: 'warden',
        hp: 125,
        maxHp: 125,
        speed: 90,
        waypoints: [
          { tx: 10, ty: 15 },
          { tx: 28, ty: 15 },
        ],
        dropKey: 'red',
        shirtColor: '#1e1b4b',
        skinColor: '#e2e8f0',
        hatColor: '#f43f5e',
      },
      {
        id: 'ha_trader',
        name: 'Whispering Wade',
        role: 'trader',
        hp: 65,
        maxHp: 65,
        speed: 55,
        waypoints: [
          { tx: 15, ty: 9 },
          { tx: 17, ty: 11 },
        ],
        tradeOffers: [
          { giveId: 'crowbar', cost: 28 },
          { giveId: 'smoke_bomb', cost: 26 },
          { giveId: 'sturdy_shovel', cost: 30 },
          { giveId: 'adrenaline_shot', cost: 38 },
        ],
        taskOffer: {
          id: 'task_haunted_dig',
          title: 'Dig Crypt Exit',
          description: 'Dig 1 soft dirt wall or knock out 1 Orderly.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 55,
        },
        speech: 'Watch the lightning & cameras! Smoke bombs make you invisible!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#94a3b8',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 16 : s.phase === 'EXERCISE' ? 3 : s.phase === 'ROLL_CALL' ? 16 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 8 : s.phase === 'EXERCISE' ? 12 : s.phase === 'ROLL_CALL' ? 12 : 4,
    })),
    escapeObjective: '3 Escapes: Dig Crypt Tunnel (3,17), Crowbar the Chapel Attic Vent, OR unlock the Phantom Carriage Gate!',
    escapeRoutes: ['Phantom Carriage Gate (Red Keycard)', 'Crypt Dirt Tunnel (3-hit dig)', 'Chapel Attic Vent Bypass (Crowbar)'],
    accentColor: '#a855f7',
    description: 'Storm-lashed gothic manor patrolled by ghostly orderlies and sweeping surveillance eyes. Study occult books and tunnel beneath the crypt.',
  },

  cyber: {
    id: 'cyber',
    name: 'Neo-Tokyo Grid 88',
    subtitle: 'Cyberpunk Laser Vault',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'cyber',
    environmentSpeed: 280,
    width: cyberGrid[0].length,
    height: cyberGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: cyberGrid,
    doors: [
      { id: 'cy_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'cy_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'cy_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'cy_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'cy_d4', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'cy_d5', tx: 18, ty: 8, orientation: 'v', lockColor: 'cyan' },
      { id: 'cy_d6', tx: 13, ty: 10, orientation: 'h', lockColor: 'none' },
      { id: 'cy_d7', tx: 28, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'cy_exit', tx: 29, ty: 14, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'cy_bed', type: 'bed', tx: 2, ty: 2, label: 'Cyber Pod' },
      { id: 'cy_desk1', type: 'desk', tx: 2, ty: 5, loot: ['yellow_key', 'battery_cell', 'wire_coil', 'duct_tape', 'metal_file'], label: 'Pod Terminal' },
      { id: 'cy_book', type: 'bookshelf', tx: 11, ty: 2, label: 'Data Archive' },
      { id: 'cy_crate1', type: 'crate', tx: 16, ty: 2, loot: ['wire_cutters', 'sheet_metal', 'battery_cell', 'charcoal_powder'], label: 'Circuit Crate' },
      { id: 'cy_desk2', type: 'desk', tx: 23, ty: 2, loot: ['pickaxe', 'cyan_key', 'emp_device'], label: 'Server Armory' },
      { id: 'cy_med', type: 'medical_bed', tx: 33, ty: 3, label: 'Nano-Heal Bay' },
      { id: 'cy_work', type: 'work_station', tx: 10, ty: 8, label: 'Tech Forge' },
      { id: 'cy_vend', type: 'vending_machine', tx: 34, ty: 8, label: 'Neon Stim Machine' },
      { id: 'cy_cam1', type: 'camera', tx: 21, ty: 8, cameraAngle: 1.2, label: 'Grid Optical Cam' },
      { id: 'cy_cam2', type: 'camera', tx: 20, ty: 12, cameraAngle: 3.1, label: 'Vault Drone Cam' },
      { id: 'cy_console', type: 'security_console', tx: 25, ty: 12, label: 'Mainframe Override' },
      { id: 'cy_desk3', type: 'desk', tx: 32, ty: 12, loot: ['red_keycard', 'stun_taser', 'riot_shield'], label: 'SysAdmin Vault' },
      { id: 'cy_note1', type: 'secret_note', tx: 5, ty: 8, noteId: 'note_cyber_1', label: 'Server Wall Exploit' },
      { id: 'cy_note2', type: 'secret_note', tx: 29, ty: 4, noteId: 'note_cyber_2', label: 'Mainframe Note' },
      { id: 'cy_escape1', type: 'escape_zone', tx: 29, ty: 15, label: 'Neon Helipad Escape' },
      { id: 'cy_escape2', type: 'escape_zone', tx: 0, ty: 8, label: 'West Fiber-Optic Pod' },
      { id: 'cy_escape3', type: 'escape_zone', tx: 18, ty: 0, label: 'North Hoverbike Jump' },
    ],
    npcs: [
      {
        id: 'cy_g1',
        name: 'Cyber Enforcer',
        role: 'guard',
        hp: 95,
        maxHp: 95,
        speed: 88,
        waypoints: [
          { tx: 6, ty: 7 },
          { tx: 16, ty: 7 },
          { tx: 16, ty: 9 },
        ],
        dropKey: 'cyan',
        shirtColor: '#0ea5e9',
        skinColor: '#f1c27d',
        hatColor: '#f43f5e',
      },
      {
        id: 'cy_warden',
        name: 'Warden Kurosawa',
        role: 'warden',
        hp: 135,
        maxHp: 135,
        speed: 96,
        waypoints: [
          { tx: 10, ty: 12 },
          { tx: 30, ty: 12 },
        ],
        dropKey: 'red',
        shirtColor: '#312e81',
        skinColor: '#f1c27d',
        hatColor: '#22d3ee',
      },
      {
        id: 'cy_trader',
        name: 'Zero-Cool Kai',
        role: 'trader',
        hp: 75,
        maxHp: 75,
        speed: 62,
        waypoints: [
          { tx: 22, ty: 8 },
          { tx: 26, ty: 8 },
        ],
        tradeOffers: [
          { giveId: 'emp_device', cost: 45 },
          { giveId: 'stun_taser', cost: 65 },
          { giveId: 'wire_cutters', cost: 35 },
          { giveId: 'pickaxe', cost: 45 },
        ],
        taskOffer: {
          id: 'task_cyber_work',
          title: 'Mine Crypto-Chips',
          description: 'Complete 2 shifts at the Tech Forge.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 65,
        },
        speech: 'Craft an EMP Disruptor to fry all cameras & pop Cyan locks!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#22d3ee',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 10 : s.phase === 'ROLL_CALL' ? 14 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 8 : s.phase === 'ROLL_CALL' ? 12 : 4,
    })),
    escapeObjective: '3 Escapes: Smash Weak Wall (1,8), Cut North Hoverbike Fence (18,1), OR take the Helipad!',
    escapeRoutes: ['West Data-Wall Breach (Pickaxe/Shovel)', 'North Hoverbike Fence (Wire Cutters)', 'Neon Helipad (Red Keycard)'],
    accentColor: '#22d3ee',
    description: 'High-altitude neon vault suspended over Neo-Tokyo. Hack mainframe consoles, fry optical cameras with EMPs, and hijack a hoverbike.',
  },

  jungle: {
    id: 'jungle',
    name: 'Canopy Stockade',
    subtitle: 'Treetop Bamboo Fortress',
    difficulty: 'Hard',
    category: 'facility',
    theme: 'jungle',
    environmentSpeed: 90,
    width: jungleGrid[0].length,
    height: jungleGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: jungleGrid,
    doors: [
      { id: 'jg_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'jg_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'jg_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'jg_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'jg_d4', tx: 29, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'jg_d5', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'jg_d6', tx: 13, ty: 11, orientation: 'h', lockColor: 'none' },
      { id: 'jg_d7', tx: 26, ty: 13, orientation: 'h', lockColor: 'cyan' },
      { id: 'jg_exit', tx: 26, ty: 16, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'jg_bed', type: 'bed', tx: 2, ty: 2, label: 'Bamboo Hammock' },
      { id: 'jg_desk1', type: 'desk', tx: 2, ty: 5, loot: ['yellow_key', 'crowbar', 'sock', 'soap', 'duct_tape'], label: 'Hut Footlocker' },
      { id: 'jg_vent1', type: 'vent', tx: 11, ty: 3, ventTargetTx: 29, ventTargetTy: 14, label: 'Guardhouse Floor Vent' },
      { id: 'jg_crate1', type: 'crate', tx: 16, ty: 2, loot: ['metal_file', 'wire_coil', 'sheet_metal', 'timber'], label: 'Supply Basket' },
      { id: 'jg_desk2', type: 'desk', tx: 23, ty: 2, loot: ['wire_cutters', 'cyan_key', 'energy_drink'], label: 'Scout Chest' },
      { id: 'jg_med', type: 'medical_bed', tx: 31, ty: 3, label: 'Herbal Infirmary' },
      { id: 'jg_work', type: 'work_station', tx: 11, ty: 9, label: 'Vine Craft Table' },
      { id: 'jg_gym', type: 'gym_bench', tx: 16, ty: 9, label: 'Log Pull-up Rack' },
      { id: 'jg_book', type: 'bookshelf', tx: 28, ty: 9, label: 'Botany Atlas' },
      { id: 'jg_vend', type: 'vending_machine', tx: 32, ty: 11, label: 'Coconut Drink Dispenser' },
      { id: 'jg_desk3', type: 'desk', tx: 30, ty: 14, loot: ['red_keycard', 'guard_outfit', 'grappling_hook'], label: 'Commander Hut Safe' },
      { id: 'jg_note1', type: 'secret_note', tx: 5, ty: 12, noteId: 'note_jungle_1', label: 'Zipline Note' },
      { id: 'jg_note2', type: 'secret_note', tx: 22, ty: 10, noteId: 'note_jungle_2', label: 'Scout Scroll' },
      { id: 'jg_escape1', type: 'escape_zone', tx: 26, ty: 17, label: 'Treehouse Hang-Glider' },
      { id: 'jg_escape2', type: 'escape_zone', tx: 8, ty: 17, label: 'Canopy Zipline Escape' },
    ],
    npcs: [
      {
        id: 'jg_g1',
        name: 'Ranger Cruz',
        role: 'guard',
        hp: 80,
        maxHp: 80,
        speed: 82,
        waypoints: [
          { tx: 4, ty: 12 },
          { tx: 24, ty: 12 },
          { tx: 24, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#15803d',
        skinColor: '#e0a96d',
        hatColor: '#78350f',
      },
      {
        id: 'jg_warden',
        name: 'Warden Kongo',
        role: 'warden',
        hp: 120,
        maxHp: 120,
        speed: 88,
        waypoints: [
          { tx: 10, ty: 15 },
          { tx: 29, ty: 15 },
        ],
        dropKey: 'red',
        shirtColor: '#14532d',
        skinColor: '#d99b66',
        hatColor: '#f59e0b',
      },
      {
        id: 'jg_inmate',
        name: 'Breezy Mac',
        role: 'inmate',
        hp: 60,
        maxHp: 60,
        speed: 65,
        waypoints: [
          { tx: 5, ty: 8 },
          { tx: 7, ty: 12 },
        ],
        speech: 'Pay me $25 and I will lure those Rangers away!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
      },
      {
        id: 'jg_trader',
        name: 'Tarzan Tom',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 58,
        waypoints: [
          { tx: 20, ty: 8 },
          { tx: 22, ty: 11 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 30 },
          { giveId: 'crowbar', cost: 28 },
          { giveId: 'grappling_hook', cost: 55 },
          { giveId: 'medkit', cost: 24 },
        ],
        taskOffer: {
          id: 'task_jungle_work',
          title: 'Rope Weaving',
          description: 'Complete 2 shifts at the Vine Craft Table.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 50,
        },
        speech: 'Cut the South Wire Fence (8,16) for a wild zipline exit!',
        shirtColor: '#ea580c',
        skinColor: '#f1c27d',
        hairColor: '#451a03',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 11 : s.phase === 'EXERCISE' ? 16 : s.phase === 'ROLL_CALL' ? 18 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 9 : s.phase === 'EXERCISE' ? 9 : s.phase === 'ROLL_CALL' ? 12 : 4,
    })),
    escapeObjective: '3 Escapes: Cut South Zipline Fence (8,16), Crowbar Guardhouse Vent, OR glide from the Red Exit!',
    escapeRoutes: ['Canopy Zipline (Wire Cutters)', 'Guardhouse Vent Bypass (Crowbar)', 'Treehouse Hang-Glider (Red Keycard)'],
    accentColor: '#4ade80',
    description: 'Elevated bamboo prison built high above raging jungle rapids. Bribe inmates for distractions, cut vine meshes, and ride canopy ziplines.',
  },

  casino: {
    id: 'casino',
    name: 'Bellagio Vault',
    subtitle: 'High-Roller Underground Casino',
    difficulty: 'Hard',
    category: 'facility',
    theme: 'casino',
    environmentSpeed: 240,
    width: casinoGrid[0].length,
    height: casinoGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: casinoGrid,
    doors: [
      { id: 'ca_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'ca_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ca_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ca_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'ca_d4', tx: 29, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'ca_d5', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'ca_d6', tx: 15, ty: 11, orientation: 'h', lockColor: 'none' },
      { id: 'ca_d7', tx: 20, ty: 13, orientation: 'v', lockColor: 'cyan' },
      { id: 'ca_exit', tx: 26, ty: 16, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'ca_bed', type: 'bed', tx: 2, ty: 2, label: 'VIP Suite Bed' },
      { id: 'ca_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'yellow_key', 'charcoal_powder', 'soap', 'duct_tape'], label: 'Dealer Drawer' },
      { id: 'ca_crate1', type: 'crate', tx: 15, ty: 2, loot: ['timber', 'sheet_metal', 'metal_file', 'wire_coil'], label: 'Chip Crate' },
      { id: 'ca_desk2', type: 'desk', tx: 22, ty: 2, loot: ['cyan_key', 'crowbar', 'lockpick'], label: 'Cashier Cage' },
      { id: 'ca_med', type: 'medical_bed', tx: 31, ty: 3, label: 'Lounge Aid' },
      { id: 'ca_work', type: 'work_station', tx: 16, ty: 8, label: 'Slot Repair Bench' },
      { id: 'ca_book', type: 'bookshelf', tx: 3, ty: 8, label: 'Card-Counting Guide' },
      { id: 'ca_vend', type: 'vending_machine', tx: 32, ty: 8, label: 'Espresso & Meds' },
      { id: 'ca_vent1', type: 'vent', tx: 25, ty: 8, ventTargetTx: 5, ventTargetTy: 14, label: 'VIP Lounge Vent' },
      { id: 'ca_cam1', type: 'camera', tx: 16, ty: 13, cameraAngle: 2.0, label: 'Vault Eye Camera' },
      { id: 'ca_console', type: 'security_console', tx: 24, ty: 13, label: 'Vault Laser Terminal' },
      { id: 'ca_desk3', type: 'desk', tx: 31, ty: 14, loot: ['red_keycard', 'guard_outfit', 'riot_shield'], label: 'Pit Boss Vault' },
      { id: 'ca_note1', type: 'secret_note', tx: 10, ty: 14, noteId: 'note_casino_1', label: 'Vault Tunnel Plan' },
      { id: 'ca_note2', type: 'secret_note', tx: 27, ty: 5, noteId: 'note_casino_2', label: 'Pit Boss Memo' },
      { id: 'ca_escape1', type: 'escape_zone', tx: 26, ty: 17, label: 'Getaway Limo' },
      { id: 'ca_escape2', type: 'escape_zone', tx: 3, ty: 17, label: 'Armored Cash Van Tunnel' },
    ],
    npcs: [
      {
        id: 'ca_g1',
        name: 'Bouncer Rocky',
        role: 'guard',
        hp: 90,
        maxHp: 90,
        speed: 82,
        waypoints: [
          { tx: 4, ty: 7 },
          { tx: 20, ty: 7 },
          { tx: 20, ty: 10 },
        ],
        dropKey: 'cyan',
        shirtColor: '#1e293b',
        skinColor: '#f1c27d',
        hatColor: '#facc15',
      },
      {
        id: 'ca_warden',
        name: 'Pit Boss Moretti',
        role: 'warden',
        hp: 130,
        maxHp: 130,
        speed: 90,
        waypoints: [
          { tx: 22, ty: 14 },
          { tx: 29, ty: 14 },
        ],
        dropKey: 'red',
        shirtColor: '#7f1d1d',
        skinColor: '#f1c27d',
        hatColor: '#f59e0b',
      },
      {
        id: 'ca_trader',
        name: 'Ocean Danny',
        role: 'trader',
        hp: 70,
        maxHp: 70,
        speed: 58,
        waypoints: [
          { tx: 12, ty: 8 },
          { tx: 14, ty: 10 },
        ],
        tradeOffers: [
          { giveId: 'sturdy_shovel', cost: 28 },
          { giveId: 'crowbar', cost: 30 },
          { giveId: 'riot_shield', cost: 40 },
          { giveId: 'smoke_bomb', cost: 25 },
        ],
        taskOffer: {
          id: 'task_casino_dig',
          title: 'Heist Prep',
          description: 'Dig 1 tunnel tile or finish 2 repair shifts.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 60,
        },
        speech: 'Take the VIP Vent at (25,8) or dig out under the SW Vault!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#1e293b',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 16 : s.phase === 'ROLL_CALL' ? 14 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 8 : s.phase === 'ROLL_CALL' ? 10 : 4,
    })),
    escapeObjective: '3 Escapes: Dig Armored Van Tunnel (3,16), Crowbar VIP Lounge Vent, OR take the Getaway Limo!',
    escapeRoutes: ['Armored Van Tunnel (3-hit dig)', 'VIP Lounge Vent Bypass (Crowbar)', 'Getaway Limo (Red Keycard)'],
    accentColor: '#f59e0b',
    description: 'Glittering crimson-and-gold casino detention wing above an underground vault. Dodge optical cameras, heist armor vests, and peel out in a limo.',
  },

  museum: {
    id: 'museum',
    name: 'Louvre Detention Wing',
    subtitle: 'Midnight Sky-Museum',
    difficulty: 'Normal',
    category: 'facility',
    theme: 'museum',
    environmentSpeed: 40,
    width: museumGrid[0].length,
    height: museumGrid.length,
    spawnTx: 4,
    spawnTy: 4,
    tiles: museumGrid,
    doors: [
      { id: 'mu_d0', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'mu_d1', tx: 5, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'mu_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'mu_d3', tx: 19, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'mu_d4', tx: 29, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'mu_d5', tx: 24, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'mu_d6', tx: 17, ty: 11, orientation: 'h', lockColor: 'cyan' },
      { id: 'mu_exit', tx: 25, ty: 15, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'mu_bed', type: 'bed', tx: 2, ty: 2, label: 'Curator Cot' },
      { id: 'mu_desk1', type: 'desk', tx: 2, ty: 5, loot: ['plastic_spoon', 'yellow_key', 'metal_file', 'duct_tape'], label: 'Restoration Desk' },
      { id: 'mu_crate1', type: 'crate', tx: 15, ty: 2, loot: ['timber', 'sheet_metal', 'wire_coil', 'battery_cell'], label: 'Art Crate' },
      { id: 'mu_desk2', type: 'desk', tx: 22, ty: 2, loot: ['cyan_key', 'wire_cutters', 'lockpick'], label: 'Egypt Artifact Safe' },
      { id: 'mu_med', type: 'medical_bed', tx: 31, ty: 3, label: 'First Aid Alcove' },
      { id: 'mu_book', type: 'bookshelf', tx: 3, ty: 8, label: 'Art History Stacks' },
      { id: 'mu_work', type: 'work_station', tx: 12, ty: 9, label: 'Sculpture Bench' },
      { id: 'mu_vend', type: 'vending_machine', tx: 20, ty: 9, label: 'Gallery Cafe Machine' },
      { id: 'mu_cam1', type: 'camera', tx: 17, ty: 7, cameraAngle: 0.7, label: 'Skylight Security Cam' },
      { id: 'mu_console', type: 'security_console', tx: 28, ty: 8, label: 'Exhibit Alarm Box' },
      { id: 'mu_desk3', type: 'desk', tx: 29, ty: 13, loot: ['red_keycard', 'guard_outfit', 'medkit'], label: 'Curator Vault' },
      { id: 'mu_note1', type: 'secret_note', tx: 31, ty: 9, noteId: 'note_museum_1', label: 'Skylight Rappel Plan' },
      { id: 'mu_note2', type: 'secret_note', tx: 11, ty: 13, noteId: 'note_museum_2', label: 'Egypt Dig Blueprint' },
      { id: 'mu_escape1', type: 'escape_zone', tx: 25, ty: 16, label: 'Night Metro Escape' },
      { id: 'mu_escape2', type: 'escape_zone', tx: 7, ty: 16, label: 'Egypt Courtyard Tunnel' },
      { id: 'mu_escape3', type: 'escape_zone', tx: 35, ty: 9, label: 'Paris Rooftop Rappel' },
    ],
    npcs: [
      {
        id: 'mu_g1',
        name: 'Docent Guard',
        role: 'guard',
        hp: 75,
        maxHp: 75,
        speed: 78,
        waypoints: [
          { tx: 6, ty: 7 },
          { tx: 26, ty: 7 },
          { tx: 26, ty: 10 },
        ],
        dropKey: 'cyan',
        shirtColor: '#1e3a8a',
        skinColor: '#f1c27d',
        hatColor: '#f8fafc',
      },
      {
        id: 'mu_warden',
        name: 'Curator Monet',
        role: 'warden',
        hp: 115,
        maxHp: 115,
        speed: 86,
        waypoints: [
          { tx: 10, ty: 13 },
          { tx: 27, ty: 13 },
        ],
        dropKey: 'red',
        shirtColor: '#0f172a',
        skinColor: '#f1c27d',
        hatColor: '#ef4444',
      },
      {
        id: 'mu_trader',
        name: 'Phantom Lupin',
        role: 'trader',
        hp: 65,
        maxHp: 65,
        speed: 62,
        waypoints: [
          { tx: 4, ty: 9 },
          { tx: 6, ty: 10 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 28 },
          { giveId: 'sturdy_shovel', cost: 26 },
          { giveId: 'emp_device', cost: 42 },
          { giveId: 'smoke_bomb', cost: 24 },
        ],
        taskOffer: {
          id: 'task_museum_guard',
          title: 'Midnight Heist',
          description: 'Knock out 1 Museum Guard or work 2 Sculpture shifts.',
          type: 'ko_guard',
          targetCount: 1,
          rewardMoney: 50,
        },
        speech: 'Snip the East Skylight Fence (34,9) or dig beneath Egypt Exhibit!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#0f172a',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 12 : s.phase === 'ROLL_CALL' ? 17 : 4,
      targetTy: s.phase === 'WORK_TIME' ? 9 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective: '3 Escapes: Cut East Skylight Fence (34,9), Dig Egypt Tunnel (7,15), OR take the Night Metro!',
    escapeRoutes: ['East Skylight Rappel (Wire Cutters)', 'Egypt Excavation Tunnel (3-hit dig)', 'Night Metro Gate (Red Keycard)'],
    accentColor: '#e2e8f0',
    description: 'Moonlit marble gallery and Egyptian relic wing overlooking Paris. Study art stacks for INT, dodge museum cams, and vanish into the night.',
  },

  moonbase: {
    id: 'moonbase',
    name: 'Titan-7 Bio-Dome',
    subtitle: 'Alien Colony Research Prison',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'moonbase',
    environmentSpeed: 65,
    width: moonbaseGrid[0].length,
    height: moonbaseGrid.length,
    spawnTx: 5,
    spawnTy: 4,
    tiles: moonbaseGrid,
    doors: [
      { id: 'mb_d0', tx: 10, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'mb_d1', tx: 8, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'mb_d2', tx: 21, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'mb_d3', tx: 25, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'mb_d4', tx: 19, ty: 9, orientation: 'v', lockColor: 'green' },
      { id: 'mb_d5', tx: 26, ty: 11, orientation: 'h', lockColor: 'cyan' },
      { id: 'mb_exit', tx: 28, ty: 14, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'mb_bed', type: 'bed', tx: 4, ty: 2, label: 'Stasis Bunk' },
      { id: 'mb_desk1', type: 'desk', tx: 4, ty: 5, loot: ['yellow_key', 'pickaxe', 'battery_cell', 'wire_coil', 'duct_tape'], label: 'Bio Locker' },
      { id: 'mb_book', type: 'bookshelf', tx: 13, ty: 2, label: 'Xenobiology Archive' },
      { id: 'mb_crate1', type: 'crate', tx: 18, ty: 2, loot: ['crowbar', 'sheet_metal', 'charcoal_powder', 'soap'], label: 'Alloy Crate' },
      { id: 'mb_vent1', type: 'vent', tx: 28, ty: 3, ventTargetTx: 28, ventTargetTy: 12, label: 'Cryo-Bay Vent' },
      { id: 'mb_med', type: 'medical_bed', tx: 31, ty: 3, label: 'Alien Med-Pod' },
      { id: 'mb_work', type: 'work_station', tx: 9, ty: 9, label: 'Reactor Forge' },
      { id: 'mb_vend', type: 'vending_machine', tx: 15, ty: 8, label: 'Plasma Stim Machine' },
      { id: 'mb_cam1', type: 'camera', tx: 23, ty: 9, cameraAngle: 2.2, label: 'Bio-Scan Camera' },
      { id: 'mb_console', type: 'security_console', tx: 30, ty: 9, label: 'Dome Airlock Console' },
      { id: 'mb_desk2', type: 'desk', tx: 31, ty: 13, loot: ['red_keycard', 'stun_taser', 'adrenaline_shot'], label: 'Warden Armory' },
      { id: 'mb_note1', type: 'secret_note', tx: 5, ty: 8, noteId: 'note_moonbase_1', label: 'Dome Breach Note' },
      { id: 'mb_note2', type: 'secret_note', tx: 25, ty: 3, noteId: 'note_moonbase_2', label: 'Alien Core Stash' },
      { id: 'mb_escape1', type: 'escape_zone', tx: 28, ty: 15, label: 'Research Shuttle Pad' },
      { id: 'mb_escape2', type: 'escape_zone', tx: 2, ty: 8, label: 'Hijacked Alien Saucer' },
    ],
    npcs: [
      {
        id: 'mb_g1',
        name: 'Cryo Trooper',
        role: 'guard',
        hp: 95,
        maxHp: 95,
        speed: 86,
        waypoints: [
          { tx: 7, ty: 7 },
          { tx: 17, ty: 7 },
          { tx: 17, ty: 10 },
        ],
        dropKey: 'cyan',
        shirtColor: '#4c1d95',
        skinColor: '#c4b5fd',
        hatColor: '#22d3ee',
      },
      {
        id: 'mb_warden',
        name: 'Warden Xylar',
        role: 'warden',
        hp: 135,
        maxHp: 135,
        speed: 92,
        waypoints: [
          { tx: 8, ty: 12 },
          { tx: 29, ty: 12 },
        ],
        dropKey: 'red',
        shirtColor: '#312e81',
        skinColor: '#a7f3d0',
        hatColor: '#f43f5e',
      },
      {
        id: 'mb_trader',
        name: 'Lyra-7',
        role: 'trader',
        hp: 75,
        maxHp: 75,
        speed: 60,
        waypoints: [
          { tx: 22, ty: 7 },
          { tx: 27, ty: 7 },
        ],
        tradeOffers: [
          { giveId: 'emp_device', cost: 40 },
          { giveId: 'adrenaline_shot', cost: 34 },
          { giveId: 'stun_taser', cost: 60 },
          { giveId: 'pickaxe', cost: 42 },
        ],
        taskOffer: {
          id: 'task_moon_work',
          title: 'Stabilize Bio-Core',
          description: 'Work 2 shifts at the Reactor Forge.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 65,
        },
        speech: 'Crack that Weak Bio-Wall (3,8) to hijack the Alien Saucer!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#a855f7',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 9 : s.phase === 'ROLL_CALL' ? 15 : 5,
      targetTy: s.phase === 'WORK_TIME' ? 9 : s.phase === 'ROLL_CALL' ? 12 : 4,
    })),
    escapeObjective: '3 Escapes: Smash Bio-Dome Wall (3,8) for the Saucer, Crowbar Cryo Vent, OR launch the Shuttle!',
    escapeRoutes: ['Alien Saucer Breach (3-hit weak wall)', 'Cryo-Bay Vent Bypass (Crowbar)', 'Research Shuttle (Red Keycard)'],
    accentColor: '#c084fc',
    description: 'Bioluminescent alien detention dome floating inside Titan’s violet nebula. Breach meteor-cracked glass, EMP cameras, and steal a flying saucer.',
  },
  inferno: {
    id: 'inferno',
    name: 'Tartarus Block IX',
    subtitle: 'Boiling Hellscape Supermax',
    difficulty: 'Hell',
    category: 'extreme',
    theme: 'inferno',
    environmentSpeed: 95,
    width: 38,
    height: 20,
    spawnTx: 6,
    spawnTy: 4,
    tiles: parseGrid([
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
      '@@@@HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH@@@@',
      '@@@@HRRRRRHrrrrrHRRRRRRRRRRHmmmmrH@@@@',
      '@@@@HRRRRRHRRRRRHRRRRRRRRRRHmmmmrH@@@@',
      '@@@@HRRRRRRRRRRRHRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRHRRRRRHRRRRRRRRRRHmmmmrH@@@@',
      '@@@@HHHHHRHHHHHHHRHHHHHRHHHHHHHHHH@@@@',
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HRRRlRRRRlRRRRRRRlRRRRlRRRRRRH@@@@',
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HHHHHRHHHHHHHRHHHHHRHHHHHHHHHH@@@@',
      '@@@@HRRRRRHRRRRRRRRRRRRRHRRRRRRRRH@@@@',
      '@@@@HRRRRRHRRRRRrrrrrRRRHRRRRRRRRFRR@@',
      '@@@@HRRRRRHRRRRRrrrrrRRRHRRRRRRRRH@@@@',
      '@@@@HRRRRRHRRRRRrrrrrRRRHRRRRRRRRH@@@@',
      '@@@@HRRRRRHRRRRRrrrrrRRRHRRRRRRRRH@@@@',
      '@@RdXRRRRRHRRRRRrrrrrRRRHHHHHHHHHH@@@@',
      '@@@@HHHHHHHHHHHHHHHRHHHHHHHHHHHHHH@@@@',
      '@@@@@@@@@@@@@@@@@@RRR@@@@@@@@@@@@@@@@@',
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
    ]),
    doors: [
      { id: 'inf_d0', tx: 10, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'inf_d1', tx: 9, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'inf_d2', tx: 17, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'inf_d3', tx: 23, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'inf_d4', tx: 27, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'inf_d5', tx: 9, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'inf_d6', tx: 17, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'inf_d7', tx: 23, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'inf_exit', tx: 19, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'inf_bed', type: 'bed', tx: 5, ty: 2, label: 'Iron Hell-Bunk' },
      { id: 'inf_desk1', type: 'desk', tx: 8, ty: 2, loot: ['sheet_metal', 'duct_tape', 'sock', 'wire_coil'], label: 'Scorched Footlocker' },
      { id: 'inf_det1', type: 'detector', tx: 22, ty: 13, label: 'Sanctum Contraband Arch' },
      { id: 'inf_det2', type: 'detector', tx: 26, ty: 7, label: 'Armory Contraband Arch' },
      { id: 'inf_note1', type: 'secret_note', tx: 5, ty: 5, noteId: 'note_inferno_1', label: 'Hell-Protocol Memo' },
      { id: 'inf_book1', type: 'bookshelf', tx: 12, ty: 2, label: 'Grimoire Rack' },
      { id: 'inf_desk2', type: 'desk', tx: 14, ty: 2, loot: ['yellow_key', 'crowbar', 'soap', 'charcoal_powder'], label: 'Archivist Desk' },
      { id: 'inf_gym', type: 'gym_bench', tx: 11, ty: 5, label: 'Hell-Iron Bench' },
      { id: 'inf_work', type: 'work_station', tx: 6, ty: 7, label: 'Brimstone Forge' },
      { id: 'inf_vend', type: 'vending_machine', tx: 31, ty: 7, label: 'Hellfire Stim Dispenser' },
      { id: 'inf_cam1', type: 'camera', tx: 17, ty: 7, cameraAngle: 1.57, label: 'Yard Panopticon Cam' },
      { id: 'inf_cam2', type: 'camera', tx: 29, ty: 8, cameraAngle: 3.14, label: 'East Corridor Cam' },
      { id: 'inf_crate1', type: 'crate', tx: 18, ty: 2, loot: ['cyan_key', 'pickaxe', 'battery_cell', 'sheet_metal'], label: 'Hellguard Armory Crate' },
      { id: 'inf_console1', type: 'security_console', tx: 21, ty: 2, label: 'North Security Console' },
      { id: 'inf_med', type: 'medical_bed', tx: 25, ty: 2, label: 'Obsidian Med-Pod' },
      { id: 'inf_cam3', type: 'camera', tx: 25, ty: 5, cameraAngle: -2.35, label: 'Armory Watch Cam' },
      { id: 'inf_note2', type: 'secret_note', tx: 28, ty: 2, noteId: 'note_inferno_2', label: 'Double-Tunnel Plan' },
      { id: 'inf_vent1', type: 'vent', tx: 31, ty: 3, ventTargetTx: 28, ventTargetTy: 12, label: 'Soot Chute Vent' },
      { id: 'inf_desk3', type: 'desk', tx: 31, ty: 5, loot: ['red_keycard', 'wire_cutters', 'adrenaline_shot', 'stun_taser'], label: 'Malphas Vault Locker' },
      { id: 'inf_crate2', type: 'crate', tx: 5, ty: 12, loot: ['sturdy_shovel', 'guard_outfit', 'energy_drink', 'duct_tape'], label: 'Boiler Contraband Stash' },
      { id: 'inf_gen', type: 'generator', tx: 6, ty: 13, label: 'Brimstone Grid Generator' },
      { id: 'inf_console2', type: 'security_console', tx: 6, ty: 15, label: 'Boiler Override Console' },
      { id: 'inf_book2', type: 'bookshelf', tx: 12, ty: 15, label: 'Demonology Archive' },
      { id: 'inf_cam4', type: 'camera', tx: 18, ty: 12, cameraAngle: 1.57, label: 'Sanctum Eye Cam' },
      { id: 'inf_note3', type: 'secret_note', tx: 22, ty: 11, noteId: 'note_inferno_3', label: 'Soot Chute Note' },
      { id: 'inf_vent2', type: 'vent', tx: 28, ty: 12, ventTargetTx: 31, ventTargetTy: 3, label: 'Return Chute Vent' },
      { id: 'inf_crate3', type: 'crate', tx: 26, ty: 14, loot: ['medkit', 'smoke_bomb', 'sheet_metal'], label: 'Bastion Breach Kit' },
      { id: 'inf_escape1', type: 'escape_zone', tx: 2, ty: 16, label: 'Stygian Ferry Skiff' },
      { id: 'inf_escape2', type: 'escape_zone', tx: 34, ty: 12, label: 'Abyssal Wing-Glider' },
      { id: 'inf_escape3', type: 'escape_zone', tx: 19, ty: 18, label: 'Infernal Portal Bridge' },
    ],
    npcs: [
      {
        id: 'inf_g1',
        name: 'Hellhound Guard',
        role: 'guard',
        hp: 95,
        maxHp: 95,
        speed: 84,
        waypoints: [
          { tx: 7, ty: 9 },
          { tx: 30, ty: 9 },
          { tx: 30, ty: 7 },
          { tx: 7, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#450a0a',
        skinColor: '#fca5a5',
        hatColor: '#dc2626',
      },
      {
        id: 'inf_g2',
        name: 'Cinder Butcher',
        role: 'guard',
        hp: 98,
        maxHp: 98,
        speed: 85,
        waypoints: [
          { tx: 28, ty: 7 },
          { tx: 10, ty: 7 },
          { tx: 10, ty: 9 },
          { tx: 28, ty: 9 },
        ],
        dropKey: 'yellow',
        shirtColor: '#7f1d1d',
        skinColor: '#fdba74',
        hatColor: '#ea580c',
      },
      {
        id: 'inf_g3',
        name: 'Brimstone Enforcer',
        role: 'guard',
        hp: 100,
        maxHp: 100,
        speed: 85,
        waypoints: [
          { tx: 18, ty: 4 },
          { tx: 25, ty: 4 },
        ],
        dropKey: 'green',
        shirtColor: '#3b0764',
        skinColor: '#fecaca',
        hatColor: '#f59e0b',
      },
      {
        id: 'inf_g4',
        name: 'Abyssal Sentinel',
        role: 'guard',
        hp: 102,
        maxHp: 102,
        speed: 86,
        waypoints: [
          { tx: 12, ty: 12 },
          { tx: 22, ty: 12 },
          { tx: 22, ty: 14 },
          { tx: 12, ty: 14 },
        ],
        shirtColor: '#1e1b4b',
        skinColor: '#fda4af',
        hatColor: '#f43f5e',
      },
      {
        id: 'inf_g5',
        name: 'Boiler Executioner',
        role: 'guard',
        hp: 100,
        maxHp: 100,
        speed: 85,
        waypoints: [
          { tx: 7, ty: 12 },
          { tx: 8, ty: 15 },
          { tx: 5, ty: 15 },
          { tx: 5, ty: 13 },
        ],
        shirtColor: '#450a0a',
        skinColor: '#fda4af',
        hatColor: '#f97316',
      },
      {
        id: 'inf_g6',
        name: 'Bastion Cerberus',
        role: 'guard',
        hp: 104,
        maxHp: 104,
        speed: 86,
        waypoints: [
          { tx: 26, ty: 12 },
          { tx: 31, ty: 12 },
          { tx: 31, ty: 15 },
          { tx: 28, ty: 15 },
        ],
        shirtColor: '#3b0764',
        skinColor: '#fca5a5',
        hatColor: '#dc2626',
      },
      {
        id: 'inf_warden',
        name: 'Demon Warden Malphas',
        role: 'warden',
        hp: 155,
        maxHp: 155,
        speed: 94,
        waypoints: [
          { tx: 15, ty: 13 },
          { tx: 21, ty: 13 },
          { tx: 21, ty: 15 },
          { tx: 15, ty: 15 },
        ],
        dropKey: 'red',
        shirtColor: '#090203',
        skinColor: '#ef4444',
        hatColor: '#facc15',
      },
      {
        id: 'inf_trader',
        name: 'Ashen Broker Azazel',
        role: 'trader',
        hp: 90,
        maxHp: 90,
        speed: 64,
        waypoints: [
          { tx: 12, ty: 4 },
          { tx: 15, ty: 4 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 95 },
          { giveId: 'emp_device', cost: 85 },
          { giveId: 'riot_shield', cost: 90 },
          { giveId: 'smoke_bomb', cost: 65 },
          { giveId: 'adrenaline_shot', cost: 60 },
        ],
        taskOffer: {
          id: 'task_inferno_forge',
          title: 'Forge Hell-Iron',
          description: 'Work 3 grueling shifts at the Brimstone Forge.',
          type: 'work_shifts',
          targetCount: 3,
          rewardMoney: 95,
        },
        speech: 'In Hell, Heat 15% triggers chases, guards refuse bribes & pierce disguises at 25%!',
        shirtColor: '#7c2d12',
        skinColor: '#f1c27d',
        hairColor: '#facc15',
      },
      {
        id: 'inf_inmate',
        name: 'Damned Prisoner Vex',
        role: 'inmate',
        hp: 80,
        maxHp: 80,
        speed: 68,
        waypoints: [
          { tx: 6, ty: 9 },
          { tx: 11, ty: 9 },
        ],
        speech: 'Pay me $25 and I will lure those Hellhounds away from the cameras!',
        shirtColor: '#ea580c',
        skinColor: '#e5e7eb',
        hairColor: '#374151',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 6 : s.phase === 'ROLL_CALL' ? 14 : 6,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      'HELL MODE (3 Escapes): Smash Weak Wall (4,16) + Dig (3,16) to Ferry, Vent (31,3) -> Cut Fence (33,12), OR defeat Malphas for the Red Hellgate!',
    escapeRoutes: [
      'Double-Sealed Stygian Tunnel (Weak Wall + Dig)',
      'Soot Chute & Razor Bastion (Crowbar + Cutters)',
      'Infernal Portal Bridge (Red Keycard)',
    ],
    accentColor: '#f43f5e',
    description:
      'Brutal Hell-tier supermax hovering over boiling magma chasms. Start with only a spoon and $20—guards snap at 25% Heat, disguises crack at 45%, cameras never sleep, and Demon Warden Malphas hits like a meteor.',
  },
  sewer: {
    id: 'sewer',
    name: 'Blackwater Sewer Pen',
    subtitle: 'Flooded Catacombs & Rat-King Sewers',
    difficulty: 'Hard',
    category: 'facility',
    theme: 'sewer',
    environmentSpeed: 40,
    width: 36,
    height: 19,
    spawnTx: 5,
    spawnTy: 4,
    tiles: parseGrid([
      '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
      '%%UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU%%',
      '%%UmmmmmmU......UmmmmmmmmUmmmmmmmU%%',
      '%%UmmmmmmU......UmmmmmmmmUmmmmmmmU%%',
      '%%Ummmmmmm......m........m.......U%%',
      '%%UmmmmmmU......UmmmmmmmmUmmmmmmmU%%',
      '%%UUUUU.UUUUU.UUUUUUU.UUUUUUUUUUUU%%',
      '%%U..............................U%%',
      '%%U....%%....%%....%%....%%......U%%',
      '%%U..............................U%%',
      '%%UUUUU.UUUUUUUU.UUUUUUUU.UUUUUUUU%%',
      '%%U......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%%U......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%mF......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%%U......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%%U......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%%U......UmmmmmmmmmUmmmmmmmmmmmmmU%%',
      '%%UUUUdUUUUUUUUUUUUUUUUUU.UUUUUUUU%%',
      '%%%%%mmm%%%%%%%%%%%%%%%%%m%%%%%%%%%%',
    ]),
    doors: [
      { id: 'se_d0', tx: 9, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'se_d1', tx: 7, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'se_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'se_d3', tx: 16, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'se_d4', tx: 21, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'se_d5', tx: 25, ty: 4, orientation: 'v', lockColor: 'cyan' },
      { id: 'se_d6', tx: 7, ty: 10, orientation: 'h', lockColor: 'yellow' },
      { id: 'se_d7', tx: 16, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'se_d8', tx: 25, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'se_exit', tx: 25, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'se_bed', type: 'bed', tx: 3, ty: 2, label: 'Damp Iron Bunk' },
      { id: 'se_desk1', type: 'desk', tx: 7, ty: 2, loot: ['yellow_key', 'plastic_spoon', 'duct_tape', 'soap'], label: 'Pipe Locker' },
      { id: 'se_book1', type: 'bookshelf', tx: 11, ty: 2, label: 'Drainage Blueprints' },
      { id: 'se_desk2', type: 'desk', tx: 14, ty: 2, loot: ['metal_file', 'wire_coil', 'charcoal_powder', 'sock'], label: 'Maintenance Shelf' },
      { id: 'se_crate1', type: 'crate', tx: 18, ty: 2, loot: ['cyan_key', 'crowbar', 'sheet_metal', 'battery_cell'], label: 'Turbine Crate' },
      { id: 'se_console1', type: 'security_console', tx: 22, ty: 2, label: 'Sluice Control Terminal' },
      { id: 'se_vent1', type: 'vent', tx: 28, ty: 3, ventTargetTx: 28, ventTargetTy: 12, label: 'Boiler Overflow Vent' },
      { id: 'se_med', type: 'medical_bed', tx: 31, ty: 2, label: 'Sanitation Med-Cot' },
      { id: 'se_work', type: 'work_station', tx: 4, ty: 7, label: 'Sluice Pipe Bench' },
      { id: 'se_vend', type: 'vending_machine', tx: 30, ty: 7, label: 'Sludge Coffee Machine' },
      { id: 'se_cam1', type: 'camera', tx: 17, ty: 7, cameraAngle: 1.57, label: 'Catwalk Sewer Cam' },
      { id: 'se_note1', type: 'secret_note', tx: 5, ty: 12, noteId: 'note_sewer_1', label: 'Drainage Schematic' },
      { id: 'se_crate2', type: 'crate', tx: 4, ty: 15, loot: ['wire_cutters', 'sturdy_shovel', 'energy_drink'], label: 'Filter Cache' },
      { id: 'se_gym', type: 'gym_bench', tx: 12, ty: 14, label: 'Rusted Valve Bench' },
      { id: 'se_desk3', type: 'desk', tx: 29, ty: 15, loot: ['red_keycard', 'guard_baton', 'medkit'], label: 'Barge Master Locker' },
      { id: 'se_vent2', type: 'vent', tx: 28, ty: 12, ventTargetTx: 28, ventTargetTy: 3, label: 'Upper Pipe Vent' },
      { id: 'se_note2', type: 'secret_note', tx: 21, ty: 13, noteId: 'note_sewer_2', label: 'Sludge Tunnel Rumor' },
      { id: 'se_escape1', type: 'escape_zone', tx: 1, ty: 13, label: 'Storm Canal Escape Raft' },
      { id: 'se_escape2', type: 'escape_zone', tx: 6, ty: 18, label: 'Sludge Clay Tunnel' },
      { id: 'se_escape3', type: 'escape_zone', tx: 25, ty: 18, label: 'Sludge Barge Lock' },
    ],
    npcs: [
      {
        id: 'se_g1',
        name: 'Riot Diver Vane',
        role: 'guard',
        hp: 100,
        maxHp: 100,
        speed: 88,
        waypoints: [
          { tx: 6, ty: 9 },
          { tx: 29, ty: 9 },
          { tx: 29, ty: 7 },
          { tx: 6, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#14532d',
        skinColor: '#f1c27d',
        hatColor: '#84cc16',
      },
      {
        id: 'se_g2',
        name: 'Sluice Officer Cole',
        role: 'guard',
        hp: 105,
        maxHp: 105,
        speed: 90,
        waypoints: [
          { tx: 11, ty: 12 },
          { tx: 17, ty: 12 },
          { tx: 17, ty: 15 },
          { tx: 11, ty: 15 },
        ],
        dropKey: 'green',
        shirtColor: '#1e3a8a',
        skinColor: '#e0ac69',
        hatColor: '#22d3ee',
      },
      {
        id: 'se_warden',
        name: 'Warden Mercer',
        role: 'warden',
        hp: 155,
        maxHp: 155,
        speed: 94,
        waypoints: [
          { tx: 21, ty: 12 },
          { tx: 29, ty: 12 },
          { tx: 29, ty: 14 },
        ],
        dropKey: 'red',
        shirtColor: '#0f172a',
        skinColor: '#f1c27d',
        hatColor: '#f43f5e',
      },
      {
        id: 'se_trader',
        name: 'Rat-King Eddie',
        role: 'trader',
        hp: 85,
        maxHp: 85,
        speed: 62,
        waypoints: [
          { tx: 11, ty: 4 },
          { tx: 14, ty: 4 },
        ],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 48 },
          { giveId: 'crowbar', cost: 42 },
          { giveId: 'flashbang', cost: 52 },
          { giveId: 'master_lockpick', cost: 72 },
        ],
        taskOffer: {
          id: 'task_sewer_work',
          title: 'Clear Storm Valves',
          description: 'Work 2 shifts at the Sluice Pipe Bench.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 65,
        },
        speech: 'Cut that West Storm Fence (2,13) or dig the Sludge Tunnel (6,17)!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#84cc16',
      },
      {
        id: 'se_inmate1',
        name: 'Gutter Gus',
        role: 'inmate',
        hp: 85,
        maxHp: 85,
        speed: 74,
        waypoints: [
          { tx: 9, ty: 7 },
          { tx: 16, ty: 7 },
        ],
        speech: 'Slip me a bribe and I will start a sewer brawl with those Divers!',
        shirtColor: '#ea580c',
        skinColor: '#e5e7eb',
        hairColor: '#78350f',
      },
      {
        id: 'se_inmate2',
        name: 'Pipe-Rat Pete',
        role: 'inmate',
        hp: 80,
        maxHp: 80,
        speed: 76,
        waypoints: [
          { tx: 18, ty: 9 },
          { tx: 24, ty: 9 },
        ],
        speech: 'Guards hate loud distractions near the canals. Name your line!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#1f2937',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 4 : s.phase === 'ROLL_CALL' ? 15 : 5,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      '3 Escapes: Cut the West Storm Fence (2,13), Dig the Sludge Clay Wall (6,17), OR unlock the Sludge Barge Lock!',
    escapeRoutes: [
      'Storm Canal Raft (Wire Cutters Fence Cut)',
      'Sludge Clay Tunnel (3-Hit Dig)',
      'Sludge Barge Lock (Red Keycard)',
    ],
    accentColor: '#84cc16',
    description:
      'Submerged maximum penitentiary suspended above glowing green sewer canals. Bribe prison rats to brawl with Riot Divers, cut storm fences, or dig out under the pumps.',
  },
  timevault: {
    id: 'timevault',
    name: 'Chronos Paradox Vault',
    subtitle: '4-Era Quantum Supermax',
    difficulty: 'Extreme',
    category: 'extreme',
    theme: 'timevault',
    environmentSpeed: 75,
    width: 36,
    height: 19,
    spawnTx: 5,
    spawnTy: 4,
    tiles: parseGrid([
      '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
      '^^PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP^^',
      '^^PaaaaaaaPbbbbbbbbbbbbPeeeeeeeeeP^^',
      '^^PaaaaaaaPbbbbbbbbbbbbPeeeeeeeeeP^^',
      '^^PaaaaaaaabbbbbbbbbbbbeeeeeeeeeeP^^',
      '^^PaaaaaaaPbbbbbbbbbbbbPeeeeeeeeeP^^',
      '^^PPPPqPPPPPPqPPPPPPPPPPPPPPqPPPPP^^',
      '^^PqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqP^^',
      '^^Pqqq^^qqqq^^qqqqqq^^qqqq^^qqqqqP^^',
      '^^PqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqP^^',
      '^^PPPPPPqPPPPPPPPPPqPPPPPPPPPPqPPP^^',
      '^^PjjjjjjjjjjjPpppppppppPbbbbbbbbP^^',
      '^^PjjjjjjjjjjjPpppppppppPbbbbbbbbP^^',
      '^pXjjjjjjjjjjjPpppppppppPbbbbbbbbFp^',
      '^^PjjjjjjjjjjjPpppppppppPbbbbbbbbP^^',
      '^^PjjjjjjjjjjjPpppppppppPbbbbbbbbP^^',
      '^^PjjjjjjjjjjjPpppppppppPbbbbbbbbP^^',
      '^^PPPPPPPPPPPPPPPPPqPPPPPPPPPPPPPP^^',
      '^^^^^^^^^^^^^^^^^^ppp^^^^^^^^^^^^^^^',
    ]),
    doors: [
      { id: 'tv_d0', tx: 10, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'tv_d1', tx: 6, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'tv_d2', tx: 13, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'tv_d3', tx: 23, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'tv_d4', tx: 28, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'tv_d5', tx: 8, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'tv_d6', tx: 19, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'tv_d7', tx: 30, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'tv_exit', tx: 19, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'tv_bed', type: 'bed', tx: 3, ty: 2, label: 'Sandstone Sleep Slab' },
      { id: 'tv_desk1', type: 'desk', tx: 8, ty: 2, loot: ['yellow_key', 'plastic_spoon', 'duct_tape', 'sheet_metal'], label: 'Ancient Relic Urn' },
      { id: 'tv_book1', type: 'bookshelf', tx: 13, ty: 2, label: 'Medieval Grimoire Shelf' },
      { id: 'tv_desk2', type: 'desk', tx: 19, ty: 2, loot: ['crowbar', 'metal_file', 'wire_coil', 'battery_cell'], label: 'Alchemist Chest' },
      { id: 'tv_gym', type: 'gym_bench', tx: 16, ty: 5, label: 'Anvil Training Rack' },
      { id: 'tv_crate1', type: 'crate', tx: 25, ty: 2, loot: ['cyan_key', 'charcoal_powder', 'pickaxe', 'flashbang'], label: 'Cyber Lab Crate' },
      { id: 'tv_console1', type: 'security_console', tx: 27, ty: 2, label: 'Chrono-Grid Terminal' },
      { id: 'tv_vent1', type: 'vent', tx: 30, ty: 4, ventTargetTx: 28, ventTargetTy: 13, label: 'Quantum Warp Vent' },
      { id: 'tv_med', type: 'medical_bed', tx: 31, ty: 2, label: 'Nano-Heal Pod' },
      { id: 'tv_work', type: 'work_station', tx: 5, ty: 7, label: 'Paradox Anvil Bench' },
      { id: 'tv_vend', type: 'vending_machine', tx: 30, ty: 7, label: 'Epoch Stim Vendor' },
      { id: 'tv_cam1', type: 'camera', tx: 18, ty: 7, cameraAngle: 1.57, label: 'Timeline Hall Cam' },
      { id: 'tv_cam2', type: 'camera', tx: 27, ty: 9, cameraAngle: -1.57, label: 'Future Wing Cam' },
      { id: 'tv_note1', type: 'secret_note', tx: 5, ty: 12, noteId: 'note_timevault_1', label: 'Quantum Rift Note' },
      { id: 'tv_crate2', type: 'crate', tx: 11, ty: 15, loot: ['plated_jacket', 'adrenaline_shot', 'wire_cutters'], label: 'Dino-Era Stash' },
      { id: 'tv_note2', type: 'secret_note', tx: 17, ty: 12, noteId: 'note_timevault_2', label: 'Chrono-Warden Memo' },
      { id: 'tv_desk3', type: 'desk', tx: 22, ty: 15, loot: ['red_keycard', 'tesla_rod', 'medkit'], label: 'Chrono Vault Locker' },
      { id: 'tv_vent2', type: 'vent', tx: 28, ty: 13, ventTargetTx: 30, ventTargetTy: 4, label: 'Return Warp Vent' },
      { id: 'tv_crate3', type: 'crate', tx: 26, ty: 15, loot: ['wire_cutters', 'smoke_bomb', 'energy_drink'], label: 'Bastion Breach Locker' },
      { id: 'tv_escape1', type: 'escape_zone', tx: 1, ty: 13, label: 'Hijacked Time-Delorean' },
      { id: 'tv_escape2', type: 'escape_zone', tx: 34, ty: 13, label: 'Chrono-Glider Rift' },
      { id: 'tv_escape3', type: 'escape_zone', tx: 19, ty: 18, label: 'Quantum Portal Gate' },
    ],
    npcs: [
      {
        id: 'tv_g1',
        name: 'Epoch Sentinel',
        role: 'guard',
        hp: 115,
        maxHp: 115,
        speed: 96,
        waypoints: [
          { tx: 6, ty: 9 },
          { tx: 29, ty: 9 },
          { tx: 29, ty: 7 },
          { tx: 6, ty: 7 },
        ],
        dropKey: 'cyan',
        shirtColor: '#312e81',
        skinColor: '#e0f2fe',
        hatColor: '#facc15',
      },
      {
        id: 'tv_g2',
        name: 'Cyber Enforcer',
        role: 'guard',
        hp: 120,
        maxHp: 120,
        speed: 98,
        waypoints: [
          { tx: 25, ty: 3 },
          { tx: 31, ty: 5 },
        ],
        dropKey: 'green',
        shirtColor: '#0f172a',
        skinColor: '#cbd5e1',
        hatColor: '#22d3ee',
      },
      {
        id: 'tv_warden',
        name: 'Warden Chronos',
        role: 'warden',
        hp: 180,
        maxHp: 180,
        speed: 102,
        waypoints: [
          { tx: 16, ty: 12 },
          { tx: 21, ty: 12 },
          { tx: 21, ty: 15 },
          { tx: 16, ty: 15 },
        ],
        dropKey: 'red',
        shirtColor: '#4c1d95',
        skinColor: '#fef08a',
        hatColor: '#f43f5e',
      },
      {
        id: 'tv_trader',
        name: 'Epoch Mara',
        role: 'trader',
        hp: 90,
        maxHp: 90,
        speed: 65,
        waypoints: [
          { tx: 14, ty: 4 },
          { tx: 20, ty: 4 },
        ],
        tradeOffers: [
          { giveId: 'master_lockpick', cost: 72 },
          { giveId: 'flashbang', cost: 54 },
          { giveId: 'plated_jacket', cost: 80 },
          { giveId: 'tesla_rod', cost: 105 },
        ],
        taskOffer: {
          id: 'task_time_work',
          title: 'Stabilize Timeline',
          description: 'Work 2 shifts at the Paradox Anvil Bench.',
          type: 'work_shifts',
          targetCount: 2,
          rewardMoney: 75,
        },
        speech: 'Smash Weak Wall (2,13) in the Prehistoric Wing OR Warp Vent (30,4) to the Bastion Fence!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#38bdf8',
      },
      {
        id: 'tv_inmate1',
        name: 'Sir Reginald (1342 AD)',
        role: 'inmate',
        hp: 90,
        maxHp: 90,
        speed: 75,
        waypoints: [
          { tx: 9, ty: 7 },
          { tx: 16, ty: 7 },
        ],
        speech: 'Thy coin buys a most glorious knights’ distraction, fellow captive!',
        shirtColor: '#ea580c',
        skinColor: '#f1c27d',
        hairColor: '#94a3b8',
      },
      {
        id: 'tv_inmate2',
        name: 'Neon Ned (2099 AD)',
        role: 'inmate',
        hp: 85,
        maxHp: 85,
        speed: 80,
        waypoints: [
          { tx: 19, ty: 9 },
          { tx: 25, ty: 9 },
        ],
        speech: 'Hire me to yell anything you want at those Epoch Sentinels!',
        shirtColor: '#f97316',
        skinColor: '#e2e8f0',
        hairColor: '#22d3ee',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 5 : s.phase === 'ROLL_CALL' ? 15 : 5,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      '3 Escapes: Smash Weak Wall (2,13) for the Time-Delorean, Future Vent (30,4) -> Fence (33,13), OR defeat Warden Chronos!',
    escapeRoutes: [
      'Prehistoric Rift Breach (3-Hit Weak Wall)',
      'Quantum Vent & Paradox Fence (Crowbar + Cutters)',
      'Quantum Portal Gate (Red Keycard)',
    ],
    accentColor: '#38bdf8',
    description:
      'Four centuries collided inside one paradoxical supermax! Cross Ancient sandstone, Medieval catacombs, Prehistoric jungle, and Cyber labs to rewrite your sentence.',
  },
  abyss: {
    id: 'abyss',
    name: 'Azrael Void Citadel',
    subtitle: 'Obsidian Rift Supermax',
    difficulty: 'Nightmare',
    category: 'extreme',
    theme: 'abyss',
    environmentSpeed: 98,
    width: 40,
    height: 20,
    spawnTx: 6,
    spawnTy: 4,
    tiles: parseGrid([
      'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh',
      'hhhhVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVhhhh',
      'hhhhVmmmmmmVmmmmmmVmmmmmmmmVmmmmmmmVhhhh',
      'hhhhVmmmmmmVmmmmmmVmmmmmmmmVmmmmmmmVhhhh',
      'hhhhVmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmVhhhh',
      'hhhhVmmmmmmVmmmmmmVmmmmmmmmVmmmmmmmVhhhh',
      'hhhhVVVVVmVVVVVVVVmVVVVVVmVVVVVmVVVVhhhh',
      'hhhhVeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeVhhhh',
      'hhhhVeeeeelleeeeeelleeeeeelleeeeeeeVhhhh',
      'hhhhVeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeVhhhh',
      'hhhhVVVVVmVVVVVVVVmVVVVVVmVVVVVVVVVVhhhh',
      'hhhhVmmmmmmVmmmmmmmmmmmmmVmmmmmmmmmVhhhh',
      'hhhhVmmmmmmVmmmmmeeeeemmmVmmmmmmmmmFmmhh',
      'hhhhVmmmmmmVmmmmmeeeeemmmVmmmmmmmmmVhhhh',
      'hhhhVmmmmmmVmmmmmeeeeemmmVmmmmmmmmmVhhhh',
      'hhhhVmmmmmmVmmmmmeeeeemmmVmmmmmmmmmVhhhh',
      'hhmdXmmmmmmVmmmmmeeeeemmmVVVVVVVVVVVhhhh',
      'hhhhVVVVVVVVVVVVVVVmVVVVVVVVVVVVVVVVhhhh',
      'hhhhhhhhhhhhhhhhhhmmmhhhhhhhhhhhhhhhhhhh',
      'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh',
    ]),
    doors: [
      { id: 'ab_d0', tx: 11, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'ab_d0b', tx: 18, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'ab_d0c', tx: 27, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'ab_d1', tx: 9, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ab_d2', tx: 18, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'ab_d3', tx: 25, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'ab_d4', tx: 31, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'ab_d5', tx: 9, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'ab_d6', tx: 18, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'ab_d7', tx: 25, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'ab_exit', tx: 19, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'ab_bed', type: 'bed', tx: 5, ty: 2, label: 'Void-Iron Bunk' },
      { id: 'ab_desk1', type: 'desk', tx: 8, ty: 2, loot: ['sheet_metal', 'duct_tape', 'sock', 'wire_coil'], label: 'Rift Locker' },
      { id: 'ab_det1', type: 'detector', tx: 23, ty: 13, label: 'Void Sanctum Contraband Arch' },
      { id: 'ab_det2', type: 'detector', tx: 27, ty: 7, label: 'Inner Sanctum Contraband Arch' },
      { id: 'ab_note1', type: 'secret_note', tx: 5, ty: 5, noteId: 'note_abyss_1', label: 'Void-Skiff Breach Plan' },
      { id: 'ab_book1', type: 'bookshelf', tx: 12, ty: 2, label: 'Void Codex Rack' },
      { id: 'ab_desk2', type: 'desk', tx: 14, ty: 2, loot: ['yellow_key', 'crowbar', 'charcoal_powder', 'soap'], label: 'Study Archive Desk' },
      { id: 'ab_gym', type: 'gym_bench', tx: 12, ty: 5, label: 'Gravity Press' },
      { id: 'ab_work', type: 'work_station', tx: 6, ty: 7, label: 'Void Forge' },
      { id: 'ab_vend', type: 'vending_machine', tx: 33, ty: 7, label: 'Null Stim Dispenser' },
      { id: 'ab_cam1', type: 'camera', tx: 17, ty: 7, cameraAngle: 1.57, label: 'West Eye Cam' },
      { id: 'ab_cam2', type: 'camera', tx: 29, ty: 7, cameraAngle: 2.35, label: 'East Eye Cam' },
      { id: 'ab_crate1', type: 'crate', tx: 19, ty: 2, loot: ['cyan_key', 'pickaxe', 'battery_cell', 'sheet_metal'], label: 'Armory Crate' },
      { id: 'ab_console1', type: 'security_console', tx: 22, ty: 2, label: 'North Grid Console' },
      { id: 'ab_med', type: 'medical_bed', tx: 26, ty: 2, label: 'Stasis Med-Pod' },
      { id: 'ab_cam3', type: 'camera', tx: 26, ty: 5, cameraAngle: -2.35, label: 'Armory Lens' },
      { id: 'ab_note2', type: 'secret_note', tx: 29, ty: 2, noteId: 'note_abyss_2', label: 'Null Vault Chute' },
      { id: 'ab_vent1', type: 'vent', tx: 33, ty: 3, ventTargetTx: 30, ventTargetTy: 12, label: 'Void Chute Vent' },
      { id: 'ab_desk3', type: 'desk', tx: 33, ty: 5, loot: ['red_keycard', 'wire_cutters', 'adrenaline_shot', 'stun_taser'], label: 'Azrael Vault Safe' },
      { id: 'ab_crate2', type: 'crate', tx: 5, ty: 12, loot: ['sturdy_shovel', 'guard_outfit', 'energy_drink', 'duct_tape'], label: 'Reactor Stash' },
      { id: 'ab_gen', type: 'generator', tx: 6, ty: 13, label: 'Void Grid Core Generator' },
      { id: 'ab_console2', type: 'security_console', tx: 6, ty: 15, label: 'Reactor Console' },
      { id: 'ab_book2', type: 'bookshelf', tx: 12, ty: 15, label: 'Rift Compendium' },
      { id: 'ab_cam4', type: 'camera', tx: 19, ty: 12, cameraAngle: 1.57, label: 'Sanctum Eye' },
      { id: 'ab_note3', type: 'secret_note', tx: 23, ty: 11, noteId: 'note_abyss_3', label: 'Azrael Log' },
      { id: 'ab_vent2', type: 'vent', tx: 30, ty: 12, ventTargetTx: 33, ventTargetTy: 3, label: 'Capacitor Return Vent' },
      { id: 'ab_crate3', type: 'crate', tx: 28, ty: 14, loot: ['medkit', 'smoke_bomb', 'sheet_metal', 'heavy_vest'], label: 'Capacitor Kit' },
      { id: 'ab_escape1', type: 'escape_zone', tx: 2, ty: 16, label: 'Void Skiff Dock' },
      { id: 'ab_escape2', type: 'escape_zone', tx: 37, ty: 12, label: 'Orbital Void-Glider' },
      { id: 'ab_escape3', type: 'escape_zone', tx: 19, ty: 18, label: 'Citadel Rift Gate' },
    ],
    npcs: [
      {
        id: 'ab_g1',
        name: 'Void Stalker',
        role: 'guard',
        hp: 98,
        maxHp: 98,
        speed: 85,
        waypoints: [{ tx: 7, ty: 9 }, { tx: 32, ty: 9 }, { tx: 32, ty: 7 }, { tx: 7, ty: 7 }],
        dropKey: 'cyan',
        shirtColor: '#2e1065',
        skinColor: '#e9d5ff',
        hatColor: '#a855f7',
      },
      {
        id: 'ab_g2',
        name: 'Rift Hound',
        role: 'guard',
        hp: 98,
        maxHp: 98,
        speed: 86,
        waypoints: [{ tx: 30, ty: 7 }, { tx: 9, ty: 7 }, { tx: 9, ty: 9 }, { tx: 30, ty: 9 }],
        dropKey: 'yellow',
        shirtColor: '#1e1b4b',
        skinColor: '#c4b5fd',
        hatColor: '#7c3aed',
      },
      {
        id: 'ab_g3',
        name: 'Void Enforcer',
        role: 'guard',
        hp: 102,
        maxHp: 102,
        speed: 85,
        waypoints: [{ tx: 19, ty: 4 }, { tx: 26, ty: 4 }],
        dropKey: 'green',
        shirtColor: '#3b0764',
        skinColor: '#f3e8ff',
        hatColor: '#f59e0b',
      },
      {
        id: 'ab_g4',
        name: 'Abyssal Sentinel',
        role: 'guard',
        hp: 105,
        maxHp: 105,
        speed: 87,
        waypoints: [{ tx: 13, ty: 12 }, { tx: 23, ty: 12 }, { tx: 23, ty: 15 }, { tx: 13, ty: 15 }],
        shirtColor: '#0f172a',
        skinColor: '#d8b4fe',
        hatColor: '#c084fc',
      },
      {
        id: 'ab_g5',
        name: 'Reactor Warden',
        role: 'guard',
        hp: 102,
        maxHp: 102,
        speed: 86,
        waypoints: [{ tx: 7, ty: 12 }, { tx: 9, ty: 15 }, { tx: 5, ty: 15 }, { tx: 5, ty: 13 }],
        shirtColor: '#312e81',
        skinColor: '#ddd6fe',
        hatColor: '#f43f5e',
      },
      {
        id: 'ab_g6',
        name: 'Abyssal Cerberus',
        role: 'guard',
        hp: 106,
        maxHp: 106,
        speed: 87,
        waypoints: [{ tx: 28, ty: 12 }, { tx: 33, ty: 12 }, { tx: 33, ty: 15 }, { tx: 28, ty: 15 }],
        shirtColor: '#4c1d95',
        skinColor: '#e9d5ff',
        hatColor: '#ef4444',
      },
      {
        id: 'ab_g7',
        name: 'Null Trooper',
        role: 'guard',
        hp: 100,
        maxHp: 100,
        speed: 86,
        waypoints: [{ tx: 27, ty: 13 }, { tx: 34, ty: 13 }],
        shirtColor: '#1e1b4b',
        skinColor: '#c4b5fd',
        hatColor: '#22d3ee',
      },
      {
        id: 'ab_warden',
        name: 'Null Warden Azrael',
        role: 'warden',
        hp: 160,
        maxHp: 160,
        speed: 95,
        waypoints: [{ tx: 16, ty: 13 }, { tx: 22, ty: 13 }, { tx: 22, ty: 15 }, { tx: 16, ty: 15 }],
        dropKey: 'red',
        shirtColor: '#020617',
        skinColor: '#c084fc',
        hatColor: '#facc15',
      },
      {
        id: 'ab_trader',
        name: 'Void Broker Kael',
        role: 'trader',
        hp: 100,
        maxHp: 100,
        speed: 68,
        waypoints: [{ tx: 13, ty: 4 }, { tx: 16, ty: 4 }],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 95 },
          { giveId: 'emp_device', cost: 85 },
          { giveId: 'riot_shield', cost: 95 },
          { giveId: 'smoke_bomb', cost: 65 },
          { giveId: 'adrenaline_shot', cost: 65 },
        ],
        taskOffer: {
          id: 'task_abyss_forge',
          title: 'Channel Void-Iron',
          description: 'Work 3 shifts at the Void Forge.',
          type: 'work_shifts',
          targetCount: 3,
          rewardMoney: 105,
        },
        speech: 'Azrael Void Citadel hits harder than Hell—15% Heat floor & 55% Lockdown!',
        shirtColor: '#6b21a8',
        skinColor: '#f1c27d',
        hairColor: '#c084fc',
      },
      {
        id: 'ab_inmate1',
        name: 'Kieran the Blink',
        role: 'inmate',
        hp: 95,
        maxHp: 95,
        speed: 78,
        waypoints: [{ tx: 6, ty: 9 }, { tx: 12, ty: 9 }],
        speech: 'Pay me to brawl a Void Stalker while you breach the West Reactor!',
        shirtColor: '#ea580c',
        skinColor: '#e5e7eb',
        hairColor: '#a855f7',
      },
      {
        id: 'ab_inmate2',
        name: 'Nyx',
        role: 'inmate',
        hp: 95,
        maxHp: 95,
        speed: 80,
        waypoints: [{ tx: 16, ty: 9 }, { tx: 22, ty: 9 }],
        speech: 'Drop Coins on a Prison Riot (-20% Heat) whenever Lockdown creeps up!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#38bdf8',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 6 : s.phase === 'ROLL_CALL' ? 14 : 6,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      'NIGHTMARE (3 Escapes): Smash (4,16) + Dig (3,16) to Void Skiff, Vent (33,3) -> Cut Fence (35,12), OR slay Null Warden Azrael!',
    escapeRoutes: [
      'Void-Skiff Obsidian Tunnel (Weak Wall + Dig)',
      'Null Vault Vent & Capacitor Fence (Crowbar + Cutters)',
      'Citadel Rift Gate (Red Keycard)',
    ],
    accentColor: '#a855f7',
    description:
      'Tier above Hell. Suspended in a violet void storm with 7 guards, permanent 15% Heat, 55% Lockdown, no guard bribes, and Null Warden Azrael regenerating +5 HP/sec.',
  },
  oblivion: {
    id: 'oblivion',
    name: 'Omega Zero Black-Site',
    subtitle: 'Triple-Sealed Orbital Fortress',
    difficulty: 'Cataclysm',
    category: 'extreme',
    theme: 'oblivion',
    environmentSpeed: 105,
    width: 42,
    height: 20,
    spawnTx: 6,
    spawnTy: 4,
    tiles: parseGrid([
      '******************************************',
      '****VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV****',
      '****VmmmmmmVmmmmmmVmmmmmmmmmVmmmmmmmmV****',
      '****VmmmmmmVmmmmmmVmmmmmmmmmVmmmmmmmmV****',
      '****VmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmV****',
      '****VmmmmmmVmmmmmmVmmmmmmmmmVmmmmmmmmV****',
      '****VVVVVmVVVVVVVVmVVVVVVVmVVVVVmVVVVV****',
      '****VeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeV****',
      '****VeeeelleeeeeelleeeeeelleeeeeleeeeV****',
      '****VeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeV****',
      '****VVVVVmVVVVVVVVmVVVVVVVmVVVVVVVVVVV****',
      '****VmmmmmmVmmmmmmmmmmmmmmVmmmmmmmmmmV****',
      '****VmmmmmmVmmmmmeeeeeemmmVmmmmmmmmmmFmm**',
      '****VmmmmmmVmmmmmeeeeeemmmVmmmmmmmmmmV****',
      '****VmmmmmmVmmmmmeeeeeemmmVmmmmmmmmmmV****',
      '****VmmmmmmVmmmmmeeeeeemmmVmmmmmmmmmmV****',
      '*mFdXmmmmmmVmmmmmeeeeeemmmVVVVVVVVVVVV****',
      '****VVVVVVVVVVVVVVVVmVVVVVVVVVVVVVVVVV****',
      '*******************mmm********************',
      '******************************************',
    ]),
    doors: [
      { id: 'ob_d0', tx: 11, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'ob_d0b', tx: 18, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'ob_d0c', tx: 28, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'ob_d1', tx: 9, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'ob_d2', tx: 18, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'ob_d3', tx: 26, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'ob_d4', tx: 32, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'ob_d5', tx: 9, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'ob_d6', tx: 18, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'ob_d7', tx: 26, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'ob_exit', tx: 20, ty: 17, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'ob_bed', type: 'bed', tx: 5, ty: 2, label: 'Exo-Cryo Bunk' },
      { id: 'ob_desk1', type: 'desk', tx: 8, ty: 2, loot: ['sheet_metal', 'duct_tape', 'sock', 'wire_coil'], label: 'Contraband Drawer' },
      { id: 'ob_det1', type: 'detector', tx: 24, ty: 13, label: 'Core Contraband Arch' },
      { id: 'ob_det2', type: 'detector', tx: 28, ty: 7, label: 'Sector Omega Contraband Arch' },
      { id: 'ob_note1', type: 'secret_note', tx: 5, ty: 5, noteId: 'note_oblivion_1', label: 'West Triple-Seal Spec' },
      { id: 'ob_book1', type: 'bookshelf', tx: 12, ty: 2, label: 'Cipher Archive' },
      { id: 'ob_desk2', type: 'desk', tx: 14, ty: 2, loot: ['yellow_key', 'crowbar', 'battery_cell', 'soap'], label: 'Ops Terminal' },
      { id: 'ob_gym', type: 'gym_bench', tx: 12, ty: 5, label: 'G-Force Bench' },
      { id: 'ob_work', type: 'work_station', tx: 6, ty: 7, label: 'Laser Bench' },
      { id: 'ob_vend', type: 'vending_machine', tx: 35, ty: 7, label: 'Combat Stim Pod' },
      { id: 'ob_cam1', type: 'camera', tx: 14, ty: 7, cameraAngle: 1.57, label: 'West Panopticon Cam' },
      { id: 'ob_cam2', type: 'camera', tx: 24, ty: 7, cameraAngle: 1.57, label: 'Mid Corridor Cam' },
      { id: 'ob_cam5', type: 'camera', tx: 33, ty: 8, cameraAngle: 3.14, label: 'East Corridor Cam' },
      { id: 'ob_crate1', type: 'crate', tx: 19, ty: 2, loot: ['cyan_key', 'pickaxe', 'battery_cell', 'sheet_metal'], label: 'Black-Site Armory' },
      { id: 'ob_console1', type: 'security_console', tx: 22, ty: 2, label: 'Orbital Camera Console' },
      { id: 'ob_med', type: 'medical_bed', tx: 27, ty: 2, label: 'Nano Med-Pod' },
      { id: 'ob_cam3', type: 'camera', tx: 27, ty: 5, cameraAngle: -2.35, label: 'Armory Cam' },
      { id: 'ob_note2', type: 'secret_note', tx: 29, ty: 2, noteId: 'note_oblivion_2', label: 'Panopticon Grid Note' },
      { id: 'ob_vent1', type: 'vent', tx: 35, ty: 3, ventTargetTx: 32, ventTargetTy: 12, label: 'Green Vault Vent' },
      { id: 'ob_desk3', type: 'desk', tx: 35, ty: 5, loot: ['red_keycard', 'wire_cutters', 'adrenaline_shot', 'riot_shield'], label: 'Omega Vault Locker' },
      { id: 'ob_crate2', type: 'crate', tx: 5, ty: 12, loot: ['sturdy_shovel', 'guard_outfit', 'energy_drink', 'wire_cutters'], label: 'West Dock Stash' },
      { id: 'ob_gen', type: 'generator', tx: 6, ty: 13, label: 'Omega Reactor Generator' },
      { id: 'ob_console2', type: 'security_console', tx: 6, ty: 15, label: 'West Grid Console' },
      { id: 'ob_book2', type: 'bookshelf', tx: 12, ty: 15, label: 'Quantum Schematics' },
      { id: 'ob_cam4', type: 'camera', tx: 20, ty: 12, cameraAngle: 1.57, label: 'Core Watch Cam' },
      { id: 'ob_cam6', type: 'camera', tx: 29, ty: 11, cameraAngle: 0.9, label: 'East Bay Cam' },
      { id: 'ob_note3', type: 'secret_note', tx: 24, ty: 11, noteId: 'note_oblivion_3', label: 'East Vent Relay Note' },
      { id: 'ob_vent2', type: 'vent', tx: 32, ty: 12, ventTargetTx: 35, ventTargetTy: 3, label: 'Capacitor Deck Vent' },
      { id: 'ob_crate3', type: 'crate', tx: 30, ty: 14, loot: ['medkit', 'emp_device', 'heavy_vest'], label: 'Exo-Gear Cache' },
      { id: 'ob_escape1', type: 'escape_zone', tx: 1, ty: 16, label: 'West Stealth Pod' },
      { id: 'ob_escape2', type: 'escape_zone', tx: 39, ty: 12, label: 'East Star-Pod Launch' },
      { id: 'ob_escape3', type: 'escape_zone', tx: 20, ty: 18, label: 'Omega Laser Gate' },
    ],
    npcs: [
      {
        id: 'ob_g1',
        name: 'Exo-Enforcer Alpha',
        role: 'guard',
        hp: 102,
        maxHp: 102,
        speed: 86,
        waypoints: [{ tx: 7, ty: 9 }, { tx: 34, ty: 9 }, { tx: 34, ty: 7 }, { tx: 7, ty: 7 }],
        dropKey: 'cyan',
        shirtColor: '#0f172a',
        skinColor: '#bae6fd',
        hatColor: '#22d3ee',
      },
      {
        id: 'ob_g2',
        name: 'Exo-Enforcer Beta',
        role: 'guard',
        hp: 102,
        maxHp: 102,
        speed: 86,
        waypoints: [{ tx: 33, ty: 7 }, { tx: 8, ty: 7 }, { tx: 8, ty: 9 }, { tx: 33, ty: 9 }],
        dropKey: 'yellow',
        shirtColor: '#1e293b',
        skinColor: '#e2e8f0',
        hatColor: '#f43f5e',
      },
      {
        id: 'ob_g3',
        name: 'Vault Suppressor',
        role: 'guard',
        hp: 105,
        maxHp: 105,
        speed: 87,
        waypoints: [{ tx: 19, ty: 4 }, { tx: 27, ty: 4 }],
        dropKey: 'green',
        shirtColor: '#172554',
        skinColor: '#cbd5e1',
        hatColor: '#f59e0b',
      },
      {
        id: 'ob_g4',
        name: 'Black-Site Sentinel',
        role: 'guard',
        hp: 108,
        maxHp: 108,
        speed: 88,
        waypoints: [{ tx: 13, ty: 12 }, { tx: 24, ty: 12 }, { tx: 24, ty: 15 }, { tx: 13, ty: 15 }],
        shirtColor: '#020617',
        skinColor: '#94a3b8',
        hatColor: '#ef4444',
      },
      {
        id: 'ob_g5',
        name: 'Dock Executioner',
        role: 'guard',
        hp: 105,
        maxHp: 105,
        speed: 86,
        waypoints: [{ tx: 7, ty: 12 }, { tx: 9, ty: 15 }, { tx: 5, ty: 15 }, { tx: 5, ty: 13 }],
        shirtColor: '#1e1b4b',
        skinColor: '#cbd5e1',
        hatColor: '#f97316',
      },
      {
        id: 'ob_g6',
        name: 'Capacitor Stalker',
        role: 'guard',
        hp: 108,
        maxHp: 108,
        speed: 88,
        waypoints: [{ tx: 29, ty: 12 }, { tx: 35, ty: 12 }, { tx: 35, ty: 15 }, { tx: 29, ty: 15 }],
        shirtColor: '#0f172a',
        skinColor: '#e2e8f0',
        hatColor: '#dc2626',
      },
      {
        id: 'ob_g7',
        name: 'Grid Sweeper',
        role: 'guard',
        hp: 104,
        maxHp: 104,
        speed: 87,
        waypoints: [{ tx: 27, ty: 13 }, { tx: 36, ty: 13 }],
        shirtColor: '#1e293b',
        skinColor: '#bae6fd',
        hatColor: '#38bdf8',
      },
      {
        id: 'ob_g8',
        name: 'Vault Guard Zero',
        role: 'guard',
        hp: 106,
        maxHp: 106,
        speed: 87,
        waypoints: [{ tx: 29, ty: 4 }, { tx: 36, ty: 4 }],
        shirtColor: '#312e81',
        skinColor: '#e2e8f0',
        hatColor: '#f43f5e',
      },
      {
        id: 'ob_warden',
        name: 'Commander Omega-0',
        role: 'warden',
        hp: 165,
        maxHp: 165,
        speed: 96,
        waypoints: [{ tx: 16, ty: 13 }, { tx: 23, ty: 13 }, { tx: 23, ty: 15 }, { tx: 16, ty: 15 }],
        dropKey: 'red',
        shirtColor: '#000000',
        skinColor: '#38bdf8',
        hatColor: '#f43f5e',
      },
      {
        id: 'ob_trader',
        name: 'Cipher-9',
        role: 'trader',
        hp: 105,
        maxHp: 105,
        speed: 70,
        waypoints: [{ tx: 13, ty: 4 }, { tx: 16, ty: 4 }],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 105 },
          { giveId: 'emp_device', cost: 90 },
          { giveId: 'heavy_vest', cost: 115 },
          { giveId: 'smoke_bomb', cost: 70 },
          { giveId: 'adrenaline_shot', cost: 70 },
        ],
        taskOffer: {
          id: 'task_oblivion_work',
          title: 'Overclock Laser Bench',
          description: 'Work 3 shifts at the Laser Bench.',
          type: 'work_shifts',
          targetCount: 3,
          rewardMoney: 115,
        },
        speech: 'West Dock is TRIPLE-SEALED (Wall+Dig+Fence)! Use EMPs to kill all 6 cameras!',
        shirtColor: '#0369a1',
        skinColor: '#f1c27d',
        hairColor: '#22d3ee',
      },
      {
        id: 'ob_inmate1',
        name: 'Ghost-7',
        role: 'inmate',
        hp: 100,
        maxHp: 100,
        speed: 82,
        waypoints: [{ tx: 6, ty: 9 }, { tx: 12, ty: 9 }],
        speech: 'Heat starts at 25% here—hire me for a Riot to drop it back down!',
        shirtColor: '#ea580c',
        skinColor: '#e2e8f0',
        hairColor: '#38bdf8',
      },
      {
        id: 'ob_inmate2',
        name: 'Pulse',
        role: 'inmate',
        hp: 100,
        maxHp: 100,
        speed: 82,
        waypoints: [{ tx: 18, ty: 9 }, { tx: 26, ty: 9 }],
        speech: 'Bribe me to pick a fight with Exo-Enforcers!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#f43f5e',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 6 : s.phase === 'ROLL_CALL' ? 14 : 6,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      'CATACLYSM (3 Escapes): West Triple-Breach (4,16 + 3,16 + 2,16), Vent (35,3) -> Fence (37,12), OR defeat Commander Omega-0!',
    escapeRoutes: [
      'West Triple-Seal Stealth Pod (Wall + Dig + Cutters)',
      'Green Vault Vent & Star-Pod Fence (Crowbar + Cutters)',
      'Omega Red Laser Gate (Red Keycard)',
    ],
    accentColor: '#22d3ee',
    description:
      'Ultra-lethal orbital Black-Site. Start with $5 and a spoon, 25% permanent Heat floor, 50% Lockdown with Hunter spawns, 6 overlapping cameras, 8 Exo-Enforcers, and Commander Omega-0.',
  },
  purgatory: {
    id: 'purgatory',
    name: 'The Panopticon Omega',
    subtitle: 'Maximum Extinction Supermax',
    difficulty: 'Impossible?',
    category: 'extreme',
    theme: 'purgatory',
    environmentSpeed: 112,
    width: 44,
    height: 22,
    spawnTx: 6,
    spawnTy: 4,
    tiles: parseGrid([
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
      '@@@@HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH@@@@',
      '@@@@HRRRRRRHrrrrrrHRRRRRRRRRRHrrrrrrrrrH@@@@',
      '@@@@HRRRRRRHrrrrrrHRRRRRRRRRRHrrrrrrrrrH@@@@',
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrHRRRRRRRRRRHrrrrrrrrrH@@@@',
      '@@@@HHHHHRHHHHHHHHrHHHHHHHHHRHHHHHRHHHHH@@@@',
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HRRllRRRRllRRRRllRRRRllRRRRllRRRRRRH@@@@',
      '@@@@HRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRH@@@@',
      '@@@@HHHHHRHHHHHHHHHRHHHHHHHRHHHHHHHHHHHH@@@@',
      '@@@@HRRRRRRHrrrrrrrrrrrrrrHRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrmmmmmmrrHRRRRRRRRRRRRFrr@@',
      '@@@@HRRRRRRHrrrrrrmmmmmmrrHRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrmmmmmmrrHRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrmmmmmmrrHRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrrrrrrrrrHRRRRRRRRRRRRH@@@@',
      '@@@@HRRRRRRHrrrrrrrrrrrrrrHRRRRRRRRRRRRH@@@@',
      '@rFdXRRRRRRHrrrrrrrrrrrrrrHHHHHHHHHHHHHH@@@@',
      '@@@@HHHHHHHHHHHHHHHHrHHHHHHHHHHHHHHHHHHH@@@@',
      '@@@@@@@@@@@@@@@@@@@rrr@@@@@@@@@@@@@@@@@@@@@@',
      '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
    ]),
    doors: [
      { id: 'pg_d0', tx: 11, ty: 4, orientation: 'v', lockColor: 'none' },
      { id: 'pg_d0b', tx: 18, ty: 4, orientation: 'v', lockColor: 'yellow' },
      { id: 'pg_d0c', tx: 29, ty: 4, orientation: 'v', lockColor: 'green' },
      { id: 'pg_d1', tx: 9, ty: 6, orientation: 'h', lockColor: 'none' },
      { id: 'pg_d2', tx: 18, ty: 6, orientation: 'h', lockColor: 'yellow' },
      { id: 'pg_d3', tx: 28, ty: 6, orientation: 'h', lockColor: 'cyan' },
      { id: 'pg_d4', tx: 34, ty: 6, orientation: 'h', lockColor: 'green' },
      { id: 'pg_d5', tx: 9, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'pg_d6', tx: 19, ty: 10, orientation: 'h', lockColor: 'green' },
      { id: 'pg_d7', tx: 27, ty: 10, orientation: 'h', lockColor: 'cyan' },
      { id: 'pg_exit', tx: 20, ty: 19, orientation: 'h', lockColor: 'red', isExit: true },
    ],
    props: [
      { id: 'pg_bed', type: 'bed', tx: 5, ty: 2, label: 'Purgatory Rack' },
      { id: 'pg_desk1', type: 'desk', tx: 8, ty: 2, loot: ['sheet_metal', 'duct_tape', 'sock', 'wire_coil'], label: 'Cell Footlocker' },
      { id: 'pg_det1', type: 'detector', tx: 25, ty: 14, label: 'Throne Contraband Arch' },
      { id: 'pg_det2', type: 'detector', tx: 29, ty: 7, label: 'Grand Sanctum Contraband Arch' },
      { id: 'pg_note1', type: 'secret_note', tx: 5, ty: 5, noteId: 'note_purgatory_1', label: 'Zero-Cash Survival Note' },
      { id: 'pg_book1', type: 'bookshelf', tx: 12, ty: 2, label: 'Omega Archives' },
      { id: 'pg_desk2', type: 'desk', tx: 14, ty: 2, loot: ['yellow_key', 'crowbar', 'charcoal_powder', 'battery_cell'], label: 'Inquisitor Ledger' },
      { id: 'pg_gym', type: 'gym_bench', tx: 12, ty: 5, label: 'Iron Rack' },
      { id: 'pg_work', type: 'work_station', tx: 6, ty: 7, label: 'Panopticon Forge' },
      { id: 'pg_vend', type: 'vending_machine', tx: 37, ty: 7, label: 'Black-Market Stims' },
      { id: 'pg_cam1', type: 'camera', tx: 19, ty: 7, cameraAngle: 1.57, label: 'Ring Eye I' },
      { id: 'pg_cam2', type: 'camera', tx: 23, ty: 7, cameraAngle: 1.57, label: 'Ring Eye II' },
      { id: 'pg_cam5', type: 'camera', tx: 35, ty: 8, cameraAngle: 3.14, label: 'Ring Eye III' },
      { id: 'pg_crate1', type: 'crate', tx: 19, ty: 2, loot: ['cyan_key', 'pickaxe', 'battery_cell', 'sheet_metal'], label: 'Outer Armory Crate' },
      { id: 'pg_console1', type: 'security_console', tx: 23, ty: 2, label: 'Upper Panopticon Console' },
      { id: 'pg_med', type: 'medical_bed', tx: 28, ty: 2, label: 'Inquisitor Med-Pod' },
      { id: 'pg_cam3', type: 'camera', tx: 27, ty: 5, cameraAngle: -2.35, label: 'Armory Watch Eye' },
      { id: 'pg_note2', type: 'secret_note', tx: 30, ty: 2, noteId: 'note_purgatory_2', label: 'Triple-Breach Blueprint' },
      { id: 'pg_vent1', type: 'vent', tx: 37, ty: 3, ventTargetTx: 35, ventTargetTy: 12, label: 'Core Shaft Vent' },
      { id: 'pg_desk3', type: 'desk', tx: 37, ty: 5, loot: ['red_keycard', 'wire_cutters', 'adrenaline_shot', 'tesla_rod'], label: 'Omega Grand Safe' },
      { id: 'pg_crate2', type: 'crate', tx: 5, ty: 12, loot: ['sturdy_shovel', 'guard_outfit', 'energy_drink', 'wire_cutters'], label: 'West Breach Cache' },
      { id: 'pg_gen', type: 'generator', tx: 6, ty: 15, label: 'Panopticon Grand Dynamo' },
      { id: 'pg_console2', type: 'security_console', tx: 6, ty: 17, label: 'Lower Panopticon Console' },
      { id: 'pg_book2', type: 'bookshelf', tx: 12, ty: 17, label: 'Doomsday Grimoire' },
      { id: 'pg_cam4', type: 'camera', tx: 20, ty: 11, cameraAngle: 1.57, label: 'Throne Eye' },
      { id: 'pg_cam6', type: 'camera', tx: 31, ty: 11, cameraAngle: 0.85, label: 'East Reactor Eye' },
      { id: 'pg_note3', type: 'secret_note', tx: 24, ty: 11, noteId: 'note_purgatory_3', label: 'Vane Dossier' },
      { id: 'pg_vent2', type: 'vent', tx: 35, ty: 12, ventTargetTx: 37, ventTargetTy: 3, label: 'Reactor Shaft Vent' },
      { id: 'pg_crate3', type: 'crate', tx: 32, ty: 15, loot: ['medkit', 'emp_device', 'heavy_vest', 'smoke_bomb'], label: 'Omega Riot Cache' },
      { id: 'pg_escape1', type: 'escape_zone', tx: 1, ty: 18, label: 'West Emergency Pod' },
      { id: 'pg_escape2', type: 'escape_zone', tx: 41, ty: 12, label: 'Magma Sub-Railcar' },
      { id: 'pg_escape3', type: 'escape_zone', tx: 20, ty: 20, label: 'Grand Panopticon Gate' },
    ],
    npcs: [
      {
        id: 'pg_g1',
        name: 'Omega Executioner I',
        role: 'guard',
        hp: 104,
        maxHp: 104,
        speed: 87,
        waypoints: [{ tx: 6, ty: 9 }, { tx: 36, ty: 9 }, { tx: 36, ty: 7 }, { tx: 6, ty: 7 }],
        dropKey: 'cyan',
        shirtColor: '#450a0a',
        skinColor: '#fecaca',
        hatColor: '#f43f5e',
      },
      {
        id: 'pg_g2',
        name: 'Omega Executioner II',
        role: 'guard',
        hp: 104,
        maxHp: 104,
        speed: 87,
        waypoints: [{ tx: 35, ty: 7 }, { tx: 9, ty: 7 }, { tx: 9, ty: 9 }, { tx: 35, ty: 9 }],
        dropKey: 'yellow',
        shirtColor: '#7f1d1d',
        skinColor: '#fca5a5',
        hatColor: '#fbbf24',
      },
      {
        id: 'pg_g3',
        name: 'Armory Inquisitor',
        role: 'guard',
        hp: 108,
        maxHp: 108,
        speed: 88,
        waypoints: [{ tx: 19, ty: 4 }, { tx: 28, ty: 4 }],
        dropKey: 'green',
        shirtColor: '#3b0764',
        skinColor: '#fda4af',
        hatColor: '#f97316',
      },
      {
        id: 'pg_g4',
        name: 'Sanctum Reaper',
        role: 'guard',
        hp: 112,
        maxHp: 112,
        speed: 89,
        waypoints: [{ tx: 13, ty: 12 }, { tx: 24, ty: 12 }, { tx: 24, ty: 17 }, { tx: 13, ty: 17 }],
        shirtColor: '#090203',
        skinColor: '#fecaca',
        hatColor: '#dc2626',
      },
      {
        id: 'pg_g5',
        name: 'West Breach Butcher',
        role: 'guard',
        hp: 106,
        maxHp: 106,
        speed: 87,
        waypoints: [{ tx: 6, ty: 12 }, { tx: 9, ty: 17 }, { tx: 5, ty: 17 }, { tx: 5, ty: 13 }],
        shirtColor: '#450a0a',
        skinColor: '#fda4af',
        hatColor: '#ef4444',
      },
      {
        id: 'pg_g6',
        name: 'East Core Hound',
        role: 'guard',
        hp: 110,
        maxHp: 110,
        speed: 88,
        waypoints: [{ tx: 28, ty: 12 }, { tx: 37, ty: 12 }, { tx: 37, ty: 16 }, { tx: 28, ty: 16 }],
        shirtColor: '#3b0764',
        skinColor: '#fca5a5',
        hatColor: '#f43f5e',
      },
      {
        id: 'pg_g7',
        name: 'Railcar Sentinel',
        role: 'guard',
        hp: 108,
        maxHp: 108,
        speed: 88,
        waypoints: [{ tx: 29, ty: 14 }, { tx: 38, ty: 14 }],
        shirtColor: '#1e1b4b',
        skinColor: '#fecaca',
        hatColor: '#f59e0b',
      },
      {
        id: 'pg_g8',
        name: 'Vault Warden Kroll',
        role: 'guard',
        hp: 108,
        maxHp: 108,
        speed: 88,
        waypoints: [{ tx: 30, ty: 4 }, { tx: 38, ty: 4 }],
        shirtColor: '#450a0a',
        skinColor: '#fda4af',
        hatColor: '#ef4444',
      },
      {
        id: 'pg_g9',
        name: 'Throne Guard',
        role: 'guard',
        hp: 112,
        maxHp: 112,
        speed: 89,
        waypoints: [{ tx: 14, ty: 16 }, { tx: 24, ty: 16 }],
        shirtColor: '#312e81',
        skinColor: '#fecaca',
        hatColor: '#f43f5e',
      },
      {
        id: 'pg_warden',
        name: 'High Inquisitor Vane',
        role: 'warden',
        hp: 175,
        maxHp: 175,
        speed: 98,
        waypoints: [{ tx: 17, ty: 13 }, { tx: 23, ty: 13 }, { tx: 23, ty: 16 }, { tx: 17, ty: 16 }],
        dropKey: 'red',
        shirtColor: '#000000',
        skinColor: '#f43f5e',
        hatColor: '#fde047',
      },
      {
        id: 'pg_trader',
        name: 'Phantom Broker X',
        role: 'trader',
        hp: 115,
        maxHp: 115,
        speed: 72,
        waypoints: [{ tx: 13, ty: 4 }, { tx: 16, ty: 4 }],
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 115 },
          { giveId: 'emp_device', cost: 95 },
          { giveId: 'heavy_vest', cost: 125 },
          { giveId: 'tesla_rod', cost: 140 },
          { giveId: 'adrenaline_shot', cost: 75 },
        ],
        taskOffer: {
          id: 'task_purgatory_work',
          title: 'Survive the Forge',
          description: 'Work 3 shifts at the Panopticon Forge.',
          type: 'work_shifts',
          targetCount: 3,
          rewardMoney: 130,
        },
        speech: '$0 start, 35% Heat floor, 45% Lockdown! Grab Secret Notes (+$15) and craft fast!',
        shirtColor: '#9f1239',
        skinColor: '#f1c27d',
        hairColor: '#fde047',
      },
      {
        id: 'pg_inmate1',
        name: 'Cain the Unbroken',
        role: 'inmate',
        hp: 110,
        maxHp: 110,
        speed: 84,
        waypoints: [{ tx: 6, ty: 9 }, { tx: 12, ty: 9 }],
        speech: 'In Purgatory, a $45 Riot drops Heat by 20% and buys you precious seconds!',
        shirtColor: '#ea580c',
        skinColor: '#e5e7eb',
        hairColor: '#f43f5e',
      },
      {
        id: 'pg_inmate2',
        name: 'Lazarus',
        role: 'inmate',
        hp: 110,
        maxHp: 110,
        speed: 84,
        waypoints: [{ tx: 17, ty: 9 }, { tx: 25, ty: 9 }],
        speech: 'Bribe me to fight these Executioners while you slip into the East Core!',
        shirtColor: '#f97316',
        skinColor: '#f1c27d',
        hairColor: '#facc15',
      },
    ],
    schedule: STANDARD_SCHEDULE.map((s) => ({
      ...s,
      targetTx: s.phase === 'WORK_TIME' ? 6 : s.phase === 'ROLL_CALL' ? 14 : 6,
      targetTy: s.phase === 'WORK_TIME' ? 7 : s.phase === 'ROLL_CALL' ? 9 : 4,
    })),
    escapeObjective:
      'IMPOSSIBLE? (3 Escapes): West Triple-Breach (4,18+3,18+2,18), Vent (37,3) -> Fence (39,12), OR defeat High Inquisitor Vane!',
    escapeRoutes: [
      'West Ring Triple-Breach Pod (Wall + Dig + Cutters)',
      'Core Shaft Vent & Magma Railcar (Crowbar + Cutters)',
      'Grand Panopticon Gate (Red Keycard)',
    ],
    accentColor: '#e11d48',
    description:
      'The hardest prison in the entire game. Start with $0 and a spoon, permanent 35% Heat floor, 45% Lockdown with Hunter waves, 6 cameras, 9 Executioners, and High Inquisitor Vane (+8 HP/s regen).',
  },

};

const EXTRA_FACILITY_INMATES: Partial<Record<MapId, MapDefinition['npcs']>> = {
  tutorial: [
    {
      id: 'tut_inmate1',
      name: 'Rookie Benny',
      role: 'inmate',
      hp: 75,
      maxHp: 75,
      speed: 70,
      waypoints: [{ tx: 10, ty: 7 }, { tx: 14, ty: 7 }],
      speech: 'Press E near me anytime to bribe a distraction!',
      shirtColor: '#ea580c',
      skinColor: '#f1c27d',
      hairColor: '#78350f',
    },
  ],
  prison: [
    {
      id: 'pr_inmate2',
      name: 'Buster Knuckles',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 8, ty: 11 }, { tx: 14, ty: 11 }],
      speech: 'Always itching for a yard brawl with Steele’s guards!',
      shirtColor: '#f97316',
      skinColor: '#c68642',
      hairColor: '#1f2937',
    },
  ],
  museum: [
    {
      id: 'mu_inmate1',
      name: 'Gaspard the Forger',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 74,
      waypoints: [{ tx: 14, ty: 9 }, { tx: 18, ty: 9 }],
      speech: 'Pay me to make a scene in front of Monet’s cameras!',
      shirtColor: '#ea580c',
      skinColor: '#f1c27d',
      hairColor: '#451a03',
    },
  ],
  jungle: [
    {
      id: 'ju_inmate2',
      name: 'Vine Joe',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 16, ty: 12 }, { tx: 21, ty: 12 }],
      speech: 'One coin drop and I will rally a stockade riot!',
      shirtColor: '#f97316',
      skinColor: '#e0ac69',
      hairColor: '#365314',
    },
  ],
  casino: [
    {
      id: 'ca_inmate1',
      name: 'Lucky Lou',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 74,
      waypoints: [{ tx: 10, ty: 10 }, { tx: 16, ty: 10 }],
      speech: 'Let me flip a roulette table while you crack the vault!',
      shirtColor: '#ea580c',
      skinColor: '#f1c27d',
      hairColor: '#0f172a',
    },
  ],
  pyramid: [
    {
      id: 'py_inmate1',
      name: 'Sandstorm Sam',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 72,
      waypoints: [{ tx: 9, ty: 10 }, { tx: 14, ty: 10 }],
      speech: 'Need Tomb Guard Anubis looking the other way? Pay up!',
      shirtColor: '#f97316',
      skinColor: '#d9a45b',
      hairColor: '#451a03',
    },
  ],
  snow: [
    {
      id: 'sn_inmate1',
      name: 'Frostbite Yuri',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 12, ty: 12 }, { tx: 17, ty: 12 }],
      speech: 'I will throw snowballs at the guards for twenty bucks!',
      shirtColor: '#ea580c',
      skinColor: '#fee2e2',
      hairColor: '#475569',
    },
  ],
  train: [
    {
      id: 'tr_inmate1',
      name: 'Railcar Rick',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 76,
      waypoints: [{ tx: 11, ty: 4 }, { tx: 14, ty: 4 }],
      speech: 'Say the word and I will pick a fight with Conductor Cole!',
      shirtColor: '#f97316',
      skinColor: '#f1c27d',
      hairColor: '#78350f',
    },
  ],
  boat: [
    {
      id: 'bo_inmate1',
      name: 'Deckhand Danny',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 16, ty: 4 }, { tx: 21, ty: 4 }],
      speech: 'I can cause a loud galley brawl anytime you need!',
      shirtColor: '#ea580c',
      skinColor: '#e0ac69',
      hairColor: '#1e293b',
    },
  ],
  bus: [
    {
      id: 'bu_inmate1',
      name: 'Roadkill Ray',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 75,
      waypoints: [{ tx: 12, ty: 4 }, { tx: 16, ty: 4 }],
      speech: 'Want me to scream at Trooper Lane? Tap E!',
      shirtColor: '#f97316',
      skinColor: '#f1c27d',
      hairColor: '#334155',
    },
  ],
  airship: [
    {
      id: 'ai_inmate1',
      name: 'Cloudy Carl',
      role: 'inmate',
      hp: 80,
      maxHp: 80,
      speed: 75,
      waypoints: [{ tx: 14, ty: 4 }, { tx: 18, ty: 4 }],
      speech: 'For a few coins I will distract every Aero Guard on deck!',
      shirtColor: '#ea580c',
      skinColor: '#f1c27d',
      hairColor: '#facc15',
    },
  ],
  submarine: [
    {
      id: 'su_inmate1',
      name: 'Torpedo Tim',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 11, ty: 5 }, { tx: 15, ty: 5 }],
      speech: 'Say the line and I will lure Chief Orlov away from Bay 4!',
      shirtColor: '#f97316',
      skinColor: '#e2e8f0',
      hairColor: '#0f172a',
    },
  ],
  space: [
    {
      id: 'sp_inmate1',
      name: 'Zero-G Zack',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 76,
      waypoints: [{ tx: 12, ty: 8 }, { tx: 17, ty: 8 }],
      speech: 'Space Troopers chase loud riots—tell me what to shout!',
      shirtColor: '#ea580c',
      skinColor: '#f1c27d',
      hairColor: '#38bdf8',
    },
  ],
  volcano: [
    {
      id: 'vo_inmate1',
      name: 'Magma Mike',
      role: 'inmate',
      hp: 90,
      maxHp: 90,
      speed: 75,
      waypoints: [{ tx: 8, ty: 8 }, { tx: 14, ty: 8 }],
      speech: 'Pay me to brawl near the catwalks so you can slip past!',
      shirtColor: '#f97316',
      skinColor: '#fdba74',
      hairColor: '#7f1d1d',
    },
  ],
  haunted: [
    {
      id: 'ha_inmate1',
      name: 'Spooky Sid',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 74,
      waypoints: [{ tx: 12, ty: 12 }, { tx: 18, ty: 12 }],
      speech: 'Orderlies hate ghosts AND screaming prisoners. Hire me!',
      shirtColor: '#ea580c',
      skinColor: '#e2e8f0',
      hairColor: '#312e81',
    },
  ],
  cyber: [
    {
      id: 'cy_inmate1',
      name: 'Glitch Greg',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 78,
      waypoints: [{ tx: 10, ty: 12 }, { tx: 16, ty: 12 }],
      speech: 'I can short-circuit a guard’s patience with one loud shout!',
      shirtColor: '#f97316',
      skinColor: '#f1c27d',
      hairColor: '#22d3ee',
    },
  ],
  moonbase: [
    {
      id: 'mb_inmate1',
      name: 'Cosmo Chuck',
      role: 'inmate',
      hp: 85,
      maxHp: 85,
      speed: 76,
      waypoints: [{ tx: 12, ty: 7 }, { tx: 17, ty: 7 }],
      speech: 'Bribe me to pick a fight with Cryo Troopers!',
      shirtColor: '#ea580c',
      skinColor: '#d8b4fe',
      hairColor: '#4c1d95',
    },
  ],
  inferno: [
    {
      id: 'inf_inmate2',
      name: 'Ash-Eater',
      role: 'inmate',
      hp: 95,
      maxHp: 95,
      speed: 78,
      waypoints: [{ tx: 15, ty: 9 }, { tx: 20, ty: 9 }],
      speech: 'Even in Hell, a well-paid riot turns every Hellhound around!',
      shirtColor: '#f97316',
      skinColor: '#fca5a5',
      hairColor: '#1f2937',
    },
  ],
};

for (const [id, list] of Object.entries(EXTRA_FACILITY_INMATES)) {
  const m = MAPS[id as MapId];
  if (m && list) {
    m.npcs.push(...list);
  }
}

export const MAP_ORDER: MapId[] = [
  'tutorial',
  'prison',
  'museum',
  'jungle',
  'casino',
  'pyramid',
  'snow',
  'sewer',
  'train',
  'boat',
  'bus',
  'airship',
  'submarine',
  'space',
  'volcano',
  'haunted',
  'cyber',
  'moonbase',
  'timevault',
  'inferno',
  'abyss',
  'oblivion',
  'purgatory',
  'micro_vault',
  'nano_cell',
  'cage_of_hell',
  'labyrinth_128',
  'metro_city_300',
  'bullet_train',
  'cargo_ship',
  'armored_copter',
  'frostspire',
  'sancell',
  'truman_town',
];
