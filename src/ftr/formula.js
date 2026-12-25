// Fórmula FTR v0.2.2 (propuesta experimental, no homologada). Refleja
// docs/02-formula-y-ficha.md y docs/fuentes/ftr-formula-v2.1.txt — mantener los tres en sintonía.
//
//   FTR = 1000 × potencia_CV / peso_kg × factor_cambio
//
// Potencia en CV métricos y peso en kg (coche listo para rodar + piloto).
// FTR MÁS ALTO = coche más rápido.
//
// El usuario NO declara la potencia (no hay banco de potencia que la verifique):
//   - modelo de competición (copa, trofeo, BoP) → la fija el catálogo (src/data/ftr-bop.json);
//   - derivado de calle o libremente modificado → se estima con datos verificables
//     del motor (potencia.js), con margen si lleva turbo y ajuste técnico del
//     administrador si el modelo lo tiene (ajustes.js).
import { classifyFTR, CLASSES } from './classes';
import { getBopEntry } from './bop';
import { estimarPotencia } from './potencia';
import { getAjuste } from './ajustes';

export const VERSION = '0.2.2';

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
  if (!Number.isFinite(kg) || kg <= 0) return 'Indica el peso en kg';
  if (!Number.isFinite(cv) || cv <= 0) return 'Se requiere una potencia en CV positiva';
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

// El FTR se muestra y se guarda como entero, TRUNCADO (no redondeado): como los
// límites de clase son enteros, el número que ve el usuario cae siempre en la
// clase que se le asigna (176.9 → 176, Clase 4; nunca «177» en Clase 4). El
// epsilon evita que un 225 exacto salga 224 por error de coma flotante.
export const ftrEntero = (n) => Math.floor(Number(n) + 1e-9);
export const formatFtr = (n) => String(ftrEntero(n));

// Escala del medidor: cada clase ocupa una sexta parte de la barra (C1 a la izquierda,
// la más rápida) y el marcador se interpola dentro de su tramo. Los extremos
// abiertos (C1 y la última) se acotan a estos valores solo para dibujar.
const GAUGE_TOP = 425;
const GAUGE_BOTTOM = 60;

export function gaugePercent(ftr) {
  const i = Math.max(0, CLASSES.findIndex((c) => ftr >= c.ftrMin && ftr < c.ftrMax));
  const c = CLASSES[i];
  const hi = c.ftrMax === Infinity ? GAUGE_TOP : c.ftrMax;
  const lo = c.ftrMin === 0 ? GAUGE_BOTTOM : c.ftrMin;
  const within = Math.max(0, Math.min(1, (hi - ftr) / (hi - lo)));
  return Math.max(1, Math.min(99, ((i + within) * 100) / CLASSES.length));
}

// Puntos de FTR (enteros) que faltan para subir a la clase más rápida (upNeeded: hay que
// SUBIR el FTR) o para bajar a la más lenta (downNeeded: hay que BAJARLO).
// `clase` es null cuando el FTR está fuera de rango (por encima del tope de la Clase 1):
// no hay clase mejor a la que subir, y bajar significa entrar en la Clase 1.
export function classDistances(ftr, clase) {
  if (clase == null) {
    const clase1 = CLASSES[0];
    return { upNeeded: null, downNeeded: Math.max(1, ftr - clase1.ftrMax + 1) };
  }
  const actual = CLASSES.find((c) => c.clase === clase);
  const mejor = CLASSES.find((c) => c.clase === clase - 1);
  // `ftr` es entero: subir = llegar al mínimo de la clase mejor; bajar = quedar
  // un punto por debajo del mínimo de la actual.
  return {
    upNeeded: mejor ? Math.max(1, mejor.ftrMin - ftr) : null,
    downNeeded: clase < CLASSES.length ? Math.max(1, ftr - actual.ftrMin + 1) : null,
  };
}

// Resuelve de dónde sale la potencia, la caja y el peso de la ficha.
// Devuelve { potenciaCV, fuentePotencia, pesoEfectivo, cajaCambios, tipoCajaAutomatica, ajusteFactor, ajusteMotivo, motorOriginal, motorOriginalNota }
// o { error }.
export function resolverFicha(ficha) {
  const peso = Number(ficha.peso);
  if (ficha.tipoModelo === 'competicion') {
    const entry = getBopEntry(ficha.bopId);
    if (!entry) return { error: 'Elige un modelo del catálogo' };
    // El BoP también puede fijar un peso mínimo: se usa el mayor.
    const pesoEfectivo = Math.max(Number.isFinite(peso) ? peso : 0, entry.pesoMinimoKg ?? 0);
    // Un modelo del catálogo también puede llevar ajuste técnico del administrador
    // (p. ej. un silhouette que rinde menos de lo que da su relación potencia/peso).
    const ajuste = getAjuste(entry.fabricante, entry.modelo);
    return {
      potenciaCV: entry.potenciaCV * (ajuste?.factor ?? 1),
      fuentePotencia: 'catalogo',
      pesoEfectivo,
      cajaCambios: entry.cajaCambios,
      tipoCajaAutomatica: entry.tipoCajaAutomatica,
      ajusteFactor: ajuste?.factor ?? null,
      ajusteMotivo: ajuste?.motivo ?? null,
    };
  }
  const est = estimarPotencia(ficha);
  if (est.error) return { error: est.error };
  return {
    potenciaCV: est.potenciaCV,
    fuentePotencia: 'estimada',
    pesoEfectivo: peso,
    cajaCambios: ficha.cajaCambios,
    tipoCajaAutomatica: ficha.tipoCajaAutomatica,
    ajusteFactor: est.ajuste?.factor ?? null,
    ajusteMotivo: est.ajuste?.motivo ?? null,
    motorOriginal: est.motorOriginal,
    motorOriginalNota: est.motorOriginalNota,
  };
}

// Evaluación segura para formularios: no lanza con datos incompletos.
// `ftr` va truncado a entero; la clase se decide con el valor sin truncar (equivale, porque
// los límites son enteros).
export function evaluateFicha(ficha) {
  const invalid = (error) => ({
    valid: false, error, ftr: 0, clase: null, color: null, pct: 0, upNeeded: null, downNeeded: null,
  });
  const r = resolverFicha(ficha);
  if (r.error) return invalid(r.error);
  const datos = {
    peso: r.pesoEfectivo, potenciaCV: r.potenciaCV,
    cajaCambios: r.cajaCambios, tipoCajaAutomatica: r.tipoCajaAutomatica,
  };
  const error = validateFicha(datos);
  if (error) return invalid(error);
  const raw = calcFTR(datos);
  const { clase, color } = classifyFTR(raw);
  const ftr = ftrEntero(raw);
  const { upNeeded, downNeeded } = classDistances(ftr, clase);
  return {
    valid: true, error: null, ftr, clase, color, pct: gaugePercent(raw), upNeeded, downNeeded,
    potenciaCV: Math.round(r.potenciaCV * 10) / 10,
    fuentePotencia: r.fuentePotencia,
    pesoEfectivo: r.pesoEfectivo,
    cajaCambios: r.cajaCambios,
    tipoCajaAutomatica: r.tipoCajaAutomatica,
    ajusteFactor: r.ajusteFactor,
    ajusteMotivo: r.ajusteMotivo,
    // Solo en coches derivados de calle: el motor de origen efectivo.
    ...(r.motorOriginal ? { motorOriginal: r.motorOriginal, motorOriginalNota: r.motorOriginalNota } : {}),
  };
}
