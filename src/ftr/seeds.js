// Coches de muestra (seeds) para alimentar la vista "Ver las 6 clases" con
// ejemplos reales, no inventados. El FTR y la clase NO se guardan en el JSON:
// se recalculan siempre aquí con la fórmula vigente, para que nunca queden
// desincronizados si la fórmula cambia.
//
// Los seeds con 'bopId' toman la potencia del catálogo BoP (referencia, no
// verificada); los demás son derivados de calle o libremente modificados y su
// potencia se estima con los datos del motor, igual que en una ficha nueva.
import data from '../data/ftr-seeds.json';
import { evaluateFicha } from './formula';

export const SEEDS_VERSION = data.version;

export const SEED_CARS = data.coches.map((c) => ({
  ...c,
  ...evaluateFicha({ ...c, tipoModelo: c.bopId ? 'competicion' : 'calle' }),
}));

export function seedsByClase() {
  const byClase = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const car of SEED_CARS) byClase[car.clase].push(car);
  for (const clase of Object.keys(byClase)) {
    byClase[clase].sort((a, b) => b.ftr - a.ftr); // más rápido primero
  }
  return byClase;
}
