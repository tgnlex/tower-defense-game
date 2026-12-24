import { INITIAL_STATE, TOWER_COST } from '../lib/constants.ts';

const layout = (content: string) =>  
`<main id="game-container">
    <div id="hud">
      <div class="stats">
        <div class="stat">Gold: <span id="gold-val">${INITIAL_STATE.gold}</span></div>
        <div class="stat">Lives: <span id="lives-val">${INITIAL_STATE.lives}</span></div>
        <div class="stat">Wave: <span id="wave-val">0</span></div>
      </div>
      <button id="wave-btn">Start Wave</button>
    </div>
    ${content}
    <div class="hint">Click any dark tile to build a Basic Tower (Cost: ${TOWER_COST} Gold)</div>
</main>`;

export default layout;
