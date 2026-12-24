import type { State } from '../lib/types.ts';
import { BASIC_TOWER, COLS, MAP_GRID, ROWS, TILE_SIZE, HALF_TILE, RGB } from '../lib/constants.ts';
import { canBuildTower } from './simulation.ts';

export function renderGame(ctx: CanvasRenderingContext2D, state: State): void {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);

  for (let r = 0; r < ROWS; r++) {
    for ( let c = 0; c < COLS; c++) {
      ctx.fillStyle = MAP_GRID[r][c] === 1 ? RGB.slate700 : RGB.slate800;
      ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = RGB.slate500;
      ctx.strokeRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
  // Hover build preview / range indicator
  if (state.hoverTile && state.lives > 0) {
    const { col, row } = state.hoverTile;
    const buildable = canBuildTower(state, col, row);
    ctx.fillStyle = buildable ? RGB.sky400a25 : RGB.red500;
    ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  
    if (buildable) {
      ctx.beginPath();
      const COL_SIZE = col * TILE_SIZE + HALF_TILE;
      const ROW_SIZE = row * TILE_SIZE + HALF_TILE;
      ctx.arc(COL_SIZE, ROW_SIZE, BASIC_TOWER.range, 0, Math.PI * 2);
      ctx.strokeStyle = RGB.sky400a30;
      ctx.stroke();
    }
  }
  // Towers
  for (const tower of state.towers) {
    ctx.fillStyle = RGB.sky400
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, 16, 0, Math.PI * 2);
    ctx.fill()
    ctx.strokeStyle = RGB.sky600;
    ctx.lineWidth = 3;
    ctx.stroke()
    ctx.lineWidth = 1;
  }
  // enemies and health bars
  for (const enemy of state.enemies) {
    ctx.fillStyle = RGB.rose500;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 15, 0, Math.PI * 2);
    ctx.fill();

    const hpPercent = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = RGB.slate900;
    ctx.fillRect(enemy.x - 15, enemy.y - 24, 30, 5);
    ctx.fillStyle = RGB.green500;
    ctx.fillRect(enemy.x - 15, enemy.y - 24, 30 * hpPercent, 5);
  }
  // Projectiles 
  ctx.fillStyle = RGB.yellow400;
  for (const proj of state.projectiles) {
    ctx.beginPath()
    ctx.arc(proj.x, proj.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
