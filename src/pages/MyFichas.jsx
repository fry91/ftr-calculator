import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import { CLASSES, classColor, claseLabel } from '../ftr/classes';
import { deleteFicha, loadFichas } from '../ftr/storage';
import { formatFtr } from '../ftr/formula';

const FILTERS = [
  ['all', 'Todas'],
  ...CLASSES.map((c) => [c.clase, c.nombre]),
  ['fuera', 'Fuera de rango'],
];

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" />
    </svg>
  );
}

export default function MyFichas() {
  const [fichas, setFichas] = useState(() => loadFichas());
  const [filter, setFilter] = useState('all');

  const items = useMemo(
    () => fichas.filter((f) => {
      if (filter === 'all') return true;
      if (filter === 'fuera') return f.clase == null;
      return f.clase === filter;
    }),
    [fichas, filter],
  );

  function handleDelete(id) {
    if (!window.confirm('¿Eliminar esta ficha? Esta acción no se puede deshacer.')) return;
    deleteFicha(id);
    setFichas(loadFichas());
  }

  return (
    <div style={{ width: '100%', minHeight: '100%', background: 'var(--paper)' }}>
      <Nav />
      <div className="container">

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 800, color: 'var(--ink)' }}>Mis fichas FTR</h1>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Varios coches, o varias simulaciones del mismo coche — todo guardado en este navegador.</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          {FILTERS.map(([value, label]) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                className="chip"
                onClick={() => setFilter(value)}
                style={{
                  border: `1.5px solid ${active ? 'var(--navy)' : 'var(--line)'}`,
                  background: active ? 'var(--navy)' : '#fff',
                  color: active ? '#fff' : 'var(--ink)',
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {items.length > 0 ? (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="ftr-table">
              <thead>
                <tr>
                  <th>Coche</th>
                  <th>Clase</th>
                  <th>FTR</th>
                  <th>Creada</th>
                  <th>Modificada</th>
                  <th>ID</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((f) => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 600, color: 'var(--ink)', minWidth: 220 }}>{f.fabricante} {f.modelo}</td>
                    <td><span className="chip" style={{ background: classColor(f.clase), color: '#fff', fontSize: 12, padding: '4px 12px', whiteSpace: 'nowrap' }}>{claseLabel(f.clase)}</span></td>
                    <td className="mono" style={{ fontWeight: 600 }}>{formatFtr(f.ftr)}</td>
                    <td style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>{f.creada}</td>
                    <td style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>{f.modificada}</td>
                    <td className="mono" style={{ color: 'var(--muted)', fontSize: 13, whiteSpace: 'nowrap' }}>{f.id}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <Link to={`/ficha/${f.id}`} className="icon-btn" title="Ver" aria-label="Ver"><EyeIcon /></Link>
                        <Link to={`/ficha/${f.id}/editar`} className="icon-btn" title="Editar" aria-label="Editar"><PencilIcon /></Link>
                        <button type="button" className="icon-btn icon-btn-danger" title="Eliminar" aria-label="Eliminar" onClick={() => handleDelete(f.id)}><TrashIcon /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 15, marginBottom: 16 }}>
              {fichas.length === 0 ? 'Todavía no has creado ninguna ficha.' : 'No tienes fichas en esta clase todavía.'}
            </div>
            <Link to="/nueva-ficha" className="btn btn-primary">Crear una ficha</Link>
          </div>
        )}

      </div>
    </div>
  );
}
