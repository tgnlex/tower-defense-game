import type { Tower, TowerDefinition, TowerType } from '../lib/types.ts';
import { HALF_TILE, TILE_SIZE, UPGRADE_CONFIG } from '../lib/constants.ts';
import { TOWER_LIST } from '../lib/constants.ts';

export const TOWER_DEFS: Record<TowerType, TowerDefinition> = {
  basic: {
    name: 'Basic',
    cost: 50,
    range: 140,
    damage: 25,
    fireRate: 1.5,
    delivery: 'projectile',
    color: '#38bdf8',
    projectileSpeed: 350,
    projectileColor: '#facc15',
  },
  slow: {
    name: 'Frost',
    cost: 75,
    range: 120,
    damage: 10,
    fireRate: 1.2,
    delivery: 'projectile',
    color: '#818cf8',
    projectileSpeed: 320,
    projectileColor: '#a5b4fc',
    slowFactor: 0.5,
    slowDuration: 2.0,
  },
  sniper: {
    name: 'Sniper',
    cost: 100,
    range: 260,
    damage: 85,
    fireRate: 0.6,
    delivery: 'projectile',
    color: '#34d399',
    projectileSpeed: 650,
    projectileColor: '#6ee7b7',
  },
  splash: {
    name: 'Cannon',
    cost: 125,
    range: 130,
    damage: 35,
    fireRate: 0.8,
    delivery: 'projectile',
    color: '#fb923c',
    projectileSpeed: 280,
    projectileColor: '#fdba74',
    splashRadius: 65,
  },
  laser: {
    name: 'Laser',
    cost: 110,
    range: 170,
    damage: 30,
    fireRate: 1.1,
    delivery: 'projectile',
    color: '#e879f9',
    projectileSpeed: 550,
    projectileColor: '#f0abfc',
    pierceCount: 4,
  },
  poison: {
    name: 'Venom',
    cost: 90,
    range: 135,
    damage: 10,
    fireRate: 1.0,
    delivery: 'projectile',
    color: '#a3e635',
    projectileSpeed: 340,
    projectileColor: '#bef264',
    poisonDps: 18,
    poisonDuration: 3.0,
  },
  flame: {
    name: 'Flame',
    cost: 115,
    range: 95,
    damage: 45, // Damage per second applied to enemies in cone
    fireRate: 4.0,
    delivery: 'cone',
    color: '#f97316',
  },
};



export function createTower(type: TowerType, col: number, row: number): Tower {
  const def = TOWER_DEFS[type];
  return {
    col,
    row,
    x: col * TILE_SIZE + HALF_TILE,
    y: row * TILE_SIZE + HALF_TILE,
    type,
    level: 1,
    totalSpent: def.cost,
    range: def.range,
    damage: def.damage,
    fireRate: def.fireRate,
    cooldown: 0,
    pierceCount: def.pierceCount,
    splashRadius: def.splashRadius,
    slowFactor: def.slowFactor,
    slowDuration: def.slowDuration,
    poisonDps: def.poisonDps,
    poisonDuration: def.poisonDuration,
  };
}

export function getUpgradeCost(tower: Tower): number | null {
  if (tower.level >= UPGRADE_CONFIG.maxLevel) return null;
  return Math.round(TOWER_DEFS[tower.type].cost * UPGRADE_CONFIG.costMultiplier * tower.level);
}

export function applyTowerUpgrade(tower: Tower): void {
  tower.level++;
  tower.damage = Math.round(tower.damage * UPGRADE_CONFIG.damageMultiplier);
  tower.range = Math.round(tower.range * UPGRADE_CONFIG.rangeMultiplier);
  if (tower.poisonDps) {
    tower.poisonDps = Math.round(tower.poisonDps * UPGRADE_CONFIG.damageMultiplier);
  }
}

export function getSellValue(tower: Tower): number {
  return Math.round(tower.totalSpent * UPGRADE_CONFIG.refundRate);
}
