import { CLASSES, FUERA_DE_RANGO, claseLabel } from '../ftr/classes';

// Reusable class gauge (one segment per class): colored bar + marker at `pct` (0-100) + optional
// "distance to next/previous class" messages. `theme` switches text colors
// for use on a dark (navy) or light (paper) background. `clase === null` means the FTR is out of
// range (above the Clase 1 cap): no marker on the bar, an explicit warning banner instead.
export default function ClassGauge({ pct, clase, upNeeded, downNeeded, theme = 'dark' }) {
  const isDark = theme === 'dark';
  const labelColor = isDark ? '#5B6584' : 'var(--muted)';
  const markerColor = isDark ? '#fff' : 'var(--ink)';
  const markerShadow = isDark ? '0 0 0 1px #00000055' : '0 0 0 1px #ffffffaa';
  const msgColor = isDark ? '#A9B0C3' : 'var(--muted)';
  const fueraDeRango = clase == null;

  return (
    <div>
      {fueraDeRango && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
          padding: '8px 12px', borderRadius: 6, background: FUERA_DE_RANGO.color, color: '#fff',
        }}>
          <span aria-hidden="true" style={{ fontSize: 15 }}>⚠</span>
          <span style={{ fontSize: 12, fontWeight: 700 }}>FTR fuera de rango: por encima de la Clase 1</span>
        </div>
      )}
      <div style={{ position: 'relative', height: 26, marginBottom: 6 }}>
        <div style={{ position: 'absolute', top: 6, left: 0, right: 0, display: 'flex', gap: 3, height: 14 }}>
          {CLASSES.map((c) => (
            <div key={c.clase} style={{ flex: 1, borderRadius: 4, background: c.color, opacity: fueraDeRango ? 0.4 : 1 }} />
          ))}
        </div>
        {fueraDeRango ? (
          <div
            aria-hidden="true"
            title="Fuera de rango: por encima de la Clase 1"
            style={{
              position: 'absolute', top: 1, left: 0, transform: 'translateX(-100%)',
              fontSize: 18, lineHeight: '24px', color: FUERA_DE_RANGO.color, fontWeight: 800,
            }}
          >
            ◄
          </div>
        ) : (
          <div style={{
            position: 'absolute', top: 1, left: `${pct}%`, transform: 'translateX(-50%)',
            width: 3, height: 24, background: markerColor, borderRadius: 2, boxShadow: markerShadow,
          }} />
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {CLASSES.map((c) => (
          <span key={c.clase} className="mono" style={{ color: labelColor, fontSize: 10, opacity: fueraDeRango ? 0.4 : 1 }}>{c.corto}</span>
        ))}
      </div>
      {upNeeded != null && (
        <div style={{ marginTop: 12, fontSize: 12, color: msgColor, lineHeight: 1.4 }}>
          ↑ Sube el FTR {upNeeded} {upNeeded === 1 ? 'punto' : 'puntos'} para subir a {claseLabel(clase - 1)}
        </div>
      )}
      {downNeeded != null && (
        <div style={{ marginTop: 6, fontSize: 12, color: msgColor, lineHeight: 1.4 }}>
          ↓ Baja el FTR {downNeeded} {downNeeded === 1 ? 'punto' : 'puntos'} para {
            clase == null ? `entrar en ${claseLabel(1)}` : `bajar a ${claseLabel(clase + 1)}`
          }
        </div>
      )}
    </div>
  );
}
