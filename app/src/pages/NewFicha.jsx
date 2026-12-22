import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Nav from '../components/Nav';
import HelpIcon from '../components/HelpIcon';
import ClassGauge from '../components/ClassGauge';
import { evaluateFicha, needsCombustible, needsDiametro } from '../ftr/formula';
import { classColor } from '../ftr/classes';
import { createFicha, defaultFichaInput, getFicha, updateFicha } from '../ftr/storage';
import { MAKES } from '../ftr/makes';

const SECTION_LABEL = {
  color: 'var(--muted)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
};
const ROW = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 18 };

export default function NewFicha() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefill;

  const [form, setForm] = useState(() => ({ ...defaultFichaInput(), ...(isEdit ? {} : prefill) }));
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const existing = getFicha(id);
    if (!existing) {
      setNotFound(true);
      return;
    }
    setForm({ ...defaultFichaInput(), ...existing });
  }, [id, isEdit]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const evaluation = useMemo(() => evaluateFicha(form), [form]);
  const { ftr, clase, pct, upNeeded, downNeeded } = evaluation;

  const showCombustible = needsCombustible(form.admision);
  const showDiametro = needsDiametro(form.admision, form.combustible);
  const showCompresorNota = form.admision === 'Compresor';

  function handleSubmit(e) {
    e.preventDefault();
    const payload = { ftr, clase };
    const saved = isEdit ? updateFicha(id, form, payload) : createFicha(form, payload);
    navigate(`/ficha/${saved.id}`);
  }

  if (notFound) {
    return (
      <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
        <Nav />
        <div className="container-narrow" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)' }}>No se encontró esa ficha en este navegador.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />
      <div className="container">
        <div style={{ marginBottom: 36 }}>
          <div style={{ color: 'var(--muted)', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
            {isEdit ? 'Editar ficha FTR' : 'Nueva ficha FTR'}
          </div>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: 'var(--ink)' }}>Datos técnicos del vehículo</h1>
          <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 15, maxWidth: 640 }}>
            Solo lo imprescindible para calcular el índice. No se declara potencia.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>

          <div className="card" style={{ flex: '999 1 560px', minWidth: 0, padding: 36, display: 'flex', flexDirection: 'column', gap: 22 }}>

            <div style={SECTION_LABEL}>Identificación</div>

            <div style={ROW}>
              <div className="field">
                <label>
                  Fabricante{' '}
                  <HelpIcon text="Marca del vehículo. Sugerida desde un catálogo propio de más de 1200 marcas (de calle, de competición y comerciales) — si no aparece la tuya, escríbela igualmente." />
                </label>
                <input
                  type="text"
                  list="fabricante-opciones"
                  placeholder="Renault"
                  value={form.fabricante}
                  onChange={set('fabricante')}
                  autoComplete="off"
                  required
                />
                <datalist id="fabricante-opciones">
                  {MAKES.map((m) => <option key={m} value={m} />)}
                </datalist>
              </div>
              <div className="field">
                <label>Modelo <HelpIcon text="Modelo y variante del vehículo, ej. 'Clio Cup IV'." /></label>
                <input type="text" placeholder="Clio Cup IV" value={form.modelo} onChange={set('modelo')} required />
              </div>
            </div>

            <div style={ROW}>
              <div className="field">
                <label>Motor de origen de fábrica <HelpIcon text="Indica si el vehículo monta el motor homologado de fábrica para ese modelo. Un motor distinto ('injerto') penaliza el índice para no premiar rendimiento oculto." /></label>
                <select value={form.motorOriginal} onChange={set('motorOriginal')}>
                  <option value="Si">Sí</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div className="field">
                <label>Tipo de carrocería <HelpIcon text="Turismo: coche de calle preparado. GT: carrocería de competición con relación directa con un modelo de producción. Silueta: chasis tubular de competición, carrocería solo visual sin relación mecánica con ningún coche de calle — penaliza el índice." /></label>
                <select value={form.carroceria} onChange={set('carroceria')}>
                  <option value="Turismo">Turismo</option>
                  <option value="GT">GT</option>
                  <option value="Silueta">Silueta</option>
                </select>
              </div>
            </div>

            <div style={SECTION_LABEL}>Motor</div>

            <div style={ROW}>
              <div className="field">
                <label>Cilindrada (cc) <HelpIcon text="Cilindrada real del motor, según ficha de homologación." /></label>
                <input type="number" min="0" value={form.cilindrada} onChange={set('cilindrada')} required />
              </div>
              <div className="field">
                <label>Tipo de admisión <HelpIcon text="Atmosférico no lleva sobrealimentación. Turbo y compresor añaden un multiplicador según su tamaño." /></label>
                <select value={form.admision} onChange={set('admision')}>
                  <option value="NA">Atmosférico</option>
                  <option value="Turbo">Turbo</option>
                  <option value="Compresor">Compresor</option>
                </select>
              </div>
            </div>

            <div style={ROW}>
              <div className="field">
                <label>Posición del motor <HelpIcon text="Delantero y trasero reparten el peso de forma similar a un coche de calle. El motor central mejora el reparto de pesos y la motricidad, por lo que penaliza ligeramente el índice." /></label>
                <select value={form.posicionMotor} onChange={set('posicionMotor')}>
                  <option value="Delantero">Delantero</option>
                  <option value="Trasero">Trasero</option>
                  <option value="Central">Central</option>
                </select>
              </div>
            </div>

            {(showCombustible || showDiametro) && (
              <div style={ROW}>
                {showCombustible && (
                  <div className="field">
                    <label>Tipo de combustible <HelpIcon text="Un turbodiésel de serie no se valora igual que un turbo de competición en gasolina." /></label>
                    <select value={form.combustible} onChange={set('combustible')}>
                      <option value="Gasolina">Gasolina</option>
                      <option value="Diésel">Diésel</option>
                    </select>
                  </div>
                )}
                {showDiametro && (
                  <div className="field">
                    <label>Diámetro inductor carcasa compresor (mm) <HelpIcon text="Mismo dato que usa la ficha técnica de la FIA. Se mide con pie de rey sin desmontar el motor." /></label>
                    <input type="number" min="0" value={form.diametro} onChange={set('diametro')} required />
                  </div>
                )}
              </div>
            )}

            {showCompresorNota && (
              <div style={{ background: '#F7F6F2', borderRadius: 10, padding: '14px 16px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
                Compresor volumétrico: se estima con el mismo criterio que un turbo mediano, a falta de un dato medido equivalente.
              </div>
            )}

            <div style={SECTION_LABEL}>Peso y transmisión</div>

            <div style={ROW}>
              <div className="field">
                <label>Peso en orden de marcha + piloto (kg) <HelpIcon text="Peso del coche listo para rodar, incluyendo al piloto a bordo." /></label>
                <input type="number" min="0" value={form.peso} onChange={set('peso')} required />
              </div>
              <div className="field">
                <label>Tracción <HelpIcon text="FWD y RWD cuentan igual en la fórmula (tracción simple); 4WD suma un factor de rendimiento." /></label>
                <select value={form.traccion} onChange={set('traccion')}>
                  <option value="FWD">FWD</option>
                  <option value="RWD">RWD</option>
                  <option value="4WD">4WD</option>
                </select>
              </div>
            </div>

            <div style={ROW}>
              <div className="field">
                <label>Caja de cambios <HelpIcon text="La secuencial reduce mucho el tiempo de cambio de marcha frente a una manual, lo que mejora el rendimiento real en pista." /></label>
                <select value={form.cajaCambios} onChange={set('cajaCambios')}>
                  <option value="Manual">Manual</option>
                  <option value="Automática">Automática</option>
                  <option value="Secuencial">Secuencial</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Descripción (opcional) <HelpIcon text="Notas sobre el vehículo o la preparación. No afecta al cálculo del FTR." /></label>
              <textarea rows={3} maxLength={600} placeholder="Preparación, historial, observaciones del comisario técnico..." value={form.descripcion} onChange={set('descripcion')} />
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {isEdit ? 'Guardar cambios' : 'Generar ficha'}
              </button>
            </div>
          </div>

          <div className="card" style={{
            flex: '1 1 320px', minWidth: 280, padding: 32, display: 'flex', flexDirection: 'column', gap: 20,
            background: 'var(--navy)', borderColor: 'var(--navy)',
          }}>
            <div style={{ color: '#A9B0C3', fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>Vista previa en vivo</div>
            <div>
              <div className="mono" style={{ fontSize: 56, fontWeight: 600, color: '#fff', lineHeight: 1 }}>{ftr}</div>
              <div style={{ color: '#A9B0C3', fontSize: 13, marginTop: 6 }}>Índice FTR · más bajo es más rápido</div>
            </div>
            <div className="chip" style={{ background: classColor(clase), color: '#fff', alignSelf: 'flex-start' }}>Clase {clase}</div>
            <ClassGauge pct={pct} clase={clase} upNeeded={upNeeded} downNeeded={downNeeded} theme="dark" />
          </div>

        </form>
      </div>
    </div>
  );
}
