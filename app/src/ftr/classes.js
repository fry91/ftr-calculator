// Ported from docs/04-clases.json (v0.7-factor-motor). Keep in sync manually —
// docs/04-clases.json is the spec, this is the app's runtime copy.
export const CLASSES = [
  { clase: 1, nombre: 'Clase 1', color: '#D7263D', ftrMin: 0, ftrMax: 370 },
  { clase: 2, nombre: 'Clase 2', color: '#E8590C', ftrMin: 370, ftrMax: 490 },
  { clase: 3, nombre: 'Clase 3', color: '#1D9A6C', ftrMin: 490, ftrMax: 550 },
  { clase: 4, nombre: 'Clase 4', color: '#2E86AB', ftrMin: 550, ftrMax: 615 },
  { clase: 5, nombre: 'Clase 5', color: '#64748B', ftrMin: 615, ftrMax: Infinity },
];

// Boundaries between consecutive classes, in ascending FTR order.
export const CLASS_BOUNDS = [370, 490, 550, 615];

export function classifyFTR(ftr) {
  return CLASSES.find((c) => ftr >= c.ftrMin && ftr < c.ftrMax) ?? CLASSES[CLASSES.length - 1];
}

export function classColor(clase) {
  return CLASSES.find((c) => c.clase === clase)?.color ?? '#64748B';
}
