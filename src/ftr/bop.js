// Catálogo de coches de copa, trofeo o BoP (src/data/ftr-bop.json). Lo mantiene
// la organización: la aplicación solo lo lee, el usuario no puede editarlo.
import data from '../data/ftr-bop.json';

export const BOP_CATALOGO = data.modelos;

export function getBopEntry(id) {
  return BOP_CATALOGO.find((m) => m.id === id) ?? null;
}
