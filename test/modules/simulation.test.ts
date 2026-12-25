import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../src/lib/types.ts';
import {
  BASIC_TOWER,
  INITIAL_STATE,
  MAP_GRID,
  UPGRADE_CONFIG,
  WAVE_CONFIG,
  WAYPOINTS,
} from '../../src/lib/constants';
import {
  canBuildTower,
  createInitialState,
  startNextWave,
  tryBuildTower,
  trySellTower,
  tryUpgradeTower,
  updateSimulation,
} from '../../src/modules/simulation';
import {
  TOWER_DEFS,
  getSellValue,
  getUpgradeCost,
} from '../../src/modules/towers';

function findTiles() {
  let buildable = { col: 0, row: 0};
  let path = { col: 0, row: 0 };

  for (let r = 0; r < MAP_GRID.length; r++) {
    for (let c = 0; c < MAP_GRID[r].length; c++) {
      if (MAP_GRID[r][c] === 0) buildable = { col: c, row: r };
      if (MAP_GRID[r][c] === 1) path = { col: c, row: r };
    }
  }
  return { buildable, path };
}
function makeEnemy(overrides: Partial<Enemy> = {}): Enemy {
  return {
    id: 1,
    x: WAYPOINTS[0].x,
    y: WAYPOINTS[0].y,
    hp: 40,
    maxHp: 40,
    speed: 0,
    slowTimer: 0,
    slowFactor: 1,
    poisonTimer: 0,
    poisonDps: 0,
    waypointIndex: 0,
    reward: 15,
    ...overrides,
  };
}

describe('Tower Defense Simulation', () => {
  const { buildable, path } = findTiles()
  describe('Tower Placement, Upgrades, Selling.', () => {
    it('allows building on an empty non-path tile when gold is sufficient.', () => {
      const state = createInitialState();

      expect(canBuildTower(state, buildable.col, buildable.row)).toBe(true);
      const built = tryBuildTower(state, buildable.col, buildable.row);

      expect(built).toBe(true);
      expect(state.towers).toHaveLength(1);
      expect(state.gold).toBe(INITIAL_STATE.gold - BASIC_TOWER.cost);
    });
    it('prevents building on path tiles, or with insufficient gold.', () => {
      const state = createInitialState();
      // Path Tile Test
      expect(tryBuildTower(state, path.col, path.row)).toBe(false);
      // Occupied Tile Test
      tryBuildTower(state, buildable.col, buildable.row);
      expect(tryBuildTower(state, buildable.col, buildable.row)).toBe(false);
      // Insufficient Gold test
      state.gold = BASIC_TOWER.cost - 1;
      expect(canBuildTower(state, buildable.col + 1, buildable.row + 1)).toBe(false);

    });
  });
  it('upgrades a tower up to maxLevel and caps further upgrades', () => {
    const state = createInitialState();
    state.gold = 500;
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];
    const baseDamage = tower.damage;
    const upgradeCost = getUpgradeCost(tower)!;

    expect(tryUpgradeTower(state, buildable.col, buildable.row)).toBe(true);
    expect(tower.level).toBe(2);
    expect(tower.damage).toBeGreaterThan(baseDamage);
    expect(tower.totalSpent).toBe(TOWER_DEFS.basic.cost + upgradeCost);

    expect(tryUpgradeTower(state, buildable.col, buildable.row)).toBe(true);
    expect(tower.level).toBe(UPGRADE_CONFIG.maxLevel);
    expect(getUpgradeCost(tower)).toBeNull();
    
    expect(tryUpgradeTower(state, buildable.col, buildable.row)).toBe(false);
  });
  it('sells a tower and refunds 70% of total gold invested', () => {
    const state = createInitialState();
    state.gold = 500;
    tryBuildTower(state, buildable.col, buildable.row);
    tryUpgradeTower(state, buildable.col, buildable.row);

    const expectedRefund = getSellValue(state.towers[0]);
    const goldBeforeSell = state.gold;

    expect(trySellTower(state, buildable.col, buildable.row)).toBe(true);
    expect(state.towers).toHaveLength(0);
    expect(state.gold).toBe(goldBeforeSell + expectedRefund);
    
});
describe('Wave Management', () => {
  it('starts wave 1 and queues the expected number of enemies', () => {
      const state = createInitialState();
      const started = startNextWave(state);

      expect(started).toBe(true);
      expect(state.wave).toBe(1);
      expect(state.enemiesToSpawn).toBe(WAVE_CONFIG.baseEnemies + WAVE_CONFIG.enemiesPerWave);
  });
  it('blocks starting a new wave while enemies remain or lives are 0', () => {
    const state = createInitialState();
    startNextWave(state);

    expect(startNextWave(state)).toBe(false);

    // Game Over State
    state.enemiesToSpawn = 0;
    state.enemies = [];
    state.lives = 0;
    expect(startNextWave(state)).toBe(false);
  });
});
describe('Combat & enemy lifecycle', () => {
    it('spawns an enemy on the first update tick of a wave', () => {
      const state = createInitialState();
      startNextWave(state);

      updateSimulation(state, 0.016);

      expect(state.enemies).toHaveLength(1);
      expect(state.enemiesToSpawn).toBe(WAVE_CONFIG.baseEnemies + WAVE_CONFIG.enemiesPerWave - 1);
  });
  it('deducts life and marks HUD dirty when an enemy reaches the final waypoint', () => {
    const state = createInitialState();
    const lastWaypoint = WAYPOINTS[WAYPOINTS.length - 1];

    state.enemies.push(makeEnemy({ x: lastWaypoint.x - 1, y: lastWaypoint.y, speed: 100, waypointIndex: WAYPOINTS.length - 1 }));

    const hudDirty = updateSimulation(state, 0.1);
    expect(hudDirty).toBe(true);
    expect(state.enemies).toHaveLength(0);
    expect(state.lives).toBe(INITIAL_STATE.lives - 1);
  });
  it('fires a projectile, eliminates an enemy and awards gold', () => {
    const state = createInitialState();
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];
    // Place a weak enemy right next to the tower
    state.enemies.push(makeEnemy({x: tower.x + 60, y: tower.y, hp: 10, reward: 25}));

    const goldBeforeKill = state.gold;
    updateSimulation(state, 0.016);
    expect(state.projectiles).toHaveLength(1);

    const hudDirty = updateSimulation(state, 0.15);
    expect(hudDirty).toBe(true);
    expect(state.enemies).toHaveLength(0);
    expect(state.projectiles).toHaveLength(0);
    expect(state.gold).toBe(goldBeforeKill + 25 + WAVE_CONFIG.waveClearBaseBonus);
  });
  it('Frost tower slows hit enemies', () => {
    const state = createInitialState();
    state.selectedTowerType = 'slow';
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];

    const enemy = makeEnemy({ x: tower.x + 10, y: tower.y, hp: 100, speed: 100 });
    state.enemies.push(enemy);

    updateSimulation(state, 0.016);
    updateSimulation(state, 0.05);

    expect(enemy.slowFactor).toBe(TOWER_DEFS.slow.slowFactor);
    expect(enemy.slowTimer).toBeGreaterThan(0);
  });
  it('Venom tower applies poison DoT that ticks down enemy HP', () => {
    const state =  createInitialState();
    state.selectedTowerType = 'poison';
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];

    const enemy = makeEnemy({ x: tower.x + 10, y: tower.y, hp: 200, maxHp: 200, });
    state.enemies.push(enemy);

    updateSimulation(state, 0.016);
    updateSimulation(state, 0.05);
    const hpAfterImpact = enemy.hp;

    updateSimulation(state, 1.0);
    expect(enemy.hp).toBeLessThan(hpAfterImpact);
  });

  it('Cannon tower damages clustered enemies with splash radius', () => {
    const state = createInitialState();
    state.gold = 500;
    state.selectedTowerType = 'splash';
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];

    const primary = makeEnemy({ id: 1, x: tower.x + 10, y: tower.y, hp: 100})
    const nearby = makeEnemy({ id: 2, x: tower.x + 30, y: tower.y, hp: 100})
    const farAway = makeEnemy({ id: 3, x: tower.x + 500, y: tower.y, hp: 100})
    
    state.enemies.push(primary, nearby, farAway);
    updateSimulation(state, 0.015);
    updateSimulation(state, 0.05);

    expect(primary.hp).toBe(100 - TOWER_DEFS.splash.damage);
    expect(nearby.hp).toBe(100 - TOWER_DEFS.splash.damage);
    expect(farAway.hp).toBe(100);
  });

  it('Laser tower pierces through multiple aligned enemies', () => {
    const state = createInitialState();
    state.gold = 500;
    state.selectedTowerType = 'laser';
    tryBuildTower(state, buildable.col, buildable.row);
    const tower = state.towers[0];

    const first = makeEnemy({ id: 1, x: tower.x + 15, y: tower.y, hp: 100, waypointIndex: 2 });
    const second = makeEnemy({ id: 2, x: tower.x + 45, y: tower.y, hp: 100, waypointIndex: 1});
    state.enemies.push(first, second);

    updateSimulation(state, 0.016);
    updateSimulation(state, 0.05);
    updateSimulation(state, 0.06);

    expect(first.hp).toBe(100 - TOWER_DEFS.laser.damage);
    expect(second.hp).toBe(100 - TOWER_DEFS.laser.damage);
    });
    it('Flame tower damages multiple enemies inside its frontal cone', () => {
      const state = createInitialState();
      state.gold = 500;
      state.selectedTowerType = 'flame';
      tryBuildTower(state, buildable.col, buildable.row);
      const tower = state.towers[0];

      const inCone1 = makeEnemy({ id: 1, x: tower.x + 30, y: tower.y, hp: 100 });
      const inCone2 = makeEnemy({ id: 2, x: tower.x + 40, y: tower.y + 5, hp: 100 });
      const behind = makeEnemy({ id: 3, x: tower.x - 40, y: tower.y, hp: 100 });
      state.enemies.push(inCone1, inCone2, behind);

      updateSimulation(state, 0.016);

      expect(inCone1.hp).toBeLessThan(100);
      expect(inCone2.hp).toBeLessThan(100);
      expect(behind.hp).toBe(100);
    });
  });
});
