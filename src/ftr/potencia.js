// Estimación de la potencia de un coche derivado de calle o libremente
// modificado (sin reglamento de copa) a partir de datos del motor que un
// comisario puede verificar: cilindrada, admisión, diámetro del inductor del
// turbo (pie de rey), cilindros y válvulas. El usuario NO declara potencia: así
// no puede "quitársela" para bajar de clase.
//
//   CV = litros × CV_por_litro(válvulas) × f_cilindros × mult_admisión
//        × margen_preparación × f_motor × ajuste_técnico
//
// Criterio: se penaliza lo que no se puede comprobar y la modificación, para
// premiar la originalidad (coches de calle y de copa). Un atmosférico gana poco
// con la preparación; un turbo o compresor puede ganar mucho con el mismo
// hardware (presión de soplado, mapa), así que lleva un margen.
//
// Calibrado a mano con 17 coches de src/data/ftr-seeds.json (error medio
// ≈ 8 %, máximo ≈ 25 % antes de los ajustes por modelo y del margen de turbo).
// Muestra pequeña y potencias de referencia sin medir: pendiente de contrastar
// con coches pasados por banco.

import { getAjuste } from './ajustes';
import { motorOriginalEfectivo } from './motoresOrigen';

// Potencia específica de un motor atmosférico de calle, por válvulas por cilindro.
export const CV_POR_LITRO = { 2: 63, 3: 70, 4: 76, 5: 78 };

export function cvPorLitro(valvulas) {
  return CV_POR_LITRO[String(valvulas)] ?? CV_POR_LITRO[4];
}

export function factorCilindros(cilindros) {
  switch (String(cilindros)) {
    case '5': return 1.02;
    case '6': return 1.03;
    case '8': return 1.05;
    case '10':
    case '12': return 1.06;
    default: return 1.0; // 3, 4 o sin dato
  }
}

export function needsCombustible(admision) {
  return admision === 'Turbo';
}

export function needsDiametro(admision) {
  return admision === 'Compresor' || admision === 'Turbo';
}

// El turbo/compresor aporta menos en motores pequeños (se atenúa por debajo de 2000 cc).
// Un turbodiésel de serie no se prepara con el mismo margen que uno de competición
// en gasolina: a igual diámetro de inductor, su incremento se reduce a una quinta
// parte (sigue dependiendo del tamaño del turbo, ya no es un valor fijo).
const FACTOR_DIESEL = 0.2;

export function multiplicadorAdmision({ admision, combustible, cilindrada, diametro }) {
  if (admision === 'NA') return 1;
  const atenuacion = Math.min(1, (Number(cilindrada) || 0) / 2000);
  const d = Number(diametro) || 0;
  let incremento;
  if (d > 45) incremento = 1.1;
  else if (d > 38) incremento = 0.9;
  else if (d > 32) incremento = 0.7;
  else incremento = 0.5;
  if (admision === 'Turbo' && combustible === 'Diésel') incremento *= FACTOR_DIESEL;
  return 1 + incremento * atenuacion;
}

// Margen por preparación posible e indetectable en un turbo o compresor (presión
// de soplado, centralita): +10 % sobre la potencia estimada. Estimación propia.
export const MARGEN_PREPARACION = 1.10;

export function margenPreparacion(admision) {
  return admision === 'Turbo' || admision === 'Compresor' ? MARGEN_PREPARACION : 1;
}

// Motor distinto del homologado de fábrica (libremente modificado): ×1.05 en un
// atmosférico (gana poco) y ×1.15 con turbo o compresor.
export function factorMotor(motorOriginal, admision) {
  if (motorOriginal !== 'No') return 1.0;
  return admision === 'NA' ? 1.05 : 1.15;
}

// --- Factores pendientes de calibrar (de momento neutros, factor 1: no penalizan) ---
// Para activar cada penalización basta con cambiar la constante correspondiente.

// Aquacooler: pulveriza agua a la salida del intercooler para bajar la temperatura
// del aire de admisión en motores turbo. Pendiente de definir cuánto rendimiento
// extra permite (y por tanto cuánto debe penalizar).
export const FACTOR_AQUACOOLER = 1.0;

export function factorAquacooler(admision, aquacooler) {
  return admision === 'Turbo' && aquacooler === 'Si' ? FACTOR_AQUACOOLER : 1;
}

// Turbo modificado/hibridado: aunque conserve la referencia original de serie,
// puede llevar internos distintos (turbina, compresor) para rendir más de lo que
// esa referencia indica. Pendiente de definir la penalización.
export const FACTOR_TURBO_MODIFICADO = 1.0;

export function factorTurboModificado(admision, turboModificado) {
  return admision === 'Turbo' && turboModificado === 'Si' ? FACTOR_TURBO_MODIFICADO : 1;
}

// Admisión modificada en atmosféricos: mariposa/guillotina u otro sistema que
// aumente el flujo de admisión respecto al de serie. Pendiente de definir la
// penalización (nombre técnico exacto del sistema también pendiente de confirmar).
export const FACTOR_ADMISION_MODIFICADA = 1.0;

export function factorAdmisionModificada(admision, admisionModificada) {
  return admision === 'NA' && admisionModificada === 'Si' ? FACTOR_ADMISION_MODIFICADA : 1;
}

// Diferencial autoblocante/LSD: mejora la tracción en salida de curva
// independientemente del tipo de admisión. Pendiente de definir la penalización.
export const FACTOR_AUTOBLOCANTE = 1.0;

export function factorAutoblocante(autoblocante) {
  return autoblocante === 'Si' ? FACTOR_AUTOBLOCANTE : 1;
}

// Centralita/ECU reprogramada o sustituida por una distinta de la original de
// fábrica (independientemente del motor o del turbo en sí). Pendiente de
// definir la penalización.
export const FACTOR_ELECTRONICA_MODIFICADA = 1.0;

export function factorElectronica(electronicaOriginal) {
  return electronicaOriginal === 'No' ? FACTOR_ELECTRONICA_MODIFICADA : 1;
}

// Posición del motor (Delantero/Central/Trasero): afecta al reparto de peso y a
// la tracción, no a la potencia en sí. Pendiente de definir si se trata aparte.
export const FACTOR_POSICION_MOTOR = { Delantero: 1, Central: 1, Trasero: 1 };

export function factorPosicionMotor(posicionMotor) {
  return FACTOR_POSICION_MOTOR[posicionMotor] ?? 1;
}

// Devuelve { potenciaCV, ajuste, motorOriginal, motorOriginalNota } (ajuste = { factor, motivo } o null) o { error }.
// motorOriginal es el efectivo: 'No' si la cilindrada no es la de origen del modelo aunque el usuario diga 'Sí'.
export function estimarPotencia(ficha) {
  const cc = Number(ficha.cilindrada);
  if (!Number.isFinite(cc) || cc <= 0) return { error: 'Indica la cilindrada' };
  if (needsDiametro(ficha.admision) && !(Number(ficha.diametro) > 0)) {
    return { error: 'Indica el diámetro del inductor del turbo' };
  }
  const ajuste = getAjuste(ficha.fabricante, ficha.modelo);
  const mo = motorOriginalEfectivo(ficha);
  const potenciaCV = (cc / 1000) * cvPorLitro(ficha.valvulas) * factorCilindros(ficha.cilindros)
    * multiplicadorAdmision(ficha) * margenPreparacion(ficha.admision)
    * factorMotor(mo.motorOriginal, ficha.admision)
    * factorAquacooler(ficha.admision, ficha.aquacooler)
    * factorTurboModificado(ficha.admision, ficha.turboModificado)
    * factorAdmisionModificada(ficha.admision, ficha.admisionModificada)
    * factorAutoblocante(ficha.autoblocante)
    * factorElectronica(ficha.electronicaOriginal)
    * factorPosicionMotor(ficha.posicionMotor)
    * (ajuste?.factor ?? 1);
  return { potenciaCV, ajuste, motorOriginal: mo.motorOriginal, motorOriginalNota: mo.nota };
}
