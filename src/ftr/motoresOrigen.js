// Motor de origen por modelo (src/data/ftr-motores-origen.json). Si la
// cilindrada de la ficha no coincide con ninguna de las de origen del modelo,
// el motor no es el de fábrica y se penaliza aunque el usuario diga lo contrario.
import data from '../data/ftr-motores-origen.json';
import { claveModelo } from './ajustes';

export const MOTORES_ORIGEN = data.modelos;
const TOLERANCIA = (data.toleranciaPct ?? 3) / 100;

function buscar(fabricante, modelo) {
  const clave = claveModelo(fabricante, modelo);
  if (!clave) return null;
  return MOTORES_ORIGEN.find((m) => clave === m.clave || clave.startsWith(`${m.clave}-`)) ?? null;
}

// Devuelve { motorOriginal: 'Si' | 'No', nota: string | null }. 'nota' solo
// aparece cuando la cilindrada obliga a considerar el motor como no original.
export function motorOriginalEfectivo({ fabricante, modelo, cilindrada, motorOriginal }) {
  const declarado = motorOriginal === 'No' ? 'No' : 'Si';
  if (declarado === 'No') return { motorOriginal: 'No', nota: null };
  const m = buscar(fabricante, modelo);
  const cc = Number(cilindrada);
  if (!m || !Number.isFinite(cc) || cc <= 0) return { motorOriginal: declarado, nota: null };
  const coincide = m.cilindradasCc.some((o) => Math.abs(cc - o) / o <= TOLERANCIA);
  if (coincide) return { motorOriginal: declarado, nota: null };
  const originales = m.cilindradasCc.map((o) => `${o} cc`).join(' / ');
  return {
    motorOriginal: 'No',
    nota: `El ${m.fabricante} ${m.modelo} montaba de origen ${originales}: con ${cc} cc el motor no es el de origen y se considera libremente modificado.`,
  };
}
