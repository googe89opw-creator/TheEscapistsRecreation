import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BoxSelect,
  Car,
  Check,
  Circle,
  Clapperboard,
  Copy,
  Download,
  Eraser,
  Film,
  FlipHorizontal,
  FlipVertical,
  FolderOpen,
  Grid3X3,
  Hammer,
  Hand,
  Layers,
  Link2,
  MapPin,
  Maximize2,
  MousePointerClick,
  PackageOpen,
  PaintBucket,
  Paintbrush,
  Pencil,
  Pipette,
  Play,
  Plus,
  Redo2,
  Save,
  Settings2,
  ShieldAlert,
  Sliders,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  applyCustomShapeToMap,
  buildSchedulePreset,
  CATEGORY_OPTIONS,
  CHEST_LOOT_PACKS,
  cloneOfficialFacility,
  createDoorId,
  createNpcId,
  createPropId,
  createStarterTemplate,
  createVehicleId,
  CUSTOM_ACTION_OPTIONS,
  deletePrisonFromStorage,
  DIFFICULTY_OPTIONS,
  DOOR_LOCK_OPTIONS,
  duplicatePrisonInStorage,
  expandOrTrimSide,
  getAllItemsForMap,
  getRecipesForMap,
  ITEM_ICON_OPTIONS,
  loadSavedPrisons,
  NPC_PRESETS,
  parseImportedPrisonJson,
  PROP_CATALOG,
  ResizeAnchor,
  ResizeBorderMode,
  resizePrisonMap,
  resolveItemDef,
  SavedCustomPrison,
  savePrisonToStorage,
  THEME_OPTIONS,
  TILE_CATALOG,
  TileCategory,
  validatePrisonMap,
} from '../data/customPrisons';
import { cloneCutsceneClips, loadSavedCutscenes } from '../data/customCutscenes';
import { CRAFTING_RECIPES } from '../data/items';
import { MAP_ORDER, MAPS } from '../data/maps';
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
  VEHICLE_PRESETS,
} from '../engine/sprites';
import {
  CraftingRecipe,
  ItemDef,
  KeyColor,
  MapDefinition,
  MapId,
  MapTheme,
  NPCRole,
  PropData,
  PropType,
  TileType,
  VehicleKind,
} from '../types/game';
import { ItemIcon } from './ItemIcon';

interface PrisonEditorProps {
  initialMap?: MapDefinition;
  onExitToMenu: () => void;
  onPlaytest: (map: MapDefinition) => void;
  onOpenCutsceneEditor?: (map: MapDefinition, kind: 'intro' | 'escape') => void;
}

type DrawTool = 'pencil' | 'brush' | 'rect' | 'circle' | 'bucket' | 'erase' | 'pick' | 'inspect';
type PlaceCategory = 'tile' | 'door' | 'prop' | 'npc' | 'vehicle' | 'spawn' | 'stamp';
type RoomStampId = 'cell' | 'vault' | 'security';
type SidebarTab = 'build' | 'objects' | 'npcs' | 'craft' | 'rules' | 'saves';

type SelectionTarget =
  | { kind: 'door'; id: string }
  | { kind: 'prop'; id: string }
  | { kind: 'npc'; id: string }
  | { kind: 'vehicle'; id: string }
  | null;

const MAX_UNDO = 40;

const NPC_COLOR_SWATCHES = ['#2563eb', '#f97316', '#7f1d1d', '#059669', '#7c3aed', '#0284c7', '#e11d48', '#475569'];
const ITEM_COLOR_SWATCHES = ['#f59e0b', '#38bdf8', '#22c55e', '#ef4444', '#a855f7', '#facc15', '#ec4899', '#f8fafc'];

function cloneMap(m: MapDefinition): MapDefinition {
  return {
    ...m,
    tiles: m.tiles.map((r) => [...r]),
    doors: m.doors.map((d) => ({ ...d })),
    props: m.props.map((p) => ({ ...p, loot: p.loot ? [...p.loot] : undefined })),
    npcs: m.npcs.map((n) => ({
      ...n,
      waypoints: n.waypoints.map((w) => ({ ...w })),
      tradeOffers: n.tradeOffers ? n.tradeOffers.map((t) => ({ ...t })) : undefined,
    })),
    vehicles: m.vehicles ? m.vehicles.map((v) => ({ ...v })) : undefined,
    schedule: m.schedule.map((s) => ({ ...s })),
    escapeRoutes: [...m.escapeRoutes],
    customStartItems: m.customStartItems ? [...m.customStartItems] : undefined,
    customItems: m.customItems
      ? m.customItems.map((i) => ({ ...i, customUnlockColors: i.customUnlockColors ? [...i.customUnlockColors] : undefined }))
      : undefined,
    customRecipes: m.customRecipes
      ? m.customRecipes.map((r) => ({ ...r, ingredients: r.ingredients.map((ing) => ({ ...ing })) }))
      : undefined,
    disabledRecipeIds: m.disabledRecipeIds ? [...m.disabledRecipeIds] : undefined,
    customIntroClips: m.customIntroClips ? cloneCutsceneClips(m.customIntroClips) : undefined,
    customEscapeClips: m.customEscapeClips ? cloneCutsceneClips(m.customEscapeClips) : undefined,
  };
}

export function PrisonEditor({ initialMap, onExitToMenu, onPlaytest, onOpenCutsceneEditor }: PrisonEditorProps) {
  const [map, setMap] = useState<MapDefinition>(() =>
    initialMap ? cloneMap(initialMap) : createStarterTemplate('classic')
  );
  const [undoStack, setUndoStack] = useState<MapDefinition[]>([]);
  const [redoStack, setRedoStack] = useState<MapDefinition[]>([]);
  const [savedList, setSavedList] = useState<SavedCustomPrison[]>(() => loadSavedPrisons());

  // Navigation & Responsive UI state
  const [activeTab, setActiveTab] = useState<SidebarTab>('build');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pinMobileSheet, setPinMobileSheet] = useState(false);
  const [tileCategory, setTileCategory] = useState<TileCategory>('walls');
  const [propCategory, setPropCategory] = useState<'all' | 'escape' | 'loot' | 'cell' | 'security' | 'special'>('all');

  // Active tools & placement brushes
  const [tool, setTool] = useState<DrawTool>('pencil');
  const [placeMode, setPlaceMode] = useState<PlaceCategory>('tile');
  const [selectedTile, setSelectedTile] = useState<TileType>('wall_brick');
  const [shapeHollow, setShapeHollow] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<RoomStampId>('cell');
  const [mirrorX, setMirrorX] = useState(false);
  const [mirrorY, setMirrorY] = useState(false);
  const [doorLock, setDoorLock] = useState<KeyColor | 'none' | 'staff'>('yellow');
  const [doorOrientation, setDoorOrientation] = useState<'auto' | 'h' | 'v'>('auto');
  const [doorIsExit, setDoorIsExit] = useState(false);
  const [selectedPropType, setSelectedPropType] = useState<PropType>('desk');
  const [selectedNpcRole, setSelectedNpcRole] = useState<NPCRole>('guard');
  const [selectedVehicleKind, setSelectedVehicleKind] = useState<VehicleKind>('sedan');
  const [selectedVehicleColor, setSelectedVehicleColor] = useState<string>('#38bdf8');
  const [selectedVehicleLocked, setSelectedVehicleLocked] = useState<boolean>(false);
  const [selectedVehicleKeyColor, setSelectedVehicleKeyColor] = useState<KeyColor>('cyan');

  const closeSheetIfMobilePick = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && !pinMobileSheet) {
      setMobileSheetOpen(false);
    }
  }, [pinMobileSheet]);

  // Selection & interactive picking
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [pickingVentForId, setPickingVentForId] = useState<string | null>(null);
  const [paintingWaypointsForId, setPaintingWaypointsForId] = useState<string | null>(null);

  // Canvas Camera & Display state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const floorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const camRef = useRef({ x: 12 * TILE_SIZE, y: 9 * TILE_SIZE, zoom: 0.9 });
  const [zoomUi, setZoomUi] = useState(90);
  const [showGrid, setShowGrid] = useState(true);
  const [touchActionPan, setTouchActionPan] = useState(false);
  const [hoverTile, setHoverTile] = useState<{ tx: number; ty: number } | null>(null);

  // Resize, Custom Shape & Remix state
  const [resizeW, setResizeW] = useState(map.width);
  const [resizeH, setResizeH] = useState(map.height);
  const [resizeAnchor, setResizeAnchor] = useState<ResizeAnchor>('center');
  const [resizeBorderMode, setResizeBorderMode] = useState<ResizeBorderMode>('keep');
  const [shapeCorners, setShapeCorners] = useState({ tl: true, tr: true, bl: true, br: true });
  const [shapeCutSize, setShapeCutSize] = useState(5);
  const [shapeCutStyle, setShapeCutStyle] = useState<'round' | 'diagonal' | 'notch'>('round');
  const [shapeWallRim, setShapeWallRim] = useState(true);
  const [remixMapId, setRemixMapId] = useState<MapId>('prison');

  // Save/Import/Feedback state
  const [toast, setToast] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [lootAddItem, setLootAddItem] = useState<string>('crowbar');
  const [tradeAddItem, setTradeAddItem] = useState<string>('crowbar');
  const [tradeAddCost, setTradeAddCost] = useState<number>(40);

  // Custom Item Builder state
  const [newItemName, setNewItemName] = useState('Plasma Breaker');
  const [newItemDesc, setNewItemDesc] = useState('Custom multi-purpose escape gadget.');
  const [newItemIcon, setNewItemIcon] = useState<ItemDef['iconType']>('pickaxe');
  const [newItemColor, setNewItemColor] = useState('#38bdf8');
  const [newItemContraband, setNewItemContraband] = useState(true);
  const [newItemAction, setNewItemAction] = useState<NonNullable<ItemDef['customAction']>>('none');
  const [newItemDigPower, setNewItemDigPower] = useState(3);
  const [newItemDamage, setNewItemDamage] = useState(35);
  const [newItemCutsFence, setNewItemCutsFence] = useState(true);
  const [newItemPriesVent, setNewItemPriesVent] = useState(true);
  const [newItemKeyColors, setNewItemKeyColors] = useState<KeyColor[]>([]);
  const [newItemHeal, setNewItemHeal] = useState(60);
  const [newItemStamina, setNewItemStamina] = useState(80);
  const [newItemSpeedSec, setNewItemSpeedSec] = useState(12);
  const [newItemArmor, setNewItemArmor] = useState(60);
  const [newItemSmokeSec, setNewItemSmokeSec] = useState(10);
  const [newItemEmpSec, setNewItemEmpSec] = useState(35);
  const [newItemHeatDrop, setNewItemHeatDrop] = useState(40);
  const [newItemStunSec, setNewItemStunSec] = useState(15);
  const [newItemCashGain, setNewItemCashGain] = useState(75);
  const [newItemConsume, setNewItemConsume] = useState(true);

  // Custom Recipe Builder state
  const [recipeResultId, setRecipeResultId] = useState('crowbar');
  const [recipeIng1, setRecipeIng1] = useState('duct_tape');
  const [recipeIng1Count, setRecipeIng1Count] = useState(1);
  const [recipeIng2, setRecipeIng2] = useState('metal_file');
  const [recipeIng2Count, setRecipeIng2Count] = useState(1);
  const [recipeIntReq, setRecipeIntReq] = useState(0);

  const allItems = useMemo(() => getAllItemsForMap(map), [map]);
  const activeRecipes = useMemo(() => getRecipesForMap(map), [map]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    setResizeW(map.width);
    setResizeH(map.height);
  }, [map.width, map.height]);

  useEffect(() => {
    floorCanvasRef.current = bakeFloorCanvas(map.tiles, map.theme);
  }, [map.tiles, map.theme]);

  const commitChange = useCallback((updater: (prev: MapDefinition) => MapDefinition, pushHistory = true) => {
    setMap((prev) => {
      const next = updater(prev);
      if (pushHistory) {
        setUndoStack((u) => [...u.slice(-(MAX_UNDO - 1)), cloneMap(prev)]);
        setRedoStack([]);
      }
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const last = u[u.length - 1];
      setMap((curr) => {
        setRedoStack((r) => [...r, cloneMap(curr)]);
        return last;
      });
      return u.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const nextMap = r[r.length - 1];
      setMap((curr) => {
        setUndoStack((u) => [...u, cloneMap(curr)]);
        return nextMap;
      });
      return r.slice(0, -1);
    });
  }, []);

  const centerCamera = useCallback((targetMap: MapDefinition) => {
    const el = containerRef.current;
    const vw = el?.clientWidth ?? 800;
    const vh = el?.clientHeight ?? 600;
    const fitZoom = Math.max(
      0.08,
      Math.min(1.4, Math.min((vw - 32) / (targetMap.width * TILE_SIZE), (vh - 32) / (targetMap.height * TILE_SIZE)))
    );
    camRef.current = {
      x: (targetMap.width * TILE_SIZE) / 2,
      y: (targetMap.height * TILE_SIZE) / 2,
      zoom: fitZoom,
    };
    setZoomUi(Math.round(fitZoom * 100));
  }, []);

  useEffect(() => {
    centerCamera(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validationIssues = useMemo(() => validatePrisonMap(map), [map]);
  const errorCount = validationIssues.filter((i) => i.level === 'error').length;

  const screenToTile = useCallback(
    (clientX: number, clientY: number): { tx: number; ty: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const { x: cx, y: cy, zoom } = camRef.current;
      const worldX = (sx - rect.width / 2) / zoom + cx;
      const worldY = (sy - rect.height / 2) / zoom + cy;
      const tx = Math.floor(worldX / TILE_SIZE);
      const ty = Math.floor(worldY / TILE_SIZE);
      if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return null;
      return { tx, ty };
    },
    [map.width, map.height]
  );

  const gestureRef = useRef<{
    mode: 'none' | 'pan' | 'paint' | 'rect' | 'pinch';
    startClientX: number;
    startClientY: number;
    startCamX: number;
    startCamY: number;
    startZoom: number;
    startPinchDist: number;
    lastPaintedKey: string;
    rectStart: { tx: number; ty: number } | null;
    rectEnd: { tx: number; ty: number } | null;
    pointers: Map<number, { x: number; y: number }>;
  }>({
    mode: 'none',
    startClientX: 0,
    startClientY: 0,
    startCamX: 0,
    startCamY: 0,
    startZoom: 1,
    startPinchDist: 0,
    lastPaintedKey: '',
    rectStart: null,
    rectEnd: null,
    pointers: new Map(),
  });

  const findEntityAt = useCallback(
    (tx: number, ty: number, targetMap: MapDefinition): SelectionTarget => {
      const veh = targetMap.vehicles?.find((v) => v.tx === tx && v.ty === ty);
      if (veh) return { kind: 'vehicle', id: veh.id };
      const npc = targetMap.npcs.find((n) => n.waypoints.some((w) => w.tx === tx && w.ty === ty));
      if (npc) return { kind: 'npc', id: npc.id };
      const prop = targetMap.props.find((p) => p.tx === tx && p.ty === ty);
      if (prop) return { kind: 'prop', id: prop.id };
      const door = targetMap.doors.find((d) => d.tx === tx && d.ty === ty);
      if (door) return { kind: 'door', id: door.id };
      return null;
    },
    []
  );

  const applyAtTile = useCallback(
    (tx: number, ty: number, pushHistory: boolean) => {
      if (pickingVentForId) {
        commitChange((prev) => ({
          ...prev,
          props: prev.props.map((p) =>
            p.id === pickingVentForId ? { ...p, ventTargetTx: tx, ventTargetTy: ty } : p
          ),
        }));
        setPickingVentForId(null);
        showToast(`Vent linked to (${tx}, ${ty})`);
        return;
      }

      if (paintingWaypointsForId) {
        commitChange((prev) => ({
          ...prev,
          npcs: prev.npcs.map((n) => {
            if (n.id !== paintingWaypointsForId) return n;
            const last = n.waypoints[n.waypoints.length - 1];
            if (last && last.tx === tx && last.ty === ty) return n;
            return { ...n, waypoints: [...n.waypoints, { tx, ty }] };
          }),
        }));
        return;
      }

      if (tool === 'inspect') {
        const hit = findEntityAt(tx, ty, map);
        setSelection(hit);
        if (hit && window.innerWidth < 1280) {
          setMobileSheetOpen(true);
        } else if (!hit) {
          showToast(`No object at (${tx}, ${ty})`);
        }
        return;
      }

      if (tool === 'pick') {
        const hitVeh = map.vehicles?.find((v) => v.tx === tx && v.ty === ty);
        if (hitVeh) {
          setPlaceMode('vehicle');
          setSelectedVehicleKind(hitVeh.kind);
          setSelectedVehicleColor(hitVeh.color);
          setSelectedVehicleLocked(!!hitVeh.locked);
          if (hitVeh.keyColor) setSelectedVehicleKeyColor(hitVeh.keyColor);
          setTool('pencil');
          showToast(`Picked vehicle: ${hitVeh.label || hitVeh.kind}`);
          return;
        }
        const hitProp = map.props.find((p) => p.tx === tx && p.ty === ty);
        if (hitProp) {
          setPlaceMode('prop');
          setSelectedPropType(hitProp.type);
          setTool('pencil');
          showToast(`Picked prop: ${hitProp.type}`);
          return;
        }
        const hitDoor = map.doors.find((d) => d.tx === tx && d.ty === ty);
        if (hitDoor) {
          setPlaceMode('door');
          setDoorLock(hitDoor.lockColor);
          setDoorIsExit(!!hitDoor.isExit);
          setTool('pencil');
          showToast(`Picked ${hitDoor.lockColor} door`);
          return;
        }
        const t = map.tiles[ty]?.[tx];
        if (t) {
          setPlaceMode('tile');
          setSelectedTile(t);
          setTool('pencil');
          showToast(`Picked tile: ${t.replace(/_/g, ' ')}`);
        }
        return;
      }

      if (tool === 'erase') {
        commitChange((prev) => {
          const hasVeh = prev.vehicles?.some((v) => v.tx === tx && v.ty === ty) ?? false;
          const hasProp = prev.props.some((p) => p.tx === tx && p.ty === ty);
          const hasDoor = prev.doors.some((d) => d.tx === tx && d.ty === ty);
          const hasNpc = prev.npcs.some((n) => n.waypoints.some((w) => w.tx === tx && w.ty === ty));
          if (hasVeh || hasProp || hasDoor || hasNpc) {
            return {
              ...prev,
              vehicles: prev.vehicles?.filter((v) => !(v.tx === tx && v.ty === ty)),
              props: prev.props.filter((p) => !(p.tx === tx && p.ty === ty)),
              doors: prev.doors.filter((d) => !(d.tx === tx && d.ty === ty)),
              npcs: prev.npcs.filter((n) => !n.waypoints.some((w) => w.tx === tx && w.ty === ty)),
            };
          }
          const tiles = prev.tiles.map((r) => [...r]);
          tiles[ty][tx] = 'floor_concrete';
          return { ...prev, tiles };
        }, pushHistory);
        return;
      }

      if (tool === 'bucket' && placeMode === 'tile') {
        commitChange((prev) => {
          const target = prev.tiles[ty][tx];
          if (target === selectedTile) return prev;
          const tiles = prev.tiles.map((r) => [...r]);
          const q: [number, number][] = [[tx, ty]];
          const seen = new Set<string>([`${tx},${ty}`]);
          while (q.length > 0) {
            const [cx, cy] = q.shift()!;
            tiles[cy][cx] = selectedTile;
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= prev.width || ny >= prev.height) continue;
              const k = `${nx},${ny}`;
              if (seen.has(k) || tiles[ny][nx] !== target) continue;
              seen.add(k);
              q.push([nx, ny]);
            }
          }
          return { ...prev, tiles };
        }, pushHistory);
        return;
      }

      if (placeMode === 'stamp') {
        commitChange((prev) => {
          const tiles = prev.tiles.map((r) => [...r]);
          const doors = [...prev.doors];
          const props = [...prev.props];
          const w = 5;
          const h = 5;
          const x0 = Math.max(1, Math.min(prev.width - w - 1, tx - 2));
          const y0 = Math.max(1, Math.min(prev.height - h - 1, ty - 2));

          const wallTile: TileType =
            selectedStamp === 'vault'
              ? 'wall_metal'
              : selectedStamp === 'security'
              ? 'wall_laser'
              : 'wall_brick';
          const floorTile: TileType =
            selectedStamp === 'vault'
              ? 'floor_marble'
              : selectedStamp === 'security'
              ? 'floor_neon'
              : 'floor_cell';

          for (let dy = 0; dy < h; dy++) {
            for (let dx = 0; dx < w; dx++) {
              const rx = x0 + dx;
              const ry = y0 + dy;
              const border = dx === 0 || dy === 0 || dx === w - 1 || dy === h - 1;
              tiles[ry][rx] = border ? wallTile : floorTile;
            }
          }
          // South door entry
          tiles[y0 + 4][x0 + 2] = floorTile;
          doors.push({
            id: createDoorId(),
            tx: x0 + 2,
            ty: y0 + 4,
            orientation: 'h',
            lockColor: selectedStamp === 'vault' ? 'red' : selectedStamp === 'security' ? 'cyan' : 'none',
          });

          if (selectedStamp === 'cell') {
            props.push(
              { id: createPropId(), type: 'bed', tx: x0 + 1, ty: y0 + 1 },
              { id: createPropId(), type: 'toilet', tx: x0 + 3, ty: y0 + 1 },
              { id: createPropId(), type: 'desk', tx: x0 + 1, ty: y0 + 3, loot: ['plastic_spoon', 'duct_tape', 'metal_file'] }
            );
          } else if (selectedStamp === 'vault') {
            tiles[y0 + 2][x0] = 'wall_weak';
            props.push(
              { id: createPropId(), type: 'crate', tx: x0 + 1, ty: y0 + 1, loot: ['red_keycard', 'pickaxe', 'medkit'] },
              { id: createPropId(), type: 'crate', tx: x0 + 3, ty: y0 + 1, loot: ['wire_cutters', 'crowbar', 'emp_device'] },
              { id: createPropId(), type: 'detector', tx: x0 + 2, ty: y0 + 3 }
            );
          } else {
            props.push(
              { id: createPropId(), type: 'security_console', tx: x0 + 1, ty: y0 + 1 },
              { id: createPropId(), type: 'generator', tx: x0 + 3, ty: y0 + 1 },
              { id: createPropId(), type: 'camera', tx: x0 + 2, ty: y0 + 2, cameraAngle: 1.57 }
            );
          }

          return { ...prev, tiles, doors, props };
        }, true);
        showToast(`Stamped ${selectedStamp} room`);
        return;
      }

      if (placeMode === 'spawn') {
        commitChange((prev) => {
          const tiles = prev.tiles.map((r) => [...r]);
          if (isWallTile(tiles[ty][tx])) {
            tiles[ty][tx] = 'floor_cell';
          }
          return { ...prev, spawnTx: tx, spawnTy: ty, tiles };
        }, pushHistory);
        showToast(`Spawn set to (${tx}, ${ty})`);
        return;
      }

      if (placeMode === 'door') {
        commitChange((prev) => {
          const tiles = prev.tiles.map((r) => [...r]);
          if (isWallTile(tiles[ty][tx])) {
            tiles[ty][tx] = 'floor_concrete';
          }
          let orientation: 'h' | 'v' = 'h';
          if (doorOrientation !== 'auto') {
            orientation = doorOrientation;
          } else {
            const upWall = isWallTile(prev.tiles[ty - 1]?.[tx] ?? 'void');
            const downWall = isWallTile(prev.tiles[ty + 1]?.[tx] ?? 'void');
            orientation = upWall && downWall ? 'v' : 'h';
          }
          const existingIdx = prev.doors.findIndex((d) => d.tx === tx && d.ty === ty);
          const nextDoors = [...prev.doors];
          if (existingIdx >= 0) {
            const updated = {
              ...nextDoors[existingIdx],
              lockColor: doorLock,
              orientation,
              isExit: doorIsExit,
            };
            nextDoors[existingIdx] = updated;
            setSelection({ kind: 'door', id: updated.id });
          } else {
            const created = {
              id: createDoorId(),
              tx,
              ty,
              orientation,
              lockColor: doorLock,
              isExit: doorIsExit,
            };
            nextDoors.push(created);
            setSelection({ kind: 'door', id: created.id });
          }
          return { ...prev, tiles, doors: nextDoors };
        }, pushHistory);
        return;
      }

      if (placeMode === 'prop') {
        commitChange((prev) => {
          const spec = PROP_CATALOG.find((p) => p.type === selectedPropType);
          const tiles = prev.tiles.map((r) => [...r]);
          if (isWallTile(tiles[ty][tx])) {
            tiles[ty][tx] = 'floor_concrete';
          }
          const filtered = prev.props.filter((p) => !(p.tx === tx && p.ty === ty));
          const created: PropData = {
            id: createPropId(),
            type: selectedPropType,
            tx,
            ty,
            loot: spec?.defaultLoot ? [...spec.defaultLoot] : undefined,
            label: spec?.defaultLabel,
            cameraAngle: selectedPropType === 'camera' ? 1.57 : undefined,
            ...(selectedPropType === 'secret_note'
              ? {
                  noteId: `custom_note_${Date.now().toString(36)}`,
                  customNoteTitle: 'Secret Escape Clue',
                  customNoteAuthor: 'Unknown Inmate',
                  customNoteContent: 'Look for the weak wall behind the supply crates.',
                  customNoteHint: 'Bring a crowbar or pickaxe.',
                }
              : {}),
          };
          if (selectedPropType === 'vent') {
            const other = filtered.find((p) => p.type === 'vent' && p.ventTargetTx === undefined);
            if (other) {
              created.ventTargetTx = other.tx;
              created.ventTargetTy = other.ty;
              other.ventTargetTx = tx;
              other.ventTargetTy = ty;
            }
          }
          setSelection({ kind: 'prop', id: created.id });
          return { ...prev, tiles, props: [...filtered, created] };
        }, pushHistory);
        return;
      }

      if (placeMode === 'npc') {
        commitChange((prev) => {
          const preset = NPC_PRESETS.find((n) => n.role === selectedNpcRole) ?? NPC_PRESETS[0];
          const tiles = prev.tiles.map((r) => [...r]);
          if (isWallTile(tiles[ty][tx])) {
            tiles[ty][tx] = 'floor_concrete';
          }
          const filtered = prev.npcs.filter((n) => !(n.waypoints[0]?.tx === tx && n.waypoints[0]?.ty === ty));
          const created = {
            id: createNpcId(),
            name: `${preset.defaultName} ${prev.npcs.length + 1}`,
            role: preset.role,
            hp: preset.maxHp,
            maxHp: preset.maxHp,
            speed: preset.speed,
            waypoints: [{ tx, ty }],
            shirtColor: preset.shirtColor,
            skinColor: preset.skinColor,
            hairColor: preset.hairColor,
            hatColor: preset.hatColor,
            speech: preset.speech,
            triggersBattle: preset.triggersBattle,
            tradeOffers: preset.defaultTrades ? preset.defaultTrades.map((t) => ({ ...t })) : undefined,
          };
          setSelection({ kind: 'npc', id: created.id });
          return { ...prev, tiles, npcs: [...filtered, created] };
        }, pushHistory);
        return;
      }

      if (placeMode === 'vehicle') {
        commitChange((prev) => {
          const spec = VEHICLE_PRESETS.find((k) => k.id === selectedVehicleKind) ?? VEHICLE_PRESETS[0];
          const tiles = prev.tiles.map((r) => [...r]);
          if (isWallTile(tiles[ty][tx])) {
            tiles[ty][tx] = 'floor_road';
          }
          const filtered = (prev.vehicles ?? []).filter((v) => !(v.tx === tx && v.ty === ty));
          const created = {
            id: createVehicleId(),
            kind: selectedVehicleKind,
            tx,
            ty,
            angle: 0,
            color: selectedVehicleColor,
            label: spec.label,
            locked: selectedVehicleLocked,
            keyColor: selectedVehicleLocked ? selectedVehicleKeyColor : undefined,
          };
          setSelection({ kind: 'vehicle', id: created.id });
          return { ...prev, tiles, vehicles: [...filtered, created] };
        }, pushHistory);
        showToast(`Placed ${selectedVehicleKind} at (${tx}, ${ty})`);
        return;
      }

      // Tile paint (pencil or 3x3 brush + optional Mirror X / Y symmetry)
      commitChange((prev) => {
        const tiles = prev.tiles.map((r) => [...r]);
        const paintOne = (cx: number, cy: number) => {
          const pts: [number, number][] = [[cx, cy]];
          if (mirrorX) pts.push([prev.width - 1 - cx, cy]);
          if (mirrorY) pts.push([cx, prev.height - 1 - cy]);
          if (mirrorX && mirrorY) pts.push([prev.width - 1 - cx, prev.height - 1 - cy]);
          for (const [px, py] of pts) {
            if (px >= 0 && py >= 0 && px < prev.width && py < prev.height) {
              tiles[py][px] = selectedTile;
            }
          }
        };
        if (tool === 'brush') {
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              paintOne(tx + dx, ty + dy);
            }
          }
        } else {
          paintOne(tx, ty);
        }
        return { ...prev, tiles };
      }, pushHistory);
    },
    [
      pickingVentForId,
      paintingWaypointsForId,
      tool,
      placeMode,
      selectedTile,
      selectedStamp,
      mirrorX,
      mirrorY,
      doorOrientation,
      doorLock,
      doorIsExit,
      selectedPropType,
      selectedNpcRole,
      selectedVehicleKind,
      selectedVehicleColor,
      selectedVehicleLocked,
      selectedVehicleKeyColor,
      map,
      findEntityAt,
      commitChange,
      showToast,
    ]
  );

  // Live Canvas 2.5D Render Loop
  useEffect(() => {
    let rafId = 0;
    const renderFrame = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.imageSmoothingEnabled = false;
          const time = performance.now() * 0.001;
          const { x: cx, y: cy, zoom } = camRef.current;
          const viewW = w / zoom;
          const viewH = h / zoom;
          const camLeft = cx - viewW / 2;
          const camTop = cy - viewH / 2;

          ctx.fillStyle = '#060912';
          ctx.fillRect(0, 0, w, h);

          drawAnimatedEnvironment(ctx, map.theme, camLeft, camTop, w, h, time, time * (map.environmentSpeed || 0));

          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.scale(zoom, zoom);
          ctx.translate(-cx, -cy);

          const startTx = Math.max(0, Math.floor(camLeft / TILE_SIZE) - 1);
          const endTx = Math.min(map.width - 1, Math.ceil((camLeft + viewW) / TILE_SIZE) + 1);
          const startTy = Math.max(0, Math.floor(camTop / TILE_SIZE) - 1);
          const endTy = Math.min(map.height - 1, Math.ceil((camTop + viewH) / TILE_SIZE) + 1);

          if (floorCanvasRef.current) {
            ctx.drawImage(floorCanvasRef.current, 0, 0);
          } else {
            for (let ty = startTy; ty <= endTy; ty++) {
              for (let tx = startTx; tx <= endTx; tx++) {
                drawFloorTile(ctx, map.tiles, tx, ty, map.theme);
              }
            }
          }

          ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
          ctx.lineWidth = Math.max(1.5, 2 / zoom);
          ctx.strokeRect(0, 0, map.width * TILE_SIZE, map.height * TILE_SIZE);

          for (let ty = startTy; ty <= endTy; ty++) {
            for (let tx = startTx; tx <= endTx; tx++) {
              const t = map.tiles[ty][tx];
              if (t === 'dirt_diggable') {
                drawDigTile(ctx, tx * TILE_SIZE, ty * TILE_SIZE, 0, false);
              } else if (t === 'wall_weak') {
                drawDigTile(ctx, tx * TILE_SIZE, ty * TILE_SIZE, 0, true);
              } else if (t !== 'void' && isWallTile(t)) {
                drawWall25D(ctx, t, tx * TILE_SIZE, ty * TILE_SIZE, time);
              }
            }

            for (const d of map.doors) {
              if (d.ty === ty && d.tx >= startTx && d.tx <= endTx) {
                drawDoor25D(ctx, { ...d, openProgress: 0, isOpen: false, openTimer: 0 });
              }
            }

            for (const p of map.props) {
              if (p.ty === ty && p.tx >= startTx && p.tx <= endTx) {
                drawProp25D(ctx, p, time);
              }
            }
          }

          if (showGrid && zoom > 0.22) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let tx = startTx; tx <= endTx + 1; tx++) {
              ctx.moveTo(tx * TILE_SIZE, startTy * TILE_SIZE);
              ctx.lineTo(tx * TILE_SIZE, (endTy + 1) * TILE_SIZE);
            }
            for (let ty = startTy; ty <= endTy + 1; ty++) {
              ctx.moveTo(startTx * TILE_SIZE, ty * TILE_SIZE);
              ctx.lineTo((endTx + 1) * TILE_SIZE, ty * TILE_SIZE);
            }
            ctx.stroke();
          }

          // Mirror axis guide lines when enabled
          if (mirrorX) {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo((map.width * TILE_SIZE) / 2, 0);
            ctx.lineTo((map.width * TILE_SIZE) / 2, map.height * TILE_SIZE);
            ctx.stroke();
            ctx.restore();
          }
          if (mirrorY) {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(0, (map.height * TILE_SIZE) / 2);
            ctx.lineTo(map.width * TILE_SIZE, (map.height * TILE_SIZE) / 2);
            ctx.stroke();
            ctx.restore();
          }

          for (const p of map.props) {
            if (p.type === 'vent' && p.ventTargetTx !== undefined && p.ventTargetTy !== undefined) {
              const x1 = (p.tx + 0.5) * TILE_SIZE;
              const y1 = (p.ty + 0.5) * TILE_SIZE;
              const x2 = (p.ventTargetTx + 0.5) * TILE_SIZE;
              const y2 = (p.ventTargetTy + 0.5) * TILE_SIZE;
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
              ctx.fillStyle = '#22d3ee';
              ctx.beginPath();
              ctx.arc(x2, y2, 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          for (const npc of map.npcs) {
            const isSelNpc = selection?.kind === 'npc' && selection.id === npc.id;
            if (npc.waypoints.length > 1) {
              ctx.save();
              ctx.strokeStyle = isSelNpc ? '#facc15' : 'rgba(96, 165, 250, 0.7)';
              ctx.lineWidth = isSelNpc ? 3 : 2;
              ctx.setLineDash([5, 4]);
              ctx.beginPath();
              npc.waypoints.forEach((wp, i) => {
                const wx = (wp.tx + 0.5) * TILE_SIZE;
                const wy = (wp.ty + 0.5) * TILE_SIZE;
                if (i === 0) ctx.moveTo(wx, wy);
                else ctx.lineTo(wx, wy);
              });
              ctx.stroke();
              ctx.restore();
            }
            npc.waypoints.forEach((wp, i) => {
              if (i === 0) return;
              const wx = (wp.tx + 0.5) * TILE_SIZE;
              const wy = (wp.ty + 0.5) * TILE_SIZE;
              ctx.fillStyle = isSelNpc ? '#facc15' : '#38bdf8';
              ctx.beginPath();
              ctx.arc(wx, wy, 9, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#090d14';
              ctx.font = 'bold 10px Outfit, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(String(i + 1), wx, wy + 3.5);
            });

            const startWp = npc.waypoints[0];
            if (startWp) {
              drawCharacter25D(ctx, {
                x: (startWp.tx + 0.5) * TILE_SIZE,
                y: (startWp.ty + 0.5) * TILE_SIZE,
                dir: 'down',
                walkPhase: 0,
                swingTimer: 0,
                shirtColor: npc.shirtColor,
                skinColor: npc.skinColor,
                hairColor: npc.hairColor,
                hatColor: npc.hatColor,
                isSkeleton: npc.role === 'skeleton_guard',
                isSans: npc.role === 'sans_boss',
                name: npc.name,
                hp: npc.maxHp,
                maxHp: npc.maxHp,
              });
            }
          }

          for (const veh of map.vehicles ?? []) {
            drawVehicle25D(
              ctx,
              {
                kind: veh.kind,
                label: veh.label,
                color: veh.color,
                angle: veh.angle ?? 0,
                locked: veh.locked,
                keyColor: veh.keyColor,
                x: (veh.tx + 0.5) * TILE_SIZE,
                y: (veh.ty + 0.5) * TILE_SIZE,
                nitroTimer: 0,
                sirenOn: false,
                occupied: false,
              },
              time
            );
          }

          const spx = map.spawnTx * TILE_SIZE;
          const spy = map.spawnTy * TILE_SIZE;
          ctx.save();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 3;
          ctx.strokeRect(spx + 3, spy + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          drawCharacter25D(ctx, {
            x: spx + TILE_SIZE / 2,
            y: spy + TILE_SIZE / 2,
            dir: 'down',
            walkPhase: 0,
            swingTimer: 0,
            shirtColor: '#f97316',
            skinColor: '#f1c27d',
            hairColor: '#451a03',
          });
          ctx.fillStyle = '#059669';
          ctx.fillRect(spx + 4, spy + 2, TILE_SIZE - 8, 12);
          ctx.fillStyle = '#ecfdf5';
          ctx.font = 'bold 8px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SPAWN', spx + TILE_SIZE / 2, spy + 11);
          ctx.restore();

          if (selection) {
            let stx = -1;
            let sty = -1;
            if (selection.kind === 'door') {
              const d = map.doors.find((x) => x.id === selection.id);
              if (d) {
                stx = d.tx;
                sty = d.ty;
              }
            } else if (selection.kind === 'prop') {
              const p = map.props.find((x) => x.id === selection.id);
              if (p) {
                stx = p.tx;
                sty = p.ty;
              }
            } else if (selection.kind === 'npc') {
              const n = map.npcs.find((x) => x.id === selection.id);
              if (n?.waypoints[0]) {
                stx = n.waypoints[0].tx;
                sty = n.waypoints[0].ty;
              }
            } else if (selection.kind === 'vehicle') {
              const v = map.vehicles?.find((x) => x.id === selection.id);
              if (v) {
                stx = v.tx;
                sty = v.ty;
              }
            }
            if (stx >= 0 && sty >= 0) {
              ctx.strokeStyle = selection.kind === 'vehicle' ? '#38bdf8' : '#facc15';
              ctx.lineWidth = 3;
              ctx.strokeRect(stx * TILE_SIZE - 4, sty * TILE_SIZE - 4, TILE_SIZE + 8, TILE_SIZE + 8);
            }
          }

          const g = gestureRef.current;
          if (g.mode === 'rect' && g.rectStart && g.rectEnd) {
            const minX = Math.min(g.rectStart.tx, g.rectEnd.tx);
            const maxX = Math.max(g.rectStart.tx, g.rectEnd.tx);
            const minY = Math.min(g.rectStart.ty, g.rectEnd.ty);
            const maxY = Math.max(g.rectStart.ty, g.rectEnd.ty);
            if (tool === 'circle') {
              const ecx = ((minX + maxX + 1) * TILE_SIZE) / 2;
              const ecy = ((minY + maxY + 1) * TILE_SIZE) / 2;
              const erx = Math.max(TILE_SIZE / 2, ((maxX - minX + 1) * TILE_SIZE) / 2);
              const ery = Math.max(TILE_SIZE / 2, ((maxY - minY + 1) * TILE_SIZE) / 2);
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(ecx, ecy, erx, ery, 0, 0, Math.PI * 2);
              if (!shapeHollow) {
                ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
                ctx.fill();
              }
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = shapeHollow ? 4 : 2;
              ctx.stroke();
              ctx.restore();
            } else {
              if (!shapeHollow) {
                ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
                ctx.fillRect(
                  minX * TILE_SIZE,
                  minY * TILE_SIZE,
                  (maxX - minX + 1) * TILE_SIZE,
                  (maxY - minY + 1) * TILE_SIZE
                );
              }
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = shapeHollow ? 4 : 2;
              ctx.strokeRect(
                minX * TILE_SIZE,
                minY * TILE_SIZE,
                (maxX - minX + 1) * TILE_SIZE,
                (maxY - minY + 1) * TILE_SIZE
              );
            }
          }

          if (hoverTile) {
            const hx = hoverTile.tx * TILE_SIZE;
            const hy = hoverTile.ty * TILE_SIZE;
            if (placeMode === 'stamp') {
              ctx.strokeStyle = '#34d399';
              ctx.lineWidth = 2;
              ctx.strokeRect(hx - TILE_SIZE * 2, hy - TILE_SIZE * 2, TILE_SIZE * 5, TILE_SIZE * 5);
            } else if (tool === 'brush' && placeMode === 'tile') {
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
              ctx.lineWidth = 2;
              ctx.strokeRect(hx - TILE_SIZE, hy - TILE_SIZE, TILE_SIZE * 3, TILE_SIZE * 3);
            } else {
              ctx.strokeStyle =
                tool === 'erase'
                  ? '#f43f5e'
                  : pickingVentForId || paintingWaypointsForId
                  ? '#22d3ee'
                  : 'rgba(255,255,255,0.7)';
              ctx.lineWidth = 2;
              ctx.strokeRect(hx + 1, hy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            }
          }

          ctx.restore();
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [map, showGrid, mirrorX, mirrorY, shapeHollow, selection, hoverTile, tool, placeMode, pickingVentForId, paintingWaypointsForId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = gestureRef.current;
    g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (g.pointers.size === 2) {
      const pts = Array.from(g.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      g.mode = 'pinch';
      g.startPinchDist = Math.max(1, dist);
      g.startZoom = camRef.current.zoom;
      g.startClientX = (pts[0].x + pts[1].x) / 2;
      g.startClientY = (pts[0].y + pts[1].y) / 2;
      g.startCamX = camRef.current.x;
      g.startCamY = camRef.current.y;
      return;
    }

    const isPanInput = e.button === 1 || e.button === 2 || e.shiftKey || touchActionPan;
    if (isPanInput) {
      g.mode = 'pan';
      g.startClientX = e.clientX;
      g.startClientY = e.clientY;
      g.startCamX = camRef.current.x;
      g.startCamY = camRef.current.y;
      return;
    }

    const tile = screenToTile(e.clientX, e.clientY);
    if (!tile) return;
    setHoverTile(tile);

    if ((tool === 'rect' || tool === 'circle') && placeMode === 'tile' && !pickingVentForId && !paintingWaypointsForId) {
      g.mode = 'rect';
      g.rectStart = tile;
      g.rectEnd = tile;
      return;
    }

    g.mode = 'paint';
    g.lastPaintedKey = `${tile.tx},${tile.ty}`;
    applyAtTile(tile.tx, tile.ty, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gestureRef.current;
    if (g.pointers.has(e.pointerId)) {
      g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (g.mode === 'pinch' && g.pointers.size >= 2) {
      const pts = Array.from(g.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const nextZoom = Math.max(0.08, Math.min(2.6, g.startZoom * (dist / g.startPinchDist)));
      const dx = (midX - g.startClientX) / nextZoom;
      const dy = (midY - g.startClientY) / nextZoom;
      camRef.current = {
        x: g.startCamX - dx,
        y: g.startCamY - dy,
        zoom: nextZoom,
      };
      setZoomUi(Math.round(nextZoom * 100));
      return;
    }

    if (g.mode === 'pan') {
      const { zoom } = camRef.current;
      camRef.current.x = g.startCamX - (e.clientX - g.startClientX) / zoom;
      camRef.current.y = g.startCamY - (e.clientY - g.startClientY) / zoom;
      return;
    }

    const tile = screenToTile(e.clientX, e.clientY);
    setHoverTile(tile);
    if (!tile) return;

    if (g.mode === 'rect') {
      g.rectEnd = tile;
      return;
    }

    if (g.mode === 'paint') {
      const key = `${tile.tx},${tile.ty}`;
      if (key !== g.lastPaintedKey) {
        g.lastPaintedKey = key;
        if ((placeMode === 'tile' || tool === 'erase') && tool !== 'bucket' && tool !== 'inspect' && tool !== 'pick') {
          applyAtTile(tile.tx, tile.ty, false);
        }
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gestureRef.current;
    g.pointers.delete(e.pointerId);

    if (g.mode === 'rect' && g.rectStart && g.rectEnd) {
      const minX = Math.min(g.rectStart.tx, g.rectEnd.tx);
      const maxX = Math.max(g.rectStart.tx, g.rectEnd.tx);
      const minY = Math.min(g.rectStart.ty, g.rectEnd.ty);
      const maxY = Math.max(g.rectStart.ty, g.rectEnd.ty);
      commitChange((prev) => {
        const tiles = prev.tiles.map((r) => [...r]);
        const paintMirrored = (px: number, py: number) => {
          const pts: [number, number][] = [[px, py]];
          if (mirrorX) pts.push([prev.width - 1 - px, py]);
          if (mirrorY) pts.push([px, prev.height - 1 - py]);
          if (mirrorX && mirrorY) pts.push([prev.width - 1 - px, prev.height - 1 - py]);
          for (const [tx, ty] of pts) {
            if (tx >= 0 && ty >= 0 && tx < prev.width && ty < prev.height) {
              tiles[ty][tx] = selectedTile;
            }
          }
        };

        if (tool === 'circle') {
          const ecx = (minX + maxX) / 2;
          const ecy = (minY + maxY) / 2;
          const rx = Math.max(0.5, (maxX - minX) / 2 + 0.35);
          const ry = Math.max(0.5, (maxY - minY) / 2 + 0.35);
          const inside = (x: number, y: number) => ((x - ecx) / rx) ** 2 + ((y - ecy) / ry) ** 2 <= 1;
          for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
              if (!inside(x, y)) continue;
              if (shapeHollow) {
                const isEdge =
                  !inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1) || !inside(x, y - 1);
                if (isEdge) paintMirrored(x, y);
              } else {
                paintMirrored(x, y);
              }
            }
          }
        } else {
          for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
              if (shapeHollow) {
                if (x === minX || x === maxX || y === minY || y === maxY) paintMirrored(x, y);
              } else {
                paintMirrored(x, y);
              }
            }
          }
        }
        return { ...prev, tiles };
      });
    }

    if (g.pointers.size === 0) {
      g.mode = 'none';
      g.rectStart = null;
      g.rectEnd = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = Math.max(0.08, Math.min(2.6, camRef.current.zoom * factor));
    camRef.current.zoom = nextZoom;
    setZoomUi(Math.round(nextZoom * 100));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'g' || e.key === 'G') {
        setShowGrid((s) => !s);
      } else if (e.key === 'Escape') {
        setPickingVentForId(null);
        setPaintingWaypointsForId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Save & Load Actions
  const handleSave = (asNew = false) => {
    const rec = savePrisonToStorage(map, asNew);
    setMap(cloneMap(rec.map));
    setSavedList(loadSavedPrisons());
    showToast(asNew ? `Saved copy "${rec.map.name}"` : `Saved "${rec.map.name}" locally`);
  };

  const handleLoadPrison = (rec: SavedCustomPrison) => {
    const loaded = cloneMap(rec.map);
    setMap(loaded);
    setUndoStack([]);
    setRedoStack([]);
    setSelection(null);
    centerCamera(loaded);
    setMobileSheetOpen(false);
    showToast(`Loaded "${loaded.name}"`);
  };

  const handleLoadTemplate = (tpl: 'classic' | 'maze' | 'cyber' | 'transport' | 'maze128') => {
    const loaded = createStarterTemplate(tpl);
    setMap(loaded);
    setUndoStack([]);
    setRedoStack([]);
    setSelection(null);
    centerCamera(loaded);
    setMobileSheetOpen(false);
    showToast(`Loaded template: ${loaded.name}`);
  };

  const handleRemixOfficial = () => {
    const remixed = cloneOfficialFacility(remixMapId);
    setMap(remixed);
    setUndoStack([]);
    setRedoStack([]);
    setSelection(null);
    centerCamera(remixed);
    setMobileSheetOpen(false);
    showToast(`Remixing ${MAPS[remixMapId].name}!`);
  };

  const handleExportJson = () => {
    const json = JSON.stringify(map, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${map.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'custom_prison'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported prison JSON file');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(map));
      showToast('Copied prison JSON to clipboard');
    } catch {
      showToast('Copy blocked — use Export JSON file');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedPrisonJson(String(reader.result ?? ''));
      if (!parsed) {
        showToast('Invalid prison JSON file');
        return;
      }
      const rec = savePrisonToStorage(parsed, true);
      setMap(cloneMap(rec.map));
      setSavedList(loadSavedPrisons());
      centerCamera(rec.map);
      showToast(`Imported "${rec.map.name}"`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportText = () => {
    const parsed = parseImportedPrisonJson(importText);
    if (!parsed) {
      showToast('Could not parse JSON — check format');
      return;
    }
    const rec = savePrisonToStorage(parsed, true);
    setMap(cloneMap(rec.map));
    setSavedList(loadSavedPrisons());
    setImportText('');
    setShowImportBox(false);
    centerCamera(rec.map);
    showToast(`Imported "${rec.map.name}"`);
  };

  const handleApplyResize = (customW?: number, customH?: number) => {
    const w = Math.max(4, Math.min(300, Math.round(customW ?? resizeW)));
    const h = Math.max(4, Math.min(300, Math.round(customH ?? resizeH)));
    const wallTile = isWallTile(selectedTile) && selectedTile !== 'void' ? selectedTile : 'wall_brick';
    const floorTile = !isWallTile(selectedTile) ? selectedTile : 'floor_concrete';
    commitChange((prev) =>
      resizePrisonMap(prev, {
        width: w,
        height: h,
        anchor: resizeAnchor,
        borderMode: resizeBorderMode,
        fillFloor: floorTile,
        borderWall: wallTile,
      })
    );
    showToast(`Resized map to ${w}×${h}`);
  };

  const handleSideShift = (side: 'top' | 'bottom' | 'left' | 'right', delta: number) => {
    const fillTile = resizeBorderMode === 'void' ? 'void' : !isWallTile(selectedTile) ? selectedTile : 'floor_concrete';
    commitChange((prev) => expandOrTrimSide(prev, side, delta, fillTile));
    showToast(`${delta > 0 ? 'Added' : 'Trimmed'} ${Math.abs(delta)} on ${side}`);
  };

  const handleApplyShape = (mode: 'circle' | 'corners' | 'restore_rect') => {
    const wallTile = isWallTile(selectedTile) && selectedTile !== 'void' ? selectedTile : 'wall_brick';
    const floorTile = !isWallTile(selectedTile) ? selectedTile : 'floor_concrete';
    commitChange((prev) =>
      applyCustomShapeToMap(prev, {
        mode,
        corners: shapeCorners,
        cutSize: shapeCutSize,
        cutStyle: shapeCutStyle,
        addWallRim: shapeWallRim,
        wallTile,
        floorTile,
      })
    );
    showToast(
      mode === 'circle'
        ? 'Shaped prison into a Circle!'
        : mode === 'restore_rect'
        ? 'Restored rectangular bounds'
        : 'Applied custom corner cutout!'
    );
  };

  const handleCreateCustomItem = () => {
    const trimmed = newItemName.trim();
    if (!trimmed) {
      showToast('Enter an item name first');
      return;
    }
    const id = `citem_${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now().toString(36).slice(-4)}`;
    const isConsumable = newItemAction !== 'none' && newItemConsume;
    const created: ItemDef = {
      id,
      name: trimmed,
      category: newItemKeyColors.length > 0 ? 'key' : isConsumable ? 'consumable' : 'tool',
      description: newItemDesc.trim() || 'Custom crafted escape item.',
      color: newItemColor,
      accentColor: '#ffffff',
      contraband: newItemContraband,
      digPower: newItemDigPower > 0 ? newItemDigPower : undefined,
      damage: newItemDamage > 0 ? newItemDamage : undefined,
      heal: newItemAction === 'heal_buff' ? newItemHeal : undefined,
      stamina: newItemAction === 'heal_buff' ? newItemStamina : undefined,
      keyColor: newItemKeyColors[0],
      price: 50,
      iconType: newItemIcon,
      customAction: newItemAction,
      customCutsFence: newItemCutsFence,
      customPriesVent: newItemPriesVent,
      customUnlockColors: newItemKeyColors.length > 0 ? [...newItemKeyColors] : undefined,
      customSpeedBoostSec: newItemAction === 'heal_buff' ? newItemSpeedSec : undefined,
      customArmorGain: newItemAction === 'heal_buff' ? newItemArmor : undefined,
      customSmokeSec: newItemAction === 'stealth_emp' ? newItemSmokeSec : undefined,
      customEmpSec: newItemAction === 'stealth_emp' ? newItemEmpSec : undefined,
      customHeatDrop:
        newItemAction === 'stealth_emp' || newItemAction === 'stun_guards' || newItemAction === 'teleport_spawn'
          ? newItemHeatDrop
          : undefined,
      customStunSec: newItemAction === 'stun_guards' || newItemAction === 'none' ? newItemStunSec : undefined,
      customCashGain: newItemAction === 'disguise_cash' ? newItemCashGain : undefined,
      customDisguiseGuard: newItemAction === 'disguise_cash',
      customConsumeOnUse: newItemConsume,
    };
    commitChange((prev) => ({
      ...prev,
      customItems: [...(prev.customItems ?? []), created],
    }));
    setRecipeResultId(id);
    setLootAddItem(id);
    showToast(`Created "${trimmed}"! Now make a crafting recipe or put it in a chest.`);
  };

  const handleCreateCustomRecipe = () => {
    const ings: { itemId: string; count: number }[] = [{ itemId: recipeIng1, count: Math.max(1, recipeIng1Count) }];
    if (recipeIng2 && recipeIng2 !== 'none') {
      const existing = ings.find((i) => i.itemId === recipeIng2);
      if (existing) existing.count += Math.max(1, recipeIng2Count);
      else ings.push({ itemId: recipeIng2, count: Math.max(1, recipeIng2Count) });
    }
    const created: CraftingRecipe = {
      id: `crecipe_${Date.now().toString(36)}`,
      resultId: recipeResultId,
      ingredients: ings,
      requiredIntellect: Math.max(0, recipeIntReq),
    };
    commitChange((prev) => ({
      ...prev,
      customRecipes: [created, ...(prev.customRecipes ?? [])],
    }));
    const resName = resolveItemDef(recipeResultId, map.customItems)?.name ?? recipeResultId;
    showToast(`Added recipe for ${resName}`);
  };

  const handleLaunchPlaytest = () => {
    if (errorCount > 0) {
      setShowValidationModal(true);
      return;
    }
    const rec = savePrisonToStorage(map, false);
    setMap(cloneMap(rec.map));
    setSavedList(loadSavedPrisons());
    onPlaytest(rec.map);
  };

  const selectedDoor = selection?.kind === 'door' ? map.doors.find((d) => d.id === selection.id) : undefined;
  const selectedProp = selection?.kind === 'prop' ? map.props.find((p) => p.id === selection.id) : undefined;
  const selectedNpc = selection?.kind === 'npc' ? map.npcs.find((n) => n.id === selection.id) : undefined;
  const selectedVehicle =
    selection?.kind === 'vehicle' ? map.vehicles?.find((v) => v.id === selection.id) : undefined;

  const chestsAndDesks = map.props.filter((p) => p.type === 'crate' || p.type === 'desk');

  const renderPanelContent = () => {
    if (activeTab === 'build') {
      const visibleTiles = TILE_CATALOG.filter(
        (t) => t.category === tileCategory || (tileCategory === 'walls' && t.id === 'void')
      );
      return (
        <div className="space-y-3">
          {/* Drawing Tool Strip */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Brush &amp; Tools
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMirrorX((v) => !v)}
                  className={`px-2 py-1 text-[10px] font-bold border flex items-center gap-1 cursor-pointer ${
                    mirrorX ? 'bg-sky-500 border-sky-300 text-slate-950' : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                  title="Mirror Paint Horizontally"
                >
                  <FlipHorizontal className="w-3 h-3" />
                  <span>Mir X</span>
                </button>
                <button
                  onClick={() => setMirrorY((v) => !v)}
                  className={`px-2 py-1 text-[10px] font-bold border flex items-center gap-1 cursor-pointer ${
                    mirrorY ? 'bg-sky-500 border-sky-300 text-slate-950' : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                  title="Mirror Paint Vertically"
                >
                  <FlipVertical className="w-3 h-3" />
                  <span>Mir Y</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'pencil', label: '1×1', icon: Pencil },
                  { id: 'brush', label: '3×3', icon: Paintbrush },
                  { id: 'rect', label: 'Box', icon: BoxSelect },
                  { id: 'circle', label: 'Circle', icon: Circle },
                  { id: 'bucket', label: 'Fill', icon: PaintBucket },
                  { id: 'erase', label: 'Erase', icon: Eraser },
                  { id: 'pick', label: 'Pick', icon: Pipette },
                  { id: 'inspect', label: 'Edit', icon: MousePointerClick },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = tool === t.id && !touchActionPan;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTool(t.id);
                      setTouchActionPan(false);
                      if (t.id === 'pencil' || t.id === 'brush' || t.id === 'rect' || t.id === 'circle' || t.id === 'bucket') {
                        if (placeMode !== 'tile') setPlaceMode('tile');
                      }
                      if (t.id === 'erase' || t.id === 'pick' || t.id === 'inspect') {
                        closeSheetIfMobilePick();
                      }
                    }}
                    className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 border text-[11px] font-semibold cursor-pointer ${
                      active
                        ? 'bg-amber-500 border-amber-300 text-slate-950'
                        : 'bg-slate-800/90 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {(tool === 'rect' || tool === 'circle') && (
              <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                <button
                  onClick={() => setShapeHollow(false)}
                  className={`min-h-[34px] text-[11px] font-bold border cursor-pointer ${
                    !shapeHollow ? 'bg-sky-500 border-sky-300 text-slate-950' : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  Filled Shape
                </button>
                <button
                  onClick={() => setShapeHollow(true)}
                  className={`min-h-[34px] text-[11px] font-bold border cursor-pointer ${
                    shapeHollow ? 'bg-sky-500 border-sky-300 text-slate-950' : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  Hollow Ring
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('rules')}
            className="w-full min-h-[38px] px-2.5 bg-slate-950 hover:bg-slate-800 border border-sky-500/60 text-sky-300 text-[11px] font-bold flex items-center justify-between cursor-pointer"
          >
            <span>Resize Any Size / Cut Corners / Circle</span>
            <span className="font-mono-num text-amber-300">{map.width}×{map.height} →</span>
          </button>

          {/* Quick 5x5 Room Stamps */}
          <div className="p-2 bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
              5×5 Quick Room Stamps
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'cell', label: 'Cell Room' },
                  { id: 'vault', label: 'Loot Vault' },
                  { id: 'security', label: 'Cam Hub' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  onClick={() => {
                    setPlaceMode('stamp');
                    setSelectedStamp(st.id);
                    setTool('pencil');
                    setTouchActionPan(false);
                    closeSheetIfMobilePick();
                  }}
                  className={`min-h-[36px] text-[11px] font-bold border cursor-pointer ${
                    placeMode === 'stamp' && selectedStamp === st.id
                      ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tile Category Filter */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Terrain &amp; Walls
            </div>
            <div className="grid grid-cols-4 gap-1 mb-2">
              {(
                [
                  { id: 'walls', label: 'Walls' },
                  { id: 'floors', label: 'Floors' },
                  { id: 'breach', label: 'Breach' },
                  { id: 'outdoor', label: 'Backdrop' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setTileCategory(cat.id)}
                  className={`min-h-[38px] text-[11px] font-bold border cursor-pointer ${
                    tileCategory === cat.id
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {visibleTiles.map((tile) => {
                const active = placeMode === 'tile' && selectedTile === tile.id && tool !== 'erase' && tool !== 'inspect';
                return (
                  <button
                    key={tile.id}
                    onClick={() => {
                      setPlaceMode('tile');
                      setSelectedTile(tile.id);
                      if (tool === 'erase' || tool === 'inspect' || tool === 'pick') setTool('pencil');
                      setTouchActionPan(false);
                      closeSheetIfMobilePick();
                    }}
                    title={tile.hint}
                    className={`min-h-[44px] flex items-center gap-2 px-2.5 py-1.5 border text-left cursor-pointer ${
                      active
                        ? 'bg-slate-800 border-amber-400 text-white'
                        : 'bg-slate-950/90 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 border border-white/30 shrink-0"
                      style={{ backgroundColor: tile.swatch }}
                    />
                    <span className="text-xs font-medium truncate">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'objects') {
      const visibleProps = PROP_CATALOG.filter((p) => propCategory === 'all' || p.category === propCategory);
      return (
        <div className="space-y-3">
          {/* Quick Spawn + Inspect + Erase */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => {
                setPlaceMode('spawn');
                setTool('pencil');
                setTouchActionPan(false);
                closeSheetIfMobilePick();
              }}
              className={`min-h-[44px] flex items-center justify-center gap-1 border text-xs font-bold cursor-pointer ${
                placeMode === 'spawn'
                  ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                  : 'bg-slate-800 border-slate-700 text-emerald-300'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Spawn</span>
            </button>
            <button
              onClick={() => {
                setTool('inspect');
                setTouchActionPan(false);
                closeSheetIfMobilePick();
              }}
              className={`min-h-[44px] flex items-center justify-center gap-1 border text-xs font-bold cursor-pointer ${
                tool === 'inspect'
                  ? 'bg-amber-500 border-amber-300 text-slate-950'
                  : 'bg-slate-800 border-slate-700 text-amber-300'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => {
                setTool('erase');
                setTouchActionPan(false);
                closeSheetIfMobilePick();
              }}
              className={`min-h-[44px] flex items-center justify-center gap-1 border text-xs font-bold cursor-pointer ${
                tool === 'erase'
                  ? 'bg-rose-500 border-rose-300 text-white'
                  : 'bg-slate-800 border-slate-700 text-rose-300'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Erase</span>
            </button>
          </div>

          {/* Door Builder */}
          <div className="p-2.5 bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Place Security Door</span>
              <button
                onClick={() => {
                  setPlaceMode('door');
                  setTool('pencil');
                  setTouchActionPan(false);
                  closeSheetIfMobilePick();
                }}
                className={`px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                  placeMode === 'door'
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {placeMode === 'door' ? 'Active Brush' : 'Select Door'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {DOOR_LOCK_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setDoorLock(opt.id);
                    setPlaceMode('door');
                    setTool('pencil');
                    setTouchActionPan(false);
                    closeSheetIfMobilePick();
                  }}
                  className={`min-h-[38px] px-1.5 py-1 text-[10px] font-semibold border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                    placeMode === 'door' && doorLock === opt.id
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  <span className="w-3 h-3 border border-black/40" style={{ backgroundColor: opt.color }} />
                  <span className="truncate w-full text-center">{opt.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex gap-1">
                {(['auto', 'h', 'v'] as const).map((o) => (
                  <button
                    key={o}
                    onClick={() => setDoorOrientation(o)}
                    className={`px-2 py-1 border font-semibold cursor-pointer ${
                      doorOrientation === o ? 'bg-sky-500 text-slate-950 border-sky-300' : 'bg-slate-900 text-slate-300 border-slate-800'
                    }`}
                  >
                    {o === 'auto' ? 'Auto' : o === 'h' ? 'Horiz' : 'Vert'}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-1.5 text-rose-300 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={doorIsExit}
                  onChange={(e) => setDoorIsExit(e.target.checked)}
                />
                Exit Gate
              </label>
            </div>
          </div>

          {/* Props Palette */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Interactive Props &amp; Security
            </div>
            <div className="flex flex-wrap gap-1 mb-2">
              {(['all', 'escape', 'loot', 'cell', 'security', 'special'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPropCategory(cat)}
                  className={`px-2 py-1.5 text-[11px] font-bold border capitalize cursor-pointer ${
                    propCategory === cat
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {visibleProps.map((prop) => {
                const active = placeMode === 'prop' && selectedPropType === prop.type && tool !== 'erase' && tool !== 'inspect';
                return (
                  <button
                    key={prop.type}
                    onClick={() => {
                      setPlaceMode('prop');
                      setSelectedPropType(prop.type);
                      setTool('pencil');
                      setTouchActionPan(false);
                      closeSheetIfMobilePick();
                    }}
                    title={prop.hint}
                    className={`min-h-[44px] flex items-center gap-2 px-2.5 py-1.5 border text-left cursor-pointer ${
                      active
                        ? 'bg-slate-800 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 shrink-0 border border-white/30" style={{ backgroundColor: prop.color }} />
                    <span className="text-xs font-medium truncate">{prop.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drivable Cars & Vehicles */}
          <div className="p-2.5 bg-slate-950 border border-sky-500/45 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5" />
                <span>Drivable Vehicles ({map.vehicles?.length ?? 0})</span>
              </span>
              <button
                onClick={() => {
                  setPlaceMode('vehicle');
                  setTool('pencil');
                  setTouchActionPan(false);
                  closeSheetIfMobilePick();
                }}
                className={`px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
                  placeMode === 'vehicle'
                    ? 'bg-sky-500 border-sky-300 text-slate-950'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {placeMode === 'vehicle' ? 'Tap Map to Place' : 'Place Car'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {VEHICLE_PRESETS.map((vk) => {
                const active = placeMode === 'vehicle' && selectedVehicleKind === vk.id && tool !== 'erase' && tool !== 'inspect';
                return (
                  <button
                    key={vk.id}
                    onClick={() => {
                      setPlaceMode('vehicle');
                      setSelectedVehicleKind(vk.id);
                      setSelectedVehicleColor(vk.defaultColor);
                      setTool('pencil');
                      setTouchActionPan(false);
                      closeSheetIfMobilePick();
                    }}
                    className={`min-h-[42px] flex items-center gap-2 px-2 py-1 border text-left cursor-pointer ${
                      active
                        ? 'bg-slate-800 border-sky-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 shrink-0 border border-white/30" style={{ backgroundColor: vk.defaultColor }} />
                    <span className="text-[11px] font-semibold truncate">{vk.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <label className="flex items-center gap-1.5 text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedVehicleLocked}
                  onChange={(e) => setSelectedVehicleLocked(e.target.checked)}
                />
                <span>Requires Key</span>
              </label>
              {selectedVehicleLocked && (
                <select
                  value={selectedVehicleKeyColor}
                  onChange={(e) => setSelectedVehicleKeyColor(e.target.value as KeyColor)}
                  className="px-2 py-1 bg-slate-900 border border-slate-700 text-white text-[11px]"
                >
                  <option value="yellow">Yellow Key</option>
                  <option value="cyan">Cyan Key</option>
                  <option value="green">Green Key</option>
                  <option value="red">Red Card</option>
                  <option value="bone">Bone Key</option>
                </select>
              )}
            </div>
            {(map.vehicles ?? []).length > 0 && (
              <div className="space-y-1 pt-1 border-t border-slate-800">
                {(map.vehicles ?? []).map((v) => (
                  <div
                    key={v.id}
                    className={`flex items-center justify-between gap-1.5 px-2 py-1 border ${
                      selection?.kind === 'vehicle' && selection.id === v.id
                        ? 'bg-slate-800 border-sky-400'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setSelection({ kind: 'vehicle', id: v.id });
                        setTool('inspect');
                        camRef.current.x = (v.tx + 0.5) * TILE_SIZE;
                        camRef.current.y = (v.ty + 0.5) * TILE_SIZE;
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-[11px] font-bold text-white truncate">
                        {v.label || v.kind} ({v.tx},{v.ty})
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        commitChange((p) => ({
                          ...p,
                          vehicles: (p.vehicles ?? []).filter((vh) => vh.id !== v.id),
                        }));
                        if (selection?.kind === 'vehicle' && selection.id === v.id) setSelection(null);
                      }}
                      className="p-1.5 bg-rose-950/70 hover:bg-rose-700 text-rose-300 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Chests & Desks Quick-Edit Manager */}
          <div className="border-t border-slate-800 pt-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <PackageOpen className="w-3.5 h-3.5" />
                <span>Chests &amp; Desks ({chestsAndDesks.length})</span>
              </span>
              <span className="text-[10px] text-slate-400">Tap to edit loot</span>
            </div>
            {chestsAndDesks.length === 0 ? (
              <div className="p-2.5 bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                No chests or desks placed yet.
              </div>
            ) : (
              <div className="space-y-1.5">
                {chestsAndDesks.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 border ${
                      selection?.kind === 'prop' && selection.id === c.id
                        ? 'bg-slate-800 border-amber-400'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setSelection({ kind: 'prop', id: c.id });
                        setTool('inspect');
                        camRef.current.x = (c.tx + 0.5) * TILE_SIZE;
                        camRef.current.y = (c.ty + 0.5) * TILE_SIZE;
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white truncate">
                        {c.label || (c.type === 'crate' ? 'Crate' : 'Desk')} ({c.tx},{c.ty})
                      </div>
                      <div className="text-[10px] text-amber-300 truncate">
                        {(c.loot ?? []).length === 0
                          ? 'Empty'
                          : (c.loot ?? []).map((id) => resolveItemDef(id, map.customItems)?.name ?? id).join(', ')}
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        commitChange((p) => ({ ...p, props: p.props.filter((pr) => pr.id !== c.id) }));
                        if (selection?.kind === 'prop' && selection.id === c.id) setSelection(null);
                      }}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center bg-rose-950/70 hover:bg-rose-700 text-rose-300 cursor-pointer shrink-0"
                      title="Delete container"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'npcs') {
      const inmateCount = map.npcs.filter((n) => n.role === 'inmate' || n.role === 'trader').length;
      const guardCount = map.npcs.filter((n) => n.role === 'guard' || n.role === 'warden' || n.role === 'skeleton_guard' || n.role === 'sans_boss').length;
      return (
        <div className="space-y-3">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Add Guards, Wardens &amp; Inmates
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {NPC_PRESETS.map((preset) => {
              const active = placeMode === 'npc' && selectedNpcRole === preset.role && tool !== 'erase' && tool !== 'inspect';
              return (
                <button
                  key={preset.role}
                  onClick={() => {
                    setPlaceMode('npc');
                    setSelectedNpcRole(preset.role);
                    setTool('pencil');
                    setTouchActionPan(false);
                    closeSheetIfMobilePick();
                  }}
                  className={`min-h-[48px] flex flex-col justify-center px-2.5 py-1.5 border text-left cursor-pointer ${
                    active
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 border border-white/40" style={{ backgroundColor: preset.shirtColor }} />
                    <span className="text-xs font-bold">{preset.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono-num">
                    {preset.maxHp} HP · Spd {preset.speed}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bulk Delete Controls */}
          {map.npcs.length > 0 && (
            <div className="grid grid-cols-3 gap-1 border-t border-slate-800 pt-2.5">
              <button
                disabled={inmateCount === 0}
                onClick={() => {
                  commitChange((p) => ({
                    ...p,
                    npcs: p.npcs.filter((n) => n.role !== 'inmate' && n.role !== 'trader'),
                  }));
                  setSelection(null);
                  showToast('Deleted all inmates & traders');
                }}
                className="min-h-[36px] px-1.5 bg-rose-950/70 hover:bg-rose-800 disabled:opacity-40 border border-rose-800 text-[10px] font-bold text-rose-200 cursor-pointer"
              >
                Del Inmates ({inmateCount})
              </button>
              <button
                disabled={guardCount === 0}
                onClick={() => {
                  commitChange((p) => ({
                    ...p,
                    npcs: p.npcs.filter((n) => n.role === 'inmate' || n.role === 'trader'),
                  }));
                  setSelection(null);
                  showToast('Deleted all guards & bosses');
                }}
                className="min-h-[36px] px-1.5 bg-rose-950/70 hover:bg-rose-800 disabled:opacity-40 border border-rose-800 text-[10px] font-bold text-rose-200 cursor-pointer"
              >
                Del Guards ({guardCount})
              </button>
              <button
                onClick={() => {
                  commitChange((p) => ({ ...p, npcs: [] }));
                  setSelection(null);
                  showToast('Cleared all NPCs');
                }}
                className="min-h-[36px] px-1.5 bg-rose-800 hover:bg-rose-700 text-[10px] font-bold text-white cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          <div className="border-t border-slate-800 pt-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">Placed NPCs ({map.npcs.length})</span>
              <span className="text-[11px] text-slate-400">Tap to edit or delete</span>
            </div>
            {map.npcs.length === 0 ? (
              <div className="p-3 bg-slate-950 border border-slate-800 text-xs text-slate-400">
                No NPCs placed yet. Select a role above and tap the map, or run zero-guard puzzle style!
              </div>
            ) : (
              <div className="space-y-1.5">
                {map.npcs.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-center gap-1.5 border p-1 ${
                      selection?.kind === 'npc' && selection.id === n.id
                        ? 'bg-slate-800 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setSelection({ kind: 'npc', id: n.id });
                        setTool('inspect');
                        if (n.waypoints[0]) {
                          camRef.current.x = (n.waypoints[0].tx + 0.5) * TILE_SIZE;
                          camRef.current.y = (n.waypoints[0].ty + 0.5) * TILE_SIZE;
                        }
                      }}
                      className="flex-1 min-w-0 min-h-[40px] px-2 text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold truncate">{n.name}</div>
                      <div className="text-[10px] text-slate-400 capitalize font-mono-num truncate">
                        {n.role.replace('_', ' ')} · {n.waypoints.length} pts{n.dropKey ? ` · ${n.dropKey} key` : ''}
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        commitChange((p) => ({ ...p, npcs: p.npcs.filter((x) => x.id !== n.id) }));
                        if (selection?.kind === 'npc' && selection.id === n.id) setSelection(null);
                        showToast(`Deleted ${n.name}`);
                      }}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center bg-rose-950/70 hover:bg-rose-700 text-rose-300 cursor-pointer shrink-0"
                      title={`Delete ${n.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'craft') {
      const customItemsList = map.customItems ?? [];
      const customRecipesList = map.customRecipes ?? [];
      const disabledIds = new Set(map.disabledRecipeIds ?? []);

      return (
        <div className="space-y-4 text-xs">
          {/* CREATE CUSTOM ITEM */}
          <div className="p-2.5 bg-slate-950 border border-amber-500/50 space-y-2.5">
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Create Custom Item &amp; Power
            </div>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                <ItemIcon
                  itemId="__preview__"
                  size={26}
                  customItems={[
                    {
                      id: '__preview__',
                      name: newItemName,
                      category: 'tool',
                      description: newItemDesc,
                      color: newItemColor,
                      accentColor: '#ffffff',
                      contraband: newItemContraband,
                      price: 50,
                      iconType: newItemIcon,
                    },
                  ]}
                />
              </div>
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Item Name..."
                className="flex-1 min-w-0 px-2 py-2 bg-slate-900 border border-slate-700 text-white font-bold"
              />
            </div>

            <input
              type="text"
              value={newItemDesc}
              onChange={(e) => setNewItemDesc(e.target.value)}
              placeholder="What does this item do?"
              className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-slate-200"
            />

            <div className="grid grid-cols-2 gap-1.5">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400">Icon Shape</span>
                <select
                  value={newItemIcon}
                  onChange={(e) => setNewItemIcon(e.target.value as ItemDef['iconType'])}
                  className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
                >
                  {ITEM_ICON_OPTIONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                      {ic.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 block">Color</span>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {ITEM_COLOR_SWATCHES.map((col) => (
                    <button
                      key={col}
                      onClick={() => setNewItemColor(col)}
                      className={`w-5 h-5 border cursor-pointer ${
                        newItemColor === col ? 'border-white scale-110' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] text-sky-300 font-semibold">Specific Action When Used / Held</span>
              <select
                value={newItemAction}
                onChange={(e) => setNewItemAction(e.target.value as NonNullable<ItemDef['customAction']>)}
                className="w-full px-2 py-2 bg-slate-900 border border-slate-700 text-white font-semibold"
              >
                {CUSTOM_ACTION_OPTIONS.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.label}
                  </option>
                ))}
              </select>
              <div className="text-[10px] text-slate-400">
                {CUSTOM_ACTION_OPTIONS.find((a) => a.id === newItemAction)?.hint}
              </div>
            </label>

            {/* Conditional Action Parameters */}
            {newItemAction === 'none' && (
              <div className="space-y-2 p-2 bg-slate-900 border border-slate-800">
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Dig Power (0-5)</span>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={newItemDigPower}
                      onChange={(e) => setNewItemDigPower(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white font-mono-num"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Attack Damage</span>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      value={newItemDamage}
                      onChange={(e) => setNewItemDamage(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white font-mono-num"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 text-[11px]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={newItemCutsFence} onChange={(e) => setNewItemCutsFence(e.target.checked)} />
                    <span>Cuts Fences</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={newItemPriesVent} onChange={(e) => setNewItemPriesVent(e.target.checked)} />
                    <span>Opens Vents</span>
                  </label>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">Unlocks Key Doors:</span>
                  <div className="flex flex-wrap gap-1">
                    {(['yellow', 'cyan', 'green', 'red', 'bone'] as KeyColor[]).map((kc) => {
                      const active = newItemKeyColors.includes(kc);
                      return (
                        <button
                          key={kc}
                          onClick={() =>
                            setNewItemKeyColors((prev) =>
                              prev.includes(kc) ? prev.filter((x) => x !== kc) : [...prev, kc]
                            )
                          }
                          className={`px-2 py-1 text-[10px] font-bold uppercase border cursor-pointer ${
                            active ? 'bg-amber-500 border-amber-300 text-slate-950' : 'bg-slate-950 border-slate-700 text-slate-300'
                          }`}
                        >
                          {kc}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {newItemAction === 'heal_buff' && (
              <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 border border-slate-800">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Heal HP</span>
                  <input type="number" value={newItemHeal} onChange={(e) => setNewItemHeal(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Stamina</span>
                  <input type="number" value={newItemStamina} onChange={(e) => setNewItemStamina(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Armor Gain</span>
                  <input type="number" value={newItemArmor} onChange={(e) => setNewItemArmor(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Speed Sec</span>
                  <input type="number" value={newItemSpeedSec} onChange={(e) => setNewItemSpeedSec(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
              </div>
            )}

            {newItemAction === 'stealth_emp' && (
              <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 border border-slate-800">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Smoke (s)</span>
                  <input type="number" value={newItemSmokeSec} onChange={(e) => setNewItemSmokeSec(Number(e.target.value))} className="w-full px-1.5 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">EMP (s)</span>
                  <input type="number" value={newItemEmpSec} onChange={(e) => setNewItemEmpSec(Number(e.target.value))} className="w-full px-1.5 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">-Heat %</span>
                  <input type="number" value={newItemHeatDrop} onChange={(e) => setNewItemHeatDrop(Number(e.target.value))} className="w-full px-1.5 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
              </div>
            )}

            {newItemAction === 'stun_guards' && (
              <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 border border-slate-800">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">Guard KO (sec)</span>
                  <input type="number" value={newItemStunSec} onChange={(e) => setNewItemStunSec(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-400">-Heat %</span>
                  <input type="number" value={newItemHeatDrop} onChange={(e) => setNewItemHeatDrop(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
                </label>
              </div>
            )}

            {newItemAction === 'disguise_cash' && (
              <label className="block space-y-0.5 p-2 bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400">Bonus Cash ($)</span>
                <input type="number" value={newItemCashGain} onChange={(e) => setNewItemCashGain(Number(e.target.value))} className="w-full px-2 py-1 bg-slate-950 border border-slate-700 text-white" />
              </label>
            )}

            <div className="flex items-center justify-between text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={newItemContraband} onChange={(e) => setNewItemContraband(e.target.checked)} />
                <span>Contraband</span>
              </label>
              {newItemAction !== 'none' && (
                <label className="flex items-center gap-1.5 cursor-pointer text-amber-300">
                  <input type="checkbox" checked={newItemConsume} onChange={(e) => setNewItemConsume(e.target.checked)} />
                  <span>Single-Use</span>
                </label>
              )}
            </div>

            <button
              onClick={handleCreateCustomItem}
              className="w-full min-h-[40px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer"
            >
              + Create Custom Item
            </button>
          </div>

          {/* LIST OF CREATED CUSTOM ITEMS */}
          {customItemsList.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-emerald-300 uppercase">
                Custom Items ({customItemsList.length})
              </div>
              {customItemsList.map((ci) => (
                <div key={ci.id} className="flex items-center justify-between gap-2 p-2 bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <ItemIcon itemId={ci.id} size={22} customItems={customItemsList} />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{ci.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{ci.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setRecipeResultId(ci.id);
                        showToast(`Selected ${ci.name} as recipe output`);
                      }}
                      className="px-2 py-1 bg-sky-600 text-white text-[10px] font-bold cursor-pointer"
                      title="Make crafting recipe for this item"
                    >
                      Craft
                    </button>
                    <button
                      onClick={() =>
                        commitChange((p) => ({
                          ...p,
                          customItems: (p.customItems ?? []).filter((x) => x.id !== ci.id),
                          customRecipes: (p.customRecipes ?? []).filter((r) => r.resultId !== ci.id),
                        }))
                      }
                      className="p-1.5 bg-rose-950/70 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CREATE CRAFTING RECIPE */}
          <div className="p-2.5 bg-slate-950 border border-sky-500/50 space-y-2">
            <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">
              Add Crafting Recipe
            </div>
            <label className="block space-y-1">
              <span className="text-[10px] text-slate-400">Result Item</span>
              <select
                value={recipeResultId}
                onChange={(e) => setRecipeResultId(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white font-semibold"
              >
                {allItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-4 gap-1">
              <select
                value={recipeIng1}
                onChange={(e) => setRecipeIng1(e.target.value)}
                className="col-span-3 px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
              >
                {allItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={4}
                value={recipeIng1Count}
                onChange={(e) => setRecipeIng1Count(Number(e.target.value))}
                className="px-2 py-1.5 bg-slate-900 border border-slate-700 text-white font-mono-num"
              />
            </div>
            <div className="grid grid-cols-4 gap-1">
              <select
                value={recipeIng2}
                onChange={(e) => setRecipeIng2(e.target.value)}
                className="col-span-3 px-2 py-1.5 bg-slate-900 border border-slate-700 text-white"
              >
                <option value="none">(No 2nd Ingredient)</option>
                {allItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={4}
                disabled={recipeIng2 === 'none'}
                value={recipeIng2Count}
                onChange={(e) => setRecipeIng2Count(Number(e.target.value))}
                className="px-2 py-1.5 bg-slate-900 border border-slate-700 text-white font-mono-num disabled:opacity-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <span>Min INT:</span>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={recipeIntReq}
                  onChange={(e) => setRecipeIntReq(Number(e.target.value))}
                  className="w-14 px-2 py-1 bg-slate-900 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <button
                onClick={handleCreateCustomRecipe}
                className="flex-1 min-h-[36px] bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
              >
                + Add Recipe
              </button>
            </div>
          </div>

          {/* MANAGE ACTIVE & BUILT-IN RECIPES */}
          <div className="space-y-2 border-t border-slate-800 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-300 uppercase">
                Craftable Recipes ({activeRecipes.length})
              </span>
              <label className="flex items-center gap-1 text-[10px] text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!map.customReplaceDefaultRecipes}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customReplaceDefaultRecipes: e.target.checked }), false)
                  }
                />
                Custom Only
              </label>
            </div>

            {customRecipesList.map((rec) => {
              const res = resolveItemDef(rec.resultId, customItemsList);
              return (
                <div key={rec.id} className="flex items-center justify-between gap-2 p-2 bg-slate-900 border border-sky-500/40">
                  <div className="min-w-0">
                    <div className="font-bold text-sky-300 truncate">{res?.name ?? rec.resultId} (Custom)</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {rec.ingredients
                        .map((i) => `${i.count}× ${resolveItemDef(i.itemId, customItemsList)?.name ?? i.itemId}`)
                        .join(' + ')}{' '}
                      · {rec.requiredIntellect} INT
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      commitChange((p) => ({
                        ...p,
                        customRecipes: (p.customRecipes ?? []).filter((r) => r.id !== rec.id),
                      }))
                    }
                    className="p-1.5 bg-rose-950/70 text-rose-300 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            {!map.customReplaceDefaultRecipes && (
              <div className="space-y-1">
                {CRAFTING_RECIPES.map((rec) => {
                  const res = resolveItemDef(rec.resultId, customItemsList);
                  const enabled = !disabledIds.has(rec.id);
                  return (
                    <label
                      key={rec.id}
                      className={`flex items-center justify-between gap-2 px-2 py-1.5 border cursor-pointer ${
                        enabled ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-950/40 border-slate-900 text-slate-500'
                      }`}
                    >
                      <span className="truncate">
                        {res?.name ?? rec.resultId}{' '}
                        <span className="text-[10px] text-slate-500">({rec.requiredIntellect} INT)</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() =>
                          commitChange((p) => {
                            const cur = new Set(p.disabledRecipeIds ?? []);
                            if (cur.has(rec.id)) cur.delete(rec.id);
                            else cur.add(rec.id);
                            return { ...p, disabledRecipeIds: Array.from(cur) };
                          })
                        }
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'rules') {
      const startItems = map.customStartItems ?? ['plastic_spoon', 'food_tray', 'energy_drink'];
      const maxCornerCut = Math.max(2, Math.floor(Math.min(map.width, map.height) / 2));
      return (
        <div className="space-y-4 text-xs">
          {/* UNLIMITED RESIZE + DIRECTIONAL EDGE TRIM */}
          <div className="p-2.5 bg-slate-950 border border-sky-500/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                Resize Prison (Any Size)
              </span>
              <span className="text-[10px] font-mono-num text-amber-300">
                {map.width} × {map.height}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 items-end">
              <label className="space-y-1">
                <span className="text-slate-400 text-[10px]">Width</span>
                <input
                  type="number"
                  min={4}
                  max={300}
                  value={resizeW}
                  onChange={(e) => setResizeW(Number(e.target.value))}
                  className="w-full px-2 py-2 bg-slate-900 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 text-[10px]">Height</span>
                <input
                  type="number"
                  min={4}
                  max={300}
                  value={resizeH}
                  onChange={(e) => setResizeH(Number(e.target.value))}
                  className="w-full px-2 py-2 bg-slate-900 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <button
                onClick={() => handleApplyResize()}
                className="min-h-[38px] bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
              >
                Resize
              </button>
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                [16, 16],
                [28, 22],
                [48, 48],
                [80, 80],
                [120, 120],
              ].map(([pw, ph]) => (
                <button
                  key={`${pw}x${ph}`}
                  onClick={() => {
                    setResizeW(pw);
                    setResizeH(ph);
                    handleApplyResize(pw, ph);
                  }}
                  className="px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono-num text-slate-200 cursor-pointer"
                >
                  {pw}×{ph}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-400">Anchor</span>
                <select
                  value={resizeAnchor}
                  onChange={(e) => setResizeAnchor(e.target.value as ResizeAnchor)}
                  className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white text-[11px]"
                >
                  <option value="center">Center</option>
                  <option value="top-left">Top-Left</option>
                  <option value="top-right">Top-Right</option>
                  <option value="bottom-left">Bottom-Left</option>
                  <option value="bottom-right">Bottom-Right</option>
                </select>
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-400">New Edge Fill</span>
                <select
                  value={resizeBorderMode}
                  onChange={(e) => setResizeBorderMode(e.target.value as ResizeBorderMode)}
                  className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-white text-[11px]"
                >
                  <option value="keep">Keep Shape (Floor)</option>
                  <option value="walls">Rect Wall Border</option>
                  <option value="void">Void Cutout</option>
                </select>
              </label>
            </div>

            {/* Individual Side Expand / Trim */}
            <div className="space-y-1 pt-1 border-t border-slate-800">
              <span className="text-[10px] text-slate-400 block">Expand or Trim Any Side</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                  <div key={side} className="flex items-center justify-between bg-slate-900 border border-slate-800 px-1.5 py-1">
                    <span className="text-[10px] font-bold uppercase text-slate-300">{side}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleSideShift(side, -4)}
                        className="px-1.5 py-0.5 bg-rose-950/80 text-rose-200 text-[10px] font-bold cursor-pointer"
                      >
                        -4
                      </button>
                      <button
                        onClick={() => handleSideShift(side, -1)}
                        className="px-1.5 py-0.5 bg-slate-800 text-rose-300 text-[10px] font-bold cursor-pointer"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => handleSideShift(side, 1)}
                        className="px-1.5 py-0.5 bg-slate-800 text-emerald-300 text-[10px] font-bold cursor-pointer"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => handleSideShift(side, 4)}
                        className="px-1.5 py-0.5 bg-emerald-950/80 text-emerald-200 text-[10px] font-bold cursor-pointer"
                      >
                        +4
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CUSTOM SHAPE & CORNER CUTTER (MAKE A CIRCLE / REMOVE CORNERS) */}
          <div className="p-2.5 bg-slate-950 border border-amber-500/60 space-y-2.5">
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Custom Shape &amp; Corner Cutter
            </div>

            <button
              onClick={() => handleApplyShape('circle')}
              className="w-full min-h-[40px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Circle className="w-4 h-4" />
              <span>Make Full Circle / Oval Prison</span>
            </button>

            <div className="space-y-1.5 pt-1 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-300 font-semibold">Pick Corners to Cut / Remove</span>
                <span className="text-[10px] text-slate-400">Toggle 1–4 corners</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { key: 'tl', label: 'Top-Left' },
                    { key: 'tr', label: 'Top-Right' },
                    { key: 'bl', label: 'Bottom-Left' },
                    { key: 'br', label: 'Bottom-Right' },
                  ] as const
                ).map((c) => {
                  const active = shapeCorners[c.key];
                  return (
                    <button
                      key={c.key}
                      onClick={() => setShapeCorners((prev) => ({ ...prev, [c.key]: !prev[c.key] }))}
                      className={`min-h-[34px] border text-[11px] font-bold cursor-pointer ${
                        active
                          ? 'bg-sky-500 border-sky-300 text-slate-950'
                          : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      {active ? `✓ Cut ${c.label}` : c.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'round', label: 'Rounded' },
                    { id: 'diagonal', label: 'Diagonal' },
                    { id: 'notch', label: 'L-Notch' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setShapeCutStyle(st.id)}
                    className={`min-h-[32px] border text-[10px] font-bold cursor-pointer ${
                      shapeCutStyle === st.id
                        ? 'bg-amber-500 border-amber-300 text-slate-950'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-400">Corner Cut Depth</span>
                  <span className="font-mono-num text-amber-300">{Math.min(shapeCutSize, maxCornerCut)} tiles</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={maxCornerCut}
                  value={Math.min(shapeCutSize, maxCornerCut)}
                  onChange={(e) => setShapeCutSize(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between text-[11px] cursor-pointer">
                <span className="text-slate-200">Seal Cut Edge with Wall Rim</span>
                <input
                  type="checkbox"
                  checked={shapeWallRim}
                  onChange={(e) => setShapeWallRim(e.target.checked)}
                />
              </label>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  onClick={() => handleApplyShape('corners')}
                  className="min-h-[38px] bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
                >
                  Cut Corners
                </button>
                <button
                  onClick={() => handleApplyShape('restore_rect')}
                  className="min-h-[38px] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold cursor-pointer"
                >
                  Restore Square
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
              Prison Identity &amp; Theme
            </div>
            <label className="block space-y-1">
              <span className="text-slate-400">Prison Name</span>
              <input
                type="text"
                value={map.name}
                onChange={(e) => commitChange((p) => ({ ...p, name: e.target.value }), false)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white font-semibold"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-400">Description</span>
              <textarea
                rows={2}
                value={map.description}
                onChange={(e) => commitChange((p) => ({ ...p, description: e.target.value }), false)}
                className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 text-slate-200"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-slate-400">Category</span>
                <select
                  value={map.category}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, category: e.target.value as MapDefinition['category'] }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-slate-400">Difficulty Tag</span>
                <select
                  value={map.difficulty}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, difficulty: e.target.value as MapDefinition['difficulty'] }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                >
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-slate-400">Visual Theme &amp; Backdrop</span>
              <select
                value={map.theme}
                onChange={(e) => {
                  const theme = e.target.value as MapTheme;
                  const opt = THEME_OPTIONS.find((t) => t.id === theme);
                  commitChange(
                    (p) => ({ ...p, theme, accentColor: opt?.accent ?? p.accentColor }),
                    false
                  );
                }}
                className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
              >
                {THEME_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Motion Speed (Trains/Ships)</span>
                <span className="font-mono-num text-amber-300">{map.environmentSpeed}</span>
              </div>
              <input
                type="range"
                min={0}
                max={240}
                step={10}
                value={map.environmentSpeed}
                onChange={(e) => commitChange((p) => ({ ...p, environmentSpeed: Number(e.target.value) }), false)}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              Player &amp; Security Rules
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-slate-400">Start Cash ($)</span>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={map.customStartMoney ?? 50}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customStartMoney: Math.max(0, Number(e.target.value)) }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Start Hour (0-23)</span>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={map.customStartHour ?? 6}
                  onChange={(e) =>
                    commitChange(
                      (p) => ({ ...p, customStartHour: Math.max(0, Math.min(23, Number(e.target.value))) }),
                      false
                    )
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Start Intellect</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={map.customStartIntellect ?? 15}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customStartIntellect: Number(e.target.value) }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Start Strength</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={map.customStartStrength ?? 15}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customStartStrength: Number(e.target.value) }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Player Max HP</span>
                <input
                  type="number"
                  min={25}
                  max={500}
                  step={5}
                  value={map.customPlayerMaxHp ?? 100}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customPlayerMaxHp: Number(e.target.value) }), false)
                  }
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Guard Speed ({(map.customGuardSpeedMul ?? 1).toFixed(1)}×)</span>
                <input
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.1}
                  value={map.customGuardSpeedMul ?? 1.0}
                  onChange={(e) =>
                    commitChange((p) => ({ ...p, customGuardSpeedMul: Number(e.target.value) }), false)
                  }
                  className="w-full accent-amber-400 mt-2"
                />
              </label>
            </div>

            <label className="flex items-center justify-between p-2 bg-slate-950 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-semibold">Disable Lockdowns</span>
              <input
                type="checkbox"
                checked={!!map.customDisableLockdown}
                onChange={(e) => commitChange((p) => ({ ...p, customDisableLockdown: e.target.checked }), false)}
              />
            </label>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider">
              Daily Schedule Preset
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'standard', label: 'Standard Routine' },
                  { id: 'transport', label: 'Free Roam (No Roll Call)' },
                  { id: 'lockdown', label: 'Heavy Lockdown' },
                  { id: 'relaxed', label: 'Sandbox Free Time' },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    commitChange((p) => ({
                      ...p,
                      schedule: buildSchedulePreset(preset.id, p.spawnTx, p.spawnTy),
                    }));
                    showToast(`Applied ${preset.label}`);
                  }}
                  className="min-h-[38px] px-2 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
                Starting Pocket Items ({startItems.length}/6)
              </span>
              {startItems.length > 0 && (
                <button
                  onClick={() => commitChange((p) => ({ ...p, customStartItems: [] }), false)}
                  className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {startItems.map((itemId, idx) => (
                <button
                  key={`${itemId}-${idx}`}
                  onClick={() =>
                    commitChange(
                      (p) => ({
                        ...p,
                        customStartItems: (p.customStartItems ?? []).filter((_, i) => i !== idx),
                      }),
                      false
                    )
                  }
                  className="px-2 py-1 bg-slate-800 border border-slate-600 text-[11px] text-white flex items-center gap-1 cursor-pointer"
                >
                  <span>{resolveItemDef(itemId, map.customItems)?.name ?? itemId}</span>
                  <X className="w-3 h-3 text-rose-400" />
                </button>
              ))}
            </div>
            {startItems.length < 6 && (
              <div className="flex gap-1.5">
                <select
                  value={lootAddItem}
                  onChange={(e) => setLootAddItem(e.target.value)}
                  className="flex-1 px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                >
                  {allItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    commitChange(
                      (p) => ({
                        ...p,
                        customStartItems: [...(p.customStartItems ?? ['plastic_spoon', 'food_tray', 'energy_drink']), lootAddItem].slice(0, 6),
                      }),
                      false
                    )
                  }
                  className="px-3 bg-amber-500 text-slate-950 font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <label className="block space-y-1">
              <span className="text-slate-400">Escape Objective</span>
              <input
                type="text"
                value={map.escapeObjective}
                onChange={(e) => commitChange((p) => ({ ...p, escapeObjective: e.target.value }), false)}
                className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
              />
            </label>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2.5">
            <div className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>Custom Cutscenes</span>
            </div>
            {(['intro', 'escape'] as const).map((kind) => {
              const clips = kind === 'intro' ? map.customIntroClips : map.customEscapeClips;
              const savedCutscenes = loadSavedCutscenes();
              return (
                <div key={kind} className="p-2.5 bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white uppercase">
                      {kind === 'intro' ? 'Intro Movie' : 'Escape Movie'}
                    </span>
                    <span className="text-[10px] font-mono-num text-amber-300">
                      {clips && clips.length > 0 ? `${clips.length} clips attached` : 'Default / None'}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {onOpenCutsceneEditor && (
                      <button
                        onClick={() => onOpenCutsceneEditor(cloneMap(map), kind)}
                        className="flex-1 min-h-[36px] px-2 bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>{clips?.length ? 'Edit in Studio' : `Create ${kind === 'intro' ? 'Intro' : 'Escape'}`}</span>
                      </button>
                    )}
                    {clips && clips.length > 0 && (
                      <button
                        onClick={() =>
                          commitChange((p) => ({
                            ...p,
                            customIntroClips: kind === 'intro' ? undefined : p.customIntroClips,
                            customEscapeClips: kind === 'escape' ? undefined : p.customEscapeClips,
                          }))
                        }
                        className="px-2.5 min-h-[36px] bg-rose-900/70 hover:bg-rose-700 text-rose-100 font-semibold cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {savedCutscenes.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        const found = savedCutscenes.find((s) => s.id === e.target.value);
                        if (!found) return;
                        const cloned = cloneCutsceneClips(found.clips);
                        commitChange((p) => ({
                          ...p,
                          customIntroClips: kind === 'intro' ? cloned : p.customIntroClips,
                          customEscapeClips: kind === 'escape' ? cloned : p.customEscapeClips,
                        }));
                        showToast(`Attached "${found.title}" as ${kind} cutscene`);
                      }}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 text-slate-200 text-[11px]"
                    >
                      <option value="">Load saved movie from Studio...</option>
                      {savedCutscenes.map((sc) => (
                        <option key={sc.id} value={sc.id}>
                          {sc.title} ({sc.clips.length} clips)
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // SAVES / LOAD / REMIX / TEMPLATES / JSON
    return (
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleSave(false)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Current</span>
          </button>
          <button
            onClick={() => handleSave(true)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save As New</span>
          </button>
        </div>

        {/* Remix Any Official Facility */}
        <div className="p-2.5 bg-slate-950 border border-purple-500/50 space-y-2">
          <div className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider">
            Remix Any Official Prison
          </div>
          <div className="flex gap-1.5">
            <select
              value={remixMapId}
              onChange={(e) => setRemixMapId(e.target.value as MapId)}
              className="flex-1 px-2 py-2 bg-slate-900 border border-slate-700 text-white font-semibold"
            >
              {MAP_ORDER.map((id) => (
                <option key={id} value={id}>
                  {MAPS[id].name} ({MAPS[id].width}×{MAPS[id].height})
                </option>
              ))}
            </select>
            <button
              onClick={handleRemixOfficial}
              className="px-3 bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold cursor-pointer"
            >
              Load
            </button>
          </div>
        </div>

        {/* Saved Local Prisons */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
              Local Saved Prisons ({savedList.length})
            </span>
          </div>
          {savedList.length === 0 ? (
            <div className="p-3 bg-slate-950 border border-slate-800 text-slate-400">
              No saved prisons yet. Click Save Current to store this map locally!
            </div>
          ) : (
            <div className="space-y-2">
              {savedList.map((rec) => {
                const isActive = rec.id === map.customId;
                return (
                  <div
                    key={rec.id}
                    className={`p-2.5 border ${
                      isActive ? 'bg-slate-800/90 border-amber-400' : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-white truncate">{rec.map.name}</span>
                      <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                        {rec.map.width}×{rec.map.height}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mb-2">
                      {rec.map.theme} · {rec.map.npcs.length} NPCs · {rec.map.props.length} props
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        onClick={() => handleLoadPrison(rec)}
                        className="min-h-[36px] bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => onPlaytest(rec.map)}
                        className="min-h-[36px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                      >
                        Play
                      </button>
                      <button
                        onClick={() => {
                          duplicatePrisonInStorage(rec.id);
                          setSavedList(loadSavedPrisons());
                          showToast(`Duplicated "${rec.map.name}"`);
                        }}
                        className="min-h-[36px] bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                      >
                        Copy
                      </button>
                      <button
                        onClick={() => {
                          setSavedList(deletePrisonFromStorage(rec.id));
                          showToast(`Deleted "${rec.map.name}"`);
                        }}
                        className="min-h-[36px] bg-rose-900/70 hover:bg-rose-700 text-rose-200 font-semibold cursor-pointer"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
            Starter Templates
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'classic', label: 'Classic Yard' },
                { id: 'maze', label: 'Puzzle Maze' },
                { id: 'cyber', label: 'Neon Laser' },
                { id: 'transport', label: 'Express Train' },
                { id: 'maze128', label: '128×128 Mega Maze' },
              ] as const
            ).map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleLoadTemplate(tpl.id)}
                className="min-h-[40px] px-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
            Backup &amp; Share JSON
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={handleExportJson}
              className="min-h-[40px] flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export File</span>
            </button>
            <button
              onClick={handleCopyJson}
              className="min-h-[40px] flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy JSON</span>
            </button>
            <label className="min-h-[40px] flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-300 font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import File</span>
              <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
            </label>
            <button
              onClick={() => setShowImportBox((v) => !v)}
              className="min-h-[40px] flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-semibold cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Paste JSON</span>
            </button>
          </div>
          {showImportBox && (
            <div className="space-y-1.5">
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste exported prison JSON here..."
                className="w-full p-2 bg-slate-950 border border-slate-700 text-slate-200 font-mono-num"
              />
              <button
                onClick={handleImportText}
                className="w-full min-h-[38px] bg-amber-500 text-slate-950 font-bold cursor-pointer"
              >
                Import Prison JSON
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderInspectorContent = () => {
    if (selectedVehicle) {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-sky-300 flex items-center gap-1.5">
              <Car className="w-4 h-4" />
              <span>
                {selectedVehicle.label || selectedVehicle.kind} ({selectedVehicle.tx}, {selectedVehicle.ty})
              </span>
            </span>
            <button onClick={() => setSelection(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-slate-400">Vehicle Name</span>
            <input
              type="text"
              value={selectedVehicle.label ?? ''}
              onChange={(e) =>
                commitChange(
                  (p) => ({
                    ...p,
                    vehicles: (p.vehicles ?? []).map((v) =>
                      v.id === selectedVehicle.id ? { ...v, label: e.target.value } : v
                    ),
                  }),
                  false
                )
              }
              className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
            />
          </label>

          <div>
            <span className="text-slate-400 block mb-1">Vehicle Type</span>
            <div className="grid grid-cols-2 gap-1">
              {VEHICLE_PRESETS.map((vk) => (
                <button
                  key={vk.id}
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      vehicles: (p.vehicles ?? []).map((v) =>
                        v.id === selectedVehicle.id ? { ...v, kind: vk.id } : v
                      ),
                    }))
                  }
                  className={`min-h-[34px] px-2 border text-[11px] font-semibold cursor-pointer ${
                    selectedVehicle.kind === vk.id
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {vk.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-slate-400 block mb-1">Paint Color</span>
            <div className="flex flex-wrap gap-1.5">
              {['#38bdf8', '#ef4444', '#facc15', '#10b981', '#a855f7', '#f97316', '#e2e8f0', '#1e293b'].map((col) => (
                <button
                  key={col}
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      vehicles: (p.vehicles ?? []).map((v) =>
                        v.id === selectedVehicle.id ? { ...v, color: col } : v
                      ),
                    }))
                  }
                  className={`w-6 h-6 border cursor-pointer ${
                    selectedVehicle.color === col ? 'border-white scale-110' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="text-slate-400 block mb-1">Facing Direction</span>
            <div className="grid grid-cols-4 gap-1">
              {[
                { label: 'Right', angle: 0 },
                { label: 'Down', angle: Math.PI / 2 },
                { label: 'Left', angle: Math.PI },
                { label: 'Up', angle: -Math.PI / 2 },
              ].map((dir) => (
                <button
                  key={dir.label}
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      vehicles: (p.vehicles ?? []).map((v) =>
                        v.id === selectedVehicle.id ? { ...v, angle: dir.angle } : v
                      ),
                    }))
                  }
                  className={`min-h-[34px] border text-[11px] font-semibold cursor-pointer ${
                    Math.abs((selectedVehicle.angle ?? 0) - dir.angle) < 0.2
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {dir.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 cursor-pointer">
            <span className="text-amber-300 font-semibold">Locked (Key Required)</span>
            <input
              type="checkbox"
              checked={!!selectedVehicle.locked}
              onChange={(e) =>
                commitChange((p) => ({
                  ...p,
                  vehicles: (p.vehicles ?? []).map((v) =>
                    v.id === selectedVehicle.id
                      ? { ...v, locked: e.target.checked, keyColor: e.target.checked ? v.keyColor ?? 'cyan' : undefined }
                      : v
                  ),
                }))
              }
            />
          </label>

          {selectedVehicle.locked && (
            <label className="block space-y-1">
              <span className="text-slate-400">Required Key</span>
              <select
                value={selectedVehicle.keyColor ?? 'cyan'}
                onChange={(e) =>
                  commitChange((p) => ({
                    ...p,
                    vehicles: (p.vehicles ?? []).map((v) =>
                      v.id === selectedVehicle.id ? { ...v, keyColor: e.target.value as KeyColor } : v
                    ),
                  }))
                }
                className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
              >
                <option value="yellow">Yellow Key</option>
                <option value="cyan">Cyan Key</option>
                <option value="green">Green Key</option>
                <option value="red">Red Keycard</option>
                <option value="bone">Bone Key</option>
              </select>
            </label>
          )}

          <button
            onClick={() => {
              commitChange((p) => ({
                ...p,
                vehicles: (p.vehicles ?? []).filter((v) => v.id !== selectedVehicle.id),
              }));
              setSelection(null);
            }}
            className="w-full min-h-[40px] flex items-center justify-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-rose-100 font-bold cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Vehicle</span>
          </button>
        </div>
      );
    }

    if (selectedDoor) {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300">
              Door ({selectedDoor.tx}, {selectedDoor.ty})
            </span>
            <button onClick={() => setSelection(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <div className="text-slate-400 mb-1.5">Lock Type</div>
            <div className="grid grid-cols-2 gap-1.5">
              {DOOR_LOCK_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      doors: p.doors.map((d) => (d.id === selectedDoor.id ? { ...d, lockColor: opt.id } : d)),
                    }))
                  }
                  className={`min-h-[38px] flex items-center gap-2 px-2 border cursor-pointer ${
                    selectedDoor.lockColor === opt.id
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <span className="w-3 h-3" style={{ backgroundColor: opt.color }} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(['h', 'v'] as const).map((ori) => (
              <button
                key={ori}
                onClick={() =>
                  commitChange((p) => ({
                    ...p,
                    doors: p.doors.map((d) => (d.id === selectedDoor.id ? { ...d, orientation: ori } : d)),
                  }))
                }
                className={`min-h-[38px] border font-semibold cursor-pointer ${
                  selectedDoor.orientation === ori
                    ? 'bg-sky-500 border-sky-300 text-slate-950'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                {ori === 'h' ? 'Horizontal' : 'Vertical'}
              </button>
            ))}
          </div>

          <label className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 cursor-pointer">
            <span className="text-rose-300 font-semibold">High-Security Exit Gate</span>
            <input
              type="checkbox"
              checked={!!selectedDoor.isExit}
              onChange={(e) =>
                commitChange((p) => ({
                  ...p,
                  doors: p.doors.map((d) => (d.id === selectedDoor.id ? { ...d, isExit: e.target.checked } : d)),
                }))
              }
            />
          </label>

          <button
            onClick={() => {
              commitChange((p) => ({ ...p, doors: p.doors.filter((d) => d.id !== selectedDoor.id) }));
              setSelection(null);
            }}
            className="w-full min-h-[40px] flex items-center justify-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-rose-100 font-bold cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Door</span>
          </button>
        </div>
      );
    }

    if (selectedProp) {
      const canHaveLoot = selectedProp.type === 'desk' || selectedProp.type === 'crate';
      const lootList = selectedProp.loot ?? [];
      return (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300 capitalize">
              {selectedProp.type.replace('_', ' ')} ({selectedProp.tx}, {selectedProp.ty})
            </span>
            <button onClick={() => setSelection(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-slate-400">Custom Label</span>
            <input
              type="text"
              value={selectedProp.label ?? ''}
              placeholder="Optional prop label..."
              onChange={(e) =>
                commitChange(
                  (p) => ({
                    ...p,
                    props: p.props.map((pr) => (pr.id === selectedProp.id ? { ...pr, label: e.target.value } : pr)),
                  }),
                  false
                )
              }
              className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
            />
          </label>

          {canHaveLoot && (
            <div className="space-y-2 border-t border-slate-800 pt-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-300">Chest / Desk Loot ({lootList.length}/8)</span>
                {lootList.length > 0 && (
                  <button
                    onClick={() =>
                      commitChange((p) => ({
                        ...p,
                        props: p.props.map((pr) => (pr.id === selectedProp.id ? { ...pr, loot: [] } : pr)),
                      }))
                    }
                    className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                  >
                    Empty
                  </button>
                )}
              </div>

              {/* Quick Creative Loot Kits */}
              <div className="flex flex-wrap gap-1">
                {CHEST_LOOT_PACKS.map((pack) => (
                  <button
                    key={pack.label}
                    onClick={() =>
                      commitChange((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, loot: [...pack.items] } : pr
                        ),
                      }))
                    }
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-semibold text-sky-300 cursor-pointer"
                  >
                    {pack.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                {lootList.length === 0 ? (
                  <span className="text-slate-500 block py-1">Empty chest — add items below!</span>
                ) : (
                  lootList.map((itemId, idx) => {
                    const def = resolveItemDef(itemId, map.customItems);
                    return (
                      <div
                        key={`${itemId}-${idx}`}
                        className="flex items-center justify-between px-2 py-1 bg-slate-950 border border-slate-800"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ItemIcon itemId={itemId} size={18} customItems={map.customItems} />
                          <span className="truncate text-white">{def?.name ?? itemId}</span>
                        </div>
                        <button
                          onClick={() =>
                            commitChange((p) => ({
                              ...p,
                              props: p.props.map((pr) =>
                                pr.id === selectedProp.id
                                  ? { ...pr, loot: (pr.loot ?? []).filter((_, i) => i !== idx) }
                                  : pr
                              ),
                            }))
                          }
                          className="p-1 text-rose-400 hover:text-rose-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {lootList.length < 8 && (
                <div className="flex gap-1.5">
                  <select
                    value={lootAddItem}
                    onChange={(e) => setLootAddItem(e.target.value)}
                    className="flex-1 px-2 py-2 bg-slate-950 border border-slate-700 text-white"
                  >
                    {allItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      commitChange((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, loot: [...(pr.loot ?? []), lootAddItem].slice(0, 8) } : pr
                        ),
                      }))
                    }
                    className="px-3 bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          )}

          {selectedProp.type === 'secret_note' && (
            <div className="space-y-2 border-t border-slate-800 pt-2">
              <span className="font-semibold text-amber-300 block">Secret Note Text</span>
              <input
                type="text"
                value={selectedProp.customNoteTitle ?? ''}
                placeholder="Note Title..."
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, customNoteTitle: e.target.value } : pr
                      ),
                    }),
                    false
                  )
                }
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 text-white"
              />
              <textarea
                rows={3}
                value={selectedProp.customNoteContent ?? ''}
                placeholder="Write a secret clue or lore..."
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, customNoteContent: e.target.value } : pr
                      ),
                    }),
                    false
                  )
                }
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 text-slate-200"
              />
              <input
                type="text"
                value={selectedProp.customNoteHint ?? ''}
                placeholder="Hint..."
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, customNoteHint: e.target.value } : pr
                      ),
                    }),
                    false
                  )
                }
                className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 text-sky-300"
              />
            </div>
          )}

          {selectedProp.type === 'vent' && (
            <div className="space-y-2 border-t border-slate-800 pt-2">
              <div className="text-sky-300 font-semibold">
                Vent Link Target:{' '}
                {selectedProp.ventTargetTx !== undefined
                  ? `(${selectedProp.ventTargetTx}, ${selectedProp.ventTargetTy})`
                  : 'Unlinked'}
              </div>
              <button
                onClick={() => {
                  setPickingVentForId(pickingVentForId === selectedProp.id ? null : selectedProp.id);
                  setTouchActionPan(false);
                  setMobileSheetOpen(false);
                  showToast('Tap destination tile on map to link vent');
                }}
                className={`w-full min-h-[40px] flex items-center justify-center gap-1.5 font-bold cursor-pointer ${
                  pickingVentForId === selectedProp.id
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                <Link2 className="w-4 h-4" />
                <span>{pickingVentForId === selectedProp.id ? 'Tap Map Destination...' : 'Pick Target on Map'}</span>
              </button>
            </div>
          )}

          {selectedProp.type === 'camera' && (
            <div className="space-y-2 border-t border-slate-800 pt-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Sweep Angle</span>
                <span className="font-mono-num text-rose-300">
                  {Math.round(((selectedProp.cameraAngle ?? 0) * 180) / Math.PI)}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={6.28}
                step={0.15}
                value={selectedProp.cameraAngle ?? 1.57}
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, cameraAngle: Number(e.target.value) } : pr
                      ),
                    }),
                    false
                  )
                }
                className="w-full accent-rose-400"
              />
            </div>
          )}

          <button
            onClick={() => {
              commitChange((p) => ({ ...p, props: p.props.filter((pr) => pr.id !== selectedProp.id) }));
              setSelection(null);
            }}
            className="w-full min-h-[40px] flex items-center justify-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-rose-100 font-bold cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Prop</span>
          </button>
        </div>
      );
    }

    if (selectedNpc) {
      return (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300 truncate">{selectedNpc.name}</span>
            <button onClick={() => setSelection(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-slate-400">Character Name</span>
            <input
              type="text"
              value={selectedNpc.name}
              onChange={(e) =>
                commitChange(
                  (p) => ({
                    ...p,
                    npcs: p.npcs.map((n) => (n.id === selectedNpc.id ? { ...n, name: e.target.value } : n)),
                  }),
                  false
                )
              }
              className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
            />
          </label>

          <div>
            <span className="text-slate-400 block mb-1">Outfit Color</span>
            <div className="flex flex-wrap gap-1.5">
              {NPC_COLOR_SWATCHES.map((col) => (
                <button
                  key={col}
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      npcs: p.npcs.map((n) => (n.id === selectedNpc.id ? { ...n, shirtColor: col } : n)),
                    }))
                  }
                  className={`w-6 h-6 border cursor-pointer ${
                    selectedNpc.shirtColor === col ? 'border-white scale-110' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-slate-400">Max HP</span>
              <input
                type="number"
                min={20}
                max={999}
                value={selectedNpc.maxHp}
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      npcs: p.npcs.map((n) =>
                        n.id === selectedNpc.id
                          ? { ...n, maxHp: Number(e.target.value), hp: Number(e.target.value) }
                          : n
                      ),
                    }),
                    false
                  )
                }
                className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Speed</span>
              <input
                type="number"
                min={30}
                max={240}
                value={selectedNpc.speed}
                onChange={(e) =>
                  commitChange(
                    (p) => ({
                      ...p,
                      npcs: p.npcs.map((n) => (n.id === selectedNpc.id ? { ...n, speed: Number(e.target.value) } : n)),
                    }),
                    false
                  )
                }
                className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white font-mono-num"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-slate-400">Key Dropped on KO</span>
            <select
              value={selectedNpc.dropKey ?? ''}
              onChange={(e) =>
                commitChange((p) => ({
                  ...p,
                  npcs: p.npcs.map((n) =>
                    n.id === selectedNpc.id
                      ? { ...n, dropKey: (e.target.value || undefined) as KeyColor | undefined }
                      : n
                  ),
                }))
              }
              className="w-full px-2 py-2 bg-slate-950 border border-slate-700 text-white"
            >
              <option value="">None</option>
              <option value="yellow">Yellow Key</option>
              <option value="cyan">Cyan Key</option>
              <option value="green">Green Key</option>
              <option value="red">Red Security Keycard</option>
              <option value="bone">Master Bone Key</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-slate-400">Dialogue Line</span>
            <input
              type="text"
              value={selectedNpc.speech ?? ''}
              onChange={(e) =>
                commitChange(
                  (p) => ({
                    ...p,
                    npcs: p.npcs.map((n) => (n.id === selectedNpc.id ? { ...n, speech: e.target.value } : n)),
                  }),
                  false
                )
              }
              className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 text-white"
            />
          </label>

          <div className="border-t border-slate-800 pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sky-300">Patrol Route ({selectedNpc.waypoints.length} pts)</span>
              {selectedNpc.waypoints.length > 1 && (
                <button
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      npcs: p.npcs.map((n) =>
                        n.id === selectedNpc.id ? { ...n, waypoints: n.waypoints.slice(0, 1) } : n
                      ),
                    }))
                  }
                  className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                >
                  Reset Path
                </button>
              )}
            </div>
            <button
              onClick={() => {
                setPaintingWaypointsForId(paintingWaypointsForId === selectedNpc.id ? null : selectedNpc.id);
                setTouchActionPan(false);
                setMobileSheetOpen(false);
                showToast('Tap tiles on map to add patrol waypoints');
              }}
              className={`w-full min-h-[40px] font-bold cursor-pointer ${
                paintingWaypointsForId === selectedNpc.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              {paintingWaypointsForId === selectedNpc.id ? 'Finish Waypoints' : 'Paint Patrol Waypoints'}
            </button>
          </div>

          {selectedNpc.role === 'trader' && (
            <div className="border-t border-slate-800 pt-2 space-y-2">
              <span className="font-semibold text-emerald-300 block">Trader Inventory</span>
              <div className="space-y-1">
                {(selectedNpc.tradeOffers ?? []).map((offer, idx) => (
                  <div
                    key={`${offer.giveId}-${idx}`}
                    className="flex items-center justify-between px-2 py-1 bg-slate-950 border border-slate-800"
                  >
                    <span>
                      {resolveItemDef(offer.giveId, map.customItems)?.name ?? offer.giveId} ·{' '}
                      <b className="text-emerald-300">${offer.cost}</b>
                    </span>
                    <button
                      onClick={() =>
                        commitChange((p) => ({
                          ...p,
                          npcs: p.npcs.map((n) =>
                            n.id === selectedNpc.id
                              ? { ...n, tradeOffers: (n.tradeOffers ?? []).filter((_, i) => i !== idx) }
                              : n
                          ),
                        }))
                      }
                      className="text-rose-400 p-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-1">
                <select
                  value={tradeAddItem}
                  onChange={(e) => setTradeAddItem(e.target.value)}
                  className="flex-1 px-1.5 py-1.5 bg-slate-950 border border-slate-700 text-white"
                >
                  {allItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={tradeAddCost}
                  onChange={(e) => setTradeAddCost(Number(e.target.value))}
                  className="w-14 px-1.5 py-1.5 bg-slate-950 border border-slate-700 text-white font-mono-num"
                />
                <button
                  onClick={() =>
                    commitChange((p) => ({
                      ...p,
                      npcs: p.npcs.map((n) =>
                        n.id === selectedNpc.id
                          ? {
                              ...n,
                              tradeOffers: [...(n.tradeOffers ?? []), { giveId: tradeAddItem, cost: tradeAddCost }],
                            }
                          : n
                      ),
                    }))
                  }
                  className="px-2.5 bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => {
              commitChange((p) => ({ ...p, npcs: p.npcs.filter((n) => n.id !== selectedNpc.id) }));
              setPaintingWaypointsForId(null);
              setSelection(null);
            }}
            className="w-full min-h-[40px] flex items-center justify-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-rose-100 font-bold cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete {selectedNpc.name}</span>
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-3 text-xs">
        <div className="border-b border-slate-800 pb-2">
          <div className="font-bold text-white">{map.name}</div>
          <div className="text-slate-400 font-mono-num">
            {map.width}×{map.height} tiles · {map.doors.length} doors · {map.props.length} props · {map.npcs.length} NPCs
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Playability Check
          </div>
          {validationIssues.length === 0 ? (
            <div className="p-2.5 bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>Ready to playtest! Spawn and Escape Zones are valid.</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {validationIssues.map((issue, i) => (
                <div
                  key={i}
                  className={`p-2 border text-[11px] flex items-start gap-2 ${
                    issue.level === 'error'
                      ? 'bg-rose-950/70 border-rose-500/70 text-rose-200'
                      : 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{issue.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 pt-2.5 text-[11px] text-slate-400 space-y-1">
          <div className="font-semibold text-slate-300">Creative Tips</div>
          <div>• Use Edit tool or click any Chest/NPC in the lists to customize loot, delete inmates, or draw patrol routes.</div>
          <div>• Open the Craft tab to invent brand new items with special powers and custom crafting recipes.</div>
          <div>• Open Saves to remix any official facility (like Center Perks or Cage of Hell)!</div>
        </div>
      </div>
    );
  };

  const TABS = [
    { id: 'build', label: 'Build', icon: Layers },
    { id: 'objects', label: 'Props', icon: Sparkles },
    { id: 'npcs', label: 'NPCs', icon: Users },
    { id: 'craft', label: 'Craft', icon: Hammer },
    { id: 'rules', label: 'Rules', icon: Sliders },
    { id: 'saves', label: 'Saves', icon: FolderOpen },
  ] as const;

  return (
    <div className="h-dvh w-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col select-none">
      {/* TOP BAR */}
      <header className="h-12 shrink-0 bg-slate-900 border-b border-slate-800 px-2 sm:px-3 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            onClick={onExitToMenu}
            className="min-h-[38px] min-w-[38px] px-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
            title="Back to Main Menu"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('rules');
              setMobileSheetOpen(true);
            }}
            className="min-w-0 text-left px-2 py-1 hover:bg-slate-800 cursor-pointer"
          >
            <div className="font-pixel text-xs sm:text-sm text-white truncate">{map.name}</div>
            <div className="text-[10px] text-slate-400 font-mono-num truncate">
              {map.width}×{map.height} · {map.theme}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className={`min-h-[38px] min-w-[38px] px-2 border flex items-center justify-center cursor-pointer ${
              undoStack.length > 0
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className={`min-h-[38px] min-w-[38px] px-2 border flex items-center justify-center cursor-pointer ${
              redoStack.length > 0
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleSave(false)}
            className="min-h-[38px] px-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            onClick={handleLaunchPlaytest}
            className="min-h-[38px] px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-pixel text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Playtest</span>
          </button>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <div className="flex-1 flex min-h-0 relative">
        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden lg:flex lg:w-80 flex-col bg-slate-900 border-r border-slate-800 shrink-0">
          <div className="grid grid-cols-6 border-b border-slate-800 bg-slate-950">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold border-b-2 cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-amber-400 text-amber-300 bg-slate-900'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex-1 overflow-y-auto p-3">{renderPanelContent()}</div>
        </aside>

        {/* CENTER LIVE CANVAS */}
        <div ref={containerRef} className="flex-1 relative overflow-hidden bg-slate-950">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onContextMenu={(e) => e.preventDefault()}
            className="w-full h-full block touch-none cursor-crosshair"
          />

          {(pickingVentForId || paintingWaypointsForId) && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-slate-900/95 border-2 border-sky-400 px-3 py-2 flex items-center gap-3 shadow-lg max-w-[92%]">
              <span className="text-xs font-bold text-sky-200 truncate">
                {pickingVentForId
                  ? 'Tap any tile on the map to link this Vent destination'
                  : 'Tap tiles on the map to add Patrol Waypoints'}
              </span>
              <button
                onClick={() => {
                  setPickingVentForId(null);
                  setPaintingWaypointsForId(null);
                }}
                className="px-2.5 py-1 bg-amber-500 text-slate-950 text-xs font-bold shrink-0 cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

          {toast && (
            <div className="absolute top-3 right-3 z-20 bg-slate-900/95 border border-amber-400 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg pointer-events-none">
              {toast}
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 pointer-events-none bg-slate-950/85 border border-slate-800 px-2.5 py-1 text-[11px] font-mono-num text-slate-300">
            {hoverTile ? `(${hoverTile.tx}, ${hoverTile.ty})` : `${map.width}×${map.height}`} ·{' '}
            {touchActionPan
              ? 'PAN'
              : placeMode === 'tile'
              ? `${selectedTile.replace(/^(wall_|floor_|dirt_)/, '').toUpperCase()} (${tool.toUpperCase()})`
              : placeMode === 'vehicle'
              ? `CAR:${selectedVehicleKind.toUpperCase()}`
              : `${placeMode.toUpperCase()} (${tool.toUpperCase()})`}{' '}
            · {zoomUi}%
          </div>

          {/* ZOOM & GRID CONTROLS (top-right on mobile so they never overlap quick dock, bottom-right on desktop) */}
          <div className="absolute top-2.5 right-2.5 lg:top-auto lg:bottom-3 lg:right-3 flex items-center gap-1.5 z-10">
            <button
              onClick={() => setTouchActionPan((v) => !v)}
              className={`hidden lg:flex min-h-[44px] px-3 border items-center gap-1.5 text-xs font-bold cursor-pointer shadow-lg ${
                touchActionPan
                  ? 'bg-sky-500 border-sky-300 text-slate-950'
                  : 'bg-slate-900/95 border-slate-700 text-slate-200'
              }`}
              title="Toggle Paint vs Pan Drag"
            >
              {touchActionPan ? <Hand className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
              <span>{touchActionPan ? 'Pan' : 'Paint'}</span>
            </button>
            <button
              onClick={() => setShowGrid((g) => !g)}
              className={`min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] border flex items-center justify-center cursor-pointer shadow-lg ${
                showGrid
                  ? 'bg-slate-800 border-amber-400/70 text-amber-300'
                  : 'bg-slate-900/95 border-slate-700 text-slate-400'
              }`}
              title="Toggle Grid (G)"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const z = Math.min(2.6, camRef.current.zoom * 1.2);
                camRef.current.zoom = z;
                setZoomUi(Math.round(z * 100));
              }}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] bg-slate-900/95 border border-slate-700 text-white flex items-center justify-center cursor-pointer shadow-lg"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const z = Math.max(0.08, camRef.current.zoom * 0.82);
                camRef.current.zoom = z;
                setZoomUi(Math.round(z * 100));
              }}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] bg-slate-900/95 border border-slate-700 text-white flex items-center justify-center cursor-pointer shadow-lg"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => centerCamera(map)}
              className="min-h-[40px] min-w-[40px] lg:min-h-[44px] lg:min-w-[44px] bg-slate-900/95 border border-slate-700 text-white flex items-center justify-center cursor-pointer shadow-lg"
              title="Fit Map to Screen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* MOBILE FLOATING QUICK DOCK (1-tap tools right on the canvas) */}
          {!mobileSheetOpen && (
            <div className="lg:hidden absolute bottom-2 inset-x-2 z-10 flex items-center justify-between gap-1 bg-slate-950/92 border border-slate-700/90 p-1 shadow-xl">
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  onClick={() => {
                    setTool('pencil');
                    setTouchActionPan(false);
                  }}
                  className={`min-h-[44px] px-2.5 flex items-center gap-1 text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                    !touchActionPan && tool === 'pencil'
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>1×1</span>
                </button>
                <button
                  onClick={() => {
                    setPlaceMode('tile');
                    setTool('brush');
                    setTouchActionPan(false);
                  }}
                  className={`min-h-[44px] px-2.5 flex items-center gap-1 text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                    !touchActionPan && tool === 'brush'
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  <Paintbrush className="w-3.5 h-3.5" />
                  <span>3×3</span>
                </button>
                <button
                  onClick={() => {
                    setTool('erase');
                    setTouchActionPan(false);
                  }}
                  className={`min-h-[44px] px-2.5 flex items-center gap-1 text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                    !touchActionPan && tool === 'erase'
                      ? 'bg-rose-500 border-rose-300 text-white'
                      : 'bg-slate-900 border-slate-700 text-rose-300'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Erase</span>
                </button>
                <button
                  onClick={() => {
                    setTool('inspect');
                    setTouchActionPan(false);
                  }}
                  className={`min-h-[44px] px-2.5 flex items-center gap-1 text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                    !touchActionPan && tool === 'inspect'
                      ? 'bg-amber-500 border-amber-300 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-amber-300'
                  }`}
                >
                  <MousePointerClick className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setTouchActionPan((v) => !v)}
                  className={`min-h-[44px] px-2.5 flex items-center gap-1 text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                    touchActionPan
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-sky-300'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{touchActionPan ? 'Pan On' : 'Pan'}</span>
                </button>
              </div>
              <button
                onClick={() => {
                  setSelection(null);
                  setMobileSheetOpen(true);
                }}
                className="min-h-[44px] px-2.5 bg-slate-800 border border-amber-400/70 text-amber-300 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Palette
              </button>
            </div>
          )}
        </div>

        {/* DESKTOP RIGHT INSPECTOR SIDEBAR */}
        <aside className="hidden xl:flex xl:w-76 flex-col bg-slate-900 border-l border-slate-800 shrink-0">
          <div className="px-3 py-2.5 border-b border-slate-800 bg-slate-950 flex items-center gap-2 text-xs font-bold text-slate-200">
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>Inspector &amp; Health</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3">{renderInspectorContent()}</div>
        </aside>

        {/* MOBILE / TABLET SLIDE-UP SHEET */}
        {mobileSheetOpen && (
          <div className="lg:hidden absolute inset-x-0 bottom-0 z-30 bg-slate-900 border-t-2 border-amber-400 max-h-[60dvh] flex flex-col shadow-[0_-12px_32px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-slate-950 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-amber-300 uppercase truncate">
                  {selection ? 'Edit Selected Object' : `${activeTab} Palette`}
                </span>
                {selection && (
                  <button
                    onClick={() => setSelection(null)}
                    className="text-[11px] text-sky-400 underline shrink-0 cursor-pointer"
                  >
                    Palette
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setPinMobileSheet((v) => !v)}
                  className={`min-h-[36px] px-2 text-[11px] font-bold border cursor-pointer ${
                    pinMobileSheet
                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                  title="Keep sheet open after tapping an item"
                >
                  {pinMobileSheet ? 'Pinned' : 'Auto-Hide'}
                </button>
                <button
                  onClick={() => {
                    setTouchActionPan(false);
                    setMobileSheetOpen(false);
                  }}
                  className="min-h-[36px] px-3 bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Draw
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {selection ? renderInspectorContent() : renderPanelContent()}
            </div>
          </div>
        )}
      </div>

      {/* MOBILE / TABLET BOTTOM THUMB BAR */}
      <nav className="lg:hidden h-14 shrink-0 bg-slate-900 border-t border-slate-800 grid grid-cols-6 z-20">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id && mobileSheetOpen && !selection;
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (activeTab === tab.id && mobileSheetOpen && !selection) {
                  setMobileSheetOpen(false);
                } else {
                  setSelection(null);
                  setActiveTab(tab.id);
                  setMobileSheetOpen(true);
                }
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* VALIDATION WARNING MODAL */}
      {showValidationModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border-2 border-amber-400 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-pixel text-sm text-amber-300">FIX PRISON ISSUES</h3>
              <button
                onClick={() => setShowValidationModal(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {validationIssues.map((iss, i) => (
                <div
                  key={i}
                  className={`p-2.5 border text-xs ${
                    iss.level === 'error'
                      ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                      : 'bg-amber-950/60 border-amber-500 text-amber-200'
                  }`}
                >
                  {iss.message}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowValidationModal(false)}
                className="flex-1 min-h-[42px] bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Fix in Editor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
