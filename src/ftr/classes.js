// Clases del FTR (src/data/ftr-clases.json). FTR = potencia / peso: MÁS ALTO = coche más rápido.
// La Clase 1 es la más rápida.
import data from '../data/ftr-clases.json';

export const CLASSES = data.clases.map((c) => ({
  ...c,
  ftrMax: c.ftrMax ?? Infinity,
  // Etiqueta corta para el medidor (p. ej. "Clase 5a" → "C5a").
  corto: c.nombre.replace(/^Clase\s*/, 'C'),
}));

// La Clase 1 tiene tope real (ftrMax). Un FTR igual o superior queda FUERA DE
// RANGO: no se asigna ninguna clase, en vez de colarse (por error) en la peor.
export const FUERA_DE_RANGO = { clase: null, nombre: 'Fuera de rango', color: '#111827' };

export function classifyFTR(ftr) {
  return CLASSES.find((c) => ftr >= c.ftrMin && ftr < c.ftrMax) ?? FUERA_DE_RANGO;
}

export function classColor(clase) {
  if (clase == null) return FUERA_DE_RANGO.color;
  return CLASSES.find((c) => c.clase === clase)?.color ?? FUERA_DE_RANGO.color;
}

export function claseLabel(clase) {
  if (clase == null) return FUERA_DE_RANGO.nombre;
  return CLASSES.find((c) => c.clase === clase)?.nombre ?? `Clase ${clase}`;
}
