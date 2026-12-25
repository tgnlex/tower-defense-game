// @vitest-environment happy-dom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOWER_LIST } from '../../src/lib/constants';
import { createInitialState } from '../../src/modules/simulation';
import { TOWER_DEFS, createTower } from '../../src/modules/towers';
import { mountUI, updateHUD } from '../../src/modules/ui';

describe('Game UI & HUD', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => ({} as unknown as CanvasRenderingContext2D)
    );
  });

  it('mounts HUD elements and all 7 tower buttons', () => {
    const ui = mountUI('#app');
    expect(ui.canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(ui.button).toBeInstanceOf(HTMLButtonElement);
    expect(ui.sellBtn).toBeInstanceOf(HTMLButtonElement)

    for (const type of TOWER_LIST) {
      expect(ui.towerButtons[type]).toBeInstanceOf(HTMLButtonElement);
    }
  });

  it('calls onSelectTower with the clicked tower type', () => {
    const onSelect = vi.fn();
    const ui = mountUI('#app', onSelect);

    ui.towerButtons.laser.click();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('laser');

    ui.towerButtons.flame.click();
    expect(onSelect).toHaveBeenCalledWith('flame');
  })
  it('updates gold, lives, wave and tower afforability states in updateHUD', () => {
    const ui = mountUI('#app');
    const state = createInitialState();

    state.selectedTowerType = 'basic';
    updateHUD(ui, state);
    
    expect(ui.gold.textContent).toBe('100');
    expect(ui.lives.textContent).toBe('30');
    expect(ui.wave.textContent).toBe('0');
    expect(ui.button.disabled).toBe(false);
    expect(ui.button.textContent).toBe('Start Wave 1');

    expect(ui.towerButtons.basic.classList.contains('active')).toBe(true);
    expect(ui.towerButtons.basic.disabled).toBe(false);
    expect(ui.towerButtons.splash.disabled).toBe(true);

    state.gold = 200;
    updateHUD(ui, state);
    expect(ui.towerButtons.splash.disabled).toBe(false);
  });
  it('disables wave button during active waves and displays Game Over at 0 lives', () => {
    const ui = mountUI('#app');
    const state = createInitialState();

    state.wave = 1;
    state.enemiesToSpawn = 3;
    updateHUD(ui, state);

    expect(ui.button.disabled).toBe(true);
    expect(ui.button.textContent).toBe('Wave in progress');

    state.enemiesToSpawn = 0;
    state.lives = 0;
    updateHUD(ui, state);

    expect(ui.button.disabled).toBe(false);
    expect(ui.button.textContent).toBe('Game Over - Play Again');
  });
  it('toggles Sell button active state and disables it when no towers exist', () => {
    const ui = mountUI('#app')
    const state = createInitialState();

    updateHUD(ui, state);
    expect(ui.sellBtn.disabled).toBe(true);
    expect(ui.sellBtn.classList.contains('active')).toBe(false);

    state.towers.push(createTower('basic', 1, 1));
    state.sellMode = true;
    updateHUD(ui, state);

    expect(ui.sellBtn.disabled).toBe(false);
    expect(ui.sellBtn.classList.contains('active')).toBe(true);
    expect(ui.towerButtons.basic.classList.contains('active')).toBe(false);
  });
});
