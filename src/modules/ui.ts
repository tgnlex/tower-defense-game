import type { State, TowerType, UIElements } from '../lib/types.ts';
import { TOWER_COST, TOWER_LIST } from '../lib/constants.ts';
import { getTotalEnemies } from './simulation.ts';
import { select } from '../lib/utils.ts'
import { TOWER_DEFS } from './towers.ts';
import layout from '../templates/layout.ts';
import content from '../templates/canvas.ts'

export function mountUI(root: string = '#app', onSelectTower?: (type: TowerType) => void): UIElements {
  const app = select<HTMLElement>(root);
  app.innerHTML = layout(content)
  const sellBtn = select<HTMLButtonElement>('#sell-btn');
  const canvas = select<HTMLCanvasElement>('#game-canvas');
  const gold = select<HTMLElement>('#gold-val');
  const lives = select<HTMLElement>('#lives-val');
  const wave = select<HTMLElement>('#wave-val');
  const button = select<HTMLButtonElement>('#wave-btn');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2d canvas context.');
  const towerButtons = {} as Record<TowerType, HTMLButtonElement>;
  for (const type of TOWER_LIST) {
    towerButtons[type] = select<HTMLButtonElement>(`.tower-btn[data-tower="${type}"]`)
  }

  const towerBar = select<HTMLElement>('#tower-bar')
  towerBar.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.tower-btn');
    if (!btn) return;
    const type = btn.dataset.tower as TowerType | undefined;
    if (type && onSelectTower) {
      onSelectTower(type);
    }
  });

  return {
    canvas,
    ctx,
    gold,
    lives,
    wave,
    button,
    sellBtn,
    towerButtons,
  }
}

export function updateHUD(ui: UIElements, state: State): void {
  ui.gold.textContent = state.gold.toString();
  ui.lives.textContent = state.lives.toString();
  ui.wave.textContent = state.wave.toString();
  ui.sellBtn.classList.toggle('active', state.sellMode);
  ui.sellBtn.disabled = state.towers.length === 0 || state.lives <= 0;
  
  const isGameOver = state.lives <= 0;
  const waveInProgress = state.enemiesToSpawn > 0 || getTotalEnemies(state) > 0;
  
  ui.button.disabled = !isGameOver && waveInProgress;
  ui.button.classList.toggle('restart-btn', isGameOver);
  ui.button.textContent = 
    state.lives <= 0
      ? 'Game Over - Play Again'
      : waveInProgress
        ? 'Wave in progress'
        : `Start Wave ${state.wave + 1}`;

  for (const type of TOWER_LIST) {
    const btn = ui.towerButtons[type];
    const cost = TOWER_DEFS[type].cost;
    btn.classList.toggle('active', !state.sellMode && state.selectedTowerType === type);
    btn.disabled = state.gold < cost || state.lives <= 0;
    
  }
}

