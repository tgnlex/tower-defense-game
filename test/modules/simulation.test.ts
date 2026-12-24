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
});

