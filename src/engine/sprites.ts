import { DoorData, MapTheme, PropData, TileType, VehicleEntity, VehicleKind } from '../types/game';

export const TILE_SIZE = 48;

const KEY_COLORS: Record<string, string> = {
  none: '#94a3b8',
  staff: '#38bdf8',
  yellow: '#facc15',
  cyan: '#22d3ee',
  green: '#4ade80',
  red: '#f43f5e',
  bone: '#f8fafc',
};

export function isWallTile(t: TileType): boolean {
  return (
    t === 'wall_brick' ||
    t === 'wall_stone' ||
    t === 'wall_metal' ||
    t === 'wall_wood' ||
    t === 'wall_fence' ||
    t === 'wall_bars' ||
    t === 'wall_bone' ||
    t === 'wall_skull' ||
    t === 'wall_sandstone' ||
    t === 'wall_ice' ||
    t === 'wall_obsidian' ||
    t === 'wall_laser' ||
    t === 'wall_gothic' ||
    t === 'wall_neon' ||
    t === 'wall_bamboo' ||
    t === 'wall_gold' ||
    t === 'wall_marble' ||
    t === 'wall_bio' ||
    t === 'wall_hellstone' ||
    t === 'wall_sewer' ||
    t === 'wall_chrono' ||
    t === 'void'
  );
}

/**
 * Draws a single floor tile (used by bakeFloorCanvas and direct culled rendering for huge maps).
 */
export function drawFloorTile(
  ctx: CanvasRenderingContext2D,
  tiles: TileType[][],
  tx: number,
  ty: number,
  theme: MapTheme
): void {
  const t = tiles[ty]?.[tx];
  if (!t || t === 'void') return;
  const px = tx * TILE_SIZE;
  const py = ty * TILE_SIZE;
  const checker = (tx + ty) % 2 === 0;

  if (
    t === 'floor_water' ||
    t === 'floor_sky' ||
    t === 'floor_abyss' ||
    t === 'floor_starfield' ||
    t === 'floor_lava' ||
    t === 'floor_void_storm' ||
    t === 'floor_skyline' ||
    t === 'floor_nebula' ||
    t === 'floor_magma_rift' ||
    t === 'floor_sludge' ||
    t === 'floor_chrono' ||
    (t === 'floor_road' && theme === 'bus') ||
    (t === 'floor_sand' && theme === 'train')
  ) {
    if (
      theme === 'train' ||
      theme === 'bullet_train' ||
      theme === 'boat' ||
      theme === 'cargo_ship' ||
      theme === 'bus' ||
      theme === 'airship' ||
      theme === 'armored_copter' ||
      theme === 'submarine' ||
      theme === 'space' ||
      theme === 'volcano' ||
      theme === 'snow' ||
      theme === 'haunted' ||
      theme === 'cyber' ||
      theme === 'jungle' ||
      theme === 'casino' ||
      theme === 'museum' ||
      theme === 'moonbase' ||
      theme === 'inferno' ||
      theme === 'sewer' ||
      theme === 'timevault' ||
      theme === 'abyss' ||
      theme === 'oblivion' ||
      theme === 'purgatory' ||
      theme === 'cage_of_hell' ||
      theme === 'labyrinth_128'
    ) {
      return;
    }
    ctx.fillStyle = '#060912';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    return;
  }

  if (t === 'floor_road') {
    ctx.fillStyle = checker ? '#334155' : '#2e3b4e';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 2);
    // Suburban / highway dashed markings
    const nUp = tiles[ty - 1]?.[tx] === 'floor_road';
    const nDown = tiles[ty + 1]?.[tx] === 'floor_road';
    const nLeft = tiles[ty]?.[tx - 1] === 'floor_road';
    const nRight = tiles[ty]?.[tx + 1] === 'floor_road';
    ctx.fillStyle = '#facc15';
    if ((nLeft || nRight) && !nUp && !nDown) {
      if (tx % 2 === 0) ctx.fillRect(px + 10, py + TILE_SIZE / 2 - 2, 24, 4);
    } else if ((nUp || nDown) && !nLeft && !nRight) {
      if (ty % 2 === 0) ctx.fillRect(px + TILE_SIZE / 2 - 2, py + 10, 4, 24);
    } else {
      // Crosswalk / intersection center marker
      ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
      ctx.fillRect(px + TILE_SIZE / 2 - 3, py + TILE_SIZE / 2 - 3, 6, 6);
    }
  } else if (t === 'floor_sand') {
        ctx.fillStyle = checker ? '#d9a45b' : '#cf9950';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#e5b873';
        if ((tx * 5 + ty * 9) % 4 === 0) {
          ctx.fillRect(px + 8, py + 16, 18, 3);
        }
      } else if (t === 'floor_sandstone') {
        ctx.fillStyle = checker ? '#c89b54' : '#be914a';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#a37735';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
        ctx.fillStyle = '#e0b872';
        ctx.fillRect(px + 14, py + 14, 20, 20);
        ctx.fillStyle = '#b48640';
        ctx.fillRect(px + 18, py + 18, 12, 12);
      } else if (t === 'floor_snow') {
        ctx.fillStyle = checker ? '#e2eef8' : '#d5e6f5';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#ffffff';
        if ((tx * 3 + ty * 7) % 3 === 0) {
          ctx.fillRect(px + 10, py + 14, 14, 4);
        }
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(px + 28, py + 32, 6, 3);
      } else if (t === 'floor_ice') {
        ctx.fillStyle = checker ? '#7dd3fc' : '#67c8f7';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(px + 6, py + 8, 18, 3);
        ctx.fillRect(px + 18, py + 28, 16, 3);
      } else if (t === 'floor_space') {
        ctx.fillStyle = checker ? '#232946' : '#1e243e';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#313a61';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 2);
        ctx.fillRect(px + 2, py + 2, 2, TILE_SIZE - 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 6, py + 6, 2, 2);
        ctx.fillRect(px + TILE_SIZE - 8, py + TILE_SIZE - 8, 2, 2);
      } else if (t === 'floor_grass') {
        ctx.fillStyle = checker ? '#2d6e40' : '#286339';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#3b8b52';
        if ((tx * 7 + ty * 13) % 4 === 0) {
          ctx.fillRect(px + 8, py + 12, 3, 7);
          ctx.fillRect(px + 13, py + 15, 3, 4);
        }
        if ((tx * 11 + ty * 3) % 5 === 0) {
          ctx.fillRect(px + 30, py + 30, 3, 7);
          ctx.fillRect(px + 35, py + 33, 3, 4);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(px + 32, py + 28, 2, 2);
        }
      } else if (t === 'floor_yard') {
        ctx.fillStyle = checker ? '#6e7685' : '#666e7d';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#7e8796';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
      } else if (t === 'floor_cell') {
        ctx.fillStyle = checker ? '#9aa3b2' : '#9099a8';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#7b8594';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 6, 2);
      } else if (t === 'floor_wood') {
        ctx.fillStyle = checker ? '#8c5a2b' : '#7f5025';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#5c3818';
        ctx.fillRect(px, py + 15, TILE_SIZE, 2);
        ctx.fillRect(px, py + 31, TILE_SIZE, 2);
        ctx.fillRect(px, py + 46, TILE_SIZE, 2);
        ctx.fillStyle = '#3b210b';
        ctx.fillRect(px + 6, py + 6, 2, 2);
        ctx.fillRect(px + 38, py + 22, 2, 2);
      } else if (t === 'floor_metal') {
        ctx.fillStyle = checker ? '#475569' : '#3f4d60';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#59697f';
        ctx.fillRect(px + 10, py + 10, 8, 3);
        ctx.fillRect(px + 28, py + 32, 8, 3);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(px + 4, py + 4, 3, 3);
        ctx.fillRect(px + TILE_SIZE - 7, py + 4, 3, 3);
        ctx.fillRect(px + 4, py + TILE_SIZE - 7, 3, 3);
        ctx.fillRect(px + TILE_SIZE - 7, py + TILE_SIZE - 7, 3, 3);
      } else if (t === 'floor_carpet') {
        ctx.fillStyle = checker ? '#881d1d' : '#7b1818';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#a32424';
        ctx.fillRect(px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
        ctx.fillStyle = '#b93131';
        ctx.fillRect(px + 12, py + 12, TILE_SIZE - 24, TILE_SIZE - 24);
      } else if (t === 'floor_bone') {
        ctx.fillStyle = checker ? '#1d2436' : '#181e2e';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#28324a';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = '#3b4866';
        ctx.fillRect(px + 11, py + 21, 26, 6);
        ctx.fillRect(px + 8, py + 18, 5, 12);
        ctx.fillRect(px + 35, py + 18, 5, 12);
      } else if (t === 'floor_soul') {
        ctx.fillStyle = checker ? '#152554' : '#111f48';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#1e40af';
        ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, 2);
        ctx.fillRect(px + 4, py + TILE_SIZE - 6, TILE_SIZE - 8, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 21, py + 21, 6, 6);
      } else if (t === 'floor_marble') {
        ctx.fillStyle = checker ? '#e2e8f0' : '#cbd5e1';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 6, py + 6, 12, 3);
      } else if (t === 'floor_neon') {
        ctx.fillStyle = checker ? '#0f172a' : '#131d36';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(px + 22, py + 22, 4, 4);
      } else if (t === 'floor_alien') {
        ctx.fillStyle = checker ? '#1b1138' : '#160d2e';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#3b0764';
        ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(px + 10, py + 12, 5, 5);
        ctx.fillRect(px + 30, py + 28, 4, 4);
      } else if (t === 'floor_jungle') {
        ctx.fillStyle = checker ? '#285e2a' : '#215223';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#4ade80';
        if ((tx * 5 + ty * 3) % 3 === 0) {
          ctx.fillRect(px + 9, py + 14, 6, 3);
          ctx.fillRect(px + 28, py + 32, 6, 3);
        }
        ctx.fillStyle = '#14532d';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
      } else if (t === 'floor_brimstone') {
        ctx.fillStyle = checker ? '#231214' : '#1b0d0f';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#361a1d';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
        if ((tx * 7 + ty * 11) % 5 === 0) {
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(px + 12, py + 18, 14, 2);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(px + 18, py + 18, 4, 2);
        }
      } else {
        ctx.fillStyle = checker ? '#7c8696' : '#747e8e';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
      }

  // 2.5D Wall-to-floor ambient occlusion shadow when tile above is a wall
  if (ty > 0 && isWallTile(tiles[ty - 1][tx]) && tiles[ty - 1][tx] !== 'void') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(px, py, TILE_SIZE, 10);
  }
}

/**
 * Renders the static floor layer onto an offscreen canvas once per map load for 60fps speed.
 * Returns null if the map is too huge for a safe single offscreen canvas so renderers use direct culled drawing.
 */
export function bakeFloorCanvas(tiles: TileType[][], theme: MapTheme): HTMLCanvasElement | null {
  const h = tiles.length;
  const w = tiles[0]?.length ?? 0;
  const pw = w * TILE_SIZE;
  const ph = h * TILE_SIZE;
  if (pw <= 0 || ph <= 0 || pw > 4096 || ph > 4096 || pw * ph > 16_000_000) {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = pw;
  canvas.height = ph;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;

  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      drawFloorTile(ctx, tiles, tx, ty, theme);
    }
  }
  return canvas;
}

/**
 * Animated exterior background for Train, Boat, Bus, Airship, Submarine, Space, Volcano, Snow, Pyramid, Sancell
 */
export function drawAnimatedEnvironment(
  ctx: CanvasRenderingContext2D,
  theme: MapTheme,
  _camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  time: number,
  envOffset: number
) {
  if (theme === 'train' || theme === 'bullet_train') {
    ctx.fillStyle = '#bf8048';
    ctx.fillRect(0, 0, viewW, viewH);
    const stripe = 160;
    const shift = Math.floor(envOffset % stripe);
    ctx.fillStyle = '#a36835';
    for (let x = -shift - stripe; x < viewW + stripe; x += stripe) {
      ctx.fillRect(x, 28, 44, 14);
      ctx.fillRect(x + 80, viewH - 64, 58, 18);
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(x + 25, 42, 10, 14);
      ctx.fillStyle = '#a36835';
    }
    ctx.fillStyle = '#5c4033';
    const tieStep = 36;
    const tieShift = Math.floor(envOffset % tieStep);
    for (let x = -tieShift - tieStep; x < viewW + tieStep; x += tieStep) {
      ctx.fillRect(x, 0, 12, viewH);
    }
    ctx.fillStyle = '#94a3b8';
    const trackTop = 2.2 * TILE_SIZE - camY;
    const trackBot = 6.7 * TILE_SIZE - camY;
    ctx.fillRect(0, trackTop, viewW, 6);
    ctx.fillRect(0, trackBot, viewW, 6);
  } else if (theme === 'boat' || theme === 'cargo_ship') {
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, viewW, viewH);
    const waveStep = 96;
    const shift = Math.floor(envOffset % waveStep);
    ctx.fillStyle = '#0284c7';
    for (let y = 0; y < viewH; y += 64) {
      const rowOffset = ((y / 64) % 2) * 48;
      for (let x = -shift - waveStep + rowOffset; x < viewW + waveStep; x += waveStep) {
        const bob = Math.sin(time * 2.5 + x * 0.02 + y * 0.03) * 4;
        ctx.fillRect(x, y + bob, 36, 5);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(x + 6, y + bob, 14, 2);
        ctx.fillStyle = '#0284c7';
      }
    }
  } else if (theme === 'airship' || theme === 'armored_copter') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, viewH * 0.6, viewW, viewH * 0.4);
    const cloudStep = 220;
    const shift = Math.floor(envOffset % cloudStep);
    for (let y = 30; y < viewH; y += 110) {
      const rowOffset = ((y / 110) % 2) * 110;
      for (let x = -shift - cloudStep + rowOffset; x < viewW + cloudStep; x += cloudStep) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(x, y, 86, 28);
        ctx.fillRect(x + 14, y - 12, 54, 16);
        ctx.fillStyle = 'rgba(224,242,254,0.55)';
        ctx.fillRect(x + 8, y + 24, 72, 8);
      }
    }
  } else if (theme === 'submarine') {
    ctx.fillStyle = '#041424';
    ctx.fillRect(0, 0, viewW, viewH);
    const shift = Math.floor(envOffset % 140);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
    for (let i = 0; i < 24; i++) {
      const bx = ((i * 173 - shift + 2000) % (viewW + 40)) - 20;
      const by = (i * 97 + Math.sin(time * 2 + i) * 14) % viewH;
      ctx.fillRect(Math.floor(bx), Math.floor(by), 5, 5);
    }
    const sonarPulse = (time * 95) % 360;
    ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, 0.24 - sonarPulse / 1500)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(viewW * 0.5, viewH * 0.5, sonarPulse, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme === 'space') {
    ctx.fillStyle = '#03040b';
    ctx.fillRect(0, 0, viewW, viewH);
    const shift = Math.floor(envOffset % 300);
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 - shift + 3000) % (viewW + 20)) - 10;
      const sy = (i * 131) % viewH;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 3 + i));
      ctx.fillStyle = i % 5 === 0 ? `rgba(168, 85, 247, ${twinkle})` : `rgba(248, 250, 252, ${twinkle})`;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
    }
  } else if (theme === 'volcano') {
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(0, 0, viewW, viewH);
    for (let y = 0; y < viewH; y += 56) {
      for (let x = 0; x < viewW; x += 72) {
        const pulse = Math.sin(time * 3 + x * 0.04 + y * 0.04);
        ctx.fillStyle = pulse > 0 ? '#ea580c' : '#dc2626';
        ctx.fillRect(x + 6, y + 10, 38, 14);
        if (pulse > 0.45) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x + 18, y + 13, 12, 6);
        }
      }
    }
  } else if (theme === 'snow') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 149 + time * 110) % (viewW + 20)) - 10;
      const sy = ((i * 113 + time * 85) % (viewH + 20)) - 10;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), 4, 4);
    }
  } else if (theme === 'pyramid') {
    ctx.fillStyle = '#b47b38';
    ctx.fillRect(0, 0, viewW, viewH);
  } else if (theme === 'bus') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, viewW, 50);
    ctx.fillRect(0, viewH - 50, viewW, 50);
    const dashStep = 120;
    const shift = Math.floor(envOffset % dashStep);
    ctx.fillStyle = '#facc15';
    for (let x = -shift - dashStep; x < viewW + dashStep; x += dashStep) {
      ctx.fillRect(x, 1.5 * TILE_SIZE - camY, 64, 8);
      ctx.fillRect(x, 7.5 * TILE_SIZE - camY, 64, 8);
    }
  } else if (theme === 'sancell') {
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    for (let i = 0; i < 20; i++) {
      const ex = ((i * 193 + time * 26) % (viewW + 40)) - 20;
      const ey = ((i * 137 - time * 20 + 2000) % (viewH + 40)) - 20;
      ctx.fillRect(Math.floor(ex), Math.floor(ey), 6, 6);
    }
  } else if (theme === 'haunted') {
    const flash = Math.sin(time * 3.1) > 0.96 ? 0.28 : 0;
    ctx.fillStyle = flash > 0 ? '#312e81' : '#090714';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 163 + time * 42) % (viewW + 120)) - 60;
      const my = (i * 89) % viewH;
      ctx.fillRect(Math.floor(mx), Math.floor(my), 84, 14);
    }
  } else if (theme === 'cyber') {
    ctx.fillStyle = '#050314';
    ctx.fillRect(0, 0, viewW, viewH);
    const gShift = Math.floor(envOffset % 48);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -gShift; x < viewW; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, viewH);
      ctx.stroke();
    }
    for (let y = 0; y < viewH; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    for (let i = 0; i < 10; i++) {
      const bx = ((i * 210 - envOffset * 0.6 + 2000) % (viewW + 80)) - 40;
      ctx.fillRect(bx, viewH - 60 - (i % 4) * 28, 36, 90);
    }
  } else if (theme === 'jungle') {
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, viewW, viewH);
    const waveShift = Math.floor(envOffset % 90);
    ctx.fillStyle = '#047857';
    for (let y = 0; y < viewH; y += 54) {
      for (let x = -waveShift - 90; x < viewW + 90; x += 90) {
        ctx.fillRect(x, y + Math.sin(time * 2 + x * 0.02) * 4, 48, 8);
      }
    }
  } else if (theme === 'casino') {
    ctx.fillStyle = '#140b1c';
    ctx.fillRect(0, 0, viewW, viewH);
    const dashStep = 100;
    const shift = Math.floor(envOffset % dashStep);
    ctx.fillStyle = '#f59e0b';
    for (let x = -shift - dashStep; x < viewW + dashStep; x += dashStep) {
      ctx.fillRect(x, 24, 52, 6);
      ctx.fillRect(x, viewH - 32, 52, 6);
    }
  } else if (theme === 'museum') {
    ctx.fillStyle = '#080e1f';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 38; i++) {
      const sx = (i * 157) % viewW;
      const sy = (i * 97) % viewH;
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else if (theme === 'moonbase') {
    ctx.fillStyle = '#16082b';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 173 + time * 24) % (viewW + 40)) - 20;
      const sy = ((i * 127 + Math.sin(time * 2 + i) * 14) % viewH);
      ctx.fillRect(Math.floor(sx), Math.floor(sy), 6, 6);
    }
  } else if (theme === 'inferno') {
    ctx.fillStyle = '#1c0507';
    ctx.fillRect(0, 0, viewW, viewH);
    const waveStep = 84;
    const shift = Math.floor(envOffset % waveStep);
    for (let y = 0; y < viewH; y += 54) {
      for (let x = -shift - waveStep; x < viewW + waveStep; x += waveStep) {
        const boil = Math.sin(time * 4.2 + x * 0.04 + y * 0.05);
        ctx.fillStyle = boil > 0.2 ? '#ea580c' : '#991b1b';
        ctx.fillRect(x, y + boil * 3, 44, 10);
        if (boil > 0.65) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x + 14, y + boil * 3 + 2, 14, 4);
        }
      }
    }
    ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
    for (let i = 0; i < 28; i++) {
      const ex = ((i * 157 - time * 28 + 2000) % (viewW + 30)) - 15;
      const ey = (viewH - ((time * 95 + i * 71) % (viewH + 30))) % (viewH + 30);
      ctx.fillRect(Math.floor(ex), Math.floor(ey), 3, 3);
    }
  } else if (theme === 'sewer') {
    ctx.fillStyle = '#071d12';
    ctx.fillRect(0, 0, viewW, viewH);
    const shift = Math.floor(envOffset % 88);
    for (let y = 0; y < viewH; y += 52) {
      for (let x = -shift - 88; x < viewW + 88; x += 88) {
        const bubble = Math.sin(time * 3.5 + x * 0.03 + y * 0.05);
        ctx.fillStyle = bubble > 0 ? '#15803d' : '#166534';
        ctx.fillRect(x, y + bubble * 3, 42, 8);
        if (bubble > 0.6) {
          ctx.fillStyle = '#84cc16';
          ctx.fillRect(x + 14, y - 2, 6, 6);
        }
      }
    }
  } else if (theme === 'timevault') {
    ctx.fillStyle = '#0a061e';
    ctx.fillRect(0, 0, viewW, viewH);
    for (let i = 0; i < 16; i++) {
      const angle = time * (i % 2 === 0 ? 0.5 : -0.35) + i * 0.6;
      const r = 60 + i * 32;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 0.5, r, angle, angle + 1.4);
      ctx.stroke();
    }
  } else if (theme === 'abyss') {
    ctx.fillStyle = '#090418';
    ctx.fillRect(0, 0, viewW, viewH);
    const pulse = 0.5 + Math.sin(time * 2.5) * 0.5;
    ctx.fillStyle = `rgba(139, 92, 246, ${(0.08 + pulse * 0.08).toFixed(3)})`;
    for (let i = 0; i < 20; i++) {
      const x = ((i * 149 - time * 35 + 3000) % (viewW + 80)) - 40;
      const y = ((i * 97 + Math.sin(time * 1.8 + i) * 18) % viewH);
      ctx.fillRect(Math.floor(x), Math.floor(y), 24, 5);
    }
    ctx.fillStyle = 'rgba(192, 132, 252, 0.45)';
    for (let i = 0; i < 24; i++) {
      const sx = (i * 193) % viewW;
      const sy = (viewH - ((time * 48 + i * 63) % (viewH + 20))) % (viewH + 20);
      ctx.fillRect(Math.floor(sx), Math.floor(sy), 3, 3);
    }
  } else if (theme === 'oblivion') {
    ctx.fillStyle = '#020612';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.09)';
    ctx.lineWidth = 1;
    const gridOff = Math.floor((time * 28) % 64);
    for (let x = -gridOff; x < viewW; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, viewH);
      ctx.stroke();
    }
    for (let y = 0; y < viewH; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(viewW, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    for (let i = 0; i < 18; i++) {
      const lx = ((i * 181 + time * 42) % (viewW + 40)) - 20;
      const ly = (i * 89) % viewH;
      ctx.fillRect(Math.floor(lx), Math.floor(ly), 10, 2);
    }
  } else if (theme === 'purgatory') {
    ctx.fillStyle = '#120206';
    ctx.fillRect(0, 0, viewW, viewH);
    const waveStep = 96;
    const shift = Math.floor(envOffset % waveStep);
    for (let y = 0; y < viewH; y += 52) {
      for (let x = -shift - waveStep; x < viewW + waveStep; x += waveStep) {
        const boil = Math.sin(time * 5 + x * 0.035 + y * 0.045);
        ctx.fillStyle = boil > 0.15 ? '#be123c' : '#7f1d1d';
        ctx.fillRect(x, y + boil * 3, 46, 9);
        if (boil > 0.72) {
          ctx.fillStyle = '#fda4af';
          ctx.fillRect(x + 14, y + boil * 3 + 2, 16, 3);
        }
      }
    }
    ctx.fillStyle = 'rgba(244, 63, 94, 0.75)';
    for (let i = 0; i < 32; i++) {
      const ex = ((i * 143 - time * 36 + 2500) % (viewW + 30)) - 15;
      const ey = (viewH - ((time * 115 + i * 59) % (viewH + 30))) % (viewH + 30);
      ctx.fillRect(Math.floor(ex), Math.floor(ey), 3, 4);
    }
  } else if (theme === 'cage_of_hell') {
    ctx.fillStyle = '#050204';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
    for (let i = 0; i < 35; i++) {
      const cx = ((i * 137 + Math.sin(time + i) * 20) % (viewW + 40)) - 20;
      const cy = ((i * 103 - time * 20) % viewH);
      ctx.fillRect(Math.floor(cx), Math.floor(cy), 4, 18);
    }
  } else if (theme === 'truman_town') {
    // Cheerful painted studio-dome sky outside town edges with subtle TV truss grid
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(0, viewH * 0.45, viewW, viewH * 0.55);
    const cloudShift = Math.floor((time * 18) % 240);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (let y = 40; y < viewH; y += 130) {
      for (let x = -cloudShift - 240; x < viewW + 240; x += 240) {
        ctx.fillRect(x, y, 88, 22);
        ctx.fillRect(x + 18, y - 10, 48, 12);
      }
    }
    // Subtle Dome studio girders peeking through the painted sky
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 2;
    for (let x = 0; x < viewW; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 40, viewH);
      ctx.stroke();
    }
  } else if (theme === 'micro_vault' || theme === 'nano_cell') {
    ctx.fillStyle = '#04070d';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = theme === 'nano_cell' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(244, 63, 94, 0.1)';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(0, ((i * 80 + time * 15) % viewH), viewW, 2);
    }
  } else if (theme === 'metro_city_300') {
    ctx.fillStyle = '#0b1628';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#13243d';
    const gridOffX = Math.floor(camY % 96);
    for (let y = -gridOffX; y < viewH; y += 96) {
      ctx.fillRect(0, y, viewW, 2);
    }
  } else if (theme === 'frostspire') {
    ctx.fillStyle = '#0c1b2e';
    ctx.fillRect(0, 0, viewW, viewH);
    const aur = Math.sin(time * 0.9) * 35;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.fillRect(0, viewH * 0.14 + aur, viewW, 56);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.fillRect(0, viewH * 0.25 - aur * 0.6, viewW, 42);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 151 + time * 130) % (viewW + 24)) - 12;
      const sy = ((i * 107 + time * 95) % (viewH + 24)) - 12;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), i % 3 === 0 ? 4 : 3, i % 3 === 0 ? 4 : 3);
    }
  } else {
    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, viewW, viewH);
  }
}

/**
 * Draws a 2.5D Oblique Wall Tile (beveled top cap + detailed front vertical facade + cast shadow)
 */
export function drawWall25D(
  ctx: CanvasRenderingContext2D,
  t: TileType,
  px: number,
  py: number,
  time: number
) {
  const s = TILE_SIZE;
  const topH = 22;
  const frontH = s - topH;

  if (t === 'wall_brick') {
    ctx.fillStyle = '#8b3229';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#b4493d';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 3);
    ctx.fillStyle = '#c85b4e';
    ctx.fillRect(px + 2, py - 8, s - 4, 3);
    // Front extruded face
    ctx.fillStyle = '#5e1e18';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    // Staggered bricks
    ctx.fillStyle = '#7c2b23';
    ctx.fillRect(px + 2, py + topH + 1, 20, 10);
    ctx.fillRect(px + 25, py + topH + 1, 21, 10);
    ctx.fillRect(px + 11, py + topH + 14, 24, 10);
    ctx.fillStyle = '#91342b';
    ctx.fillRect(px + 2, py + topH + 1, 20, 2);
    ctx.fillRect(px + 25, py + topH + 1, 21, 2);
    ctx.fillStyle = '#260b09';
    ctx.fillRect(px, py + s - 2, s, 2);
  } else if (t === 'wall_metal') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 2, py - 8, s - 4, 3);
    // Front bulkhead
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 4, py + topH + 3, s - 8, frontH - 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 6, py + topH + 5, 3, 3);
    ctx.fillRect(px + s - 9, py + topH + 5, 3, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py + s - 2, s, 2);
  } else if (t === 'wall_bars') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, py - 6, s, 10);
    for (let bx = 6; bx < s; bx += 11) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + bx, py - 4, 5, s + 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + bx + 1, py - 4, 2, s + 2);
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py + s - 6, s, 6);
  } else if (t === 'wall_fence') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py + s - 8, s, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 2, py - 12, 5, s + 8);
    ctx.fillRect(px + s - 7, py - 12, 5, s + 8);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.58)';
    for (let fx = 8; fx < s - 6; fx += 8) {
      ctx.fillRect(px + fx, py - 8, 2, s);
    }
    ctx.fillRect(px + 4, py + 4, s - 8, 2);
    ctx.fillRect(px + 4, py + 22, s - 8, 2);
  } else if (t === 'wall_bone') {
    // Sancell bone wall with top ivory cap + ribcage front
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 3, py - 7, s - 6, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    for (let rx = 4; rx < s - 4; rx += 14) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + rx, py + topH, 9, frontH);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + rx + 6, py + topH, 3, frontH);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + rx - 1, py + topH, 11, 5);
      ctx.fillRect(px + rx - 1, py + s - 6, 11, 5);
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py + s - 2, s, 2);
  } else if (t === 'wall_skull') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 2, py - 12, s - 4, s + 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 4, py - 10, s - 8, s + 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 4, py + s - 12, s - 8, 10);
    const pulse = 0.7 + 0.3 * Math.sin(time * 5);
    ctx.fillStyle = '#020617';
    ctx.fillRect(px + 10, py + 6, 10, 10);
    ctx.fillRect(px + 28, py + 6, 10, 10);
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.fillRect(px + 30, py + 8, 6, 6);
    ctx.fillStyle = '#020617';
    ctx.fillRect(px + 12, py + 26, 24, 3);
    for (let tx = 14; tx <= 32; tx += 5) {
      ctx.fillRect(px + tx, py + 23, 2, 9);
    }
  } else if (t === 'wall_sandstone') {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(px + 2, py + topH + 2, 20, 10);
    ctx.fillRect(px + 25, py + topH + 2, 20, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 18, py + topH + 15, 12, 4);
  } else if (t === 'wall_ice') {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 4, py + topH + 2, s - 8, frontH - 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 8, py + topH + 5, 10, 3);
  } else if (t === 'wall_obsidian') {
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#581c87';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    const pulse = 0.6 + 0.4 * Math.sin(time * 4 + px * 0.05);
    ctx.fillStyle = `rgba(249, 115, 22, ${pulse})`;
    ctx.fillRect(px + 8, py + topH + 10, 14, 3);
    ctx.fillRect(px + 26, py + topH + 16, 12, 3);
  } else if (t === 'wall_laser') {
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 4, py + topH + 8, s - 8, 4);
  } else if (t === 'wall_wood') {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#5c2808';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 3, py + topH + 2, s - 6, 9);
    ctx.fillRect(px + 3, py + topH + 14, s - 6, 9);
  } else if (t === 'wall_gothic') {
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 4, py + topH + 4, s - 8, 8);
    ctx.fillRect(px + 12, py + topH + 14, s - 24, 8);
  } else if (t === 'wall_neon') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#020617';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(px + 3, py - 7, s - 6, 3);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(px + 4, py + topH + 10, s - 8, 4);
  } else if (t === 'wall_bamboo') {
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#365314';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    for (let bx = 4; bx < s - 4; bx += 11) {
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(px + bx, py + topH, 7, frontH);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(px + bx, py + topH + 12, 7, 2);
    }
  } else if (t === 'wall_gold') {
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px + 2, py - 8, s - 4, 3);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 6, py + topH + 8, s - 12, 4);
  } else if (t === 'wall_marble') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 4, py + topH + 3, s - 8, frontH - 7);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px + 4, py + topH + 12, s - 8, 2);
  } else if (t === 'wall_bio') {
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    const glow = 0.65 + 0.35 * Math.sin(time * 4 + px * 0.05);
    ctx.fillStyle = `rgba(52, 211, 153, ${glow})`;
    ctx.fillRect(px + 6, py + topH + 8, s - 12, 5);
  } else if (t === 'wall_hellstone') {
    ctx.fillStyle = '#2d0a0c';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#4c1116';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(px + 2, py - 8, s - 4, 3);
    ctx.fillStyle = '#1a0608';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    const pulse = 0.55 + 0.45 * Math.sin(time * 5 + px * 0.06 + py * 0.04);
    ctx.fillStyle = `rgba(249, 115, 22, ${pulse})`;
    ctx.fillRect(px + 6, py + topH + 5, 16, 3);
    ctx.fillRect(px + 24, py + topH + 14, 16, 3);
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse * 0.8})`;
    ctx.fillRect(px + 12, py + topH + 5, 5, 3);
    ctx.fillStyle = '#090203';
    ctx.fillRect(px, py + s - 2, s, 2);
  } else if (t === 'wall_sewer') {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#365314';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(px + 4, py + topH + 4, 18, 9);
    ctx.fillRect(px + 25, py + topH + 11, 18, 9);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(px + 10, py + topH + 2, 3, 8);
  } else if (t === 'wall_chrono') {
    ctx.fillStyle = '#312e81';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 2, py - 8, s - 4, topH + 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
    const pulse = 0.6 + 0.4 * Math.sin(time * 4 + px * 0.05);
    ctx.fillStyle = `rgba(34, 211, 238, ${pulse})`;
    ctx.fillRect(px + 8, py + topH + 7, s - 16, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 20, py + topH + 14, 8, 5);
  } else {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px, py - 10, s, topH + 10);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px, py + topH - 2, s, frontH + 2);
  }
}

/**
 * Draws the 3-hit progressive Digging Hole OR Weak Bulkhead crack progression!
 */
export function drawDigTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  stage: number,
  isWeakWall = false
) {
  const s = TILE_SIZE;
  if (isWeakWall) {
    if (stage < 3) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px, py - 10, s, 32);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 2, py - 8, s - 4, 24);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px, py + 20, s, s - 20);
      // Cracks deepen with stage
      ctx.strokeStyle = stage === 0 ? '#94a3b8' : '#facc15';
      ctx.lineWidth = 2 + stage;
      ctx.beginPath();
      ctx.moveTo(px + 12, py + 6);
      ctx.lineTo(px + 24, py + 22);
      ctx.lineTo(px + 18, py + 38);
      if (stage >= 1) {
        ctx.moveTo(px + 32, py + 8);
        ctx.lineTo(px + 24, py + 22);
      }
      if (stage >= 2) {
        ctx.moveTo(px + 8, py + 24);
        ctx.lineTo(px + 40, py + 28);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 16, py + 16, 16, 16);
    }
    if (stage > 0 && stage < 3) {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < stage ? '#facc15' : '#0f172a';
        ctx.fillRect(px + 14 + i * 7, py + s - 7, 5, 4);
      }
    }
    return;
  }

  ctx.fillStyle = '#5c3d24';
  ctx.fillRect(px, py, s, s);
  ctx.fillStyle = '#704b2d';
  ctx.fillRect(px + 3, py + 3, s - 6, s - 6);

  if (stage === 0) {
    ctx.fillStyle = '#855836';
    ctx.fillRect(px + 8, py + 12, 32, 22);
    ctx.fillStyle = '#a46e46';
    ctx.fillRect(px + 12, py + 15, 24, 12);
    ctx.fillStyle = '#3b2412';
    ctx.fillRect(px + 14, py + 28, 4, 4);
    ctx.fillRect(px + 30, py + 20, 4, 4);
  } else if (stage === 1) {
    ctx.fillStyle = '#3b2412';
    ctx.fillRect(px + 12, py + 12, 24, 24);
    ctx.fillStyle = '#241409';
    ctx.fillRect(px + 16, py + 16, 16, 16);
    ctx.fillStyle = '#a46e46';
    ctx.fillRect(px + 9, py + 10, 30, 4);
  } else if (stage === 2) {
    ctx.fillStyle = '#29170a';
    ctx.fillRect(px + 8, py + 8, 32, 32);
    ctx.fillStyle = '#120a04';
    ctx.fillRect(px + 12, py + 12, 24, 24);
    ctx.fillStyle = '#a46e46';
    ctx.fillRect(px + 6, py + 6, 36, 4);
    ctx.fillRect(px + 6, py + 38, 36, 4);
  } else {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(px + 4, py + 4, 40, 40);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 4, py + 4, 40, 6);
    ctx.fillRect(px + 4, py + 4, 6, 40);
    ctx.fillRect(px + 38, py + 4, 6, 40);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 16, py + 14, 16, 3);
    ctx.fillRect(px + 16, py + 24, 16, 3);
    ctx.fillRect(px + 16, py + 34, 16, 3);
  }

  if (stage > 0 && stage < 3) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < stage ? '#facc15' : '#1e293b';
      ctx.fillRect(px + 14 + i * 7, py + s - 7, 5, 4);
    }
  }
}

/**
 * Draws an animated 2.5D Door with clear padlock color indicator!
 */
export function drawDoor25D(ctx: CanvasRenderingContext2D, door: DoorData) {
  const s = TILE_SIZE;
  const px = door.tx * s;
  const py = door.ty * s;
  const col = door.isExit ? '#f43f5e' : KEY_COLORS[door.lockColor] || '#94a3b8';

  if (door.orientation === 'h') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, py + 10, 6, 28);
    ctx.fillRect(px + s - 6, py + 10, 6, 28);

    const angle = -door.openProgress * (Math.PI * 0.48);
    ctx.save();
    ctx.translate(px + 5, py + 22);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(0, 6, s - 10, 14);
    ctx.fillStyle = door.lockColor === 'none' ? '#64748b' : '#334155';
    ctx.fillRect(0, -12, s - 10, 22);
    ctx.fillStyle = col;
    ctx.fillRect(4, -8, s - 18, 7);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(s - 18, -2, 4, 4);

    // Padlock icon if locked
    if (door.lockColor !== 'none' && door.openProgress < 0.2) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(13, -7, 12, 12);
      ctx.fillStyle = col;
      ctx.fillRect(15, -3, 8, 6);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, -7, 6, 4);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 12, py, 24, 6);
    ctx.fillRect(px + 12, py + s - 6, 24, 6);

    const slideY = door.openProgress * (s - 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 14, py + 5 - slideY, 20, s - 10);
    ctx.fillStyle = col;
    ctx.fillRect(px + 18, py + 10 - slideY, 12, s - 20);

    // Padlock icon if locked
    if (door.lockColor !== 'none' && door.openProgress < 0.2) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 18, py + s / 2 - 6, 12, 12);
      ctx.fillStyle = col;
      ctx.fillRect(px + 20, py + s / 2 - 2, 8, 6);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 21, py + s / 2 - 6, 6, 4);
    }
  }
}

/**
 * Draws detailed 2.5D Props
 */
export function drawProp25D(ctx: CanvasRenderingContext2D, prop: PropData, time: number) {
  const s = TILE_SIZE;
  const px = prop.tx * s;
  const py = prop.ty * s;

  if (prop.type === 'escape_zone') {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(16, 185, 129, ${0.28 + pulse * 0.25})`;
    ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', px + s / 2, py + s / 2 + 4);
    return;
  }

  if (prop.type === 'boss_altar') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.fillStyle = `rgba(56, 189, 248, ${0.18 + pulse * 0.22})`;
    ctx.fillRect(px - 16, py - 16, s + 32, s + 32);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 9px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SOUL', px + s / 2, py + s / 2 + 3);
    return;
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(px + 4, py + s - 7, s - 8, 9);

  if (prop.type === 'desk' || prop.type === 'crate') {
    const isCrate = prop.type === 'crate';
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 3, py + 3, s - 6, s - 8);
    ctx.fillStyle = isCrate ? '#78350f' : '#92400e';
    ctx.fillRect(px + 5, py + 5, s - 10, s - 12);
    ctx.fillStyle = isCrate ? '#b45309' : '#c27022';
    ctx.fillRect(px + 5, py + 5, s - 10, 16);
    if (!isCrate) {
      // Paper & Mug on desk top!
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 9, py + 8, 12, 9);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 28, py + 9, 6, 7);
    } else {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 10, py + 22, s - 20, 3);
    }
    ctx.fillStyle = '#5c2808';
    ctx.fillRect(px + 7, py + 24, s - 14, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px + 18, py + 29, 12, 3);

    if (!prop.searched && prop.loot && prop.loot.length > 0) {
      const gleam = 0.6 + 0.4 * Math.sin(time * 6);
      ctx.fillStyle = `rgba(250, 204, 21, ${gleam})`;
      ctx.fillRect(px + s - 13, py + 7, 5, 5);
    }
  } else if (prop.type === 'bed') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 3, py + 2, s - 6, s - 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 5, py + 4, s - 10, s - 10);
    // Pillow
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 8, py + 7, s - 16, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 8, py + 16, s - 16, 3);
    // Blanket + folded rim
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(px + 7, py + 20, s - 14, 18);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(px + 7, py + 20, s - 14, 4);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(px + 7, py + 34, s - 14, 4);
  } else if (prop.type === 'medical_bed') {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 7, py + 7, s - 14, s - 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 21, py + 14, 6, 18);
    ctx.fillRect(px + 15, py + 20, 18, 6);
  } else if (prop.type === 'toilet') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 11, py + 5, 26, 13);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 13, py + 7, 22, 9);
    ctx.fillRect(px + 10, py + 18, 28, 20);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 16, py + 22, 16, 10);
  } else if (prop.type === 'table') {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 2, py + 8, s - 4, 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 4, py + 10, s - 8, 16);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 8, py + 32, 6, 10);
    ctx.fillRect(px + s - 14, py + 32, 6, 10);
  } else if (prop.type === 'gym_bench') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 12, py + 10, 24, 28);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px + 16, py + 14, 16, 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 3, py + 12, s - 6, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 3, py + 7, 7, 14);
    ctx.fillRect(px + s - 10, py + 7, 7, 14);
  } else if (prop.type === 'work_station') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 3, py + 5, s - 6, s - 10);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 5, py + 7, s - 10, s - 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + 7, py + 9, s - 14, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 10, py + 11, 14, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 29, py + 12, 9, 9);
  } else if (prop.type === 'brazier_bone') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 12, py + 18, 24, 22);
    const flicker = Math.sin(time * 10 + prop.tx) * 3;
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(px + 14, py + 8 + flicker, 20, 14);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(px + 18, py + 10 + flicker, 12, 8);
  } else if (prop.type === 'vent') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 6, py + 6, s - 12, s - 12);
    ctx.fillStyle = prop.ventOpened ? '#020617' : '#64748b';
    ctx.fillRect(px + 8, py + 8, s - 16, s - 16);
    if (!prop.ventOpened) {
      ctx.fillStyle = '#1e293b';
      for (let vy = 12; vy < s - 12; vy += 7) {
        ctx.fillRect(px + 10, py + vy, s - 20, 3);
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 9, py + 9, 3, 3);
      ctx.fillRect(px + s - 12, py + 9, 3, 3);
      ctx.fillRect(px + 9, py + s - 12, 3, 3);
      ctx.fillRect(px + s - 12, py + s - 12, 3, 3);
    } else {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 8, py + 8, s - 16, s - 16);
    }
  } else if (prop.type === 'secret_note') {
    if (prop.searched) return;
    const bob = Math.sin(time * 5 + prop.tx) * 2.5;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 12, py + 10 + bob, 24, 28);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 14, py + 12 + bob, 20, 24);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 17, py + 16 + bob, 14, 2);
    ctx.fillRect(px + 17, py + 21 + bob, 14, 2);
    ctx.fillRect(px + 17, py + 26 + bob, 9, 2);
    const sparkle = 0.55 + 0.45 * Math.sin(time * 7);
    ctx.fillStyle = `rgba(250, 204, 21, ${sparkle})`;
    ctx.fillRect(px + 30, py + 8 + bob, 6, 6);
  } else if (prop.type === 'bookshelf') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(px + 4, py + 3, s - 8, s - 8);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 6, py + 5, s - 12, s - 12);
    const colors = ['#ef4444', '#38bdf8', '#facc15', '#34d399', '#a855f7'];
    for (let row = 0; row < 2; row++) {
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = colors[(b + row * 2) % colors.length];
        ctx.fillRect(px + 8 + b * 6, py + 8 + row * 15, 5, 11);
      }
    }
  } else if (prop.type === 'vending_machine') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 6, py + 2, s - 12, s - 5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px + 8, py + 4, s - 16, s - 9);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 11, py + 7, s - 22, 18);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 13, py + 10, 6, 6);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(px + 22, py + 10, 6, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 11, py + 29, s - 22, 6);
  } else if (prop.type === 'security_console') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 4, py + 6, s - 8, s - 10);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 6, py + 8, s - 12, s - 14);
    const hacked = (prop.disabledTimer ?? 0) > 0;
    ctx.fillStyle = hacked ? '#34d399' : '#0ea5e9';
    ctx.fillRect(px + 10, py + 11, s - 20, 12);
    ctx.fillStyle = hacked ? '#064e3b' : '#facc15';
    ctx.fillRect(px + 12, py + 27, 8, 4);
    ctx.fillRect(px + 24, py + 27, 8, 4);
  } else if (prop.type === 'camera') {
    const cx = px + s / 2;
    const cy = py + s / 2;
    const offline = (prop.disabledTimer ?? 0) > 0;
    if (!offline) {
      const ang = (prop.cameraAngle ?? 0) + Math.sin(time * 1.4 + prop.tx) * 0.85;
      ctx.save();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.19)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, TILE_SIZE * 2.7, ang - 0.42, ang + 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 8, cy - 8, 16, 16);
    ctx.fillStyle = offline ? '#475569' : '#94a3b8';
    ctx.fillRect(cx - 6, cy - 6, 12, 12);
    ctx.fillStyle = offline ? '#64748b' : '#ef4444';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
  } else if (prop.type === 'generator') {
    const offline = (prop.disabledTimer ?? 0) > 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
    ctx.fillStyle = offline ? '#334155' : '#1e293b';
    ctx.fillRect(px + 6, py + 6, s - 12, s - 12);
    // Warning yellow hazard stripes on side
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 6, py + s - 10, s - 12, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 12, py + s - 10, 4, 3);
    ctx.fillRect(px + 24, py + s - 10, 4, 3);
    ctx.fillRect(px + 36, py + s - 10, 4, 3);
    // Gauge / status monitor
    ctx.fillStyle = offline ? '#475569' : '#0284c7';
    ctx.fillRect(px + 10, py + 10, s - 20, 14);
    // High-voltage lightning bolt
    ctx.fillStyle = offline ? '#94a3b8' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(px + s / 2 + 2, py + 12);
    ctx.lineTo(px + s / 2 - 4, py + 18);
    ctx.lineTo(px + s / 2, py + 18);
    ctx.lineTo(px + s / 2 - 2, py + 22);
    ctx.lineTo(px + s / 2 + 4, py + 16);
    ctx.lineTo(px + s / 2, py + 16);
    ctx.closePath();
    ctx.fill();
    // Status LED
    ctx.fillStyle = offline ? '#ef4444' : '#22c55e';
    ctx.fillRect(px + s - 14, py + 8, 4, 4);
  } else if (prop.type === 'detector') {
    const offline = (prop.disabledTimer ?? 0) > 0;
    const alarmed = (prop.detectorCooldown ?? 0) > 0;
    // Left post
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 2, py + 2, 8, s - 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 4, py + 4, 4, s - 8);
    // Right post
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + s - 10, py + 2, 8, s - 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + s - 8, py + 4, 4, s - 8);
    // Top arch lintel
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 2, py + 2, s - 4, 8);
    // Top beacon LED
    ctx.fillStyle = offline ? '#64748b' : alarmed ? '#ef4444' : '#22c55e';
    ctx.fillRect(px + s / 2 - 3, py + 3, 6, 4);
    // Laser scan beam in passage
    if (!offline) {
      const scanY = py + 12 + ((time * 35) % (s - 16));
      ctx.fillStyle = alarmed ? 'rgba(239, 68, 68, 0.45)' : 'rgba(34, 197, 94, 0.28)';
      ctx.fillRect(px + 10, py + 10, s - 20, s - 14);
      ctx.fillStyle = alarmed ? '#f87171' : '#4ade80';
      ctx.fillRect(px + 10, scanY, s - 20, 2);
    }
  }
}

/**
 * Draws detailed, chunky Escapists 2 style 2.5D characters!
 */
export function drawCharacter25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    dir: 'down' | 'up' | 'left' | 'right';
    walkPhase: number;
    swingTimer: number;
    shirtColor: string;
    skinColor: string;
    hairColor?: string;
    hatColor?: string;
    isKO?: boolean;
    isSkeleton?: boolean;
    isSans?: boolean;
    name?: string;
    hp?: number;
    maxHp?: number;
    heldColor?: string;
    alerted?: boolean;
    bribed?: boolean;
  }
) {
  const {
    x,
    y,
    dir,
    walkPhase,
    swingTimer,
    shirtColor,
    skinColor,
    hairColor,
    hatColor,
    isKO,
    isSkeleton,
    isSans,
    name,
    hp,
    maxHp,
    heldColor,
    alerted,
    bribed,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Crisp ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isKO) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(-20, -2, 40, 16);
    ctx.fillStyle = shirtColor;
    ctx.fillRect(-17, 0, 20, 12);
    ctx.fillStyle = skinColor;
    ctx.fillRect(4, 0, 13, 12);
    ctx.fillStyle = '#facc15';
    const spin = Date.now() * 0.008;
    ctx.fillRect(Math.cos(spin) * 9 + 10, -9, 4, 4);
    ctx.fillRect(Math.cos(spin + 3) * 9 + 10, -9, 4, 4);
    ctx.restore();
    return;
  }

  const bob = Math.abs(Math.sin(walkPhase)) * 3;
  const leftLeg = Math.sin(walkPhase) * 4;
  const rightLeg = -leftLeg;

  // Boots / Legs with dark pixel outline
  ctx.fillStyle = '#090d14';
  ctx.fillRect(-10, 6 + leftLeg * 0.5, 8, 9);
  ctx.fillRect(2, 6 + rightLeg * 0.5, 8, 9);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-8, 7 + leftLeg * 0.5, 5, 5);
  ctx.fillRect(3, 7 + rightLeg * 0.5, 5, 5);

  // Torso outline + fill
  ctx.fillStyle = '#090d14';
  ctx.fillRect(-13, -13 - bob, 26, 22);
  ctx.fillStyle = shirtColor;
  ctx.fillRect(-11, -11 - bob, 22, 18);

  if (isSans) {
    // Sans white tee + hoodie trim + blue collar
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-4, -11 - bob, 8, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-12, -14 - bob, 24, 5);
  } else if (isSkeleton) {
    // Ribcage bars
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-7, -9 - bob, 14, 2);
    ctx.fillRect(-7, -5 - bob, 14, 2);
    ctx.fillRect(-7, -1 - bob, 14, 2);
  } else if (hatColor) {
    // Guard utility belt + tie + gold badge!
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-11, 1 - bob, 22, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, 1 - bob, 4, 4);
    ctx.fillRect(4, -8 - bob, 4, 4);
    ctx.fillStyle = '#090d14';
    ctx.fillRect(-2, -11 - bob, 4, 10);
  } else {
    // Prisoner collar V-neck & chest pocket
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-5, -11 - bob, 10, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(3, -5 - bob, 6, 5);
  }

  // Arms & hands + held item
  const swingOffset = swingTimer > 0 ? Math.sin(swingTimer * 18) * 11 : 0;
  ctx.fillStyle = '#090d14';
  if (dir === 'left') {
    ctx.fillRect(-17 - swingOffset, -9 - bob, 6, 13);
    ctx.fillStyle = shirtColor;
    ctx.fillRect(-16 - swingOffset, -8 - bob, 4, 7);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-16 - swingOffset, -1 - bob, 4, 4);
    if (heldColor) {
      ctx.fillStyle = '#090d14';
      ctx.fillRect(-22 - swingOffset, -17 - bob, 6, 16);
      ctx.fillStyle = heldColor;
      ctx.fillRect(-21 - swingOffset, -16 - bob, 4, 14);
    }
  } else if (dir === 'right') {
    ctx.fillRect(11 + swingOffset, -9 - bob, 6, 13);
    ctx.fillStyle = shirtColor;
    ctx.fillRect(12 + swingOffset, -8 - bob, 4, 7);
    ctx.fillStyle = skinColor;
    ctx.fillRect(12 + swingOffset, -1 - bob, 4, 4);
    if (heldColor) {
      ctx.fillStyle = '#090d14';
      ctx.fillRect(16 + swingOffset, -17 - bob, 6, 16);
      ctx.fillStyle = heldColor;
      ctx.fillRect(17 + swingOffset, -16 - bob, 4, 14);
    }
  } else {
    ctx.fillRect(-17, -9 - bob + swingOffset * 0.4, 6, 12);
    ctx.fillRect(11, -9 - bob - swingOffset * 0.4, 6, 12);
    ctx.fillStyle = shirtColor;
    ctx.fillRect(-16, -8 - bob + swingOffset * 0.4, 4, 6);
    ctx.fillRect(12, -8 - bob - swingOffset * 0.4, 4, 6);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-16, -2 - bob + swingOffset * 0.4, 4, 4);
    ctx.fillRect(12, -2 - bob - swingOffset * 0.4, 4, 4);
    if (heldColor) {
      ctx.fillStyle = '#090d14';
      ctx.fillRect(12, -17 - bob - swingOffset * 0.6, 6, 15);
      ctx.fillStyle = heldColor;
      ctx.fillRect(13, -16 - bob - swingOffset * 0.6, 4, 13);
    }
  }

  // Head with shaded cheek & crisp outline
  ctx.fillStyle = '#090d14';
  ctx.fillRect(-12, -33 - bob, 24, 22);
  ctx.fillStyle = skinColor;
  ctx.fillRect(-10, -31 - bob, 20, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.09)';
  ctx.fillRect(-10, -17 - bob, 20, 4);

  // Expressive face details
  if (dir !== 'up') {
    const eyeShiftX = dir === 'left' ? -3 : dir === 'right' ? 3 : 0;
    if (isSans || isSkeleton) {
      ctx.fillStyle = '#020617';
      ctx.fillRect(-7 + eyeShiftX, -25 - bob, 6, 6);
      ctx.fillRect(2 + eyeShiftX, -25 - bob, 6, 6);
      if (isSans) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(3 + eyeShiftX, -24 - bob, 4, 4);
      }
      // Skeleton teeth grin
      ctx.fillStyle = '#020617';
      ctx.fillRect(-6 + eyeShiftX, -17 - bob, 13, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4 + eyeShiftX, -17 - bob, 2, 2);
      ctx.fillRect(0 + eyeShiftX, -17 - bob, 2, 2);
      ctx.fillRect(4 + eyeShiftX, -17 - bob, 2, 2);
    } else {
      // Crisp white sclera + dark pupil!
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-6 + eyeShiftX, -24 - bob, 4, 5);
      ctx.fillRect(2 + eyeShiftX, -24 - bob, 4, 5);
      ctx.fillStyle = '#090d14';
      ctx.fillRect(-5 + eyeShiftX, -23 - bob, 3, 4);
      ctx.fillRect(3 + eyeShiftX, -23 - bob, 3, 4);
      // Mouth / brow hint
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-2 + eyeShiftX, -17 - bob, 5, 2);
    }
  }

  // Hat or Hair
  if (hatColor) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(-13, -37 - bob, 26, 9);
    ctx.fillStyle = hatColor;
    ctx.fillRect(-11, -35 - bob, 22, 6);
    // Cap visor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-9, -30 - bob, 18, 3);
    // Gold badge
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, -34 - bob, 4, 3);
  } else if (!isSkeleton && !isSans) {
    const hair = hairColor ?? '#3b2412';
    ctx.fillStyle = '#090d14';
    ctx.fillRect(-12, -36 - bob, 24, 7);
    ctx.fillStyle = hair;
    ctx.fillRect(-10, -34 - bob, 20, 6);
    ctx.fillRect(-10, -29 - bob, 4, 4);
    ctx.fillRect(6, -29 - bob, 4, 4);
  }

  if (alerted) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-3, -53 - bob, 6, 11);
    ctx.fillRect(-3, -40 - bob, 6, 4);
  } else if (bribed) {
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 10px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHILL', 0, -42 - bob);
  }

  if (name && (isSans || (hp !== undefined && maxHp !== undefined && hp < maxHp))) {
    ctx.font = 'bold 9px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.fillRect(-36, -50 - bob, 72, 12);
    ctx.fillStyle = isSans ? '#38bdf8' : '#f8fafc';
    ctx.fillText(name, 0, -41 - bob);
    if (hp !== undefined && maxHp !== undefined) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-20, -37 - bob, 40, 4);
      ctx.fillStyle = isSans ? '#38bdf8' : '#ef4444';
      ctx.fillRect(-20, -37 - bob, Math.max(0, (hp / maxHp) * 40), 4);
    }
  }

  ctx.restore();
}

export function drawVehicle25D(
  ctx: CanvasRenderingContext2D,
  v: Pick<VehicleEntity, 'x' | 'y' | 'angle' | 'color' | 'kind' | 'label' | 'sirenOn' | 'nitroTimer' | 'occupied' | 'locked' | 'keyColor'>,
  time: number
) {
  const isVan = v.kind === 'van';
  const isSports = v.kind === 'sports';
  const isCruiser = v.kind === 'cruiser';
  const bodyLen = isVan ? 64 : isSports ? 58 : 56;
  const bodyWid = isVan ? 34 : 30;

  ctx.save();
  ctx.translate(Math.round(v.x), Math.round(v.y));
  ctx.rotate(v.angle);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.fillRect(-bodyLen / 2 + 2, -bodyWid / 2 + 5, bodyLen, bodyWid);

  // Wheels peeking out slightly
  ctx.fillStyle = '#090d14';
  const wx = bodyLen * 0.28;
  const wy = bodyWid / 2 - 2;
  ctx.fillRect(-wx - 6, -wy - 3, 12, 4);
  ctx.fillRect(wx - 6, -wy - 3, 12, 4);
  ctx.fillRect(-wx - 6, wy - 1, 12, 4);
  ctx.fillRect(wx - 6, wy - 1, 12, 4);

  // Headlight glow cones when driven!
  if (v.occupied) {
    ctx.fillStyle = v.nitroTimer > 0 ? 'rgba(56, 189, 248, 0.26)' : 'rgba(254, 240, 138, 0.22)';
    ctx.beginPath();
    ctx.moveTo(bodyLen / 2 - 2, -bodyWid * 0.34);
    ctx.lineTo(bodyLen / 2 + 95, -bodyWid * 0.9);
    ctx.lineTo(bodyLen / 2 + 95, bodyWid * 0.9);
    ctx.lineTo(bodyLen / 2 - 2, bodyWid * 0.34);
    ctx.closePath();
    ctx.fill();
  }

  // Nitro exhaust flame
  if (v.nitroTimer > 0) {
    const fl = 14 + Math.sin(time * 45) * 6;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-bodyLen / 2 - fl, -7, fl, 5);
    ctx.fillRect(-bodyLen / 2 - fl, 2, fl, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-bodyLen / 2 - fl * 0.6, -5, fl * 0.6, 3);
    ctx.fillRect(-bodyLen / 2 - fl * 0.6, 3, fl * 0.6, 3);
  }

  // Outer pixel chassis outline
  ctx.fillStyle = '#090d14';
  ctx.fillRect(-bodyLen / 2 - 2, -bodyWid / 2 - 2, bodyLen + 4, bodyWid + 4);

  // Main painted body
  ctx.fillStyle = v.color;
  ctx.fillRect(-bodyLen / 2, -bodyWid / 2, bodyLen, bodyWid);

  // Top glossy trim / racing stripe / police white doors
  if (isCruiser) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-10, -bodyWid / 2, 22, bodyWid);
  } else if (isSports) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-bodyLen / 2 + 2, -3, bodyLen - 4, 6);
  } else if (isVan) {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-bodyLen / 2 + 4, -bodyWid / 2 + 3, bodyLen - 18, 3);
    ctx.fillRect(-bodyLen / 2 + 4, bodyWid / 2 - 6, bodyLen - 18, 3);
  }

  // Cabin / Windows
  const cabX = isVan ? -bodyLen / 2 + 4 : -14;
  const cabW = isVan ? bodyLen - 18 : 26;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cabX, -bodyWid / 2 + 4, cabW, bodyWid - 8);
  ctx.fillStyle = '#38bdf8';
  // Windshield
  ctx.fillRect(cabX + cabW - 8, -bodyWid / 2 + 5, 7, bodyWid - 10);
  // Roof panel
  ctx.fillStyle = isCruiser ? '#f8fafc' : v.color;
  ctx.fillRect(cabX + 3, -bodyWid / 2 + 6, Math.max(8, cabW - 12), bodyWid - 12);

  // Headlights & Taillights
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(bodyLen / 2 - 3, -bodyWid / 2 + 3, 3, 6);
  ctx.fillRect(bodyLen / 2 - 3, bodyWid / 2 - 9, 3, 6);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-bodyLen / 2, -bodyWid / 2 + 3, 3, 6);
  ctx.fillRect(-bodyLen / 2, bodyWid / 2 - 9, 3, 6);

  // Police Cruiser Lightbar or News Van Satellite Dish
  if (isCruiser) {
    const flash = Math.floor(time * 12) % 2 === 0;
    ctx.fillStyle = v.sirenOn ? (flash ? '#ef4444' : '#7f1d1d') : '#ef4444';
    ctx.fillRect(-2, -bodyWid / 2 + 6, 5, 9);
    ctx.fillStyle = v.sirenOn ? (flash ? '#1e3a8a' : '#38bdf8') : '#38bdf8';
    ctx.fillRect(-2, 0, 5, 9);
    if (v.sirenOn) {
      ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isVan) {
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(-8, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-9, -1, 3, 3);
  }

  ctx.restore();

  // Unrotated crisp label / lock status
  if (!v.occupied && v.locked && v.keyColor) {
    ctx.save();
    ctx.fillStyle = '#090d14';
    ctx.fillRect(v.x - 16, v.y - 30, 32, 12);
    ctx.fillStyle = KEY_COLORS[v.keyColor] || '#facc15';
    ctx.font = 'bold 8px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(v.keyColor.toUpperCase(), v.x, v.y - 21);
    ctx.restore();
  }
}

export const VEHICLE_KINDS: VehicleKind[] = ['sedan', 'sports', 'cruiser', 'van'];

export const VEHICLE_PRESETS: { id: VehicleKind; label: string; defaultColor: string }[] = [
  { id: 'sedan', label: 'Sedan', defaultColor: '#38bdf8' },
  { id: 'sports', label: 'Sports Car', defaultColor: '#ef4444' },
  { id: 'cruiser', label: 'Patrol Cruiser', defaultColor: '#1e293b' },
  { id: 'van', label: 'Studio Van', defaultColor: '#e2e8f0' },
];
