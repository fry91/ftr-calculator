import Nav from '../components/Nav';
import { CLASSES } from '../ftr/classes';
import { seedsByClase } from '../ftr/seeds';

function rangeLabel(c) {
  if (c.ftrMax === Infinity) return `FTR ≥ ${c.ftrMin}`;
  if (c.ftrMin === 0) return `FTR < ${c.ftrMax}`;
  return `${c.ftrMin} – ${c.ftrMax}`;
}

export default function Classes() {
  const byClase = seedsByClase();

  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />
      <div className="container">
        <div style={{ marginBottom: 36, maxWidth: 720 }}>
          <div style={{ color: 'var(--muted)', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Un índice, cinco clases</div>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: 'var(--ink)' }}>Las 5 clases FTR</h1>
          <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 15, lineHeight: 1.6 }}>
            De mayor a menor rendimiento, independientemente del tipo de motor. Los coches de cada
            fila son ejemplos reales, calculados con la fórmula vigente — no una lista cerrada ni
            definitiva.
          </p>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          {CLASSES.map((c, i) => (
            <div
              key={c.clase}
              style={{
                display: 'flex',
                borderBottom: i < CLASSES.length - 1 ? '1px solid var(--line)' : 'none',
              }}
            >
              <div style={{
                width: 150, flexShrink: 0, background: c.color, color: '#fff',
                padding: '24px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4,
              }}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Clase {c.clase}</div>
                <div className="mono" style={{ fontSize: 12, opacity: 0.9 }}>{rangeLabel(c)}</div>
              </div>
              <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                {byClase[c.clase].length === 0 && (
                  <span style={{ color: 'var(--muted)', fontSize: 14 }}>Sin ejemplos todavía en esta clase.</span>
                )}
                {byClase[c.clase].map((car) => (
                  <span
                    key={`${car.fabricante}-${car.modelo}`}
                    className="chip"
                    style={{ background: '#fff', border: '1.5px solid var(--line)', color: 'var(--ink)', fontWeight: 500 }}
                  >
                    {car.fabricante} {car.modelo}
                    <span className="mono" style={{ color: 'var(--muted)', fontWeight: 600, marginLeft: 8 }}>{car.ftr}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 20, lineHeight: 1.5 }}>
          Rangos y ejemplos calibrados con una simulación inicial — pendientes de validación real.
          Ver <span className="mono">docs/03-simulacion.md</span>, <span className="mono">docs/04-clases.json</span> y{' '}
          <span className="mono">docs/05-seeds-dudas.md</span> en el proyecto.
        </p>
      </div>
    </div>
  );
}
