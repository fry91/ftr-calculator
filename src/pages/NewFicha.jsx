import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Nav from "../components/Nav";
import HelpIcon from "../components/HelpIcon";
import ClassGauge from "../components/ClassGauge";
import { evaluateFicha, formatFtr, SUBTIPOS_AUTOMATICA } from "../ftr/formula";
import { needsCombustible, needsDiametro } from "../ftr/potencia";
import { BOP_CATALOGO, getBopEntry } from "../ftr/bop";
import { classColor, claseLabel } from "../ftr/classes";
import { createFicha, defaultFichaInput, getFicha, updateFicha } from "../ftr/storage";
import { MAKES } from "../ftr/makes";
import seedData from "../data/ftr-seeds.json";

const SECTION_LABEL = {
  color: "var(--muted)",
  fontSize: 12,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: ".05em",
};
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

  const esCatalogo = form.tipoModelo === "competicion";
  const entry = esCatalogo ? getBopEntry(form.bopId) : null;
  const showCombustible = needsCombustible(form.admision);
  const showDiametro = needsDiametro(form.admision);

  function setTipoModelo(e) {
    const tipoModelo = e.target.value;
    setForm((f) => ({
      ...f,
      tipoModelo,
      bopId: "",
      ...(tipoModelo === "competicion" ? { fabricante: "", modelo: "" } : {}),
    }));
  }

  function setBop(e) {
    const bopId = e.target.value;
    const m = getBopEntry(bopId);
    // Peso de referencia del modelo (coche + 90 kg de piloto): el mínimo del BoP si lo hay y, si no,
    // el peso del coche de muestra. Queda editable para ajustarlo al coche real.
    const pesoRef = m?.pesoMinimoKg ?? seedData.coches.find((c) => c.bopId === bopId)?.peso ?? "";
    setForm((f) => ({ ...f, bopId, fabricante: m?.fabricante ?? "", modelo: m?.modelo ?? "", peso: pesoRef }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
    const {
      ftr: f,
      clase: c,
      potenciaCV,
      fuentePotencia,
      pesoEfectivo,
      cajaCambios,
      tipoCajaAutomatica,
      ajusteFactor,
      ajusteMotivo,
      motorOriginal,
      motorOriginalNota,
    } = evaluation;
    const payload = {
      ftr: f,
      clase: c,
      potenciaCV,
      fuentePotencia,
      pesoEfectivo,
      cajaCambios,
      tipoCajaAutomatica,
      ajusteFactor,
      ajusteMotivo,
      ...(motorOriginal ? { motorOriginal, motorOriginalNota } : {}),
    };
    const saved = isEdit ? updateFicha(id, form, payload) : createFicha(form, payload);
    navigate(`/ficha/${saved.id}`);
  }

  if (notFound) {
    return (
      <div style={{ width: "100%", minHeight: "100%", background: "var(--paper)" }}>
        <Nav />
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <p style={{ color: "var(--muted)" }}>No se encontró esa ficha en este navegador.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", minHeight: "100%", background: "var(--paper)" }}>
      <Nav />
      <div className="container">
        <div style={{ marginBottom: 36 }}>
          <div style={{ color: "var(--muted)", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
            {isEdit ? "Editar ficha FTR" : "Nueva ficha FTR"}
          </div>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, color: "var(--ink)" }}>Datos técnicos del vehículo</h1>
          <p style={{ margin: "10px 0 0", color: "var(--muted)", fontSize: 15, maxWidth: 640 }}>
            La potencia no se declara: en los modelos de competición (copa, trofeo o BoP) la fija el catálogo de la
            organización, y en los derivados de calle o libremente modificados se estima con datos del motor que un
            comisario puede comprobar. Un FTR más alto es un coche más rápido.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
          <div
            className="card"
            style={{ flex: "999 1 560px", minWidth: 0, padding: 36, display: "flex", flexDirection: "column", gap: 22 }}
          >
            <div style={SECTION_LABEL}>Tipo de modelo</div>

            <div className="ftr-row">
              <div className="field">
                <label>
                  ¿Derivado de calle o de competición?{" "}
                  <HelpIcon text="Derivado de calle: modelo de calle, original o libremente modificado; su potencia se estima con los datos del motor. De competición: modelo de copa, trofeo o campeonato; elígelo solo si tu coche cumple íntegramente el reglamento técnico de esa competición (motor, centralita o restrictor, kit y peso mínimo), sin ninguna modificación. Entonces la potencia no depende de lo que declares, sino de ese reglamento, y los valores los mantiene la organización. Si tu coche de competición lleva cualquier modificación fuera de reglamento, indícalo como derivado de calle / libremente modificado. El comisario técnico podrá comprobarlo." />
                </label>
                <select value={form.tipoModelo} onChange={setTipoModelo}>
                  <option value="calle">Derivado de calle o modificado</option>
                  <option value="competicion">De copa, trofeo o campeonato</option>
                </select>
                {esCatalogo && (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                    Solo si tu coche cumple íntegramente el reglamento técnico de la copa, sin ninguna modificación. Si
                    lleva alguna, indícalo como «Derivado de calle o modificado».
                  </div>
                )}
              </div>
              {esCatalogo && (
                <div className="field">
                  <label>
                    Modelo del catálogo{" "}
                    <HelpIcon text="Modelos de copa, trofeo o BoP con la potencia que fija su reglamento técnico. Si tu coche no aparece, pídele al comisario técnico que lo dé de alta." />
                  </label>
                  <select value={form.bopId} onChange={setBop} required>
                    <option value="">Elige un modelo…</option>
                    {BOP_CATALOGO.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fabricante} {m.modelo}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div style={SECTION_LABEL}>Identificación</div>

            <div className="ftr-row">
              <div className="field">
                <label>
                  Fabricante{" "}
                  <HelpIcon text="Marca del vehículo. Sugerida desde un catálogo propio de más de 1200 marcas (de calle, de competición y comerciales) — si no aparece la tuya, escríbela igualmente." />
                </label>
                <input
                  type="text"
                  list="fabricante-opciones"
                  placeholder="Renault"
                  value={form.fabricante}
                  onChange={set("fabricante")}
                  autoComplete="off"
                  disabled={esCatalogo}
                  required
                />
                <datalist id="fabricante-opciones">
                  {MAKES.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label>
                  Modelo <HelpIcon text="Modelo y variante del vehículo, ej. 'Clio Cup IV'." />
                </label>
                <input
                  type="text"
                  placeholder="Clio Cup IV"
                  value={form.modelo}
                  onChange={set("modelo")}
                  disabled={esCatalogo}
                  required
                />
              </div>
            </div>

            {!esCatalogo && (
              <>
                <div style={SECTION_LABEL}>Motor</div>

                <div className="ftr-row">
                  <div className="field">
                    <label>
                      Cilindrada (cc) <HelpIcon text="Cilindrada real del motor, según ficha de homologación." />
                    </label>
                    <input type="number" min="1" value={form.cilindrada} onChange={set("cilindrada")} required />
                  </div>
                  <div className="field">
                    <label>
                      Tipo de admisión{" "}
                      <HelpIcon text="Atmosférico no lleva sobrealimentación. Turbo y compresor aumentan la potencia estimada según su tamaño." />
                    </label>
                    <select value={form.admision} onChange={set("admision")}>
                      <option value="NA">Atmosférico</option>
                      <option value="Turbo">Turbo</option>
                      <option value="Compresor">Compresor</option>
                    </select>
                  </div>
                </div>

                {(showCombustible || showDiametro) && (
                  <div className="ftr-row">
                    {showCombustible && (
                      <div className="field">
                        <label>
                          Tipo de combustible{" "}
                          <HelpIcon text="Un turbodiésel de serie no se valora igual que un turbo de competición en gasolina." />
                        </label>
                        <select value={form.combustible} onChange={set("combustible")}>
                          <option value="Gasolina">Gasolina</option>
                          <option value="Diésel">Diésel</option>
                        </select>
                      </div>
                    )}
                    {showDiametro && (
                      <div className="field">
                        <label>
                          Diámetro inductor carcasa compresor (mm){" "}
                          <HelpIcon text="Mismo dato que usa la ficha técnica de la FIA. Se mide con pie de rey sin desmontar el motor." />
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="any"
                          value={form.diametro}
                          onChange={set("diametro")}
                          required
                        />
                      </div>
                    )}
                  </div>
                )}

                {form.admision === "Turbo" && (
                  <div className="ftr-row">
                    <div className="field">
                      <label>
                        ¿Lleva aquacooler?{" "}
                        <HelpIcon text="Sistema que pulveriza agua a la salida del intercooler para enfriar el aire que entra por la admisión. El comisario técnico podrá comprobarlo." />
                      </label>
                      <select value={form.aquacooler} onChange={set("aquacooler")}>
                        <option value="No">No</option>
                        <option value="Si">Sí</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>
                        ¿Turbo modificado?{" "}
                        <HelpIcon text="Aunque conserve la referencia original de serie, el turbo puede estar hibridado (turbina, compresor u otros internos distintos) para rendir más. El comisario técnico podrá comprobarlo." />
                      </label>
                      <select value={form.turboModificado} onChange={set("turboModificado")}>
                        <option value="No">No</option>
                        <option value="Si">Sí</option>
                      </select>
                    </div>
                  </div>
                )}

                {form.admision === "NA" && (
                  <div className="ftr-row">
                    <div className="field">
                      <label>
                        ¿Admisión modificada?{" "}
                        <HelpIcon text="Indica si lleva mariposa, guillotina u otro sistema que aumente el flujo de admisión respecto al de serie. El comisario técnico podrá comprobarlo." />
                      </label>
                      <select value={form.admisionModificada} onChange={set("admisionModificada")}>
                        <option value="No">No</option>
                        <option value="Si">Sí</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="ftr-row">
                  <div className="field">
                    <label>
                      Número de cilindros <HelpIcon text="Según la ficha de homologación del motor." />
                    </label>
                    <select value={form.cilindros} onChange={set("cilindros")}>
                      {["3", "4", "5", "6", "8", "10", "12"].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>
                      Válvulas por cilindro{" "}
                      <HelpIcon text="Un motor de 16 válvulas y 4 cilindros tiene 4 válvulas por cilindro. Dato que el comisario técnico puede comprobar." />
                    </label>
                    <select value={form.valvulas} onChange={set("valvulas")}>
                      {["2", "3", "4", "5"].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ftr-row">
                  <div className="field">
                    <label>
                      Posición del motor{" "}
                      <HelpIcon text="Ubicación del motor en el chasis. El comisario técnico podrá comprobarlo." />
                    </label>
                    <select value={form.posicionMotor} onChange={set("posicionMotor")}>
                      <option value="Delantero">Delantero</option>
                      <option value="Central">Central</option>
                      <option value="Trasero">Trasero</option>
                    </select>
                  </div>
                </div>

                <div className="ftr-row">
                  <div className="field">
                    <label>
                      Motor de origen de fábrica{" "}
                      <HelpIcon text="Indica si el vehículo monta el motor homologado de fábrica para ese modelo. El comisario técnico podrá comprobarlo." />
                    </label>
                    <select
                      value={evaluation.motorOriginal ?? form.motorOriginal}
                      onChange={set("motorOriginal")}
                      disabled={Boolean(evaluation.motorOriginalNota)}
                    >
                      <option value="Si">Sí</option>
                      <option value="No">No</option>
                    </select>
                    {evaluation.motorOriginalNota && (
                      <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                        {evaluation.motorOriginalNota}
                      </div>
                    )}
                  </div>
                  <div className="field">
                    <label>
                      ¿Electrónica original?{" "}
                      <HelpIcon text="Indica si la centralita/ECU y el mapeo del motor son los de fábrica, o si lleva una reprogramación o una centralita distinta (independientemente del motor o del turbo). El comisario técnico podrá comprobarlo." />
                    </label>
                    <select value={form.electronicaOriginal} onChange={set("electronicaOriginal")}>
                      <option value="Si">Sí</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {esCatalogo && entry && (
              <div
                style={{
                  background: "#F7F6F2",
                  borderRadius: 10,
                  padding: "14px 16px",
                  fontSize: 13,
                  color: "var(--ink)",
                  lineHeight: 1.6,
                }}
              >
                <strong>
                  Coche sin modificaciones, conforme a las especificaciones técnicas de la copa. Fijado por el catálogo:
                </strong>{" "}
                {entry.potenciaCV} CV · caja {entry.cajaCambios.toLowerCase()}
                {entry.cajaCambios === "Automática" ? ` (${entry.tipoCajaAutomatica.toLowerCase()})` : ""}
                {entry.pesoMinimoKg ? ` · peso mínimo ${entry.pesoMinimoKg} kg` : ""}. Son valores de referencia del
                reglamento, no se pueden editar. Si tu coche se desvía de esas especificaciones, indícalo como «Derivado
                de calle o modificado».
              </div>
            )}

            <div style={SECTION_LABEL}>Peso{esCatalogo ? "" : " y transmisión"}</div>

            <div className="ftr-row">
              <div className="field">
                <label>
                  Peso en orden de marcha + piloto (kg){" "}
                  <HelpIcon text="Peso del coche listo para rodar más el piloto. Se toman como referencia 90 kg de piloto con toda su indumentaria, aunque el piloto real pese más o menos. Si el BoP fija un peso mínimo, se usa el mayor de los dos." />
                </label>
                <input type="number" min="1" step="any" value={form.peso} onChange={set("peso")} required />
                {esCatalogo && entry && (
                  <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                    Peso de referencia del modelo. Ajústalo al peso real de tu coche con piloto.
                  </div>
                )}
              </div>
              {!esCatalogo && (
                <div className="field">
                  <label>
                    Caja de cambios{" "}
                    <HelpIcon text="Indica el tipo de caja de cambios del vehículo. El comisario técnico podrá comprobarlo." />
                  </label>
                  <select value={form.cajaCambios} onChange={set("cajaCambios")}>
                    <option value="Manual">Manual</option>
                    <option value="Automática">Automática</option>
                    <option value="Secuencial">Secuencial</option>
                  </select>
                </div>
              )}
              {!esCatalogo && (
                <div className="field">
                  <label>
                    ¿Diferencial autoblocante?{" "}
                    <HelpIcon text="Autoblocante o LSD, de cualquier tipo. El comisario técnico podrá comprobarlo." />
                  </label>
                  <select value={form.autoblocante} onChange={set("autoblocante")}>
                    <option value="No">No</option>
                    <option value="Si">Sí</option>
                  </select>
                </div>
              )}
            </div>

            {!esCatalogo && form.cajaCambios === "Automática" && (
              <div className="ftr-row">
                <div className="field">
                  <label>
                    Tipo de automática{" "}
                    <HelpIcon text="Doble embrague (DSG, PDK, S tronic...) o convencional (convertidor de par)." />
                  </label>
                  <select value={form.tipoCajaAutomatica} onChange={set("tipoCajaAutomatica")}>
                    {SUBTIPOS_AUTOMATICA.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="field">
              <label>
                Descripción (opcional){" "}
                <HelpIcon text="Notas sobre el vehículo o la preparación. No afecta al cálculo del FTR." />
              </label>
              <textarea
                rows={3}
                maxLength={600}
                placeholder="Preparación, historial, observaciones del comisario técnico..."
                value={form.descripcion}
                onChange={set("descripcion")}
              />
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {isEdit ? "Guardar cambios" : "Generar ficha"}
              </button>
            </div>
          </div>

          <div
            className="card ftr-preview-panel"
            style={{
              flex: "1 1 320px",
              minWidth: 280,
              padding: 32,
              display: "flex",
              flexDirection: "column",
              gap: 20,
              background: "var(--navy)",
              borderColor: "var(--navy)",
            }}
          >
            <div
              style={{
                color: "#A9B0C3",
                fontSize: 13,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: ".04em",
              }}
            >
              Vista previa en vivo
            </div>
            <div>
              <div className="mono" style={{ fontSize: 56, fontWeight: 600, color: "#fff", lineHeight: 1 }}>
                {valid ? formatFtr(ftr) : "—"}
              </div>
              <div style={{ color: "#A9B0C3", fontSize: 13, marginTop: 6 }}>Índice FTR · más alto es más rápido</div>
              {valid && (
                <div style={{ color: "#A9B0C3", fontSize: 13, marginTop: 6 }}>
                  {esCatalogo && `Potencia según reglamento de la copa: ${evaluation.potenciaCV} CV · `}
                  {evaluation.pesoEfectivo} kg
                </div>
              )}
            </div>
            {valid ? (
              <>
                <div className="chip" style={{ background: classColor(clase), color: "#fff", alignSelf: "flex-start" }}>
                  {claseLabel(clase)}
                </div>
                <ClassGauge pct={pct} clase={clase} upNeeded={upNeeded} downNeeded={downNeeded} theme="dark" />
              </>
            ) : (
              <div style={{ color: "#A9B0C3", fontSize: 13, lineHeight: 1.5 }}>
                {evaluation.error ?? "Completa los datos para ver la clase."}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
