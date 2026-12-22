// FTR-ID format: FTR-<año>-<hash4>. See docs/02-formula-y-ficha.md.
// No correlativo visible: solo prefijo + año + sufijo hash de 4 caracteres,
// para que no sea trivial de adivinar ni de enumerar.
function hash4(input) {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  }
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O/1/I para legibilidad
  let out = '';
  let n = Math.abs(h);
  for (let i = 0; i < 4; i++) {
    out += chars[n % chars.length];
    n = Math.floor(n / chars.length) + i * 7919; // mezcla extra por posición
  }
  return out;
}

export function generateFtrId(ficha) {
  const year = new Date().getFullYear();
  const seed = `${ficha.fabricante}|${ficha.modelo}|${ficha.peso}|${ficha.cilindrada || ficha.bopId}|${Date.now()}|${Math.random()}`;
  return `FTR-${year}-${hash4(seed)}`;
}
