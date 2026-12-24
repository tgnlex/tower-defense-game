import './style/app.css';
import { COLS, ROWS, TILE_SIZE } from './lib/constants';
import { renderGame } from './modules/renderer';
import { mountUI, updateHUD } from './modules/ui';
import {
  createInitialState,
  startNextWave,
  tryBuildTower,
  updateSimulation
} from './modules/simulation';

const ui = mountUI('#app');
const state = createInitialState();

ui.canvas.addEventListener('mousemove', (e) => {
  const rect = ui.canvas.getBoundingClientRect();
  const col = Math.floor((e.clientX - rect.left) / TILE_SIZE);
  const row = Math.floor((e.clientY - rect.top) / TILE_SIZE);
  state.hoverTile = col >= 0 && col < COLS && row >= 0 && row < ROWS ? { col, row } : null;
})

ui.canvas.addEventListener('mouseleave', () => {
  state.hoverTile = null;
})

ui.canvas.addEventListener('click', () => {
  if (!state.hoverTile) return;
  if (tryBuildTower(state, state.hoverTile.col, state.hoverTile.row)) {
    updateHUD(ui, state);
  }
});

ui.button.addEventListener('click', () => {
  if (startNextWave(state)) {
    updateHUD(ui, state)
  }
});

let lastTime = performance.now();

function gameLoop(now: number) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  if (updateSimulation(state, dt)) {
    updateHUD(ui, state);
  }
  renderGame(ui.ctx, state);
  requestAnimationFrame(gameLoop);
}

updateHUD(ui, state);
requestAnimationFrame(gameLoop)
