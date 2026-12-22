// Fórmula FTR v0.2.1 (propuesta experimental, no homologada). Refleja
// docs/02-formula-y-ficha.md y docs/fuentes/ftr-formula-v2.1.txt — mantener los tres en sintonía.
//
//   FTR = 1000 × potencia_CV / peso_kg × factor_cambio
//
// Potencia en CV métricos y peso en kg (coche listo para rodar + piloto), según
// protocolo común. FTR MÁS ALTO = coche más rápido.
import { classifyFTR, CLASSES } from './classes';

export const VERSION = '0.2.1';

export const CAJAS = ['Manual', 'Secuencial', 'Automática'];
export const SUBTIPOS_AUTOMATICA = ['Doble embrague', 'Convencional'];

// Secuencial y automática de doble embrague cortan el tiempo de cambio: ×1.04.
export function factorCambio(cajaCambios, tipoCajaAutomatica) {
  return cajaCambios === 'Secuencial'
    || (cajaCambios === 'Automática' && tipoCajaAutomatica === 'Doble embrague') ? 1.04 : 1;
}

// Devuelve un mensaje de error, o null si la ficha se puede calcular.
export function validateFicha({ peso, potenciaCV, cajaCambios, tipoCajaAutomatica }) {
  const kg = Number(peso);
  const cv = Number(potenciaCV);
  if (!Number.isFinite(kg) || kg <= 0 || !Number.isFinite(cv) || cv <= 0) {
    return 'Se requiere peso en kg y potencia en CV positivos y comparables';
  }
  if (!CAJAS.includes(cajaCambios)) return 'Tipo de cambio sin verificar';
  if (cajaCambios === 'Automática' && !SUBTIPOS_AUTOMATICA.includes(tipoCajaAutomatica)) {
    return 'Especifica el subtipo de caja automática';
  }
  return null;
}

// FTR sin redondear. Lanza RangeError si la ficha no es válida.
export function calcFTR(ficha) {
  const error = validateFicha(ficha);
  if (error) throw new RangeError(error);
  return ((1000 * Number(ficha.potenciaCV)) / Number(ficha.peso))
    * factorCambio(ficha.cajaCambios, ficha.tipoCajaAutomatica);
}

export const round1 = (n) => Math.round(n * 10) / 10;

// Escala del medidor: cada clase ocupa un quinto de la barra (C1 a la izquierda,
// la más rápida) y el marcador se interpola dentro de su tramo. Los extremos
// abiertos (C1 y C5) se acotan a estos valores solo para dibujar.
const GAUGE_TOP = 425;
const GAUGE_BOTTOM = 60;

export function gaugePercent(ftr) {
  const i = Math.max(0, CLASSES.findIndex((c) => ftr >= c.ftrMin && ftr < c.ftrMax));
  const c = CLASSES[i];
  const hi = c.ftrMax === Infinity ? GAUGE_TOP : c.ftrMax;
  const lo = c.ftrMin === 0 ? GAUGE_BOTTOM : c.ftrMin;
  const within = Math.max(0, Math.min(1, (hi - ftr) / (hi - lo)));
  return Math.max(1, Math.min(99, (i + within) * 20));
}

// Puntos de FTR que faltan para subir a la clase más rápida (upNeeded: hay que
// SUBIR el FTR) o para bajar a la más lenta (downNeeded: hay que BAJARLO).
export function classDistances(ftr, clase) {
  const actual = CLASSES.find((c) => c.clase === clase);
  const mejor = CLASSES.find((c) => c.clase === clase - 1);
  const up1 = (n) => Math.max(0.1, Math.ceil(n * 10 - 1e-9) / 10);
  return {
    upNeeded: mejor ? up1(mejor.ftrMin - ftr) : null,
    downNeeded: clase < 5 ? up1(ftr - actual.ftrMin) : null,
  };
}

// Evaluación segura para formularios: no lanza con datos incompletos.
// `ftr` va redondeado a 1 decimal; la clase se decide con el valor sin redondear.
export function evaluateFicha(ficha) {
  const error = validateFicha(ficha);
  if (error) return { valid: false, error, ftr: 0, clase: null, color: null, pct: 0, upNeeded: null, downNeeded: null };
  const raw = calcFTR(ficha);
  const { clase, color } = classifyFTR(raw);
  const ftr = round1(raw);
  const { upNeeded, downNeeded } = classDistances(ftr, clase);
  return { valid: true, error: null, ftr, clase, color, pct: gaugePercent(raw), upNeeded, downNeeded };
}
