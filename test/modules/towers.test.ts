import { describe, expect, it } from 'vitest';
import { TOWER_LIST, UPGRADE_CONFIG } from '../../src/lib/constants';
import {
  TOWER_DEFS,
  applyTowerUpgrade,
  createTower,
  getSellValue,
  getUpgradeCost,
} from '../../src/modules/towers';

describe('Tower Definitions ^ Economy', () => {
  it('defines valid stats for every tower in TOWER_LIST', () => {
    for (const type of TOWER_LIST) {
      const def = TOWER_DEFS[type];
      expect(def).toBeDefined();
      expect(def.cost).toBeGreaterThan(0);
      expect(def.range).toBeGreaterThan(0);
      expect(def.damage).toBeGreaterThan(0);
    }
  })
  it('scales upgrade costs by level and returns null at maxLevel', () => {
    const tower = createTower('basic', 2, 3);
    const lvl1Cost = getUpgradeCost(tower);
    expect(lvl1Cost).toBe(Math.round(TOWER_DEFS.basic.cost * UPGRADE_CONFIG.costMultiplier * 1));
    
    applyTowerUpgrade(tower);
    const lvl2Cost = getUpgradeCost(tower);
    expect(lvl2Cost).toBe(Math.round(TOWER_DEFS.basic.cost * UPGRADE_CONFIG.costMultiplier * 2));
    
    applyTowerUpgrade(tower);
    expect(tower.level).toBe(UPGRADE_CONFIG.maxLevel);
    expect(getUpgradeCost(tower)).toBeNull();
  })
  it('Calculates sell value as 70% of totalSpent', () => {
    const tower = createTower('sniper', 1, 1);
    tower.totalSpent = 200;
    expect(getSellValue(tower)).toBe(Math.round(200 * UPGRADE_CONFIG.refundRate));
  })
})
