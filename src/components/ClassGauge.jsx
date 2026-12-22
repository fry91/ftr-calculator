import { CLASSES } from '../ftr/classes';

// Reusable class gauge (one segment per class): colored bar + marker at `pct` (0-100) + optional
// "distance to next/previous class" messages. `theme` switches text colors
// for use on a dark (navy) or light (paper) background.
export default function ClassGauge({ pct, clase, upNeeded, downNeeded, theme = 'dark' }) {
  const isDark = theme === 'dark';
  const labelColor = isDark ? '#5B6584' : 'var(--muted)';
  const markerColor = isDark ? '#fff' : 'var(--ink)';
  const markerShadow = isDark ? '0 0 0 1px #00000055' : '0 0 0 1px #ffffffaa';
  const msgColor = isDark ? '#A9B0C3' : 'var(--muted)';

  return (
    <div>
      <div style={{ position: 'relative', height: 26, marginBottom: 6 }}>
        <div style={{ position: 'absolute', top: 6, left: 0, right: 0, display: 'flex', gap: 3, height: 14 }}>
          {CLASSES.map((c) => (
            <div key={c.clase} style={{ flex: 1, borderRadius: 4, background: c.color }} />
          ))}
        </div>
        <div style={{
          position: 'absolute', top: 1, left: `${pct}%`, transform: 'translateX(-50%)',
          width: 3, height: 24, background: markerColor, borderRadius: 2, boxShadow: markerShadow,
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {CLASSES.map((c) => (
          <span key={c.clase} className="mono" style={{ color: labelColor, fontSize: 10 }}>C{c.clase}</span>
        ))}
      </div>
      {upNeeded != null && (
        <div style={{ marginTop: 12, fontSize: 12, color: msgColor, lineHeight: 1.4 }}>
          ↑ Sube el FTR {upNeeded} {upNeeded === 1 ? 'punto' : 'puntos'} para subir a Clase {clase - 1}
        </div>
      )}
      {downNeeded != null && (
        <div style={{ marginTop: 6, fontSize: 12, color: msgColor, lineHeight: 1.4 }}>
          ↓ Baja el FTR {downNeeded} {downNeeded === 1 ? 'punto' : 'puntos'} para bajar a Clase {clase + 1}
        </div>
      )}
    </div>
  );
}
