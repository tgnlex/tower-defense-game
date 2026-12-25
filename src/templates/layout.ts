import { INITIAL_STATE, TOWER_COST, TOWER_LIST } from '../lib/constants.ts';
import { TOWER_DEFS  } from '../modules/towers.ts';

const layout = (canvas: string) =>   {
  const towerButtonsHtml = TOWER_LIST.map((type) => {
    const def = TOWER_DEFS[type];
    return `<button type="button" class="tower-btn" data-tower="${type}" style="--tower-color: ${def.color}">
              <span class="tower-swatch"></span>
              <span class="tower-name">${def.name}</span>
              <span class="tower-cost">${def.cost}g</span>
            </button>`
  }).join('');

  return `<main id="game-container">
    <div id="hud">
      <div class="stats">
        <div class="stat">Gold: <span id="gold-val">${INITIAL_STATE.gold}</span></div>
        <div class="stat">Lives: <span id="lives-val">${INITIAL_STATE.lives}</span></div>
        <div class="stat">Wave: <span id="wave-val">0</span></div>
      </div>
      <button id="wave-btn">Start Wave</button>
    </div>
    <div id="tower-bar" role="toolbar" aria-label="Tower selection">
      ${towerButtonsHtml}
      <button type="button" id="sell-btn" class="tower-btn sell-btn">Sell</button>
    </div>
    <!---- GAME BOARD ----->
           ${canvas}
    <!---- ########## ----->
    <div class="hint">Click any dark tile to build a Basic Tower (Cost: ${TOWER_COST} Gold)</div>
  </main>`;
}
export default layout;
