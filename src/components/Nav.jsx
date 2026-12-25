import { Link } from 'react-router-dom';
import { APP_VERSION_LABEL, APP_VERSION_DETAIL } from '../version';

export default function Nav() {
  return (
    <nav style={{ borderBottom: '1px solid var(--line)' }}>
      <div style={{
        maxWidth: 1180, margin: '0 auto', padding: '22px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--ink)' }}>
            <span style={{
              width: 40, height: 40, borderRadius: 10, background: 'var(--navy)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <span className="mono" style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>FTR</span>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>FTR</span>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Ficha Técnica de Rendimiento</span>
            </span>
          </Link>
          <span
            title={APP_VERSION_DETAIL}
            style={{
              fontSize: 11, fontWeight: 700, color: 'var(--muted)',
              border: '1px solid var(--line)', borderRadius: 999, padding: '3px 9px',
            }}
          >
            {APP_VERSION_LABEL}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
          <Link to="/mis-fichas" style={{ color: 'var(--ink)', fontWeight: 500, fontSize: 15 }}>Mis fichas</Link>
          <Link to="/nueva-ficha" className="btn btn-primary">+ Nueva ficha</Link>
        </div>
      </div>
    </nav>
  );
}
