export type TowerType = 'basic' | 'sniper' | 'splash' | 'laser' | 'flame' | 'slow' | 'poison'
export type AttackDelivery = 'projectile' | 'cone';

export interface TowerDefinition {
  name: string;
  cost: number;
  range: number;
  damage: number;
  fireRate: number;
  delivery: AttackDelivery;
  color: string;
  projectileSpeed?: number;
  projectileColor?: string;
  pierceCount?: number;     // e.g., 4 for laser (undefined/1 = normal single-hit)
  splashRadius?: number;
  slowFactor?: number;
  slowDuration?: number;
  poisonDps?: number;
  poisonDuration?: number;
}

export interface Tower {
  col: number;
  row: number;
  x: number;
  y: number;
  type: TowerType;
  level: number;
  totalSpent: number;
  range: number;
  damage: number;
  fireRate: number;
  cooldown: number;
  aimAngle?: number;
  pierceCount?: number;
  splashRadius?: number;
  slowFactor?: number;
  slowDuration?: number;
  poisonDps?: number;
  poisonDuration?: number;
}
export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetId: number | null;  // null for straight-line piercing bolts
  speed: number;
  damage: number;
  color: string;
  pierceRemaining: number;
  hitEnemyIds: Set<number>;
  splashRadius?: number;
  slowFactor?: number;
  slowDuration?: number;
  poisonDps?: number;
  poisonDuration?: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  waypointIndex: number;
  reward: number;
}

export type Vector2D = { x: number, y: number }
export type Tile = { col: number; row: number;}
export type HoverTile = Tile | null;
export type Target = Enemy | null;

export interface State {
  gold: number;
  lives: number;
  wave: number;
  enemiesToSpawn: number;
  spawnTimer: number;
  nextEnemyId: number;
  hoverTile: HoverTile;
  enemies: Enemy[];
  towerts: Tower[];
  projectiles: Projectile[];
}

export interface UIElements {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  gold: HTMLElement;
  lives: HTMLElement;
  wave: HTMLElement;
  button: HTMLButtonElement;
  towerButtons: Record<TowerType, HTMLButtonElement>;
}
