import { isWallTile } from '../engine/sprites';
import {
  CraftingRecipe,
  DoorData,
  ItemDef,
  KeyColor,
  MapDefinition,
  MapId,
  MapTheme,
  NPCRole,
  PropType,
  ScheduleSlot,
  TileType,
} from '../types/game';
import { CRAFTING_RECIPES, ITEMS } from './items';
import { MAPS } from './maps';
import { LABYRINTH_128_MAP } from './maze128';

export const CUSTOM_PRISONS_STORAGE_KEY = 'escapists2_custom_prisons_v1';

export interface SavedCustomPrison {
  id: string;
  createdAt: number;
  updatedAt: number;
  map: MapDefinition;
}

export type TileCategory = 'floors' | 'walls' | 'breach' | 'outdoor';

export interface TileCatalogItem {
  id: TileType;
  label: string;
  category: TileCategory;
  swatch: string;
  hint: string;
}

export const TILE_CATALOG: TileCatalogItem[] = [
  // Floors
  { id: 'floor_concrete', label: 'Concrete', category: 'floors', swatch: '#64748b', hint: 'Standard indoor corridor floor' },
  { id: 'floor_cell', label: 'Cell Tile', category: 'floors', swatch: '#9aa3b2', hint: 'Cellblock tile flooring' },
  { id: 'floor_yard', label: 'Yard Stone', category: 'floors', swatch: '#6e7685', hint: 'Outdoor courtyard stone' },
  { id: 'floor_wood', label: 'Wood Plank', category: 'floors', swatch: '#92400e', hint: 'Warm timber floorboards' },
  { id: 'floor_metal', label: 'Steel Deck', category: 'floors', swatch: '#475569', hint: 'Heavy bolted metal deck' },
  { id: 'floor_carpet', label: 'Red Carpet', category: 'floors', swatch: '#991b1b', hint: 'Warden or VIP carpet' },
  { id: 'floor_marble', label: 'Marble', category: 'floors', swatch: '#e2e8f0', hint: 'Polished museum marble' },
  { id: 'floor_neon', label: 'Neon Grid', category: 'floors', swatch: '#0ea5e9', hint: 'Cyber high-tech floor' },
  { id: 'floor_space', label: 'Orbital Floor', category: 'floors', swatch: '#232946', hint: 'Station deck plating' },
  { id: 'floor_sandstone', label: 'Sandstone', category: 'floors', swatch: '#c89b54', hint: 'Desert temple tiles' },
  { id: 'floor_snow', label: 'Snow', category: 'floors', swatch: '#e2eef8', hint: 'Packed arctic snow' },
  { id: 'floor_ice', label: 'Ice', category: 'floors', swatch: '#7dd3fc', hint: 'Frozen tundra ice' },
  { id: 'floor_bone', label: 'Bone Floor', category: 'floors', swatch: '#cbd5e1', hint: 'Crypt bone flagstones' },
  { id: 'floor_soul', label: 'Soul Floor', category: 'floors', swatch: '#1e293b', hint: 'Sanctum ritual tile' },
  { id: 'floor_brimstone', label: 'Brimstone', category: 'floors', swatch: '#7f1d1d', hint: 'Infernal stone deck' },
  { id: 'floor_chrono', label: 'Chrono Floor', category: 'floors', swatch: '#312e81', hint: 'Temporal vault flooring' },

  // Outdoor / Environmental
  { id: 'floor_grass', label: 'Grass', category: 'outdoor', swatch: '#2d6e40', hint: 'Perimeter lawn grass' },
  { id: 'floor_sand', label: 'Desert Sand', category: 'outdoor', swatch: '#d9a45b', hint: 'Desert dunes & railbed' },
  { id: 'floor_road', label: 'Highway', category: 'outdoor', swatch: '#334155', hint: 'Scrolling asphalt road' },
  { id: 'floor_water', label: 'Ocean Water', category: 'outdoor', swatch: '#0284c7', hint: 'Animated ocean backdrop' },
  { id: 'floor_lava', label: 'Molten Lava', category: 'outdoor', swatch: '#ea580c', hint: 'Glowing lava backdrop' },
  { id: 'floor_sludge', label: 'Toxic Sludge', category: 'outdoor', swatch: '#65a30d', hint: 'Sewer canal backdrop' },
  { id: 'floor_sky', label: 'Sky Clouds', category: 'outdoor', swatch: '#38bdf8', hint: 'High-altitude sky backdrop' },
  { id: 'floor_skyline', label: 'Night Skyline', category: 'outdoor', swatch: '#1e1b4b', hint: 'Neon city skyline' },
  { id: 'floor_starfield', label: 'Deep Space', category: 'outdoor', swatch: '#020617', hint: 'Scrolling starfield void' },
  { id: 'floor_nebula', label: 'Nebula', category: 'outdoor', swatch: '#6d28d9', hint: 'Cosmic nebula void' },
  { id: 'floor_abyss', label: 'Abyssal Void', category: 'outdoor', swatch: '#111827', hint: 'Dark abyss backdrop' },
  { id: 'floor_alien', label: 'Bio Turf', category: 'outdoor', swatch: '#4c1d95', hint: 'Alien dome terrain' },
  { id: 'floor_jungle', label: 'Jungle Moss', category: 'outdoor', swatch: '#14532d', hint: 'Dense rainforest floor' },
  { id: 'floor_void_storm', label: 'Void Storm', category: 'outdoor', swatch: '#3b0764', hint: 'Swirling void storm' },
  { id: 'floor_magma_rift', label: 'Magma Rift', category: 'outdoor', swatch: '#9a3412', hint: 'Cracked volcanic rift' },
  { id: 'void', label: 'Cutout / Void', category: 'outdoor', swatch: '#060912', hint: 'Remove corners/tiles to make circles or custom shapes' },

  // Breach & Diggable
  { id: 'dirt_diggable', label: 'Diggable Dirt', category: 'breach', swatch: '#704b2d', hint: '3-hit tunnel tile (Spoon/Shovel)' },
  { id: 'wall_weak', label: 'Weak Wall', category: 'breach', swatch: '#475569', hint: 'Breakable wall (Pickaxe/Shovel/Crowbar)' },
  { id: 'wall_fence', label: 'Wire Fence', category: 'breach', swatch: '#94a3b8', hint: 'Cuttable chain fence (Wire Cutters)' },

  // Walls
  { id: 'wall_brick', label: 'Brick Wall', category: 'walls', swatch: '#8b3229', hint: 'Classic red prison brick' },
  { id: 'wall_stone', label: 'Stone Wall', category: 'walls', swatch: '#64748b', hint: 'Heavy reinforced stone' },
  { id: 'wall_metal', label: 'Steel Wall', category: 'walls', swatch: '#475569', hint: 'Armored steel bulkhead' },
  { id: 'wall_bars', label: 'Prison Bars', category: 'walls', swatch: '#94a3b8', hint: 'Iron cell bars' },
  { id: 'wall_wood', label: 'Timber Wall', category: 'walls', swatch: '#92400e', hint: 'Reinforced wood wall' },
  { id: 'wall_neon', label: 'Neon Wall', category: 'walls', swatch: '#22d3ee', hint: 'Cyber grid wall' },
  { id: 'wall_laser', label: 'Laser Wall', category: 'walls', swatch: '#7c3aed', hint: 'Energy security wall' },
  { id: 'wall_obsidian', label: 'Obsidian Wall', category: 'walls', swatch: '#581c87', hint: 'Glowing obsidian fortress wall' },
  { id: 'wall_hellstone', label: 'Hellstone', category: 'walls', swatch: '#4c1116', hint: 'Magma-veined hellstone' },
  { id: 'wall_sandstone', label: 'Pyramid Wall', category: 'walls', swatch: '#d97706', hint: 'Carved sandstone block' },
  { id: 'wall_ice', label: 'Ice Wall', category: 'walls', swatch: '#bae6fd', hint: 'Solid glacier wall' },
  { id: 'wall_bone', label: 'Bone Wall', category: 'walls', swatch: '#f8fafc', hint: 'Ossuary rib wall' },
  { id: 'wall_skull', label: 'Skull Wall', category: 'walls', swatch: '#e2e8f0', hint: 'Glowing skull monolith' },
  { id: 'wall_gothic', label: 'Gothic Wall', category: 'walls', swatch: '#2e1065', hint: 'Asylum stone pillar' },
  { id: 'wall_bamboo', label: 'Bamboo Wall', category: 'walls', swatch: '#65a30d', hint: 'Jungle compound barrier' },
  { id: 'wall_gold', label: 'Casino Gold', category: 'walls', swatch: '#dc2626', hint: 'Crimson & gold vault wall' },
  { id: 'wall_marble', label: 'Marble Wall', category: 'walls', swatch: '#f8fafc', hint: 'Museum marble wall' },
  { id: 'wall_bio', label: 'Bio Wall', category: 'walls', swatch: '#7e22ce', hint: 'Alien containment wall' },
  { id: 'wall_sewer', label: 'Sewer Wall', category: 'walls', swatch: '#365314', hint: 'Mossy sewer brick' },
  { id: 'wall_chrono', label: 'Chrono Wall', category: 'walls', swatch: '#d97706', hint: 'Temporal gear wall' },
];

export interface PropCatalogItem {
  type: PropType;
  label: string;
  category: 'escape' | 'loot' | 'cell' | 'security' | 'special';
  color: string;
  hint: string;
  defaultLoot?: string[];
  defaultLabel?: string;
}

export const PROP_CATALOG: PropCatalogItem[] = [
  { type: 'escape_zone', label: 'Escape Zone', category: 'escape', color: '#10b981', hint: 'Winning exit tile (step on it to escape!)', defaultLabel: 'Freedom Exit' },
  { type: 'vent', label: 'Air Vent', category: 'escape', color: '#64748b', hint: 'Pry with Crowbar/Multitool to teleport to linked vent', defaultLabel: 'Duct Vent' },
  { type: 'desk', label: 'Cell Desk', category: 'loot', color: '#c27022', hint: 'Searchable desk with customizable loot', defaultLoot: ['duct_tape', 'metal_file', 'food_tray'] },
  { type: 'crate', label: 'Supply Crate', category: 'loot', color: '#b45309', hint: 'Storage crate for contraband, keys & tools', defaultLoot: ['crowbar', 'wire_cutters', 'energy_drink'] },
  { type: 'bed', label: 'Bunk Bed', category: 'cell', color: '#ea580c', hint: 'Sleep to heal HP & restore Stamina' },
  { type: 'toilet', label: 'Toilet', category: 'cell', color: '#f8fafc', hint: 'Cell fixture prop' },
  { type: 'table', label: 'Cafeteria Table', category: 'cell', color: '#94a3b8', hint: 'Dining or briefing table' },
  { type: 'chair', label: 'Chair', category: 'cell', color: '#64748b', hint: 'Decorative seat' },
  { type: 'gym_bench', label: 'Gym Bench', category: 'cell', color: '#dc2626', hint: 'Train Strength (+STR)' },
  { type: 'bookshelf', label: 'Bookshelf', category: 'cell', color: '#78350f', hint: 'Study to raise Intellect (+INT)' },
  { type: 'work_station', label: 'Workbench', category: 'cell', color: '#38bdf8', hint: 'Work shifts for cash ($)' },
  { type: 'medical_bed', label: 'Medical Bed', category: 'cell', color: '#ef4444', hint: 'Infirmary bed prop' },
  { type: 'vending_machine', label: 'Vending Machine', category: 'cell', color: '#dc2626', hint: 'Buy snacks & energy drinks ($15)' },
  { type: 'camera', label: 'Security Cam', category: 'security', color: '#f43f5e', hint: 'Sweeping cone camera raises Heat if spotted' },
  { type: 'detector', label: 'Contraband Gate', category: 'security', color: '#22c55e', hint: 'Triggers alarm if holding contraband' },
  { type: 'security_console', label: 'Hack Console', category: 'security', color: '#0ea5e9', hint: 'Temporarily disables cameras' },
  { type: 'generator', label: 'Power Generator', category: 'security', color: '#facc15', hint: 'Sabotage to trigger facility blackout' },
  { type: 'brazier_bone', label: 'Soul Brazier', category: 'special', color: '#38bdf8', hint: 'Blue flame brazier decoration' },
  { type: 'boss_altar', label: 'Soul Altar', category: 'special', color: '#38bdf8', hint: 'Triggers Bone Battle boss encounter' },
  { type: 'secret_note', label: 'Secret Note', category: 'special', color: '#fef3c7', hint: 'Collectible note with customizable clue & +5 INT' },
];

export const ITEM_ICON_OPTIONS: { id: ItemDef['iconType']; label: string }[] = [
  { id: 'pickaxe', label: 'Pickaxe' },
  { id: 'shovel', label: 'Shovel' },
  { id: 'crowbar', label: 'Crowbar' },
  { id: 'cutter', label: 'Cutters' },
  { id: 'key', label: 'Key' },
  { id: 'keycard', label: 'Keycard' },
  { id: 'master_key', label: 'Master Key' },
  { id: 'lockpick', label: 'Lockpick' },
  { id: 'baton', label: 'Baton' },
  { id: 'bone_blade', label: 'Bone Blade' },
  { id: 'tesla_rod', label: 'Tesla Rod' },
  { id: 'taser', label: 'Taser' },
  { id: 'knuckles', label: 'Knuckles' },
  { id: 'grapple', label: 'Grapple' },
  { id: 'smoke_bomb', label: 'Smoke Bomb' },
  { id: 'emp', label: 'EMP Device' },
  { id: 'flashbang', label: 'Flashbang' },
  { id: 'adrenaline', label: 'Adrenaline' },
  { id: 'medkit', label: 'Medkit' },
  { id: 'energy', label: 'Energy Drink' },
  { id: 'ketchup', label: 'Ketchup' },
  { id: 'food', label: 'Meal Tray' },
  { id: 'shield', label: 'Shield' },
  { id: 'heavy_vest', label: 'Armor Vest' },
  { id: 'outfit', label: 'Uniform' },
  { id: 'soul', label: 'Soul Heart' },
  { id: 'bone', label: 'Bone' },
  { id: 'battery', label: 'Battery' },
  { id: 'wire_coil', label: 'Wire Coil' },
  { id: 'metal', label: 'Sheet Metal' },
  { id: 'timber', label: 'Timber' },
  { id: 'tape', label: 'Duct Tape' },
  { id: 'file', label: 'File' },
  { id: 'charcoal', label: 'Powder' },
  { id: 'soap', label: 'Soap' },
  { id: 'sock', label: 'Sock' },
  { id: 'spoon', label: 'Spoon' },
  { id: 'note', label: 'Scroll' },
];

export const CUSTOM_ACTION_OPTIONS: {
  id: NonNullable<ItemDef['customAction']>;
  label: string;
  hint: string;
}[] = [
  { id: 'none', label: 'Passive Tool / Weapon / Key', hint: 'Digs walls, cuts fences, pries vents, deals damage, or unlocks key doors passively' },
  { id: 'heal_buff', label: 'Healing & Speed Tonic', hint: 'Restores HP, Stamina, grants Armor & Turbo Speed when used' },
  { id: 'stealth_emp', label: 'Stealth & EMP Disruptor', hint: 'Drops Heat, triggers Smoke stealth, and disables Security Cameras' },
  { id: 'stun_guards', label: 'Area Guard Stunner', hint: 'Knocks out nearby guards & clears Heat on use' },
  { id: 'unlock_doors', label: 'Remote Door Cracker', hint: 'Unlocks all nearby locked doors around the player when used' },
  { id: 'teleport_escape', label: 'Escape Warp Beacon', hint: 'Teleports the player directly to an Escape Zone!' },
  { id: 'teleport_spawn', label: 'Cell Recall Beacon', hint: 'Teleports player safely back to Spawn & clears Heat' },
  { id: 'disguise_cash', label: 'Bribe & Guard Pass', hint: 'Applies Guard Disguise and grants bonus Cash' },
];

export const CHEST_LOOT_PACKS: { label: string; items: string[] }[] = [
  { label: 'Breach Kit', items: ['pickaxe', 'wire_cutters', 'crowbar'] },
  { label: 'Key Ring', items: ['yellow_key', 'cyan_key', 'green_key', 'red_keycard'] },
  { label: 'Stealth Tech', items: ['emp_device', 'smoke_bomb', 'contraband_pouch', 'guard_outfit'] },
  { label: 'Brawl Gear', items: ['tesla_rod', 'plated_jacket', 'medkit', 'adrenaline_shot'] },
  { label: 'Craft Parts', items: ['duct_tape', 'metal_file', 'sheet_metal', 'timber', 'wire_coil', 'battery_cell'] },
];

export function resolveItemDef(itemId: string, customItems?: ItemDef[]): ItemDef | undefined {
  if (customItems) {
    const found = customItems.find((item) => item.id === itemId);
    if (found) return found;
  }
  return ITEMS[itemId];
}

export function getAllItemsForMap(map?: MapDefinition): ItemDef[] {
  const custom = map?.customItems ?? [];
  const customIds = new Set(custom.map((i) => i.id));
  return [...custom, ...Object.values(ITEMS).filter((i) => !customIds.has(i.id))];
}

export function getRecipesForMap(map?: MapDefinition): CraftingRecipe[] {
  const disabled = new Set(map?.disabledRecipeIds ?? []);
  const custom = map?.customRecipes ?? [];
  if (map?.customReplaceDefaultRecipes) {
    return custom.filter((r) => !disabled.has(r.id));
  }
  const customIds = new Set(custom.map((r) => r.id));
  const defaults = CRAFTING_RECIPES.filter((r) => !disabled.has(r.id) && !customIds.has(r.id));
  return [...custom, ...defaults];
}

export function cloneOfficialFacility(mapId: MapId): MapDefinition {
  const src = MAPS[mapId];
  const uid = `remix_${mapId}_${Date.now().toString(36).slice(-4)}`;
  return {
    ...src,
    isCustom: true,
    customId: uid,
    name: `${src.name} Remix`,
    tiles: src.tiles.map((r) => [...r]),
    doors: src.doors.map((d) => ({ ...d })),
    props: src.props.map((p) => ({ ...p, loot: p.loot ? [...p.loot] : undefined })),
    npcs: src.npcs.map((n) => ({
      ...n,
      waypoints: n.waypoints.map((w) => ({ ...w })),
      tradeOffers: n.tradeOffers ? n.tradeOffers.map((t) => ({ ...t })) : undefined,
    })),
    schedule: src.schedule.map((s) => ({ ...s })),
    escapeRoutes: [...src.escapeRoutes],
    vehicles: src.vehicles ? src.vehicles.map((v) => ({ ...v })) : undefined,
  };
}

export const DOOR_LOCK_OPTIONS: {
  id: KeyColor | 'none' | 'staff';
  label: string;
  color: string;
}[] = [
  { id: 'none', label: 'Unlocked', color: '#94a3b8' },
  { id: 'staff', label: 'Staff / Pass', color: '#38bdf8' },
  { id: 'yellow', label: 'Yellow Key', color: '#facc15' },
  { id: 'cyan', label: 'Cyan Key', color: '#22d3ee' },
  { id: 'green', label: 'Green Key', color: '#4ade80' },
  { id: 'red', label: 'Red Keycard', color: '#f43f5e' },
  { id: 'bone', label: 'Bone Key', color: '#f8fafc' },
];

export interface NPCPreset {
  role: NPCRole;
  label: string;
  defaultName: string;
  maxHp: number;
  speed: number;
  shirtColor: string;
  skinColor: string;
  hairColor?: string;
  hatColor?: string;
  speech: string;
  triggersBattle?: boolean;
  defaultTrades?: { giveId: string; cost: number }[];
}

export const NPC_PRESETS: NPCPreset[] = [
  {
    role: 'guard',
    label: 'Guard',
    defaultName: 'Officer',
    maxHp: 90,
    speed: 105,
    shirtColor: '#2563eb',
    skinColor: '#f1c27d',
    hairColor: '#1e293b',
    hatColor: '#1e3a8a',
    speech: 'Keep moving, inmate.',
  },
  {
    role: 'warden',
    label: 'Warden',
    defaultName: 'Warden Stone',
    maxHp: 150,
    speed: 112,
    shirtColor: '#7f1d1d',
    skinColor: '#eab676',
    hairColor: '#451a03',
    hatColor: '#facc15',
    speech: 'Nobody breaks out on my watch!',
  },
  {
    role: 'inmate',
    label: 'Inmate',
    defaultName: 'Buddy',
    maxHp: 80,
    speed: 78,
    shirtColor: '#f97316',
    skinColor: '#e0ac69',
    hairColor: '#3b2412',
    speech: 'Heard there is a weak wall near storage.',
    defaultTrades: [
      { giveId: 'duct_tape', cost: 14 },
      { giveId: 'metal_file', cost: 18 },
      { giveId: 'lockpick', cost: 28 },
      { giveId: 'energy_drink', cost: 15 },
    ],
  },
  {
    role: 'trader',
    label: 'Trader',
    defaultName: 'Shady Pete',
    maxHp: 85,
    speed: 75,
    shirtColor: '#f97316',
    skinColor: '#c68642',
    hairColor: '#0f172a',
    speech: 'Need tools? Cash talks.',
    defaultTrades: [
      { giveId: 'crowbar', cost: 40 },
      { giveId: 'wire_cutters', cost: 45 },
      { giveId: 'lockpick', cost: 30 },
      { giveId: 'guard_outfit', cost: 50 },
    ],
  },
  {
    role: 'skeleton_guard',
    label: 'Bone Sentry',
    defaultName: 'Papyrus Sentry',
    maxHp: 130,
    speed: 115,
    shirtColor: '#0284c7',
    skinColor: '#f8fafc',
    speech: 'NYEH! HALT!',
    triggersBattle: true,
  },
  {
    role: 'sans_boss',
    label: 'Sans Boss',
    defaultName: 'Sans',
    maxHp: 220,
    speed: 120,
    shirtColor: '#0284c7',
    skinColor: '#f8fafc',
    speech: 'ready for a bad time?',
    triggersBattle: true,
  },
];

export const THEME_OPTIONS: { id: MapTheme; label: string; accent: string }[] = [
  { id: 'prison', label: 'Classic Prison', accent: '#f59e0b' },
  { id: 'train', label: 'Desert Express', accent: '#f97316' },
  { id: 'bullet_train', label: 'Bullet Train', accent: '#22d3ee' },
  { id: 'boat', label: 'Ocean Brig', accent: '#38bdf8' },
  { id: 'cargo_ship', label: 'Cargo Freighter', accent: '#0ea5e9' },
  { id: 'bus', label: 'Midnight Convoy', accent: '#facc15' },
  { id: 'airship', label: 'Sky Airship', accent: '#38bdf8' },
  { id: 'armored_copter', label: 'Armored Copter', accent: '#4ade80' },
  { id: 'submarine', label: 'Deep Submarine', accent: '#22d3ee' },
  { id: 'space', label: 'Orbital Station', accent: '#a855f7' },
  { id: 'pyramid', label: 'Desert Pyramid', accent: '#f59e0b' },
  { id: 'volcano', label: 'Volcano Core', accent: '#ef4444' },
  { id: 'snow', label: 'Arctic Tundra', accent: '#7dd3fc' },
  { id: 'haunted', label: 'Haunted Manor', accent: '#a855f7' },
  { id: 'cyber', label: 'Cyber Neon Grid', accent: '#22d3ee' },
  { id: 'jungle', label: 'Jungle Compound', accent: '#4ade80' },
  { id: 'casino', label: 'Casino Vault', accent: '#facc15' },
  { id: 'museum', label: 'Grand Museum', accent: '#e2e8f0' },
  { id: 'moonbase', label: 'Moon Bio-Dome', accent: '#34d399' },
  { id: 'inferno', label: 'Inferno Block', accent: '#f97316' },
  { id: 'sewer', label: 'Toxic Sewer', accent: '#84cc16' },
  { id: 'timevault', label: 'Chrono Vault', accent: '#818cf8' },
  { id: 'abyss', label: 'Void Citadel', accent: '#c084fc' },
  { id: 'oblivion', label: 'Omega Zero', accent: '#f43f5e' },
  { id: 'purgatory', label: 'Panopticon', accent: '#fb7185' },
  { id: 'micro_vault', label: 'Micro-Vault', accent: '#fb7185' },
  { id: 'cage_of_hell', label: 'Cage of Hell', accent: '#ef4444' },
  { id: 'labyrinth_128', label: 'Grand Labyrinth', accent: '#38bdf8' },
  { id: 'sancell', label: 'Sancell Crypt', accent: '#38bdf8' },
  { id: 'truman_town', label: 'Seahaven Dome', accent: '#38bdf8' },
  { id: 'frostspire', label: 'Frostspire Aurora', accent: '#7dd3fc' },
  { id: 'nano_cell', label: 'Solitary Pinbox', accent: '#ef4444' },
  { id: 'metro_city_300', label: 'Metro Ring-Road', accent: '#facc15' },
];

export const DIFFICULTY_OPTIONS: MapDefinition['difficulty'][] = [
  'Normal',
  'Hard',
  'Extreme',
  'Hell',
  'Nightmare',
  'Cataclysm',
  'Impossible?',
  'Secret',
];

export const CATEGORY_OPTIONS: { id: MapDefinition['category']; label: string }[] = [
  { id: 'facility', label: 'Facility' },
  { id: 'transport', label: 'Transport' },
  { id: 'extreme', label: 'Extreme' },
  { id: 'secret', label: 'Secret' },
];

export function buildSchedulePreset(
  preset: 'standard' | 'relaxed' | 'transport' | 'lockdown',
  rollTx: number,
  rollTy: number
): ScheduleSlot[] {
  if (preset === 'transport' || preset === 'relaxed') {
    return [
      { startHour: 0, endHour: 24, phase: 'FREE_TIME', label: 'Free Roam', targetAreaName: 'Anywhere', targetTx: rollTx, targetTy: rollTy },
    ];
  }
  if (preset === 'lockdown') {
    return [
      { startHour: 6, endHour: 9, phase: 'ROLL_CALL', label: 'Morning Roll Call', targetAreaName: 'Roll Call Yard', targetTx: rollTx, targetTy: rollTy },
      { startHour: 9, endHour: 13, phase: 'WORK_TIME', label: 'Labor Shift', targetAreaName: 'Workshop', targetTx: rollTx, targetTy: rollTy },
      { startHour: 13, endHour: 17, phase: 'FREE_TIME', label: 'Free Time', targetAreaName: 'Yard', targetTx: rollTx, targetTy: rollTy },
      { startHour: 17, endHour: 20, phase: 'ROLL_CALL', label: 'Evening Roll Call', targetAreaName: 'Roll Call Yard', targetTx: rollTx, targetTy: rollTy },
      { startHour: 20, endHour: 24, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: rollTx, targetTy: rollTy },
      { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: rollTx, targetTy: rollTy },
    ];
  }
  return [
    { startHour: 6, endHour: 8, phase: 'ROLL_CALL', label: 'Morning Roll Call', targetAreaName: 'Roll Call Yard', targetTx: rollTx, targetTy: rollTy },
    { startHour: 8, endHour: 10, phase: 'BREAKFAST', label: 'Breakfast', targetAreaName: 'Cafeteria', targetTx: rollTx, targetTy: rollTy },
    { startHour: 10, endHour: 13, phase: 'FREE_TIME', label: 'Free Time', targetAreaName: 'Courtyard', targetTx: rollTx, targetTy: rollTy },
    { startHour: 13, endHour: 16, phase: 'WORK_TIME', label: 'Work Period', targetAreaName: 'Workshop', targetTx: rollTx, targetTy: rollTy },
    { startHour: 16, endHour: 19, phase: 'EXERCISE', label: 'Exercise Hour', targetAreaName: 'Gym Yard', targetTx: rollTx, targetTy: rollTy },
    { startHour: 19, endHour: 21, phase: 'DINNER', label: 'Dinner', targetAreaName: 'Cafeteria', targetTx: rollTx, targetTy: rollTy },
    { startHour: 21, endHour: 24, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: rollTx, targetTy: rollTy },
    { startHour: 0, endHour: 6, phase: 'LIGHTS_OUT', label: 'Lights Out', targetAreaName: 'Your Cell', targetTx: rollTx, targetTy: rollTy },
  ];
}

export function createGrid(
  width: number,
  height: number,
  floor: TileType = 'floor_concrete',
  borderWall: TileType = 'wall_brick'
): TileType[][] {
  const tiles: TileType[][] = [];
  for (let y = 0; y < height; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        row.push(borderWall);
      } else {
        row.push(floor);
      }
    }
    tiles.push(row);
  }
  return tiles;
}

export type ResizeAnchor = 'top-left' | 'center' | 'top-right' | 'bottom-left' | 'bottom-right';
export type ResizeBorderMode = 'keep' | 'walls' | 'void';

export function shiftAndClampEntities(
  map: MapDefinition,
  tiles: TileType[][],
  offsetX: number,
  offsetY: number
): MapDefinition {
  const h = tiles.length;
  const w = tiles[0]?.length ?? 1;
  const inBounds = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < w && ty < h;

  let spawnTx = Math.max(0, Math.min(w - 1, map.spawnTx + offsetX));
  let spawnTy = Math.max(0, Math.min(h - 1, map.spawnTy + offsetY));
  const spawnTile = tiles[spawnTy]?.[spawnTx];
  if (!spawnTile || (isWallTile(spawnTile) && spawnTile !== 'wall_weak')) {
    // Relocate spawn to closest passable tile if original spot landed in void/wall
    let bestDist = Infinity;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = tiles[y][x];
        if (!isWallTile(t) || t === 'wall_weak') {
          const d = Math.hypot(x - spawnTx, y - spawnTy);
          if (d < bestDist) {
            bestDist = d;
            spawnTx = x;
            spawnTy = y;
          }
        }
      }
    }
  }

  return {
    ...map,
    width: w,
    height: h,
    spawnTx,
    spawnTy,
    tiles,
    doors: map.doors
      .map((d) => ({ ...d, tx: d.tx + offsetX, ty: d.ty + offsetY }))
      .filter((d) => inBounds(d.tx, d.ty) && tiles[d.ty][d.tx] !== 'void'),
    props: map.props
      .map((p) => ({
        ...p,
        tx: p.tx + offsetX,
        ty: p.ty + offsetY,
        ventTargetTx: p.ventTargetTx !== undefined ? p.ventTargetTx + offsetX : undefined,
        ventTargetTy: p.ventTargetTy !== undefined ? p.ventTargetTy + offsetY : undefined,
      }))
      .filter((p) => inBounds(p.tx, p.ty) && tiles[p.ty][p.tx] !== 'void'),
    npcs: map.npcs
      .map((n) => ({
        ...n,
        waypoints: n.waypoints
          .map((wp) => ({ tx: wp.tx + offsetX, ty: wp.ty + offsetY }))
          .filter((wp) => inBounds(wp.tx, wp.ty) && tiles[wp.ty][wp.tx] !== 'void'),
      }))
      .filter((n) => n.waypoints.length > 0),
    schedule: map.schedule.map((s) => ({
      ...s,
      targetTx: Math.max(0, Math.min(w - 1, s.targetTx + offsetX)),
      targetTy: Math.max(0, Math.min(h - 1, s.targetTy + offsetY)),
    })),
    vehicles: map.vehicles
      ? map.vehicles
          .map((v) => ({ ...v, tx: v.tx + offsetX, ty: v.ty + offsetY }))
          .filter((v) => inBounds(v.tx, v.ty) && tiles[v.ty][v.tx] !== 'void')
      : undefined,
  };
}

export function resizePrisonTiles(
  oldTiles: TileType[][],
  newW: number,
  newH: number,
  fillFloor: TileType = 'floor_concrete',
  borderWall: TileType = 'wall_brick',
  borderMode: ResizeBorderMode = 'keep'
): TileType[][] {
  const w = Math.max(4, Math.min(300, Math.round(newW)));
  const h = Math.max(4, Math.min(300, Math.round(newH)));
  const next: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      if (borderMode === 'walls' && (x === 0 || y === 0 || x === w - 1 || y === h - 1)) {
        row.push(borderWall);
      } else if (oldTiles[y]?.[x] !== undefined) {
        row.push(oldTiles[y][x]);
      } else {
        row.push(borderMode === 'void' ? 'void' : fillFloor);
      }
    }
    next.push(row);
  }
  return next;
}

export function resizePrisonMap(
  map: MapDefinition,
  opts: {
    width: number;
    height: number;
    anchor?: ResizeAnchor;
    borderMode?: ResizeBorderMode;
    fillFloor?: TileType;
    borderWall?: TileType;
  }
): MapDefinition {
  const w = Math.max(4, Math.min(300, Math.round(opts.width)));
  const h = Math.max(4, Math.min(300, Math.round(opts.height)));
  const oldW = map.width;
  const oldH = map.height;
  const anchor = opts.anchor ?? 'top-left';
  const borderMode = opts.borderMode ?? 'keep';
  const fillFloor = opts.fillFloor ?? 'floor_concrete';
  const borderWall = opts.borderWall ?? 'wall_brick';

  let offsetX = 0;
  let offsetY = 0;
  if (anchor === 'center') {
    offsetX = Math.floor((w - oldW) / 2);
    offsetY = Math.floor((h - oldH) / 2);
  } else if (anchor === 'top-right') {
    offsetX = w - oldW;
  } else if (anchor === 'bottom-left') {
    offsetY = h - oldH;
  } else if (anchor === 'bottom-right') {
    offsetX = w - oldW;
    offsetY = h - oldH;
  }

  const next: TileType[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < w; x++) {
      if (borderMode === 'walls' && (x === 0 || y === 0 || x === w - 1 || y === h - 1)) {
        row.push(borderWall);
        continue;
      }
      const ox = x - offsetX;
      const oy = y - offsetY;
      if (ox >= 0 && oy >= 0 && ox < oldW && oy < oldH) {
        row.push(map.tiles[oy][ox]);
      } else {
        row.push(borderMode === 'void' ? 'void' : fillFloor);
      }
    }
    next.push(row);
  }

  return shiftAndClampEntities(map, next, offsetX, offsetY);
}

export function expandOrTrimSide(
  map: MapDefinition,
  side: 'top' | 'bottom' | 'left' | 'right',
  delta: number,
  fillTile: TileType = 'floor_concrete'
): MapDefinition {
  const oldW = map.width;
  const oldH = map.height;
  const newW = side === 'left' || side === 'right' ? Math.max(4, Math.min(300, oldW + delta)) : oldW;
  const newH = side === 'top' || side === 'bottom' ? Math.max(4, Math.min(300, oldH + delta)) : oldH;
  if (newW === oldW && newH === oldH) return map;

  const offsetX = side === 'left' ? newW - oldW : 0;
  const offsetY = side === 'top' ? newH - oldH : 0;

  const next: TileType[][] = [];
  for (let y = 0; y < newH; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < newW; x++) {
      const ox = x - offsetX;
      const oy = y - offsetY;
      if (ox >= 0 && oy >= 0 && ox < oldW && oy < oldH) {
        row.push(map.tiles[oy][ox]);
      } else {
        row.push(fillTile);
      }
    }
    next.push(row);
  }

  return shiftAndClampEntities(map, next, offsetX, offsetY);
}

export function applyCustomShapeToMap(
  map: MapDefinition,
  config: {
    mode: 'circle' | 'corners' | 'restore_rect';
    corners: { tl: boolean; tr: boolean; bl: boolean; br: boolean };
    cutSize: number;
    cutStyle: 'round' | 'diagonal' | 'notch';
    addWallRim: boolean;
    wallTile: TileType;
    floorTile: TileType;
  }
): MapDefinition {
  const w = map.width;
  const h = map.height;
  const tiles = map.tiles.map((r) => [...r]);

  if (config.mode === 'restore_rect') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (tiles[y][x] === 'void') {
          tiles[y][x] =
            config.addWallRim && (x === 0 || y === 0 || x === w - 1 || y === h - 1)
              ? config.wallTile
              : config.floorTile;
        }
      }
    }
    return shiftAndClampEntities(map, tiles, 0, 0);
  }

  if (config.mode === 'circle') {
    const cx = (w - 1) / 2;
    const cy = (h - 1) / 2;
    const rx = Math.max(1.5, (w - 1) / 2);
    const ry = Math.max(1.5, (h - 1) / 2);
    const inside = (x: number, y: number) =>
      ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!inside(x, y)) {
          tiles[y][x] = 'void';
        } else if (tiles[y][x] === 'void') {
          tiles[y][x] = config.floorTile;
        }
      }
    }

    if (config.addWallRim) {
      const next = tiles.map((r) => [...r]);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (tiles[y][x] === 'void') continue;
          let touchesOutside = false;
          for (const [dx, dy] of [
            [1, 0], [-1, 0], [0, 1], [0, -1],
            [1, 1], [-1, 1], [1, -1], [-1, -1],
          ]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h || tiles[ny][nx] === 'void') {
              touchesOutside = true;
              break;
            }
          }
          if (touchesOutside && !isWallTile(tiles[y][x])) {
            next[y][x] = config.wallTile;
          }
        }
      }
      return shiftAndClampEntities(map, next, 0, 0);
    }
    return shiftAndClampEntities(map, tiles, 0, 0);
  }

  // Corner Cut mode: remove 1, 2, 3, or 4 corners individually with Round / Diagonal / Notch shape
  const r = Math.max(1, Math.min(Math.floor(Math.min(w, h) / 2), Math.round(config.cutSize)));
  const isCornerVoid = (x: number, y: number): boolean => {
    const checks: { enabled: boolean; inQuad: boolean; dx: number; dy: number; cx: number; cy: number }[] = [
      { enabled: config.corners.tl, inQuad: x < r && y < r, dx: x, dy: y, cx: r, cy: r },
      { enabled: config.corners.tr, inQuad: x >= w - r && y < r, dx: w - 1 - x, dy: y, cx: w - 1 - r, cy: r },
      { enabled: config.corners.bl, inQuad: x < r && y >= h - r, dx: x, dy: h - 1 - y, cx: r, cy: h - 1 - r },
      { enabled: config.corners.br, inQuad: x >= w - r && y >= h - r, dx: w - 1 - x, dy: h - 1 - y, cx: w - 1 - r, cy: h - 1 - r },
    ];
    for (const c of checks) {
      if (!c.enabled || !c.inQuad) continue;
      if (config.cutStyle === 'notch') return true;
      if (config.cutStyle === 'diagonal') {
        if (c.dx + c.dy < r) return true;
      } else {
        if (Math.hypot(x - c.cx, y - c.cy) > r + 0.2) return true;
      }
    }
    return false;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (isCornerVoid(x, y)) {
        tiles[y][x] = 'void';
      }
    }
  }

  if (config.addWallRim) {
    const next = tiles.map((rRow) => [...rRow]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (tiles[y][x] === 'void') continue;
        let touchesCutVoid = false;
        for (const [dx, dy] of [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [-1, 1], [1, -1], [-1, -1],
        ]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && tiles[ny][nx] === 'void') {
            touchesCutVoid = true;
            break;
          }
        }
        if (touchesCutVoid && !isWallTile(tiles[y][x])) {
          next[y][x] = config.wallTile;
        }
      }
    }
    return shiftAndClampEntities(map, next, 0, 0);
  }

  return shiftAndClampEntities(map, tiles, 0, 0);
}

export function createStarterTemplate(templateId: 'classic' | 'maze' | 'cyber' | 'transport' | 'maze128'): MapDefinition {
  const uid = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  if (templateId === 'maze128') {
    return {
      ...LABYRINTH_128_MAP,
      isCustom: true,
      customId: uid,
      name: 'My 128×128 Mega Maze',
      tiles: LABYRINTH_128_MAP.tiles.map((r) => [...r]),
      doors: LABYRINTH_128_MAP.doors.map((d) => ({ ...d })),
      props: LABYRINTH_128_MAP.props.map((p) => ({ ...p, loot: p.loot ? [...p.loot] : undefined })),
      npcs: LABYRINTH_128_MAP.npcs.map((n) => ({
        ...n,
        waypoints: n.waypoints.map((w) => ({ ...w })),
        tradeOffers: n.tradeOffers ? n.tradeOffers.map((t) => ({ ...t })) : undefined,
      })),
      schedule: LABYRINTH_128_MAP.schedule.map((s) => ({ ...s })),
      escapeRoutes: [...LABYRINTH_128_MAP.escapeRoutes],
      customStartItems: LABYRINTH_128_MAP.customStartItems ? [...LABYRINTH_128_MAP.customStartItems] : undefined,
    };
  }

  if (templateId === 'maze') {
    const w = 26;
    const h = 20;
    const tiles = createGrid(w, h, 'floor_brimstone', 'wall_hellstone');
    for (let y = 2; y < h - 2; y++) {
      tiles[y][6] = y === 4 ? 'dirt_diggable' : 'wall_hellstone';
      tiles[y][13] = y === 15 ? 'wall_weak' : 'wall_obsidian';
      tiles[y][19] = y === 9 ? 'wall_fence' : 'wall_hellstone';
    }
    tiles[10][6] = 'floor_brimstone';
    tiles[10][13] = 'floor_brimstone';
    tiles[10][19] = 'floor_brimstone';
    return {
      id: 'prison',
      customId: uid,
      isCustom: true,
      name: 'Puzzle Labyrinth',
      subtitle: 'Custom Multi-Layer Escape',
      difficulty: 'Hard',
      category: 'extreme',
      theme: 'cage_of_hell',
      environmentSpeed: 0,
      width: w,
      height: h,
      spawnTx: 3,
      spawnTy: 10,
      tiles,
      doors: [
        { id: 'd1', tx: 6, ty: 10, orientation: 'v', lockColor: 'yellow' },
        { id: 'd2', tx: 13, ty: 10, orientation: 'v', lockColor: 'cyan' },
        { id: 'd3', tx: 19, ty: 10, orientation: 'v', lockColor: 'red', isExit: true },
      ],
      props: [
        { id: 'p_bed', type: 'bed', tx: 2, ty: 8 },
        { id: 'p_desk1', type: 'desk', tx: 2, ty: 12, loot: ['plastic_spoon', 'yellow_key', 'energy_drink'] },
        { id: 'p_crate1', type: 'crate', tx: 9, ty: 4, loot: ['crowbar', 'cyan_key', 'pickaxe'] },
        { id: 'p_vent1', type: 'vent', tx: 4, ty: 3, ventTargetTx: 15, ventTargetTy: 3 },
        { id: 'p_vent2', type: 'vent', tx: 15, ty: 3, ventTargetTx: 4, ventTargetTy: 3 },
        { id: 'p_crate2', type: 'crate', tx: 16, ty: 16, loot: ['wire_cutters', 'red_keycard', 'medkit'] },
        { id: 'p_exit', type: 'escape_zone', tx: 23, ty: 10, label: 'Vault Portal' },
      ],
      npcs: [],
      schedule: buildSchedulePreset('transport', 3, 10),
      escapeObjective: 'Crack all three security seals using keys, vents, or tools.',
      escapeRoutes: ['Keys & Doors', 'Air Vent Shortcut', 'Pickaxe & Wire Cutters Breach'],
      accentColor: '#ef4444',
      description: 'Zero-guard puzzle vault packed with layered walls, vents, and hidden tools.',
      customStartMoney: 25,
      customStartHour: 8,
      customStartItems: ['plastic_spoon', 'food_tray'],
      customPlayerMaxHp: 100,
    };
  }

  if (templateId === 'cyber') {
    const w = 24;
    const h = 18;
    const tiles = createGrid(w, h, 'floor_neon', 'wall_neon');
    for (let x = 2; x < w - 2; x++) {
      tiles[7][x] = 'wall_laser';
    }
    tiles[7][12] = 'floor_neon';
    tiles[7][18] = 'wall_weak';
    for (let y = 2; y < 7; y++) {
      tiles[y][8] = 'wall_neon';
    }
    tiles[4][8] = 'floor_neon';
    return {
      id: 'cyber',
      customId: uid,
      isCustom: true,
      name: 'Neon Laser Bunk',
      subtitle: 'Security Grid Breakout',
      difficulty: 'Extreme',
      category: 'facility',
      theme: 'cyber',
      environmentSpeed: 40,
      width: w,
      height: h,
      spawnTx: 4,
      spawnTy: 4,
      tiles,
      doors: [
        { id: 'cd1', tx: 8, ty: 4, orientation: 'v', lockColor: 'none' },
        { id: 'cd2', tx: 12, ty: 7, orientation: 'h', lockColor: 'red', isExit: true },
      ],
      props: [
        { id: 'cp_bed', type: 'bed', tx: 2, ty: 2 },
        { id: 'cp_desk', type: 'desk', tx: 2, ty: 5, loot: ['battery_cell', 'wire_coil', 'duct_tape'] },
        { id: 'cp_con', type: 'security_console', tx: 14, ty: 3 },
        { id: 'cp_gen', type: 'generator', tx: 19, ty: 3 },
        { id: 'cp_cam', type: 'camera', tx: 12, ty: 10, cameraAngle: 1.57 },
        { id: 'cp_det', type: 'detector', tx: 12, ty: 8 },
        { id: 'cp_crate', type: 'crate', tx: 20, ty: 5, loot: ['emp_device', 'red_keycard', 'pickaxe'] },
        { id: 'cp_exit', type: 'escape_zone', tx: 12, ty: 15, label: 'Hover Bike Pad' },
      ],
      npcs: [
        {
          id: 'cn1',
          name: 'Cyber Guard',
          role: 'guard',
          hp: 100,
          maxHp: 100,
          speed: 105,
          waypoints: [{ tx: 10, ty: 11 }, { tx: 16, ty: 11 }],
          dropKey: 'red',
          shirtColor: '#2563eb',
          skinColor: '#f1c27d',
          hatColor: '#22d3ee',
        },
        {
          id: 'cn2',
          name: 'Grid Broker',
          role: 'trader',
          hp: 85,
          maxHp: 85,
          speed: 75,
          waypoints: [{ tx: 10, ty: 4 }],
          shirtColor: '#f97316',
          skinColor: '#e0ac69',
          tradeOffers: [
            { giveId: 'emp_device', cost: 50 },
            { giveId: 'contraband_pouch', cost: 45 },
          ],
        },
      ],
      schedule: buildSchedulePreset('relaxed', 11, 4),
      escapeObjective: 'Disable the cameras with the console/EMP and reach the southern Hover Bike Pad.',
      escapeRoutes: ['Hack Security Console', 'Weak Wall Breach', 'Red Keycard Gate'],
      accentColor: '#22d3ee',
      description: 'Compact neon bunker featuring laser walls, cameras, generator sabotage, and contraband detectors.',
      customStartMoney: 50,
      customStartHour: 12,
      customStartItems: ['plastic_spoon', 'energy_drink'],
      customPlayerMaxHp: 100,
    };
  }

  if (templateId === 'transport') {
    const w = 30;
    const h = 14;
    const tiles = createGrid(w, h, 'floor_sand', 'floor_sand');
    for (let y = 3; y < 11; y++) {
      for (let x = 2; x < 28; x++) {
        if (y === 3 || y === 10 || x === 2 || x === 27 || x === 10 || x === 19) {
          tiles[y][x] = 'wall_metal';
        } else {
          tiles[y][x] = 'floor_metal';
        }
      }
    }
    tiles[6][10] = 'floor_metal';
    tiles[6][19] = 'floor_metal';
    tiles[6][27] = 'floor_metal';
    tiles[3][23] = 'wall_weak';
    return {
      id: 'train',
      customId: uid,
      isCustom: true,
      name: 'Custom Express Car',
      subtitle: 'Moving Convoy Heist',
      difficulty: 'Hard',
      category: 'transport',
      theme: 'train',
      environmentSpeed: 120,
      width: w,
      height: h,
      spawnTx: 4,
      spawnTy: 6,
      tiles,
      doors: [
        { id: 'td1', tx: 10, ty: 6, orientation: 'v', lockColor: 'yellow' },
        { id: 'td2', tx: 19, ty: 6, orientation: 'v', lockColor: 'cyan' },
        { id: 'td3', tx: 27, ty: 6, orientation: 'v', lockColor: 'red', isExit: true },
      ],
      props: [
        { id: 'tp_crate1', type: 'crate', tx: 6, ty: 4, loot: ['yellow_key', 'crowbar'] },
        { id: 'tp_crate2', type: 'crate', tx: 14, ty: 8, loot: ['cyan_key', 'medkit'] },
        { id: 'tp_crate3', type: 'crate', tx: 22, ty: 4, loot: ['red_keycard', 'pickaxe'] },
        { id: 'tp_exit', type: 'escape_zone', tx: 28, ty: 6, label: 'Coupler Jump' },
      ],
      npcs: [
        {
          id: 'tn1',
          name: 'Train Marshal',
          role: 'guard',
          hp: 95,
          maxHp: 95,
          speed: 105,
          waypoints: [{ tx: 12, ty: 6 }, { tx: 17, ty: 6 }],
          dropKey: 'cyan',
          shirtColor: '#2563eb',
          skinColor: '#f1c27d',
          hatColor: '#1e3a8a',
        },
        {
          id: 'tn2',
          name: 'Engine Captain',
          role: 'warden',
          hp: 135,
          maxHp: 135,
          speed: 110,
          waypoints: [{ tx: 21, ty: 5 }, { tx: 25, ty: 8 }],
          dropKey: 'red',
          shirtColor: '#7f1d1d',
          skinColor: '#eab676',
          hatColor: '#facc15',
        },
      ],
      schedule: buildSchedulePreset('transport', 4, 6),
      escapeObjective: 'Fight or sneak forward through 3 armored train cars to jump off the front coupler.',
      escapeRoutes: ['Front Coupler Escape', 'Breach North Weak Wall'],
      accentColor: '#f97316',
      description: 'High-speed armored train rolling across the desert dunes.',
      customStartMoney: 60,
      customStartHour: 12,
      customStartItems: ['crowbar', 'food_tray'],
      customPlayerMaxHp: 100,
    };
  }

  // Default: classic prison
  const w = 24;
  const h = 18;
  const tiles = createGrid(w, h, 'floor_concrete', 'wall_fence');
  for (let y = 2; y < 15; y++) {
    for (let x = 2; x < 21; x++) {
      if (y === 2 || y === 14 || x === 2 || x === 20) {
        tiles[y][x] = 'wall_brick';
      } else {
        tiles[y][x] = 'floor_concrete';
      }
    }
  }
  // Cell room top-left
  for (let x = 2; x <= 7; x++) tiles[7][x] = 'wall_brick';
  for (let y = 2; y <= 7; y++) tiles[y][7] = 'wall_bars';
  for (let y = 3; y <= 6; y++) {
    for (let x = 3; x <= 6; x++) tiles[y][x] = 'floor_cell';
  }
  tiles[7][5] = 'floor_cell';
  tiles[14][18] = 'floor_concrete';
  tiles[15][18] = 'floor_grass';
  tiles[16][18] = 'floor_grass';
  // Diggable spots along south yard
  tiles[16][5] = 'dirt_diggable';
  tiles[17][5] = 'dirt_diggable';

  // Yard grass perimeter
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (x < 2 || x > 20 || y < 2 || y > 14) {
        if (tiles[y][x] !== 'dirt_diggable') tiles[y][x] = 'floor_grass';
      }
    }
  }

  return {
    id: 'prison',
    customId: uid,
    isCustom: true,
    name: 'My Custom Prison',
    subtitle: 'Custom Breakout Facility',
    difficulty: 'Normal',
    category: 'facility',
    theme: 'prison',
    environmentSpeed: 0,
    width: w,
    height: h,
    spawnTx: 4,
    spawnTy: 4,
    tiles,
    doors: [
      { id: 'd_cell', tx: 5, ty: 7, orientation: 'h', lockColor: 'none' },
      { id: 'd_exit', tx: 18, ty: 14, orientation: 'h', lockColor: 'yellow', isExit: true },
    ],
    props: [
      { id: 'p_bed', type: 'bed', tx: 3, ty: 3 },
      { id: 'p_toilet', type: 'toilet', tx: 6, ty: 3 },
      { id: 'p_desk', type: 'desk', tx: 3, ty: 5, loot: ['plastic_spoon', 'duct_tape', 'metal_file'] },
      { id: 'p_work', type: 'work_station', tx: 14, ty: 4 },
      { id: 'p_gym', type: 'gym_bench', tx: 16, ty: 4 },
      { id: 'p_book', type: 'bookshelf', tx: 18, ty: 4 },
      { id: 'p_crate', type: 'crate', tx: 17, ty: 11, loot: ['wire_cutters', 'yellow_key', 'sturdy_shovel'] },
      { id: 'p_exit', type: 'escape_zone', tx: 22, ty: 15, label: 'Perimeter Gate' },
    ],
    npcs: [
      {
        id: 'n_guard1',
        name: 'Guard Miller',
        role: 'guard',
        hp: 90,
        maxHp: 90,
        speed: 98,
        waypoints: [{ tx: 10, ty: 10 }, { tx: 17, ty: 10 }],
        dropKey: 'yellow',
        shirtColor: '#2563eb',
        skinColor: '#f1c27d',
        hatColor: '#1e3a8a',
      },
      {
        id: 'n_trader1',
        name: 'Sly Rick',
        role: 'trader',
        hp: 85,
        maxHp: 85,
        speed: 75,
        waypoints: [{ tx: 11, ty: 5 }],
        shirtColor: '#f97316',
        skinColor: '#e0ac69',
        tradeOffers: [
          { giveId: 'wire_cutters', cost: 40 },
          { giveId: 'sturdy_shovel', cost: 35 },
          { giveId: 'crowbar', cost: 40 },
        ],
      },
    ],
    schedule: buildSchedulePreset('standard', 12, 10),
    escapeObjective: 'Snatch the Yellow Key or cut the perimeter wire fence to escape.',
    escapeRoutes: ['Yellow Exit Door', 'Perimeter Wire Fence Cut'],
    accentColor: '#f59e0b',
    description: 'A starter custom prison ready for your walls, vents, guards, and escape secrets.',
    customStartMoney: 50,
    customStartHour: 6,
    customStartItems: ['plastic_spoon', 'food_tray', 'energy_drink'],
    customPlayerMaxHp: 100,
  };
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  message: string;
}

export function validatePrisonMap(map: MapDefinition): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const spawnTile = map.tiles[map.spawnTy]?.[map.spawnTx];
  if (!spawnTile || (isWallTile(spawnTile) && spawnTile !== 'wall_weak')) {
    issues.push({ level: 'error', message: `Spawn (${map.spawnTx},${map.spawnTy}) is blocked by a solid wall.` });
  }

  const exits = map.props.filter((p) => p.type === 'escape_zone');
  if (exits.length === 0) {
    issues.push({ level: 'error', message: 'Place at least 1 Escape Zone so players can win.' });
  }

  for (const d of map.doors) {
    if (d.tx < 0 || d.ty < 0 || d.tx >= map.width || d.ty >= map.height) {
      issues.push({ level: 'warning', message: `Door at (${d.tx},${d.ty}) is outside map bounds.` });
    }
  }

  for (const p of map.props) {
    if (p.type === 'vent') {
      if (p.ventTargetTx === undefined || p.ventTargetTy === undefined) {
        issues.push({ level: 'warning', message: `Vent at (${p.tx},${p.ty}) has no linked destination coordinates.` });
      }
    }
  }

  // BFS check from spawn ignoring doors/breachable walls to warn if Escape Zone is completely sealed by solid stone/brick with zero vents
  const visited = new Set<string>();
  const queue: [number, number][] = [[map.spawnTx, map.spawnTy]];
  visited.add(`${map.spawnTx},${map.spawnTy}`);
  const doorSet = new Set(map.doors.map((d) => `${d.tx},${d.ty}`));
  const ventMap = new Map<string, { tx: number; ty: number }>();
  for (const p of map.props) {
    if (p.type === 'vent' && p.ventTargetTx !== undefined && p.ventTargetTy !== undefined) {
      ventMap.set(`${p.tx},${p.ty}`, { tx: p.ventTargetTx, ty: p.ventTargetTy });
    }
  }

  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    const link = ventMap.get(`${cx},${cy}`);
    if (link) {
      const lk = `${link.tx},${link.ty}`;
      if (!visited.has(lk)) {
        visited.add(lk);
        queue.push([link.tx, link.ty]);
      }
    }
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      const t = map.tiles[ny][nx];
      const passable =
        !isWallTile(t) ||
        t === 'wall_weak' ||
        t === 'wall_fence' ||
        t === 'dirt_diggable' ||
        doorSet.has(key);
      if (passable) {
        visited.add(key);
        queue.push([nx, ny]);
      }
    }
  }

  for (const ex of exits) {
    if (!visited.has(`${ex.tx},${ex.ty}`)) {
      issues.push({
        level: 'warning',
        message: `Escape Zone at (${ex.tx},${ex.ty}) cannot be reached from spawn (add a door, weak wall, fence, dirt, or vent link).`,
      });
    }
  }

  return issues;
}

export function loadSavedPrisons(): SavedCustomPrison[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRISONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedCustomPrison[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.id && item.map && Array.isArray(item.map.tiles));
  } catch {
    return [];
  }
}

export function writeSavedPrisons(list: SavedCustomPrison[]): void {
  try {
    localStorage.setItem(CUSTOM_PRISONS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function savePrisonToStorage(map: MapDefinition, forceNewId = false): SavedCustomPrison {
  const list = loadSavedPrisons();
  const now = Date.now();
  const customId = forceNewId || !map.customId
    ? `custom_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
    : map.customId;

  const cleanMap: MapDefinition = {
    ...map,
    isCustom: true,
    customId,
    updatedAt: now,
    tiles: map.tiles.map((r) => [...r]),
    doors: map.doors.map((d) => ({ ...d })),
    props: map.props.map((p) => ({ ...p, loot: p.loot ? [...p.loot] : undefined })),
    npcs: map.npcs.map((n) => ({
      ...n,
      waypoints: n.waypoints.map((w) => ({ ...w })),
      tradeOffers: n.tradeOffers ? n.tradeOffers.map((t) => ({ ...t })) : undefined,
    })),
    schedule: map.schedule.map((s) => ({ ...s })),
    escapeRoutes: [...map.escapeRoutes],
    customStartItems: map.customStartItems ? [...map.customStartItems] : undefined,
    customItems: map.customItems ? map.customItems.map((i) => ({ ...i, customUnlockColors: i.customUnlockColors ? [...i.customUnlockColors] : undefined })) : undefined,
    customRecipes: map.customRecipes
      ? map.customRecipes.map((r) => ({ ...r, ingredients: r.ingredients.map((ing) => ({ ...ing })) }))
      : undefined,
    disabledRecipeIds: map.disabledRecipeIds ? [...map.disabledRecipeIds] : undefined,
    customIntroClips: map.customIntroClips ? map.customIntroClips.map((c) => ({ ...c })) : undefined,
    customEscapeClips: map.customEscapeClips ? map.customEscapeClips.map((c) => ({ ...c })) : undefined,
    vehicles: map.vehicles ? map.vehicles.map((v) => ({ ...v })) : undefined,
  };

  const idx = list.findIndex((item) => item.id === customId);
  let record: SavedCustomPrison;
  if (idx >= 0) {
    record = { id: customId, createdAt: list[idx].createdAt, updatedAt: now, map: cleanMap };
    list[idx] = record;
  } else {
    record = { id: customId, createdAt: now, updatedAt: now, map: cleanMap };
    list.unshift(record);
  }
  writeSavedPrisons(list);
  return record;
}

export function deletePrisonFromStorage(id: string): SavedCustomPrison[] {
  const next = loadSavedPrisons().filter((item) => item.id !== id);
  writeSavedPrisons(next);
  return next;
}

export function duplicatePrisonInStorage(id: string): SavedCustomPrison | null {
  const list = loadSavedPrisons();
  const found = list.find((item) => item.id === id);
  if (!found) return null;
  const copy: MapDefinition = {
    ...found.map,
    name: `${found.map.name} (Copy)`,
    customId: undefined,
  };
  return savePrisonToStorage(copy, true);
}

export function parseImportedPrisonJson(raw: string): MapDefinition | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const candidate =
      parsed && typeof parsed === 'object' && 'map' in parsed
        ? (parsed as { map: MapDefinition }).map
        : (parsed as MapDefinition);
    if (!candidate || typeof candidate !== 'object') return null;
    if (!Array.isArray(candidate.tiles) || candidate.tiles.length < 4) return null;
    if (!Array.isArray(candidate.tiles[0]) || candidate.tiles[0].length < 4) return null;
    return {
      ...createStarterTemplate('classic'),
      ...candidate,
      isCustom: true,
      customId: undefined,
      width: candidate.tiles[0].length,
      height: candidate.tiles.length,
    };
  } catch {
    return null;
  }
}

export function createDoorId(): string {
  return `door_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createPropId(): string {
  return `prop_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createNpcId(): string {
  return `npc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createVehicleId(): string {
  return `veh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function sanitizeDoor(d: Omit<DoorData, 'openProgress' | 'isOpen' | 'openTimer'>) {
  return { ...d };
}
