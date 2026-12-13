/**
 * Plano del piso, en unidades propias (ANCHO x ALTO). Cada estante se ubica por su código.
 * Para mover uno basta cambiar sus números.
 */
export const ANCHO = 560
export const ALTO = 825

const VERTICAL = { ancho: 75, alto: 160 }
const HORIZONTAL = { ancho: 132, alto: 72 }

export const LUGARES = {
  // Junto a la puerta y los ascensores
  A: { x: 160, y: 655, ...VERTICAL },
  B: { x: 460, y: 655, ...VERTICAL },
  // A los lados del pasillo
  C: { x: 160, y: 365, ...VERTICAL },
  D: { x: 325, y: 365, ...VERTICAL },
  E: { x: 160, y: 195, ...VERTICAL },
  F: { x: 325, y: 195, ...VERTICAL },
  // Al fondo
  G: { x: 6, y: 103, ...HORIZONTAL },
  H: { x: 418, y: 96, ...HORIZONTAL },
  I: { x: 418, y: 10, ...HORIZONTAL },
}

/** Paredes: cada una es una lista de puntos "x,y" */
export const PAREDES = [
  '2,185 150,185 150,535',
  '150,645 150,822',
  '410,2 558,2 558,178 410,178 410,535',
  '440,645 545,645 545,822',
]

export const ROTULOS = [
  { texto: 'Puerta', x: 140, y: 590, giro: -90 },
  { texto: 'Ascensores', x: 420, y: 590, giro: 90 },
]

const COLORES = 5

/** Color de cada zona, según el orden en que se crearon: { idZona: 'var(--color-zona-1)' } */
export function coloresDeZona(estantes) {
  const ids = [...new Set(estantes.map((e) => e.idZona))].sort((a, b) => a - b)
  return Object.fromEntries(ids.map((id, i) => [id, `var(--color-zona-${(i % COLORES) + 1})`]))
}
