import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Nav from '../components/Nav';
import HelpIcon from '../components/HelpIcon';
import ClassGauge from '../components/ClassGauge';
import { evaluateFicha, factorCambio, SUBTIPOS_AUTOMATICA } from '../ftr/formula';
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
  const { valid, ftr, clase, pct, upNeeded, downNeeded } = evaluation;

  const cambio = factorCambio(form.cajaCambios, form.tipoCajaAutomatica);

  function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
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
            Solo lo imprescindible para calcular el índice: potencia, peso y tipo de cambio. FTR = potencia / peso, así que un FTR más alto es un coche más rápido.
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

            <div style={SECTION_LABEL}>Potencia y peso</div>

            <div style={ROW}>
              <div className="field">
                <label>Potencia (CV) <HelpIcon text="Potencia máxima en CV métricos, medida con el mismo protocolo para todos los participantes. Un dato de catálogo o de copa no verifica la potencia real de la unidad." /></label>
                <input type="number" min="1" step="any" value={form.potenciaCV} onChange={set('potenciaCV')} required />
              </div>
              <div className="field">
                <label>Peso en orden de marcha + piloto (kg) <HelpIcon text="Peso del coche listo para rodar más el piloto. Se toman como referencia 90 kg de piloto con toda su indumentaria, aunque el piloto real pese más o menos." /></label>
                <input type="number" min="1" step="any" value={form.peso} onChange={set('peso')} required />
              </div>
            </div>

            <div style={SECTION_LABEL}>Transmisión</div>

            <div style={ROW}>
              <div className="field">
                <label>Caja de cambios <HelpIcon text="Una caja secuencial, o una automática de doble embrague, reduce el tiempo de cambio y suma un ×1.04 al índice. Una manual o una automática convencional no suman nada." /></label>
                <select value={form.cajaCambios} onChange={set('cajaCambios')}>
                  <option value="Manual">Manual</option>
                  <option value="Automática">Automática</option>
                  <option value="Secuencial">Secuencial</option>
                </select>
              </div>
              {form.cajaCambios === 'Automática' && (
                <div className="field">
                  <label>Tipo de automática <HelpIcon text="Doble embrague (DSG, PDK, S tronic...) suma ×1.04. Convencional (convertidor de par) no suma." /></label>
                  <select value={form.tipoCajaAutomatica} onChange={set('tipoCajaAutomatica')}>
                    {SUBTIPOS_AUTOMATICA.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              )}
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
              <div className="mono" style={{ fontSize: 56, fontWeight: 600, color: '#fff', lineHeight: 1 }}>{valid ? ftr.toFixed(1) : '—'}</div>
              <div style={{ color: '#A9B0C3', fontSize: 13, marginTop: 6 }}>
                Índice FTR · más alto es más rápido{valid && cambio > 1 ? ` · incluye caja ×${cambio}` : ''}
              </div>
            </div>
            {valid ? (
              <>
                <div className="chip" style={{ background: classColor(clase), color: '#fff', alignSelf: 'flex-start' }}>Clase {clase}</div>
                <ClassGauge pct={pct} clase={clase} upNeeded={upNeeded} downNeeded={downNeeded} theme="dark" />
              </>
            ) : (
              <div style={{ color: '#A9B0C3', fontSize: 13, lineHeight: 1.5 }}>Introduce la potencia y el peso para ver la clase.</div>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
