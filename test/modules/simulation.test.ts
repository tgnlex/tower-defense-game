import { describe, expect, it } from 'vitest';
import {
  BASIC_TOWER,
  INITIAL_STATE,
  MAP_GRID,
  WAVE_CONFIG,
  WAYPOINTS,
} from '../../src/lib/constants';
import {
  canBuildTower,
  createInitialState,
  startNextWave,
  tryBuildTower,
  updateSimulation,
} from '../../src/modules/simulation';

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

describe('Tower Defense Simulation', () => {
  const { buildable, path } = findTiles()
  describe('Tower Placement', () => {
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
  describe('Wave Management', () => {
    it('starts wave 1 and queues the expected number of enemies', () => {
      const state = createInitialState();
      const started = startNextWave(state);
      expect(started).toBe(true);
      expect(state.wave).toBe(1);
      expect(state.enemiesToSpawn).toBe(WAVE_CONFIG.baseEnemies + WAVE_CONFIG.enemiesPerWave);
    })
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
  describe('Combat & enemy lifecycle', () => {
    it('spawns an enemy on the first update tick of a wave', () => {
    const state = createInitialState();
    startNextWave(state);

    updateSimulation(state, 0.016);

    expect(state.enemies).toHaveLength(1);
    expect(state.enemiesToSpawn).toBe(
      WAVE_CONFIG.baseEnemies + WAVE_CONFIG.enemiesPerWave - 1
    );
  });
  it('deducts life and marks HUD dirty when an enemy reaches the final waypoint', () => {
    const state = createInitialState();
    const lastWaypoint = WAYPOINTS[WAYPOINTS.length - 1];

    state.enemies.push({
      id: 1,
      x: lastWaypoint.x - 1,
      y: lastWaypoint.y,
      hp: 40, 
      maxHp: 40, 
      speed: 100,
      waypointIndex: WAYPOINTS.length - 1, 
      reward: 15,
    });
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
      state.enemies.push({
        id: 1,
        x: tower.x + 10,
        y: tower.y,
        hp: 10,
        maxHp: 40,
        speed: 0,
        waypointIndex: 0,
        reward: 25,
      });
      const goldBeforeKill = state.gold;
      updateSimulation(state, 0.016);
      expect(state.projectiles).toHaveLength(1);
      const hudDirty = updateSimulation(state, 0.05);
      expect(hudDirty).toBe(true);
      expect(state.enemies).toHaveLength(0);
      expect(state.projectiles).toHaveLength(0);
      expect(state.gold).toBe(goldBeforeKill + 25);
    });
  });
});
