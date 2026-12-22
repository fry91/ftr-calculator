// Core FTR formula. Mirrors docs/02-formula-y-ficha.md — keep both in sync.
//
// FTR = round( 1000 × peso_kg / (cilindrada_cc × multiplicador_admisión
//              × factor_tracción × factor_caja × factor_motor
//              × factor_carrocería × factor_posición_motor) )
import { classifyFTR, CLASS_BOUNDS } from './classes';

export function multiplicadorAdmision({ admision, combustible, cilindrada }, diametro) {
  if (admision === 'NA') return 1;

  const atenuacion = Math.min(1, (Number(cilindrada) || 0) / 2000);

  if (admision === 'Turbo' && combustible === 'Diésel') {
    return 1 + 0.2 * atenuacion;
  }

  const d = Number(diametro) || 0;
  let incrementoTramo;
  if (d > 45) incrementoTramo = 1.1;
  else if (d > 38) incrementoTramo = 0.9;
  else if (d > 32) incrementoTramo = 0.7;
  else incrementoTramo = 0.5;

  return 1 + incrementoTramo * atenuacion;
}

export function factorTraccion(traccion) {
  return traccion === '4WD' ? 1.15 : 1.0;
}

export function factorCaja(cajaCambios) {
  if (cajaCambios === 'Secuencial') return 1.08;
  if (cajaCambios === 'Automática') return 1.03;
  return 1.0;
}

export function factorMotor(motorOriginal) {
  return motorOriginal === 'No' ? 1.15 : 1.0;
}

export function factorCarroceria(carroceria) {
  return carroceria === 'Silueta' ? 1.2 : 1.0;
}

export function factorPosicionMotor(posicionMotor) {
  return posicionMotor === 'Central' ? 1.06 : 1.0;
}

export function needsCombustible(admision) {
  return admision === 'Turbo';
}

export function needsDiametro(admision, combustible) {
  return admision === 'Compresor' || (admision === 'Turbo' && combustible === 'Gasolina');
}

export function calcFTR(ficha) {
  const cc = Number(ficha.cilindrada) || 0;
  const kg = Number(ficha.peso) || 0;
  const mult = multiplicadorAdmision(ficha, ficha.diametro);
  const traccion = factorTraccion(ficha.traccion);
  const caja = factorCaja(ficha.cajaCambios);
  const motor = factorMotor(ficha.motorOriginal);
  const carroceria = factorCarroceria(ficha.carroceria);
  const posicionMotor = factorPosicionMotor(ficha.posicionMotor);
  const effective = cc * mult * traccion * caja * motor * carroceria * posicionMotor;
  const ftr = effective > 0 ? Math.round((1000 * kg) / effective) : 0;
  return ftr;
}

const GAUGE_MIN = 150;
const GAUGE_MAX = 700;

export function gaugePercent(ftr) {
  const pct = ((ftr - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100;
  return Math.max(1, Math.min(99, pct));
}

// Distance (in FTR points) to the next faster class (up) and next slower class (down).
export function classDistances(ftr, clase) {
  const upNeeded = clase > 1 ? Math.max(1, ftr - CLASS_BOUNDS[clase - 2] + 1) : null;
  const downNeeded = clase < 5 ? Math.max(1, CLASS_BOUNDS[clase - 1] - ftr) : null;
  return { upNeeded, downNeeded };
}

export function evaluateFicha(ficha) {
  const ftr = calcFTR(ficha);
  const { clase, color } = classifyFTR(ftr);
  const { upNeeded, downNeeded } = classDistances(ftr, clase);
  return { ftr, clase, color, pct: gaugePercent(ftr), upNeeded, downNeeded };
}
