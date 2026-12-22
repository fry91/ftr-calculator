# Simulación: cálculo de FTR sobre coches reales del CSV

> **Documento histórico.** Describe la fórmula anterior a la v0.2.1 (basada en cilindrada) y sus cifras ya no coinciden con la aplicación. Ver `02-formula-y-ficha.md`.

Fórmula aplicada: `FTR = round(1000 × peso_kg / (cilindrada_cc × multiplicador_admisión × factor_tracción × factor_caja × factor_motor × factor_carrocería × factor_posición_motor))`,
con el multiplicador de admisión atenuado en cilindradas pequeñas, y con un incremento reducido
específico para turbodiésel (ver `02-formula-y-ficha.md`). Los 15 coches de esta simulación se
calcularon antes de añadir `factor_caja`, `factor_motor`, `factor_carrocería` y
`factor_posición_motor`, así que los cuatro valen ×1.0 para todos ellos (Manual, motor de
origen, Turismo y motor delantero/trasero asumidos por defecto — ver "Limitaciones y
asunciones"), salvo una excepción señalada ahí mismo (Ligier JS2R); por eso los valores de la
tabla no cambian aunque la fórmula ya incluya los cuatro factores. **FTR es un entero, sin
decimales** (se multiplica por 1000 y se redondea). FTR más bajo = coche más rápido/potente.
"Clase CSV" = etiqueta actual del campeonato, solo a efecto de referencia.

## Tabla de resultados (v0.5 — Clase 1 = la más rápida)

La columna "Clase CSV" conserva la numeración original del campeonato (no se toca). La
clasificación por FTR, más abajo, usa la numeración vigente (Clase 1 = más rápida).

| Clase CSV | Modelo | Cilindrada (cc) | Peso (kg, marcha+piloto) | Tracción | Admisión / combustible | Diám. inductor compresor | Mult. admisión | **FTR** |
|---|---|---|---|---|---|---|---|---|
| 1 | Citroën Saxo 1.6 16V VTS | 1587 | 1015 (935 homolog. + 80 piloto) | FWD | NA | — | 1.0 | **640** |
| 1 | Hyundai Accent Cup | 1599 (asumido) | 1030 (estimado) | FWD | NA (asumido) | — | 1.0 | **644** |
| 1 | Hyundai Getz Copa (1.5 CRDi) | 1493 | 1130 (1050 + 80, ambiguo) | FWD | Turbo / **Diésel** | n/a (regla diésel, no tabla de diámetro) | 1.149 | **659** |
| 2 | Renault Clio 16V (16S, 1.8) | 1764 | 1030 (950 + 80) | FWD | NA | — | 1.0 | **584** |
| 2 | Renault Clio Williams (2.0, F7R) | 1998 | 1060 (980 + 80) | FWD | NA | — | 1.0 | **531** |
| 2 | Renault Clio Cup III (2.0 F4R) | 1998 | 1200 (1120 + 80) | FWD | NA | — | 1.0 | **601** |
| 2 | Citroën Xsara Kit Car 2.0 16V | 1998 | 1130 (estimado) | FWD | NA | — | 1.0 | **566** |
| 2 | Peugeot 206 GTI 2.0 16V | 1997 | 1105 (1025 + 80) | FWD | NA | — | 1.0 | **553** |
| 2 | Alfa Romeo GTV 1.750 1ª serie | 1779 | 1118 (1038 + 80) | **RWD** | NA | — | 1.0 | **628** |
| 3 | Renault Clio Cup IV (RS16T turbo) | 1618 | 1195 (ficha docs/fuentes/FIA-PF-technical-sheet.html: "peso en carrera") | FWD | Turbo / Gasolina | **medido, 36.9mm** (misma ficha) | 1.566 | **437** |
| 3 | Mini Cooper S R53 (compresor Eaton M45) | 1598 | 1295 (1215 + 80) | FWD | Compresor / Gasolina | asumido, 32-38mm | 1.559 | **520** |
| 3 | SEAT León 1.8T 20VT (180cv) | 1781 | 1402 (1322 + 80) | FWD | Turbo / Gasolina | revisado, **≤32mm** | 1.445 | **545** |
| 4 | Peugeot 308 Racing Cup | 1598 | 1180 (1100 + 80) | FWD | Turbo / Gasolina | asumido, 38-45mm | 1.719 | **430** |
| 5 | Mercedes-AMG GT4 (biturbo V8 4.0) | 3982 | 1470 (1390 + 80) | **RWD** | Biturbo / Gasolina | asumido, >45mm | 2.1 | **176** |
| 5 | Ligier JS2R (V6 NA 3.7) | 3726 | 1135 (1055 "sin piloto" + 80) | **RWD** | NA | — | 1.0 | **305** |
| 5 | Porsche 968 Club Sport | 2990 | 1400 (1320 + 80) | **RWD** | NA | — | 1.0 | **468** |

## Clasificación por FTR (de más rápido a más lento)

**Numeración vigente (v0.5): Clase 1 = la más rápida, Clase 5 = la más lenta.**

| Nueva clase FTR | Coches (FTR) | Rango FTR |
|---|---|---|
| **Clase 1** | AMG GT4 (176) · Ligier JS2R (305) | 176 – 305 |
| **Clase 2** | 308 Racing Cup (430) · Clio Cup IV (437) · Porsche 968 CS (468) | 430 – 468 |
| **Clase 3** | Mini Cooper S (520) · Clio Williams (531) · SEAT León 1.8T (545) | 520 – 545 |
| **Clase 4** | 206 GTI (553) · Xsara Kit Car (566) · Clio 16V (584) · Clio Cup III (601) | 553 – 601 |
| **Clase 5** | Alfa GTV 1750 (628) · Saxo VTS (640) · Accent Cup (644) · **Getz Copa (659)** | 628 – 659 |

Esta vez coincide con la clase CSV de **todos los coches excepto el 308 Racing Cup**
(Clase 4 en el CSV actual, pero el más rápido de los "turismos" en esta muestra — por delante
de todos salvo los GT/prototipo de Clase 1, que es donde encaja mejor según su rendimiento real)
y el **Porsche 968 CS** (Clase 5 en el CSV actual, pero su rendimiento real en esta muestra lo
sitúa junto al 308 Racing Cup en la nueva Clase 2, no junto a los coches de iniciación de la
nueva Clase 5 — dispersión ya documentada como limitación aceptada para esta fase).

## Qué cambió respecto a la primera pasada (v0.2 → v0.3)

Dos correcciones, pedidas tras revisar los resultados con el conocimiento real de ritmo en
pista de estos coches:

Nota de lectura: los puntos 1 y 2 describen el razonamiento tal como se hizo en su momento, con
la numeración de clases que estaba vigente entonces (coche más lento = Clase 1 más alta). La
numeración se invirtió después (ver punto 4) — hoy esos mismos coches tienen otro número de
clase, ya reflejado en la tabla de arriba.

1. **Turbodiésel tratado aparte**: el Getz Copa llevaba la misma tabla de multiplicador que
   un turbo de gasolina de competición, lo que infló su FTR hasta hacerlo parecer tan rápido
   como los coches de la banda intermedia-baja de entonces. Un turbo diésel de serie no es una
   preparación de competición — está para eficiencia y par motor — así que ahora usa un
   incremento fijo reducido (0.2 en vez de 0.5-1.1). Resultado: FTR 551 → **659**, encajando
   junto a Saxo y Accent Cup en la banda más lenta, que es donde compite realmente.
2. **Tramo de turbo revisado en Clio Cup IV y SEAT León 1.8T**: la primera pasada les asumió
   un turbo mediano (32-38mm) igual que al Mini Cooper S, dejándolos por delante del 308
   Racing Cup en el ranking. Son preparaciones de "customer racing"/calle preparada, no un
   proyecto de fábrica tan extremo como el 308 Racing Cup (308cv/1.6L, muy por encima en
   potencia específica). Se les reasignó el tramo más pequeño (≤32mm). Resultado: Clio Cup IV
   452 → 504, SEAT León 485 → **545**. *(El valor del Clio Cup IV se corrigió de nuevo en v0.6
   al encontrar su diámetro real medido — ver ese apartado — pero el del SEAT León sigue
   siendo una estimación, no una medición.)*
3. **FTR convertido a entero** (v0.3 → v0.4): a petición expresa, el índice pasa de decimal
   (p. ej. `0.504`) a entero (`504`), multiplicando por 1000 y redondeando. No cambia el
   cálculo ni la clasificación, solo cómo se lee y se muestra el número.
4. **Numeración de clases invertida** (v0.4 → v0.5): a petición expresa, **Clase 1 pasa a ser
   la banda más rápida** (antes era Clase 5) y **Clase 5 la más lenta** (antes era Clase 1).
   No cambia ningún valor de FTR ni qué coches van juntos, solo qué número de clase lleva cada
   banda — ver la tabla de clasificación de arriba, ya con la numeración nueva.

Sigue sin haber ningún dato real medido de diámetro de turbo para ningún coche de la muestra:
estos ajustes son una **mejor estimación razonada** (basada en el tipo de preparación y el
conocimiento de ritmo real en pista), no una medición. El sistema real pedirá este dato
medido por el comisario técnico en el coche físico, no estimado como aquí.

## Fuentes

- Saxo VTS: [km77](https://www.km77.com/coches/citroen/saxo/2000/3-puertas/vts/saxo-16i-16v-vts-3p/datos), [Carfolio](https://www.carfolio.com/citroen-saxo-1.6i-16v-vts-78111)
- Hyundai Accent Cup: sin ficha oficial; [foro Roadster Sport Club](https://roadstersportclub.com/foro/index.php?topic=5794.0) (modelo no confirmado como el mismo de la copa española)
- Hyundai Getz Copa: [Autofácil](https://www.autofacil.es/pruebas/asi-se-compite-en-la-copa-hyundai-getz/7684.html), [foro Levante Racing](https://levanteracing.foroactivo.com/t2826-hyundai-getz-copa)
- Clio 16V: [Autopista](https://www.autopista.es/clasicos/renault-clio-16v-miticos-deportivos-mas-recomendables-comprar-buen-precio_312411_102.html)
- Clio Williams: [Tiempo de Clásicos](https://tiempodeclasicos.over-blog.es/article-prueba-renault-clio-williams-123224041.html)
- Clio Cup III: [51GT3](https://51gt3.com/en/cardb/details/renault-clio-iii-rs-cup-2-litre-and-below-small-engine-race-car-2012)
- Xsara Kit Car: [Wikipedia](https://en.wikipedia.org/wiki/Citro%C3%ABn_Xsara_Kit_Car), [km77](https://www.km77.com/coches/citroen/xsara/1998/coupe/vts/xsara-coupe-20i-16v-vts/datos) (coche de calle)
- 206 GTI: [Carfolio](https://www.carfolio.com/peugeot-206-gti-2.0-16v-77451), [Espíritu Racer](https://espirituracer.com/cochedeldia/coche-del-dia-peugeot-206-gti-2-0/)
- Alfa GTV 1750: [Carfolio](https://www.carfolio.com/alfa-romeo-1750-gtv-16478), [Zeperfs](https://zeperfs.com/en/fiche2850-alfa-romeo-1750-gtv.htm)
- Clio Cup IV: `docs/fuentes/FIA-PF-technical-sheet.html` (ficha técnica real del proyecto, campos 14/19-21/31), [GTPlanet](https://www.gtplanet.net/forum/threads/renault-clio-4-r-s-cup-2014.319740/), [RacingCarNetwork](https://racingcarnetwork.com/wiki/renault-clio-cup-iv/)
- Mini Cooper S R53: [km77](https://www.km77.com/coches/mini/mini/2004/estandar/cooper-s/cooper-s/datos), [ClubMiniBCN](https://clubminibcn.com/?page_id=847)
- SEAT León 1.8T 20VT: [km77](https://www.km77.com/coches/seat/leon/2000/5-puertas/sport/leon-18-20vt-sport/datos), [SEAT históricos](https://www.seatcocheshistoricos.es/SEATHistoricos/1990/leonmk1.php)
- 308 Racing Cup: [Peugeot Sport Store](https://www.peugeotsport-store.com/en/documentations/detail/33-peugeot-308-racing-cup), [Autonoción](https://www.autonocion.com/peugeot-308-racing-cup-un-1-6-thp-con-308-cv-y-menos-de1-050-kg-para-el-nuevo-leon-de-carreras/), [51GT3](https://51gt3.com/en/cardb/details/peugeot-308-racing-cup-2-litre-and-below-small-engine-race-car-2018)
- AMG GT4: [MotorsDB](https://www.motorsdb.com/fiche-technique/auto/30607/Mercedes-AMG-GT4-2017-2020.html), [Wikipedia M178](https://en.wikipedia.org/wiki/Mercedes-Benz_M176/M177/M178_engine)
- Ligier JS2R: [Overtake.gg](https://www.overtake.gg/downloads/ligier-js2r-js2r-gt4.82631/), [coches.com](https://noticias.coches.com/noticias-motor/ligier-js2r-deportivo/310601)
- Porsche 968 CS: [Carfolio](https://www.carfolio.com/specifications/models/car/?car=28512), [968 Register](https://968register.org/968-clubsport/)

## Limitaciones y asunciones

- **Ningún dato real del "diámetro de inductor de carcasa del compresor"** se encontró público
  para estos turbos de gasolina — es un dato que se mide físicamente en verificación técnica,
  no se publica normalmente. La única excepción es el **Clio Cup IV**, cuyo valor (36.9mm) se
  tomó directamente de `docs/fuentes/FIA-PF-technical-sheet.html` (ver v0.6 más abajo). Los tramos de SEAT
  León, 308 Racing Cup y AMG GT4 siguen siendo estimaciones razonadas por tipo de preparación
  y conocimiento de ritmo real, no mediciones.
- El **Mini Cooper S usa compresor volumétrico (Eaton M45)**, no turbo de gases — no tiene
  "inductor de carcasa de compresor" en sentido estricto. Se le asignó un tramo por analogía,
  pero el parámetro no encaja igual conceptualmente.
- **Ningún coche de la muestra es 4WD** — el factor de tracción (×1.15) no se ha podido
  contrastar con ningún caso real.
- **El `factor_caja` (Manual/Automática/Secuencial) se añadió después de esta simulación** —
  los 15 coches de la tabla no tienen dato de caja registrado y se han calculado asumiendo
  **Manual (×1.0)** por defecto, lo que no cambia ningún FTR ya publicado aquí. Varios "Cup"
  de la lista (Clio Cup IV, SEAT León, 308 Racing Cup) podrían llevar en realidad caja
  secuencial, lo que subiría ligeramente su FTR si se confirma — pendiente de revisar con
  datos reales en la próxima iteración.
- **El `factor_motor` (penalización por motor no original) también se añadió después de esta
  simulación** — los 15 coches se han calculado asumiendo todos **motor de origen de fábrica
  (×1.0)**, al no haber indicio de ningún "injerto" de motor en la muestra. No cambia ningún
  FTR ya publicado aquí; es un parámetro pensado sobre todo para detectar casos futuros en la
  validación con comisarios técnicos.
- **`factor_carrocería` y `factor_posición_motor` se añadieron después de esta simulación** —
  los 15 coches se han calculado asumiendo **Turismo** y motor **delantero/trasero** (×1.0 en
  ambos), salvo una excepción real que si se aplicara sí cambiaría un valor: el **Ligier JS2R**
  es en realidad un prototipo de motor central, no un turismo — con `factor_posición_motor`
  aplicado (×1.06) su FTR subiría de 305 a ~323, sin cambiar de clase. Además, ni "Turismo" ni
  "GT" ni "Silueta" describen bien a un prototipo de competición puro; se ha dejado como el
  caso más parecido ("GT") a falta de una categoría dedicada, que se añadirá si hace falta en
  una futura iteración. No se ha recalculado su fila en la tabla para no alterar valores ya
  publicados sin revisar el resto de la simulación igual de a fondo.
- Pesos de fiabilidad desigual: coches de calle homologados usan ficha comercial + 80 kg;
  coches de copa usan prensa especializada/foros, no reglamentos oficiales vigentes.
- **La dispersión de la Clase 1** (el Porsche 968 CS queda junto al 308 Racing Cup en la
  Clase 2, en vez de junto al AMG GT4/Ligier en la Clase 1) sigue sin corregirse — decisión
  explícita de aceptarla en esta fase del PoC, documentada en el histórico de decisiones
  más abajo.

## Histórico de iteraciones

- **v0.1**: multiplicador turbo fijo por tramo de diámetro, sin atenuar por cilindrada. El
  Getz Copa (turbodiésel 1.5L) salía con FTR más bajo que todos los Clase 2 → solape Clase 1/2.
- **v0.2**: se atenuó el multiplicador turbo en cilindradas pequeñas (`min(1, cc/2000)`).
  Mejoró el solape Clase 1/2, pero el Getz Copa seguía exagerado y Clio Cup IV / SEAT León
  quedaban mal ubicados (Clase 4 en vez de Clase 3) y el 308 Racing Cup quedaba agrupado con
  los GT de Clase 5.
- **v0.3**: se trata el turbodiésel aparte (incremento fijo reducido) y se revisa el
  tramo de turbo asumido para Clio Cup IV y SEAT León (de 32-38mm a ≤32mm). Resultado: los 15
  coches quedan en la clase que su ritmo real en pista sugiere, excepto el 308 Racing Cup y el
  Porsche 968 CS, que intercambian su posición respecto al CSV actual (ver tabla de arriba) —
  parte aceptada de la dispersión de Clase 4/5.
- **v0.4**: el FTR pasa de decimal a **entero** (×1000, redondeado). Los valores y
  las clases son los mismos que en v0.3, solo cambia el formato de lectura (`504` en vez de
  `0.504`).
- **v0.5**: se **invierte la numeración de clases**. Antes Clase 5 era la más rápida
  y Clase 1 la más lenta; ahora **Clase 1 es la más rápida y Clase 5 la más lenta**. Los
  valores de FTR y qué coches van juntos no cambian, solo el número de clase de cada banda.
- **v0.6** (actual): dos correcciones de datos, pedidas tras revisar el detalle de la fila
  "Clio 16V/Williams":
  1. **"Clio 16V/Williams" no es un solo coche**: el Clio 16V (16S, motor F7P 1.8L, 1764cc) y
     el Clio Williams (motor F7R 2.0L, 1998cc) son dos modelos distintos, con cilindrada
     distinta, aunque compartan carrocería. La fila se ha dividido en dos: **Clio 16V**
     (1764cc, 1030 kg → FTR **584**, Clase 4) y **Clio Williams** (1998cc, 1060 kg → FTR
     **531**, Clase 3). El peso que ya estaba en la fila original (980+80) era en realidad el
     del Williams, no el del 16V — se ha reutilizado para el Williams y se ha buscado un peso
     propio para el 16V.
  2. **Diámetro de turbo del Clio Cup IV corregido con un dato real**: el proyecto incluye
     `docs/fuentes/FIA-PF-technical-sheet.html`, que resulta ser la ficha técnica real de un "Renault Clio
     R.S. Cup" — exactamente este coche (mismo motor 1618cc, caja secuencial, FWD). Esa ficha
     da el **diámetro inductor de carcasa del compresor medido: 36.9mm** (tramo 32-38mm, no
     el ≤32mm que se había asumido en v0.3) y un **peso en carrera de 1195 kg** (no 1145).
     Resultado: FTR 504 → **437**, lo que además le cambia de Clase 3 a **Clase 2**. Es el
     único coche de los 15 con un dato de turbo medido en vez de estimado — el resto sigue
     pendiente de verificación real.

Los rangos en `04-clases.json` reflejan esta clasificación v0.6. Sigue siendo un **borrador
calibrado con solo 15 coches y varios datos estimados (no medidos)** — pendiente de más
validación real antes de usarse como clasificación oficial.
