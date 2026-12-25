// Inyectado por vite.config.js (define) a partir del commit de git en el momento del build.
export const APP_COMMIT = __APP_COMMIT__;
export const APP_BUILD_DATE = __APP_BUILD_DATE__;

const d = new Date(APP_BUILD_DATE);
const pad = (n) => String(n).padStart(2, '0');

// 'v2026.12.25' — versión por fecha (CalVer): se lee como versión, no como hash,
// y de un vistazo dice cuándo salió este build.
export const APP_VERSION_LABEL = `v${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;

// Para el tooltip: detalle exacto (commit y hora) sin ensuciar la etiqueta visible.
export const APP_VERSION_DETAIL = `Commit ${APP_COMMIT} · compilado ${d.toLocaleString('es-ES')}`;
