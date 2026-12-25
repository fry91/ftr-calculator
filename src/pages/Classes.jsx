import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import { CLASSES } from '../ftr/classes';
import { seedsByClase } from '../ftr/seeds';
import { formatFtr } from '../ftr/formula';

function rangeLabel(c) {
  if (c.ftrMax === Infinity) return `FTR ≥ ${c.ftrMin}`;
  if (c.ftrMin === 0) return `FTR < ${c.ftrMax}`;
  return `${c.ftrMin} – ${c.ftrMax}`;
}

// Datos de la ficha para abrir /nueva-ficha ya rellenada con el coche de ejemplo.
function prefillFrom(car) {
  if (car.bopId) {
    return {
      tipoModelo: 'competicion',
      bopId: car.bopId,
      fabricante: car.fabricante,
      modelo: car.modelo,
      peso: car.peso,
      descripcion: 'Ejemplo de la página de clases. La potencia la fija el catálogo (referencia, no verificada).',
    };
  }
  return {
    tipoModelo: 'calle',
    fabricante: car.fabricante,
    modelo: car.modelo,
    cilindrada: car.cilindrada,
    admision: car.admision,
    combustible: car.combustible,
    diametro: car.diametro,
    cilindros: String(car.cilindros),
    valvulas: String(car.valvulas),
    motorOriginal: car.motorOriginal,
    peso: car.peso,
    cajaCambios: car.cajaCambios,
    ...(car.tipoCajaAutomatica ? { tipoCajaAutomatica: car.tipoCajaAutomatica } : {}),
    descripcion: 'Ejemplo de la página de clases. La potencia se estima con los datos del motor.',
  };
}

export default function Classes() {
  const byClase = seedsByClase();

  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />
      <div className="container">
        <div style={{ marginBottom: 36, maxWidth: 720 }}>
          <div style={{ color: 'var(--muted)', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Un índice, {CLASSES.length} clases</div>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: 'var(--ink)' }}>Las {CLASSES.length} clases FTR</h1>
          <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 15, lineHeight: 1.6 }}>
            De mayor a menor rendimiento (FTR más alto = más rápido), independientemente del tipo de motor.
            Los coches de cada fila son ejemplos reales, calculados con la versión vigente — no una
            lista cerrada ni definitiva.
          </p>
          <p style={{ margin: '10px 0 0', color: 'var(--accent)', fontSize: 15, fontWeight: 700, lineHeight: 1.6 }}>
            Pulsa cualquier coche para abrirlo como ficha y jugar con sus números →
          </p>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          {CLASSES.map((c, i) => (
            <div
              key={c.clase}
              className="ftr-class-row"
              style={{
                borderBottom: i < CLASSES.length - 1 ? '1px solid var(--line)' : 'none',
              }}
            >
              <div className="ftr-class-row-label" style={{
                background: c.color, color: '#fff',
                padding: '24px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4,
              }}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{c.nombre}</div>
                <div className="mono" style={{ fontSize: 12, opacity: 0.9 }}>{rangeLabel(c)}</div>
              </div>
              <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                {byClase[c.clase].length === 0 && (
                  <span style={{ color: 'var(--muted)', fontSize: 14 }}>Sin ejemplos todavía en esta clase.</span>
                )}
                {byClase[c.clase].map((car) => (
                  <Link
                    key={`${car.fabricante}-${car.modelo}`}
                    to="/nueva-ficha"
                    state={{ prefill: prefillFrom(car) }}
                    className="chip chip-link"
                    title="Abrir como ficha nueva con los datos de este coche"
                    style={{ background: '#fff', border: '1.5px solid var(--line)', color: 'var(--ink)', fontWeight: 500, textDecoration: 'none' }}
                  >
                    {car.fabricante} {car.modelo}
                    <span className="mono" style={{ color: 'var(--muted)', fontWeight: 600, marginLeft: 8 }}>{formatFtr(car.ftr)}</span>
                    <span className="chip-link-arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          className="card"
          role="note"
          style={{
            marginTop: 24, padding: '16px 20px',
            borderLeft: '4px solid var(--ink)', display: 'flex', gap: 14, alignItems: 'flex-start',
          }}
        >
          <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', lineHeight: 1.2, flexShrink: 0 }}>90 kg</div>
          <p style={{ margin: 0, color: 'var(--ink)', fontSize: 14, lineHeight: 1.6 }}>
            <strong>El peso de la ficha incluye al piloto.</strong> Como referencia se toman{' '}
            <strong>90&nbsp;kg de piloto con toda su indumentaria</strong> (mono, casco, HANS, guantes
            y botas). Al rellenar la ficha, indica el peso del coche listo para rodar{' '}
            <strong>más esos 90&nbsp;kg</strong>, aunque el piloto real pese más o menos.
          </p>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 20, lineHeight: 1.5 }}>
          Fórmula experimental v0.2.2, no homologada. Las potencias son de referencia y no están verificadas.
        </p>
      </div>
    </div>
  );
}
