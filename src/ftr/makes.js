// Catálogo de marcas para el desplegable de "Fabricante" — dataset propio y
// curado en src/data/ftr-manufacturers.json (coches de calle, de competición
// y comerciales, con fuentes citadas). Estático: sin API, sin red, sin
// resultados raros. Incluye marcas de nicho que vPIC (NHTSA) no tiene, como
// SEAT, Cupra o Ligier.
import data from '../data/ftr-manufacturers.json';

const names = new Set();
for (const m of data.manufacturers) {
  names.add(m.name);
  for (const alias of m.aliases ?? []) names.add(alias);
}

export const MAKES = [...names].sort((a, b) => a.localeCompare(b, 'es'));
