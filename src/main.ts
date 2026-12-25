import './style/app.css';
import { COLS, ROWS, TILE_SIZE, TOWER_LIST } from './lib/constants';
import { renderGame } from './modules/renderer';
import { mountUI, updateHUD } from './modules/ui';
import {
  createInitialState,
  resetGame,
  startNextWave,
  tryBuildTower,
  tryUpgradeTower,
  trySellTower,
  updateSimulation
} from './modules/simulation';


const state = createInitialState();
const ui = mountUI('#app', (type) => {
  state.sellMode = false;
  state.selectedTowerType = type;
  updateHUD(ui, state);
});

window.addEventListener('keydown', (e) => {
  const index = Number(e.key) - 1;
  if (index >= 0 && index < TOWER_LIST.length) {
    state.selectedTowerType = TOWER_LIST[index];
    updateHUD(ui, state);
  }
})

ui.canvas.addEventListener('mousemove', (e) => {
  const rect = ui.canvas.getBoundingClientRect();
  const col = Math.floor((e.clientX - rect.left) / TILE_SIZE);
  const row = Math.floor((e.clientY - rect.top) / TILE_SIZE);
  state.hoverTile = col >= 0 && col < COLS && row >= 0 && row < ROWS ? { col, row } : null;
})

ui.canvas.addEventListener('mouseleave', () => {
  state.hoverTile = null;
})

ui.canvas.addEventListener('click', (e) => {
  if (!state.hoverTile) return;
  const { col, row } = state.hoverTile;
  
  if (state.sellMode || e.shiftKey) {
    if (trySellTower(state, col, row)) {
      if (state.towers.length === 0) state.sellMode = false;
      updateHUD(ui, state);
    }
    return;
  }
  if (tryBuildTower(state, col, row) || tryUpgradeTower(state, col, row)) {
    updateHUD(ui, state);
  }
});

ui.canvas.addEventListener('contextMenu', (e) => {
  e.preventDefault();
  const rect = ui.canvas.getBoundClientRect();
  const col = Math.floor((e.clientX - rect.left) / TILE_SIZE);
  const row = Math.floor((e.clientY - rect.top) / TILE_SIZE);

  if (trySellTower(state, col, row)) {
    updateHUD(ui, state);
  }
})

ui.button.addEventListener('click', () => {
  if (state.lives <= 0) {
    resetGame(state);
    updateHUD(ui, state);
    return;
  }
  if (startNextWave(state)) {
    updateHUD(ui, state)
  }
});

ui.sellBtn.addEventListener('click', () => {
  state.sellMode = !state.sellMode;
  updateHUD(ui, state);
})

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
