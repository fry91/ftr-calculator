import { generateFtrId } from './id';

// v2: fichas de la fórmula v0.2.1 (con potencia). Las de 'ftr.fichas.v1' no se
// leen ni se borran: no tienen potencia, así que no se pueden recalcular.
const STORAGE_KEY = 'ftr.fichas.v2';

export function defaultFichaInput() {
  return {
    fabricante: '',
    modelo: '',
    potenciaCV: '',
    peso: '',
    cajaCambios: 'Manual',
    tipoCajaAutomatica: 'Doble embrague',
    descripcion: '',
  };
}

function todayStr() {
  return new Date().toLocaleDateString('es-ES');
}

export function loadFichas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFichas(fichas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fichas));
}

export function getFicha(id) {
  return loadFichas().find((f) => f.id === id) ?? null;
}

export function createFicha(input, { ftr, clase }) {
  const fichas = loadFichas();
  const now = todayStr();
  const ficha = {
    ...input,
    id: generateFtrId(input),
    ftr,
    clase,
    creada: now,
    modificada: now,
  };
  fichas.unshift(ficha);
  saveFichas(fichas);
  return ficha;
}

export function updateFicha(id, input, { ftr, clase }) {
  const fichas = loadFichas();
  const idx = fichas.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  const updated = {
    ...fichas[idx],
    ...input,
    ftr,
    clase,
    modificada: todayStr(),
  };
  fichas[idx] = updated;
  saveFichas(fichas);
  return updated;
}

export function deleteFicha(id) {
  const fichas = loadFichas().filter((f) => f.id !== id);
  saveFichas(fichas);
}
