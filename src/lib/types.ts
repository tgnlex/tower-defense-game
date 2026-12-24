

export interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  waypointIndex: number;
  reward: number;
}

export interface Tower {
  col: number;
  row: number;
  x: number;
  y: number;
  range: number;
  damage: number;
  fireRate: number;
  cooldown: number;
}

export interface Projectile {
  x: number;
  y: number;
  targetId: number;
  speed: number;
  damage: number;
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
}
