import type { Vector2D } from './types.ts';
import type { TowerType } from './types.ts';

export const TILE_SIZE: number = 50;
export const HALF_TILE: number = TILE_SIZE / 2;

export const COLS: number = 16;
export const ROWS: number = 12;

export const CANVAS_WIDTH: number = COLS * TILE_SIZE;
export const CANVAS_HEIGHT: number = ROWS * TILE_SIZE;

export const FLAME_HALF_ARC = Math.PI / 6;

export const TOWER_COST: number = 50;

export const MAP_GRID: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export const WAYPOINTS: Vector2D[] = [
  { x: 0 * TILE_SIZE + 25,  y: 1 * TILE_SIZE + 25 },
  { x: 3 * TILE_SIZE + 25,  y: 1 * TILE_SIZE + 25 },
  { x: 3 * TILE_SIZE + 25,  y: 5 * TILE_SIZE + 25 },
  { x: 6 * TILE_SIZE + 25,  y: 5 * TILE_SIZE + 25 },
  { x: 6 * TILE_SIZE + 25,  y: 3 * TILE_SIZE + 25 },
  { x: 10 * TILE_SIZE + 25, y: 3 * TILE_SIZE + 25 },
  { x: 10 * TILE_SIZE + 25, y: 7 * TILE_SIZE + 25 },
  { x: 13 * TILE_SIZE + 25, y: 7 * TILE_SIZE + 25 },
  { x: 13 * TILE_SIZE + 25, y: 9 * TILE_SIZE + 25 },
  { x: 16 * TILE_SIZE + 25, y: 9 * TILE_SIZE + 25 },
];

export const INITIAL_STATE = {
  gold: 100,
  lives: 30
} as const;

export const BASIC_TOWER = {
  cost: TOWER_COST,
  range: 140,
  damage: 25, 
  fireRate: 1.5,
  projectileSpeed: 350,
}

export const WAVE_CONFIG = {
  baseEnemies: 5,
  enemiesPerWave: 3,
  spawnInterval: 0.8,
  baseEnemyHp: 40,
  hpPerWave: 20,
  baseEnemySpeed: 65,
  speedPerWave: 14, 
  baseReward: 15,
  rewardPerWave: 5,
  waveClearBaseBonus: 25,
  waveClearBonusPerWave: 10
} as const;

export const RGB = {
    slate50a35: `rgba(248, 250, 252, 0.35)`,
    slate500: 'rgba(15, 23, 42, 1)',
    slate700:'rgba(51, 65, 85, 1)',
    slate800: 'rgba(30, 41, 59, 1)',
    slate900: 'rgba(15, 23, 42, 1)',
    sky400: 'rgba(56, 189, 248, 1)',
    sky400a25: 'rgba(56, 189, 248, 0.25)',
    sky400a30: 'rgba(56, 189, 248, 0.3)',
    sky600: 'rgba(2, 132, 199, 1)',
    red500: 'rgba(239, 68, 68, 0.25)',
    rose500: 'rgba(244, 63, 94, 1)',
    green500: 'rgba(34, 197, 94, 1)',
    yellow400: 'rgba(250, 204, 21, 1)',
    orange500a28: 'rgba(249, 115, 22, 0.28)'
} as const;

export const TOWER_LIST: TowerType[] = [
  "basic",
  "slow",
  "sniper",
  "splash",
  "laser",
  "poison",
  "flame"
];

export const UPGRADE_CONFIG = {
  maxLevel: 3, 
  costMultiplier: 0.75,
  damageMultiplier: 1.35,
  rangeMultiplier: 1.1, 
  refundRate: 0.7,
} as const;
