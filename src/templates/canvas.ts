import { COLS, ROWS, TILE_SIZE } from '../lib/constants.ts';

const template = `
  <canvas 
    id="game-canvas" 
    width="${COLS * TILE_SIZE}" 
    height="${ROWS * TILE_SIZE}">
  </canvas>`;

  export default template;
