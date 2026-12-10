export const COS = 0.866;
export const SIN = 0.5;

/** Projeção isométrica: `x` desce para a direita, `y` para a esquerda e `z` sobe. */
export const point = (x: number, y: number, z: number) =>
  `${((x - y) * COS).toFixed(1)},${((x + y) * SIN - z).toFixed(1)}`;
