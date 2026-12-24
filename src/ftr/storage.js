import { generateFtrId } from './id';

// v4: 'origenPotencia' pasa a 'tipoModelo' (calle | competición). La potencia no
// se declara (catálogo de competición o estimación por hardware).
// Las fichas de 'ftr.fichas.v1' a 'v3' no se leen ni se borran.
const STORAGE_KEY = 'ftr.fichas.v4';

export function defaultFichaInput() {
  return {
    tipoModelo: 'calle', // 'calle' (derivado de calle / libremente modificado) | 'competicion' (copa, trofeo o BoP)
    bopId: '',
    fabricante: '',
    modelo: '',
    cilindrada: '',
    admision: 'NA',
    combustible: 'Gasolina',
    diametro: '',
    cilindros: '4',
    valvulas: '4',
    motorOriginal: 'Si',
    electronicaOriginal: 'Si', // Centralita/ECU y mapeo de fábrica, o reprogramada/sustituida.
    posicionMotor: 'Delantero', // Delantero | Central | Trasero.
    aquacooler: 'No', // Solo turbo: pulverización de agua para enfriar el aire de admisión.
    turboModificado: 'No', // Solo turbo: turbo hibridado o modificado aunque sea la referencia de serie.
    admisionModificada: 'No', // Solo atmosférico: mariposa/guillotina u otro sistema que aumente el flujo de admisión.
    autoblocante: 'No', // Diferencial autoblocante/LSD, de cualquier tipo de admisión.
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

export function createFicha(input, derived) {
  const fichas = loadFichas();
  const now = todayStr();
  const ficha = {
    ...input,
    ...derived,
    id: generateFtrId(input),
    creada: now,
    modificada: now,
  };
  fichas.unshift(ficha);
  saveFichas(fichas);
  return ficha;
}

export function updateFicha(id, input, derived) {
  const fichas = loadFichas();
  const idx = fichas.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  const updated = {
    ...fichas[idx],
    ...input,
    ...derived,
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
