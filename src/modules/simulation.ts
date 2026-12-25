import type { Enemy, State, Target } from '../lib/types.ts';
import { TOWER_DEFS, applyTowerUpgrade, createTower, getSellValue, getUpgradeCost } from './towers.ts';
import {
  BASIC_TOWER,
  INITIAL_STATE,
  MAP_GRID,
  TILE_SIZE,
  HALF_TILE,
  WAVE_CONFIG,
  WAYPOINTS,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  FLAME_HALF_ARC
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
    selectedTowerType: 'basic',
    sellMode: false,
    enemies: [],
    towers: [],
    projectiles: []
  };
}
export function resetGame(state: State): void {
  Object.assign(state, createInitialState());
}

export function canBuildTower(state: State, col: number, row: number): boolean {
  if (state.lives <= 0) return false;
  const isPath = MAP_GRID[row]?.[col] === 1;
  const hasTower = state.towers.some((t) => t.col === col && t.row === row);
  const cost = TOWER_DEFS[state.selectedTowerType].cost;
  return !isPath && !hasTower && state.gold >= cost;
}

export function tryBuildTower(state: State, col: number, row: number): boolean {
  if (!canBuildTower(state, col, row)) return false;
  const tower = createTower(state.selectedTowerType, col, row);
  state.gold -= tower.totalSpent;
  state.towers.push(tower);
  return true;
}

export function tryUpgradeTower(state: State, col: number, row: number): boolean {
  if (state.lives <= 0) return false;
  const tower = state.towers.find((t) => t.col === col && t.row === row);
  if (!tower) return false;

  const cost = getUpgradeCost(tower);
  if (cost === null || state.gold < cost) return false;

  state.gold -= cost;
  tower.totalSpent += cost;
  applyTowerUpgrade(tower);
  return true;
}

export function trySellTower(state: State, col: number, row: number): boolean {
  const index = state.towers.findIndex((t) => t.col === col && t.row === row);
  if (index === -1) return false;

  state.gold += getSellValue(state.towers[index]);
  state.towers.splice(index, 1);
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
    slowFactor: 1,
    slowTimer: 0,
    poisonDps: 0,
    poisonTimer: 0
  });
}
function applyProjectileEffects(enemy: Enemy, proj: Projectile): void {
  enemy.hp -= proj.damage;

  if (proj.slowFactor && proj.slowDuration) {
    enemy.slowFactor = Math.min(enemy.slowFactor, proj.slowFactor);
    enemy.slowTimer = Math.max(enemy.slowTimer, proj.slowDuration);
  }

  if (proj.poisonDps && proj.poisonDuration) {
    enemy.poisonDps = Math.max(enemy.poisonDps, proj.poisonDps);
    enemy.poisonTimer = Math.max(enemy.poisonTimer, proj.poisonDuration);
  }
}

export function updateSimulation(state: State, dt: number): boolean {
  if (state.lives <= 0) return false;
  let hudDirty = false;
  const wasWaveActive = state.enemiesToSpawn > 0 || getTotalEnemies(state) > 0;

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
    
    // Poison damage over time
    if (enemy.poisonTimer > 0) {
      enemy.poisonTimer = Math.max(0, enemy.poisonTimer - dt);
      enemy.hp -= enemy.poisonDps * dt;
      if (enemy.poisonTimer === 0) enemy.poisonDps = 0;

      if (enemy.hp <= 0) {
        state.enemies.splice(i, 1);
        state.gold += enemy.reward;
        hudDirty = true;
        continue;
      }
    }

    if (enemy.slowTimer > 0) {
      enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
      if (enemy.slowTimer === 0) enemy.slowFactor = 1;
    }

    const effectiveSpeed = enemy.speed * enemy.slowFactor;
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
      enemy.x += (dx / dist) * effectiveSpeed * dt;
      enemy.y += (dy / dist) * effectiveSpeed * dt;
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

    if (!bestTarget) {
      tower.aimAngle = undefined;
      continue;
    }

    const def = TOWER_DEFS[tower.type];
    const angle = Math.atan2(bestTarget.y - tower.y, bestTarget.x - tower.x);
    tower.aimAngle = angle;

    if (def.delivery === 'cone') {
      //. flame thrower
      for (let j = getTotalEnemies(state) - 1; j >= 0; j--) {
        const enemy = state.enemies[j];
        const dist = Math.hypot(enemy.x - tower.x, enemy.y - tower.y);
        if (dist > tower.range) continue;

        const angleToEnemy = Math.atan2(enemy.y - tower.y, enemy.x - tower.x);
        const angleDiff = Math.atan2(
          Math.sin(angleToEnemy - angle),
          Math.cos(angleToEnemy - angle)
        );

        if (Math.abs(angleDiff) <= FLAME_HALF_ARC) {
          enemy.hp -= tower.damage / tower.fireRate;
          if (enemy.hp <= 0) {
            state.enemies.splice(j, 1);
            state.gold += enemy.reward;
            hudDirty = true;
          }
        }
      }
      tower.cooldown = 1 / tower.fireRate;
    } else {
      const speed = def.projectileSpeed ?? 350;
      const pierceCount = tower.pierceCount ?? 1;
      const isPiercing = pierceCount > 1;

      state.projectiles.push({
        x: tower.x,
        y: tower.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        targetId: isPiercing ? null : bestTarget.id,
        speed,
        damage: tower.damage,
        color: def.projectileColor ?? '#facc15',
        pierceRemaining: pierceCount,
        hitEnemyIds: new Set(),
        splashRadius: tower.splashRadius,
        slowFactor: tower.slowFactor,
        slowDuration: tower.slowDuration,
        poisonDps: tower.poisonDps,
        poisonDuration: tower.poisonDuration,
      });
      tower.cooldown = 1 / tower.fireRate;
    }
  }
  // Move projectiles & resolve hits
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    if (proj.targetId !== null) {
      const target = state.enemies.find((e) => e.id === proj.targetId);
      if (!target) {
        state.projectiles.splice(i, 1);
        continue;
      }
      const angle = Math.atan2(target.y - proj.y, target.x - proj.x);
      proj.vx = Math.cos(angle) * proj.speed;
      proj.vy = Math.sin(angle) * proj.speed;

    }

    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    // clean up piercing bullets that leave the map
    if (proj.x < -50 || proj.x > CANVAS_WIDTH + 59 || proj.y < -50 || proj.y > CANVAS_HEIGHT + 50) {
      state.projectiles.splice(i, 1);
      continue
    }
    const hitRadius = Math.max(14, proj.speed * dt * 0.5);

    for ( let j = getTotalEnemies(state) - 1; j >= 0; j--) {
      const enemy = state.enemies[j];
      if (!enemy || proj.hitEnemyIds.has(enemy.id)) continue;

      if (Math.hypot(enemy.x - proj.x, enemy.y - proj.y) <= hitRadius) {
        proj.hitEnemyIds.add(enemy.id);
        proj.pierceRemaining--;

        const affectedEnemies = proj.splashRadius
          ? state.enemies.filter(
              (e) => Math.hypot(e.x - enemy.x, e.y - enemy.y) <= proj.splashRadius!
            )
          : [enemy];

          for (const victim of affectedEnemies) {
            applyProjectileEffects(victim, proj);
            if (victim.hp <= 0) {
              const idx = state.enemies.indexOf(victim);
              if (idx !== -1) {
                state.enemies.splice(idx, 1);
                state.gold += victim.reward;
                hudDirty = true
              }
            }
          }
          if (proj.pierceRemaining <= 0) {
            state.projectiles.splice(i, 1);
          }
          break;
      }
    }
  }
  const isWaveActive = state.enemiesToSpawn > 0 || getTotalEnemies(state) > 0;
  if (wasWaveActive && !isWaveActive && state.lives > 0) {
    state.gold += WAVE_CONFIG.waveClearBaseBonus + state.wave * WAVE_CONFIG.waveClearBonusPerWave;
    hudDirty = true;
  }

  return hudDirty;
}


