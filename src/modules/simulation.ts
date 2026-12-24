import type { Enemy, State, Target } from '../lib/types.ts';

import {
  BASIC_TOWER,
  INITIAL_STATE,
  MAP_GRID,
  TILE_SIZE,
  HALF_TILE,
  WAVE_CONFIG,
  WAYPOINTS,
} from '../lib/constants.ts';


export function getTotalEnemies(state: State): number { return state.enemies.length; }

export function createInitialState(): State {
  return {
    gold: INITIAL_STATE.gold,
    lives: INITIAL_STATE.lives,
    wave: 0,
    enemiesToSpawn: 0,
    spawnTimer: 0,
    nextEnemyId: 1,
    hoverTile: null,
    enemies: [],
    towers: [],
    projectiles: []
  };
}

export function canBuildTower(state: State, col: number, row: number): boolean {
  if (state.lives <= 0) return false;
  const isPath = MAP_GRID[row]?.[col] === 1;
  const hasTower = state.towers.some((t) => t.col === col && t.row === row);
  return !isPath && !hasTower && state.gold >= BASIC_TOWER.cost;
}

export function tryBuildTower(state: State, col: number, row: number): boolean {
  if (!canBuildTower(state, col, row)) return false;
  const { range, damage, fireRate } = BASIC_TOWER;
  state.gold -= BASIC_TOWER.cost;
  state.towers.push({
    col: col,
    row: row,
    x: col * TILE_SIZE + HALF_TILE,
    y: row * TILE_SIZE + HALF_TILE,
    range: range,
    damage: damage,
    fireRate: fireRate,
    cooldown: 0,
  });
  return true;
}

export function startNextWave(state: State): boolean {
  const waveInProgress = state.enemiesToSpawn > 0 || state.enemies.length > 0;
  if (waveInProgress || state.lives <= 0) return false;

  state.wave++;
  state.enemiesToSpawn = WAVE_CONFIG.baseEnemies + state.wave * WAVE_CONFIG.enemiesPerWave;
  state.spawnTimer = 0;
  return true;
}

function spawnEnemy(state: State): void {
  const maxHp = WAVE_CONFIG.baseEnemyHp + state.wave * WAVE_CONFIG.hpPerWave;
  state.enemies.push({
    id: state.nextEnemyId++,
    x: WAYPOINTS[0].x - TILE_SIZE,
    y: WAYPOINTS[0].y,
    hp: maxHp,
    maxHp,
    speed: WAVE_CONFIG.baseEnemySpeed + state.wave * WAVE_CONFIG.speedPerWave,
    waypointIndex: 0,
    reward: WAVE_CONFIG.baseReward + state.wave * WAVE_CONFIG.rewardPerWave,
  });
}

export function updateSimulation(state: State, dt: number): boolean {
  if (state.lives <= 0) return false;
  let hudDirty = false;

  // Spawn queued enemies 
  if (state.enemiesToSpawn > 0) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnEnemy(state);
      state.enemiesToSpawn--;
      state.spawnTimer = WAVE_CONFIG.spawnInterval;
      if (state.enemiesToSpawn === 0) hudDirty = true;
    }
  }
  // move enemies along waypoints
  for (let i = getTotalEnemies(state) - 1; i >= 0; i--) {
    const enemy = state.enemies[i];
    const target = WAYPOINTS[enemy.waypointIndex];
    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const dist = Math.hypot(dx, dy);

    if (dist < enemy.speed * dt) {
      enemy.x = target.x;
      enemy.y = target.y;
      enemy.waypointIndex++;

      if (enemy.waypointIndex >= WAYPOINTS.length) {
        state.enemies.splice(i, 1);
        state.lives = Math.max(0, state.lives - 1);
        hudDirty = true;
      }
    } else {
      enemy.x += (dx / dist) * enemy.speed * dt;
      enemy.y += (dy / dist) * enemy.speed * dt;
    }
  }
  // Towers acquire targets and fire
  for (const tower of state.towers) {
    tower.cooldown = Math.max(0, tower.cooldown - dt);
    if (tower.cooldown > 0) continue;
    let bestTarget: Target = null;

    for (const enemy of state.enemies) {
      const dist = Math.hypot(enemy.x - tower.x, enemy.y - tower.y);
      if (dist <= tower.range && (!bestTarget || enemy.waypointIndex > bestTarget.waypointIndex)) {
        bestTarget = enemy;
      }
    }
    if (bestTarget) {
      state.projectiles.push({
        x: tower.x,
        y: tower.y,
        targetId: bestTarget.id,
        speed: BASIC_TOWER.projectileSpeed,
        damage: tower.damage
      });
      tower.cooldown = 1 / tower.fireRate;
    }
  }
  // Move projectiles & resolve hits
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    const target = state.enemies.find((e) => e.id === proj.targetId);

    if (!target) {
      state.projectiles.splice(i, 1);
      continue;
    }

    const dx = target.x - proj.x;
    const dy = target.y - proj.y;
    const dist = Math.hypot(dx, dy);
    const hitRadius = Math.max(8, proj.speed * dt);

    if (dist <= hitRadius) {
      target.hp -= proj.damage;
      if (target.hp <= 0) {
        const idx = state.enemies.indexOf(target);
        if (idx !== -1) {
          state.enemies.splice(idx, 1);
          state.gold += target.reward;
          hudDirty = true;
        }
      }
      state.projectiles.splice(i, 1);
    } else {
      proj.x += (dx / dist) * proj.speed * dt;
      proj.y += (dy / dist) * proj.speed * dt;
    }
  }
  return hudDirty;
}

