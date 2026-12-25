import { jsPDF } from 'jspdf';
import { formatFtr, VERSION } from './formula';
import { claseLabel } from './classes';

const ADMISION_LABEL = { NA: 'Atmosférico', Turbo: 'Turbo', Compresor: 'Compresor' };

// Ficha técnica en PDF, inspirada en el formato de la ficha técnica del
// Performance Factor de la FIA (ver docs/fuentes/FIA-PF-technical-sheet.html del
// proyecto): cabecera con ID + índice, y tabla numerada por secciones.
// A diferencia de aquella, esta es una PoC sin validez oficial — y lo dice
// de forma explícita en varios sitios del documento, no solo una vez.

const INK = [18, 21, 27];
const MUTED = [107, 114, 128];
const NAVY = [20, 26, 46];
const LINE = [230, 227, 218];
const DEMO_RED = [183, 28, 28];

const MARGIN_X = 16;
const BOTTOM_MARGIN = 16;
const ROW_HEIGHT = 7.4;
const NUMBER_COL_W = 8;

function buildSections(ficha) {
  const sections = [];

  sections.push({
    title: '1. INFORMACIÓN GENERAL',
    rows: [
      ['Fabricante', ficha.fabricante],
      ['Modelo', ficha.modelo],
      ['Fecha de creación', ficha.creada],
      ['Fecha de última modificación', ficha.modificada],
      ['Identificador único (FTR-ID)', ficha.id],
    ],
  });

  const esCatalogo = ficha.fuentePotencia === 'catalogo';

  sections.push({
    title: '2. POTENCIA Y PESO',
    rows: [
      ['Tipo de modelo', esCatalogo ? 'Competición: conforme a la copa (BoP)' : 'Derivado de calle / libremente modificado'],
      ...(esCatalogo ? [['Potencia (fijada por el reglamento de la copa)', `${ficha.potenciaCV} CV`]] : []),
      ['Peso en orden de marcha + piloto', `${ficha.pesoEfectivo ?? ficha.peso} kg`],
    ],
  });

  if (!esCatalogo) {
    const motorRows = [
      ['Cilindrada', `${ficha.cilindrada} cm³`],
      ['Tipo de admisión', ADMISION_LABEL[ficha.admision] ?? ficha.admision],
    ];
    if (ficha.admision === 'Turbo') motorRows.push(['Tipo de combustible', ficha.combustible]);
    if (ficha.diametro && ficha.admision !== 'NA') {
      motorRows.push(['Diámetro inductor carcasa del compresor', `${ficha.diametro} mm`]);
    }
    motorRows.push(['Número de cilindros', String(ficha.cilindros)]);
    motorRows.push(['Válvulas por cilindro', String(ficha.valvulas)]);
    motorRows.push(['Posición del motor', ficha.posicionMotor]);
    motorRows.push(['Motor de origen de fábrica', ficha.motorOriginal === 'No' ? 'No' : 'Sí']);
    motorRows.push(['Electrónica original', ficha.electronicaOriginal === 'No' ? 'No' : 'Sí']);
    if (ficha.admision === 'Turbo') {
      motorRows.push(['Aquacooler', ficha.aquacooler === 'Si' ? 'Sí' : 'No']);
      motorRows.push(['Turbo modificado', ficha.turboModificado === 'Si' ? 'Sí' : 'No']);
    }
    if (ficha.admision === 'NA') {
      motorRows.push(['Admisión modificada', ficha.admisionModificada === 'Si' ? 'Sí' : 'No']);
    }
    sections.push({ title: '3. MOTOR', rows: motorRows });
  }

  sections.push({
    title: esCatalogo ? '3. TRANSMISIÓN' : '4. TRANSMISIÓN',
    rows: [
      ['Caja de cambios', ficha.cajaCambios],
      ...(ficha.cajaCambios === 'Automática' ? [['Tipo de automática', ficha.tipoCajaAutomatica]] : []),
      ...(!esCatalogo ? [['Diferencial autoblocante', ficha.autoblocante === 'Si' ? 'Sí' : 'No']] : []),
    ],
  });

  sections.push({
    title: esCatalogo ? '4. ÍNDICE Y CLASIFICACIÓN' : '5. ÍNDICE Y CLASIFICACIÓN',
    rows: [
      ['FTR calculado (más alto = más rápido)', formatFtr(ficha.ftr)],
      ['Clase asignada', claseLabel(ficha.clase)],
      ['Versión de la fórmula', `v${VERSION} (experimental)`],
    ],
  });

  return sections;
}

function drawWatermark(doc) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.saveGraphicsState();
  doc.setGState(new doc.GState({ opacity: 0.08 }));
  doc.setTextColor(...DEMO_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(60);
  doc.text('PRUEBA DE CONCEPTO · SIN VALIDEZ', pageWidth / 2, pageHeight / 2, {
    align: 'center',
    angle: 35,
  });
  doc.restoreGraphicsState();
}

function drawPageFooter(doc, pageNumber, pageCount) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(150, 150, 150);
  doc.text('FTR PoC · sin validez oficial', MARGIN_X, pageHeight - 10);
  doc.text(`Página ${pageNumber} / ${pageCount}`, pageWidth - MARGIN_X, pageHeight - 10, { align: 'right' });
}

// Crea una página nueva (o la primera) con marca de agua y, en páginas > 1,
// una cabecera ligera de continuidad. Devuelve la Y donde empezar a escribir.
function newPage(doc, ficha, { first }) {
  if (!first) doc.addPage();
  drawWatermark(doc);

  const pageWidth = doc.internal.pageSize.getWidth();

  if (first) {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, pageWidth, 36, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('FICHA TÉCNICA DE RENDIMIENTO (FTR)', MARGIN_X, 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(169, 176, 195);
    doc.text('Prueba de concepto — Campeonato de velocidad', MARGIN_X, 23);

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(ficha.id, pageWidth - MARGIN_X, 14, { align: 'right' });
    doc.setFont('courier', 'normal');
    doc.setFontSize(18);
    doc.text(`FTR = ${formatFtr(ficha.ftr)}`, pageWidth - MARGIN_X, 24, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(claseLabel(ficha.clase), pageWidth - MARGIN_X, 31, { align: 'right' });

    const bannerHeight = 14;
    const bannerY = 40;
    doc.setFillColor(...DEMO_RED);
    doc.rect(MARGIN_X, bannerY, pageWidth - MARGIN_X * 2, bannerHeight, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const bannerLines = doc.splitTextToSize(
      'DOCUMENTO DE DEMOSTRACIÓN — PRUEBA DE CONCEPTO. SIN VALIDEZ OFICIAL NI VALOR LEGAL ANTE NINGÚN COMISARIO TÉCNICO.',
      pageWidth - MARGIN_X * 2 - 8,
    );
    doc.text(bannerLines, pageWidth / 2, bannerY + bannerHeight / 2 + 3 - (bannerLines.length - 1) * 2.2, {
      align: 'center', lineHeightFactor: 1.2,
    });
    return bannerY + bannerHeight + 10;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...DEMO_RED);
  doc.text(`${ficha.id} · FTR ${formatFtr(ficha.ftr)} · ${claseLabel(ficha.clase)} (continuación)`, MARGIN_X, 14);
  doc.setDrawColor(...LINE);
  doc.line(MARGIN_X, 18, pageWidth - MARGIN_X, 18);
  return 26;
}

export function buildFichaPdfDoc(ficha) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const labelX = MARGIN_X + NUMBER_COL_W + 2;
  const valueX = pageWidth - MARGIN_X - 2;

  let y = newPage(doc, ficha, { first: true });

  // Garantiza que quedan `needed` mm libres antes del pie de página; si no,
  // abre una página nueva y devuelve la Y de inicio en ella.
  function ensureSpace(needed) {
    if (y + needed > pageHeight - BOTTOM_MARGIN) {
      y = newPage(doc, ficha, { first: false });
    }
  }

  const sections = buildSections(ficha);

  sections.forEach((section) => {
    ensureSpace(8 + ROW_HEIGHT);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.setFillColor(...NAVY);
    doc.rect(MARGIN_X, y, pageWidth - MARGIN_X * 2, 8, 'F');
    doc.text(section.title, labelX, y + 5.6);
    y += 8;

    section.rows.forEach(([label, value], i) => {
      ensureSpace(ROW_HEIGHT);
      if (i % 2 === 1) {
        doc.setFillColor(247, 246, 242);
        doc.rect(MARGIN_X, y, pageWidth - MARGIN_X * 2, ROW_HEIGHT, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...MUTED);
      doc.text(label, labelX, y + ROW_HEIGHT - 2.4);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...INK);
      doc.text(String(value ?? '—'), valueX, y + ROW_HEIGHT - 2.4, { align: 'right' });
      y += ROW_HEIGHT;
    });

    doc.setDrawColor(...LINE);
    doc.line(MARGIN_X, y, pageWidth - MARGIN_X, y);
    y += 6;
  });

  if (ficha.descripcion) {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text('DESCRIPCIÓN', labelX, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(ficha.descripcion, pageWidth - MARGIN_X * 2 - 4);
    lines.forEach((line) => {
      ensureSpace(5);
      doc.text(line, labelX, y);
      y += 5;
    });
    y += 4;
  }

  const noticeHeight = 20;
  ensureSpace(noticeHeight + 4);
  y += 4;
  doc.setDrawColor(...DEMO_RED);
  doc.setLineWidth(0.6);
  doc.rect(MARGIN_X, y, pageWidth - MARGIN_X * 2, noticeHeight);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DEMO_RED);
  const notice = doc.splitTextToSize(
    'Este documento es una demostración generada por una prueba de concepto (FTR) sin backend. '
    + 'El índice, las clases y sus rangos están pendientes de validación oficial. No constituye una '
    + 'ficha técnica válida ante ningún comisario técnico ni organismo del campeonato.',
    pageWidth - MARGIN_X * 2 - 8,
  );
  doc.text(notice, MARGIN_X + 4, y + 6);
  doc.setLineWidth(0.2);

  const pageCount = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    drawPageFooter(doc, p, pageCount);
  }

  return doc;
}

export function exportFichaPdf(ficha) {
  const doc = buildFichaPdfDoc(ficha);
  doc.save(`${ficha.id}-DEMO.pdf`);
}
