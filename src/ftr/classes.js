// Clases del FTR v0.2.1 (ver docs/02-formula-y-ficha.md y docs/04-clases.json).
// FTR = potencia / peso: MÁS ALTO = coche más rápido. La Clase 1 es la más rápida.
// Los límites están en docs/fuentes/ftr-formula-v2.1.txt (LIMITES) y se mantienen aquí a mano.
export const CLASSES = [
  { clase: 1, nombre: 'Clase 1', color: '#D7263D', ftrMin: 325, ftrMax: Infinity },
  { clase: 2, nombre: 'Clase 2', color: '#E8590C', ftrMin: 225, ftrMax: 325 },
  { clase: 3, nombre: 'Clase 3', color: '#1D9A6C', ftrMin: 177, ftrMax: 225 },
  { clase: 4, nombre: 'Clase 4', color: '#2E86AB', ftrMin: 120, ftrMax: 177 },
  { clase: 5, nombre: 'Clase 5', color: '#64748B', ftrMin: 0, ftrMax: 120 },
];

export function classifyFTR(ftr) {
  return CLASSES.find((c) => ftr >= c.ftrMin && ftr < c.ftrMax) ?? CLASSES[CLASSES.length - 1];
}

export function classColor(clase) {
  return CLASSES.find((c) => c.clase === clase)?.color ?? '#64748B';
}
