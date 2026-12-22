// Ajustes técnicos por modelo (src/data/ftr-ajustes.json). Los aplica el
// administrador o el comisario técnico; el usuario no puede editarlos.
import data from '../data/ftr-ajustes.json';

export const AJUSTES = data.ajustes;

// 'BMW' + 'M3 E36 3.2' → 'bmw-m3-e36-3-2'
export function claveModelo(fabricante, modelo) {
  return `${fabricante ?? ''} ${modelo ?? ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Devuelve { factor, motivo } o null si el modelo no tiene ajuste.
export function getAjuste(fabricante, modelo) {
  const clave = claveModelo(fabricante, modelo);
  const a = clave ? AJUSTES.find((x) => x.clave === clave) : null;
  return a ? { factor: a.factor, motivo: a.motivo } : null;
}
