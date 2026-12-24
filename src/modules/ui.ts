import type { State, UIElements } from '../lib/types.ts';
import { TOWER_COST } from '../lib/constants.ts';
import { getTotalEnemies } from './simulation.ts';
import { select } from '../lib/utils.ts'
import layout from '../templates/layout.ts';
import content from '../templates/canvas.ts'

export function mountUI(root: string = '#app'): UIElements {
  const app = select<HTMLElement>(root);
  app.innerHTML = layout(content)

  const canvas = select<HTMLCanvasElement>('#game-canvas');
  const gold = select<HTMLElement>('#gold-val');
  const lives = select<HTMLElement>('#lives-val');
  const wave = select<HTMLElement>('#wave-val');
  const button = select<HTMLButtonElement>('#wave-btn');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2d canvas context.');
  
  return {
    canvas,
    ctx,
    gold,
    lives,
    wave,
    button
  }
}

export function updateHUD(ui: UIElements, state: State): void {
  ui.gold.textContent = state.gold.toString();
  ui.lives.textContent = state.lives.toString();
  ui.wave.textContent = state.wave.toString();

  const waveInProgress = state.enemiesToSpawn > 0 || getTotalEnemies(state) > 0;
  ui.button.disabled = waveInProgress || state.lives <= 0;
  ui.button.textContent = 
    state.lives <= 0
      ? 'Game Over'
      : waveInProgress
        ? 'Wave in progress'
        : `Start Wave ${state.wave + 1}`;
}
