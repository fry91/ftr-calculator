// Coches de muestra (seeds) para alimentar la vista "Ver las 5 clases" con
// ejemplos reales, no inventados. El FTR y la clase NO se guardan en el JSON:
// se recalculan siempre aquí con la fórmula vigente, para que nunca queden
// desincronizados si la fórmula cambia.
//
// La potencia de los seeds es una referencia de catálogo, copa o BoP
// (potenciaCVReferencia): no es una potencia verificada de la unidad.
import data from '../data/ftr-seeds.json';
import { evaluateFicha } from './formula';

export const SEEDS_VERSION = data.version;

export const SEED_CARS = data.coches.map((c) => ({
  ...c,
  ...evaluateFicha({ ...c, potenciaCV: c.potenciaCVReferencia }),
}));

export function seedsByClase() {
  const byClase = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const car of SEED_CARS) byClase[car.clase].push(car);
  for (const clase of Object.keys(byClase)) {
    byClase[clase].sort((a, b) => b.ftr - a.ftr); // más rápido primero
  }
  return byClase;
}
