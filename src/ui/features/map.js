import { tex } from '../../world/util.js';
export const MAP = 200; // metres across
export function mapTexture() {
  return tex(1024, 1024, (c, W) => {
    const s = W / MAP, X = (x) => (x + MAP / 2) * s, Z = (z) => (z + MAP / 2) * s; c.fillStyle = '#5f676b'; c.fillRect(0, 0, W, W); c.fillStyle = '#9aa1a3'; c.fillRect(X(-8.5), 0, 17 * s, W); c.fillRect(0, Z(-38), W, 16 * s); c.fillStyle = '#c9cdcc'; c.fillRect(X(-4.5), 0, 9 * s, W); c.fillRect(0, Z(-34), W, 8 * s); c.fillStyle = '#6f9a72'; c.fillRect(X(-71), Z(-91), 62 * s, 53 * s); c.fillStyle = '#d9c48a'; c.fillRect(X(25), Z(-56), 22 * s, 16 * s);
  }, { repeat: true });
}
