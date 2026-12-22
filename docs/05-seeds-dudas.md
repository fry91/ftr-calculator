# 05 — Dudas y estimaciones de los seeds ampliados

> **Documento histórico.** Describe la fórmula anterior a la v0.2.1 (basada en cilindrada) y sus cifras ya no coinciden con la aplicación. Ver `02-formula-y-ficha.md`.

Este documento acompaña a `src/data/ftr-seeds.json` (versión `0.2-csv-y-excepciones`).
Recoge **todas las dudas, estimaciones y decisiones de criterio** tomadas al investigar
los datos técnicos de los 32 coches añadidos a los 15 ya documentados en
`03-simulacion.md`. A propósito **no se mete nada de esto en el JSON de seeds**: el JSON
solo lleva el dato final elegido, nunca la incertidumbre.

Los 32 coches nuevos son:
- **5 exclusivos del CSV de participantes 2026** (eliminado del repo tras extraer los coches, por contener datos personales) que no estaban en la simulación de 15
  (BMW M3 E36, Cupra León Competición VZ TCR, Datsun 1200, Ford Escort MKII RS1800, SEAT
  León Cupra TCR DSG) → `origen: "csv-2026"`.
- **27 de la lista histórica de "excepciones"** (coches que se clasificaban a ojo antes de
  existir la fórmula FTR) → `origen: "excepcion-historica"`.

Igual que en `03-simulacion.md`, para **ningún** coche de competición existe una ficha FIA
pública con los 12 campos exactos. Los datos son la mejor estimación razonada a partir de
fichas de calle, foros de club, bases de datos de coches (zeperfs, km77, 51gt3, lapmeta,
auto-data, TCR Series) y, en algunos casos, prensa especializada sobre la propia "copa".
**Ningún dato aquí sustituye la verificación física real del comisario técnico.**

## Metodología de peso

El convenio ya establecido en `03-simulacion.md` (ver nota del Hyundai Getz: "1130 = 1050 +
80, ambiguo") es que el campo `peso` representa **coche listo para correr + piloto
(+80 kg cuando la fuente no lo especifica)**. Se ha aplicado el mismo criterio aquí:
- Si la fuente da un peso de calle (DIN/kerb, sin piloto) → se suman 80 kg.
- Si la fuente ya da un peso de competición explícito "con piloto" o de BoP/reglamento
  (que normalmente ya lo incluye) → se usa tal cual, sin sumar nada más.
- Cuando no había ninguna fuente de peso de competición, se ha partido del peso de calle
  del modelo base, sin poder confirmar la preparación real (aligeramiento, jaula, lastre).

Esto es una convención razonable, no una medición, igual que ya advertía el documento 03.

## Casos marcados para revisión (por orden en el JSON)

1. **BMW M3 E36 / M3 E36 Copa / M3 E36 EVO** — no se encontró reglamento de ninguna "copa"
   que confirme qué variante de motor corre (S50B30 2990cc vs S50B32/S52 3201/3246cc), ni si
   alguna permite caja SMG en vez de manual. Se ha asumido 2990cc para "M3 E36" y "M3 E36
   Copa" (mismo motor, mismo peso estimado), y 3201cc para "EVO" (variante evolucionada).
   Los tres pesos (1540/1540/1500 kg) son estimaciones por analogía con el coche de calle,
   sin preparación específica conocida. **Resultado llamativo**: con estos datos, "M3 E36
   EVO" sale en Clase 2 (FTR ~469) y "M3 E36 Copa" en Clase 3 (FTR ~515) — es decir, la
   fórmula clasifica la variante "EVO" como *más rápida* que la "Copa", al contrario de lo
   que sugería la etiqueta histórica a ojo (Copa=3, EVO=4). Esto puede ser correcto (más
   cilindrada real) o puede deberse a que el peso de la EVO está infravalorado — pendiente de
   dato real de peso en báscula.
2. **Cupra León Competición VZ TCR** y **SEAT León Cupra TCR DSG** — ambos turismos TCR con
   motor 1984cc turbo. El diámetro de turbo (40mm, tramo 38-45) es una estimación por tipo de
   preparación (TCR de alto rendimiento), no una medida real; ningún dato público de diámetro
   de inductor existe para ninguno de los dos. El peso del SEAT (1230 kg) viene de un BoP de
   TCR Series que ya declara explícitamente "con piloto"; el del Cupra (1265 kg) es de una
   única fuente no oficial (more-cars.net), con baja confianza.
3. **Datsun 1200** — no se pudo confirmar si el motor real en pista es el A12 original
   (1171cc, asumido aquí) o un A-series más grande (A14/A15), práctica habitual en
   preparaciones de rally de este modelo. Si realmente lleva un A14/A15, la cilindrada y
   probablemente el peso cambiarían.
4. **Ford Escort MKII RS1800** — el CSV lo cataloga como "GR2", pero la base histórica de la
   FIA solo encuentra homologación del RS1800 en Grupo 4 (y más tarde Grupo B); el RS1600 sí
   fue Grupo 2. Puede que "GR2" sea una categoría propia del club, no el Grupo 2 FIA literal.
   El peso (1040 kg de fuente única, +80 piloto = 1120 kg) tampoco está confirmado como el
   peso de homologación oficial.
5. **Hyundai Getz "Copa Diesel o gasolina"** — la variante diésel **ya existe** en los 15
   seeds originales (`Hyundai Getz Copa (1.5 CRDi)`, `origen: csv-2026`), así que no se ha
   duplicado. No se encontró ninguna ficha ni confirmación de que exista realmente una
   variante de gasolina de esta copa — si existe, sigue pendiente de investigar.
6. **Peugeot "308 Cup"** de la lista de excepciones — se ha interpretado como el mismo coche
   que el `Peugeot 308 Racing Cup` que ya está en los 15 seeds originales (mismo motor 1.6
   THP, mismo concepto de "cup car" de un solo modelo), así que tampoco se ha duplicado.
7. **Honda Integra EVO** — ambigüedad entre el DC2 (B18C, 1797cc, Type R europeo) y el DC5
   (K20A, 1998cc, solo vendido como "Integra" en mercados concretos). Se ha asumido el DC2
   por ser el más habitual en competición de club en Europa, pero no está confirmado.
8. **Hyundai Accent 2000cc** — el Accent de fábrica nunca llevó un motor de 2.0 L (su gama va
   de 1.3 a 1.5 L); el nombre de la clase ("2000cc") implica necesariamente un motor
   trasplantado (probablemente el Beta 2.0 de Coupé/Tiburon/Elantra). Por eso se ha marcado
   `motorOriginal: "No"` (penalización ×1.15 ya aplicada), pero el origen exacto del motor
   trasplantado es una suposición, no un dato confirmado.
9. **Mazda RX-8 Sport Copa — caso crítico, revisar antes de confiar en su clase.** El motor
   rotativo Wankel declara 1308cc "nominales" (2×654cc), pero esta cifra **no es comparable**
   a la cilindrada de un motor de pistones: un rotativo produce mucha más potencia por cc
   nominal que un motor alternativo equivalente (es una limitación conocida y públicamente
   discutida de cómo se mide el desplazamiento Wankel). Aplicando la fórmula tal cual, con
   peso ~1455 kg, el RX-8 da un FTR de ~1112 — muy por encima de cualquier otro coche de la
   muestra y fuera de toda banda de clase razonable (la Clase 5 llega hasta donde llegue, pero
   nunca se había visto un valor así). **Recomendación**: o bien se define una cilindrada
   "equivalente" para motores rotativos (criterio habitual: nominal × 1.5 o ×1.8, según
   normativa de la serie que se use de referencia), o se acepta que el RX-8 es un caso que la
   fórmula actual no modela bien y hay que tratarlo como excepción manual, igual que ya se
   hace con otros casos límite. No se ha "corregido" la cilindrada en el JSON para no inventar
   un factor sin que el usuario decida el criterio.
10. **Mini Challenge Copa** — no se pudo confirmar la generación: el nombre "MINI Challenge"
    se ha usado tanto para el R53 (compresor volumétrico Eaton, 2002-06) como para el R56
    (turbo, 2007-13). Se ha asumido R56 (turbo, diámetro de inductor estimado en 35mm) para no
    duplicar exactamente el "Mini Cooper S R53" que ya está en los 15 seeds originales (ese sí
    lleva compresor), pero es una elección arbitraria entre dos coches con admisión distinta
    (Turbo vs Compresor), lo que cambia el multiplicador de admisión.
11. **Peugeot 308 GTi**, **Peugeot RCZ Copa**, **Peugeot 207 Copa** — ninguno tiene ficha
    oficial de "copa"/serie de competición; los pesos y diámetros de turbo son estimaciones a
    partir del coche de calle 1.6 THP en sus distintas potencias (150 a 270 CV según versión),
    sin poder confirmar qué tune concreto corre en el campeonato.
12. **Renault Clío III "Copa" vs "Evo"** — no se encontró ninguna fuente que distinga estas
    dos variantes más allá del nombre; se ha asumido que "Evo" es una versión ligeramente más
    aligerada de la misma base (F4R, 1998cc), pero el peso de la "Evo" (1110 kg) es una
    estimación sin fuente propia, derivada únicamente del de la "Copa".
13. **Renault Clío IV** — peso de fábrica (1204 kg DIN, +80 piloto = 1284 kg) probablemente sin
    preparación de competición específica; caja EDC de doble embrague asumida como
    "Secuencial".
14. **Renault Clío V — alta incertidumbre, el caso más débil de toda la lista.** No se
    localizó ninguna serie de competición "Clío V Cup/Copa" dedicada. Ni siquiera está claro
    qué motor correría (1.0 TCe de 999cc o 1.3 TCe de 1332cc); se ha asumido el 1.3 TCe por
    ser el más potente y plausible para competición, con caja EDC. Si el coche real de esta
    categoría usa el 1.0 TCe, tanto la cilindrada como el peso cambiarían sustancialmente.
15. **Renault Spyder (Renault Sport Spider)** — motor central-trasero transversal (¡NO
    delantero, a diferencia de casi todos los Renault de la lista!), roadster biplaza sin
    techo. Se ha clasificado como `carroceria: "GT"` en vez de "Turismo" porque, igual que ya
    se documentó para el Ligier JS2R en `03-simulacion.md`, ni "Turismo" ni "Silueta" describen
    bien un roadster de dos plazas sin techo derivado de un deportivo de calle — es la misma
    zona gris ya señalada como pendiente de una posible categoría dedicada en el futuro.
16. **SEAT Ibiza Trophy** — motor 1.4 TSI "twincharger" (turbo **y** compresor volumétrico
    combinados a la vez). La fórmula actual solo admite `admision` como NA/Turbo/Compresor, no
    una combinación de ambos, así que se ha clasificado como "Turbo" (el sistema dominante a
    régimen alto) con un diámetro estimado — simplificación que infravalora algo el efecto del
    compresor a bajas revoluciones, pero no había mejor encaje posible con los campos actuales.
17. **SEAT León Supercopa MK1** — la única fuente con un peso de competición propio
    (lapmeta, 1030 kg) viene con cifras de potencia inconsistentes y se ha descartado por baja
    fiabilidad; se ha usado en su lugar el peso de calle del Cupra R 1.8 20VT (+80 piloto =
    1360 kg) como mejor alternativa disponible, aunque probablemente sobrestime el peso real
    de un coche de Supercopa preparado.
18. **SEAT León Supercopa MK2** — no hay dato de peso de competición; se ha partido del peso
    de calle del Cupra 2.0 TFSI de la época (+80 piloto = 1430 kg), que con toda probabilidad
    es más pesado que el coche de Supercopa real (preparado y aligerado).
19. **Subaru WRX GTI (Impreza STI)** — no se encontró preparación de circuito específica;
    tampoco está confirmado si el motor real es el EJ207 de 2.0L (asumido aquí) o una variante
    de 2.5L (EJ257, 2457cc) que también existió en el STI.
20. **VW Scirocco (R-Cup)** — el peso de 1210 kg sí viene identificado como "versión de
    competición R-Cup" (a diferencia de la mayoría de los demás, que son estimaciones a partir
    del coche de calle), pero la fuente concreta no se pudo recuperar con URL exacta en esta
    búsqueda — pendiente de verificar en fuente primaria.

## Casos con buena confianza (sin duda relevante)

Audi TT Cup, Ford Fiesta ST Copa Pura Pasión, SEAT Ibiza TDI Cupra Copa y SEAT León
Supercopa MK3 (TCR) son los que tienen mejor respaldo documental directo del propio coche de
competición (no solo del modelo de calle), según las fuentes citadas por los agentes de
investigación.

## Fuentes consultadas (resumen; no exhaustivo)

zeperfs.com, km77.com, auto-data.net, 51gt3.com, lapmeta.com, topspeed.com, more-cars.net,
europe.tcr-series.com, international.tcr-series.com, historicdb.fia.com, autofacil.es,
autonocion.com, diariomotor.com, motor1.com (es), wikipedia.org (es/en), audi-mediacenter.com,
topgear.com, carexpert.com.au, techno-science.net, juwra.com, encycarpedia.com,
nissan-global.com, martybugs.net.
