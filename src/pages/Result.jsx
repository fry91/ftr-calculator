import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Nav from '../components/Nav';
import ClassGauge from '../components/ClassGauge';
import { getFicha } from '../ftr/storage';
import { classColor, claseLabel } from '../ftr/classes';
import { gaugePercent, classDistances, formatFtr, ftrEntero } from '../ftr/formula';
import { exportFichaPdf } from '../ftr/pdf';

const ADMISION_LABEL = { NA: 'Atmosférico', Turbo: 'Turbo', Compresor: 'Compresor' };

function potenciaLabel(f) {
  return f.fuentePotencia === 'catalogo' ? `${f.potenciaCV} CV` : `≈ ${Math.round(f.potenciaCV)} CV`;
}

function cajaLabel(f) {
  return f.cajaCambios === 'Automática' ? `Automática (${f.tipoCajaAutomatica})` : f.cajaCambios;
}

export default function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ficha = useMemo(() => getFicha(id), [id]);

  if (!ficha) {
    return (
      <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
        <Nav />
        <div className="container-narrow" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>No se encontró esa ficha en este navegador.</p>
          <Link to="/mis-fichas" className="btn btn-primary">Volver a mis fichas</Link>
        </div>
      </div>
    );
  }

  const pct = gaugePercent(ficha.ftr);
  const { upNeeded, downNeeded } = classDistances(ftrEntero(ficha.ftr), ficha.clase);

  function handleDuplicate() {
    navigate('/nueva-ficha', { state: { prefill: ficha } });
  }

  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />
      <div className="container-narrow">

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="chip" style={{ background: '#E7F6EE', color: '#1D9A6C', marginBottom: 14 }}>Ficha generada correctamente</div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: 'var(--ink)' }}>Tu ficha técnica FTR</h1>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>

          <div style={{
            background: 'var(--navy)', padding: '32px 36px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16,
          }}>
            <div>
              <div style={{ color: '#A9B0C3', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>Identificador único</div>
              <div className="mono" style={{ color: '#fff', fontSize: 20, fontWeight: 600 }}>{ficha.id}</div>
              <div style={{ color: '#A9B0C3', fontSize: 13, marginTop: 6 }}>
                Creada el {ficha.creada}{ficha.modificada !== ficha.creada ? ` · modificada el ${ficha.modificada}` : ''}
              </div>
            </div>
            <div className="chip" style={{ background: classColor(ficha.clase), color: '#fff', fontSize: 14, padding: '8px 18px' }}>{claseLabel(ficha.clase)}</div>
          </div>

          <div style={{ padding: 36 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>{ficha.fabricante} {ficha.modelo}</div>
            <div style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 28 }}>
              {ficha.fuentePotencia === 'catalogo' ? 'Modelo de competición, conforme a la copa (BoP)' : 'Derivado de calle / libremente modificado'}{ficha.fuentePotencia === 'catalogo' ? ` · ${potenciaLabel(ficha)}` : ''} · {ficha.pesoEfectivo ?? ficha.peso} kg · {cajaLabel(ficha)}
            </div>

            <div className="ftr-fields-grid" style={{ marginBottom: 32 }}>
              {ficha.fuentePotencia === 'catalogo' && (
                <Field label="Potencia (reglamento copa)" value={potenciaLabel(ficha)} />
              )}
              <Field label="Peso (marcha + piloto)" value={`${ficha.pesoEfectivo ?? ficha.peso} kg`} />
              <Field label="Caja de cambios" value={cajaLabel(ficha)} />
              {ficha.fuentePotencia !== 'catalogo' && (
                <>
                  <Field label="Cilindrada" value={`${ficha.cilindrada} cc`} />
                  <Field label="Admisión" value={ADMISION_LABEL[ficha.admision] ?? ficha.admision} />
                  {ficha.admision === 'Turbo' && <Field label="Combustible" value={ficha.combustible} />}
                  {ficha.diametro && ficha.admision !== 'NA' && <Field label="Inductor turbo" value={`${ficha.diametro} mm`} />}
                  <Field label="Cilindros / válvulas" value={`${ficha.cilindros} cil. · ${ficha.valvulas} v/cil.`} />
                  <Field label="Posición del motor" value={ficha.posicionMotor} />
                  <Field label="Motor de origen" value={ficha.motorOriginal === 'No' ? 'No' : 'Sí'} />
                  <Field label="Electrónica original" value={ficha.electronicaOriginal === 'No' ? 'No' : 'Sí'} />
                  {ficha.admision === 'Turbo' && (
                    <Field label="Aquacooler" value={ficha.aquacooler === 'Si' ? 'Sí' : 'No'} />
                  )}
                  {ficha.admision === 'Turbo' && (
                    <Field label="Turbo modificado" value={ficha.turboModificado === 'Si' ? 'Sí' : 'No'} />
                  )}
                  {ficha.admision === 'NA' && (
                    <Field label="Admisión modificada" value={ficha.admisionModificada === 'Si' ? 'Sí' : 'No'} />
                  )}
                  <Field label="Autoblocante" value={ficha.autoblocante === 'Si' ? 'Sí' : 'No'} />
                </>
              )}
            </div>

            <div style={{ background: 'var(--paper)', borderRadius: 14, padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
                <div>
                  <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>Índice FTR</div>
                  <div className="mono" style={{ fontSize: 42, fontWeight: 700, color: 'var(--ink)', lineHeight: 1 }}>{formatFtr(ficha.ftr)}</div>
                </div>
                <div style={{ textAlign: 'right', maxWidth: 280 }}>
                  <div style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>Más alto es más rápido.</div>
                </div>
              </div>
              <ClassGauge pct={pct} clase={ficha.clase} upNeeded={upNeeded} downNeeded={downNeeded} theme="light" />
            </div>

            {ficha.descripcion && (
              <div style={{ marginTop: 24 }}>
                <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 }}>Descripción</div>
                <div style={{ fontSize: 14, color: 'var(--ink)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ficha.descripcion}</div>
              </div>
            )}
          </div>

          <div style={{ padding: '24px 36px', borderTop: '1px solid var(--line)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" style={{ flex: 1, minWidth: 200 }} onClick={() => exportFichaPdf(ficha)}>
              Descargar PDF
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleDuplicate}>Duplicar para simular</button>
            <Link to="/mis-fichas" className="btn btn-ghost">Volver a mis fichas</Link>
          </div>

        </div>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 20, lineHeight: 1.5 }}>
          Ficha guardada solo en este navegador · prueba de concepto sin backend
        </p>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 4 }}>{label}</div>
      <div className="mono" style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}
