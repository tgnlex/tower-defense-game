import type { State } from '../lib/types.ts';
import { BASIC_TOWER, FLAME_HALF_ARC, COLS, MAP_GRID, ROWS, TILE_SIZE, HALF_TILE, RGB } from '../lib/constants.ts';
import { canBuildTower } from './simulation.ts';
import { TOWER_DEFS, getSellValue, getUpgradeCost } from './towers.ts';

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
    const hoveredTower = state.towers.find((t) => t.col === col && t.row === row);
    if (hoveredTower) {
      ctx.beginPath();
      ctx.arc(hoveredTower.x, hoveredTower.y, hoveredTower.range, 0, Math.PI * 2);
      ctx.strokeStyle = RGB.slate50a35;
      ctx.stroke();
    } else {
      const selectedDef = TOWER_DEFS[state.selectedTowerType];
      const buildable = canBuildTower(state, col, row);
      ctx.fillStyle = buildable ? RGB.sky400a25 : RGB.red500;
      ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      
      if (buildable) {
        ctx.beginPath();
        ctx.arc(col * TILE_SIZE + HALF_TILE, row * TILE_SIZE + HALF_TILE, selectedDef.range, 0, Math.PI * 2);
        ctx.strokeStyle = selectedDef.color;
        ctx.globalAlpha = 0.45;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }
  // Towers
  for (const tower of state.towers) {
    const def = TOWER_DEFS[tower.type];

    if (def.delivery === 'cone' && tower.cooldown > 0 && tower.aimAngle !== undefined) {
      ctx.fillStyle = RGB.orange500a28;
      ctx.beginPath();
      ctx.moveTo(tower.x, tower.y);
      ctx.arc(tower.x, tower.y, tower.range, tower.aimAngle - FLAME_HALF_ARC, tower.aimAngle + FLAME_HALF_ARC);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = RGB.slate900;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineWidth = 1;

    if (tower.aimAngle !== undefined) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tower.x, tower.y);
      ctx.lineTo(tower.x + Math.cos(tower.aimAngle) * 14, tower.y + Math.sin(tower.aimAngle) * 14);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    if (tower.level > 1) {
      ctx.fillStyle = '#f8fafc';
      const spacing = 8;
      const startX = tower.x - ((tower.level - 2) * spacing) / 2;
      for (let lvl = 1; lvl < tower.level; lvl++) {
        ctx.beginPath();
        ctx.arc(startX + (lvl - 1) * spacing, tower.y + 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // enemies and health bars
  for (const enemy of state.enemies) {
    ctx.fillStyle = enemy.slowTimer > 0 ? '#6366f1' : RGB.rose500;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, 15, 0, Math.PI * 2);
    ctx.fill();
    
    if (enemy.poisonTimer > 0) {
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    const hpPercent = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = RGB.slate900;
    ctx.fillRect(enemy.x - 15, enemy.y - 24, 30, 5);
    ctx.fillStyle = RGB.green500;
    ctx.fillRect(enemy.x - 15, enemy.y - 24, 30 * hpPercent, 5);
  }

  for (const proj of state.projectiles) {
    ctx.fillStyle = proj.color;
    ctx.strokeStyle = proj.color;

    if (proj.targetId === null) {
      const angle = Math.atan2(proj.vy, proj.vx);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(proj.x - Math.cos(angle) * 12, proj.y - Math.sin(angle) * 12);
      ctx.lineTo(proj.x + Math.cos(angle) * 12, proj.y + Math.sin(angle) * 12);
      ctx.stroke();
      ctx.lineWidth = 1;
    } else {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.splashRadius ? 6 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.hoverTile && state.lives > 0) {
    const { col, row } = state.hoverTile;
    const hoveredTower = state.towers.find((t) => t.col === col && t.row === row);
    if (hoveredTower) {
      const def = TOWER_DEFS[hoveredTower.type];
      const upgradeCost = getUpgradeCost(hoveredTower);
      const sellValue = getSellValue(hoveredTower);
      const label = 
        upgradeCost !== null
          ? `${def.name} Lv.${hoveredTower.level} • Up: ${upgradeCost}g • Sell: ${sellValue}g`
          : `${def.name} MAX • Sell: ${sellValue}g`;

      ctx.font = '12px system-ui, sans-serif';
      const textWidth = ctx.measureText(label).width;
      const boxWidth = textWidth + 16;
      const boxHeight = 22;
      const boxX = Math.min(Math.max(4, hoveredTower.x - boxWidth / 2), width - boxWidth - 4);
      const boxY = hoveredTower.y - 38 < 4 ? hoveredTower.y + 22 : hoveredTower.y - 38;

      ctx.fillStyle = `rgba(15, 23, 42, 0.92)`;
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = def.color;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, boxX + boxWidth / 2, boxY + boxHeight / 2);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }
  }
  if (state.lives <= 0) {
    ctx.fillStyle = 'rgba(15, 25, 42, 0.70)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME OVER', width / 2, height / 2 - 18);
    
    ctx.fillStyle = '#f8fafc';
    ctx.font = '16px system-ui, sans-serif'
    ctx.fillText(`Survived to Wave ${state.wave} • Click "Play Again" to restart`, width / 2, height / 2 + 18);
    
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }
}
