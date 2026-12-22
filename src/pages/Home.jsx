import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import { CLASSES } from '../ftr/classes';

const CURRENT_YEAR = new Date().getFullYear();

const STEPS = [
  { n: '01', title: 'Introduce los datos', body: 'Datos del motor (o el modelo de copa/BoP), peso con piloto y tipo de cambio.' },
  { n: '02', title: 'Calculamos tu FTR', body: 'El mismo criterio para todos los coches, de calle o de competición.' },
  { n: '03', title: 'Te asignamos una clase', body: 'De la 1 a la 6, por rendimiento real, no por la etiqueta de hoy.' },
  { n: '04', title: 'Exporta tu ficha', body: 'PDF con ID único, fecha y FTR, lista para comisarios técnicos.' },
];

export default function Home() {
  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />

      <section style={{
        maxWidth: 760, margin: '0 auto', padding: '96px 32px 72px', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
      }}>
        <span className="chip" style={{ background: '#FCEAE0', color: '#B8420A' }}>PoC · Campeonato de velocidad</span>
        <h1 style={{ margin: 0, fontSize: 52, lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)' }}>
          Clasifica tu coche por rendimiento real, no solo por cilindrada.
        </h1>
        <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: 'var(--muted)', maxWidth: 620 }}>
          Clasificar un coche solo por su cilindrada ya no es suficiente: deja la puerta abierta a quien
          juega con el peso, la preparación o el propio motor para colarse en una clase que no le
          corresponde. El FTR nace con una única motivación — agrupar a cada coche con los rivales a los
          que realmente se enfrenta en pista, de la forma más justa posible y con el mismo criterio para todos.
        </p>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          <Link to="/nueva-ficha" className="btn btn-primary">Crear mi ficha FTR</Link>
          <Link to="/clases" className="btn btn-secondary">Ver las 6 clases</Link>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '40px 32px 88px' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 36px', textAlign: 'center', color: 'var(--ink)' }}>Cómo funciona</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 24 }}>
          {STEPS.map((s) => (
            <div key={s.n} className="card" style={{ padding: 28 }}>
              <div className="mono" style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 14, marginBottom: 14 }}>{s.n}</div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{s.title}</div>
              <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 }}>{s.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="clases" style={{ background: 'var(--navy)', padding: '80px 32px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 10px', color: '#fff' }}>Un índice, seis clases</h2>
            <p style={{ margin: 0, color: '#A9B0C3', fontSize: 15 }}>De mayor a menor rendimiento, independientemente del tipo de motor</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 12 }}>
            {CLASSES.map((c) => (
              <div key={c.clase}>
                <div style={{ height: 10, borderRadius: 999, background: c.color }} />
                <div style={{ marginTop: 14, color: '#fff', fontWeight: 700, fontSize: 15 }}>{c.nombre}</div>
                <div className="mono" style={{ color: '#A9B0C3', fontSize: 12, marginTop: 4 }}>
                  {c.ftrMax === Infinity ? `FTR ≥ ${c.ftrMin}` : c.ftrMin === 0 ? `FTR < ${c.ftrMax}` : `${c.ftrMin} – ${c.ftrMax}`}
                </div>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: '#7C84A0', fontSize: 13, margin: '32px 0 0' }}>
            FTR más alto = coche más rápido. Fórmula experimental v0.2.2, pendiente de validación real.
          </p>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--line)' }}>
        <div style={{
          maxWidth: 1180, margin: '0 auto', padding: '40px 32px', display: 'flex',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, color: 'var(--muted)', fontSize: 13,
        }}>
          <span style={{ maxWidth: 520 }}>FTR — prueba de concepto sin backend. Los datos de tu ficha se guardan solo en este navegador.</span>
          <span>Clasificación {CURRENT_YEAR} · rallycrono.com</span>
        </div>
      </footer>
    </div>
  );
}
