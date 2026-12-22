# Fórmula del FTR y ficha técnica mínima

## Fórmula

```
FTR = round( 1000 × peso_kg / (cilindrada_cc × multiplicador_admisión × factor_tracción
             × factor_caja × factor_motor × factor_carrocería × factor_posición_motor) )
```

**FTR es un número entero, sin decimales** (p. ej. `504`, no `0.504`). Se multiplica por 1000
y se redondea para obtener una escala de números enteros fácil de leer, comparar y mostrar en
la ficha — el cálculo interno (peso/cilindrada/multiplicadores) no cambia, solo la forma en que
se presenta el resultado final.

**FTR más bajo = coche más rápido/potente.**

### 1. `peso_kg`

Peso del vehículo **en orden de marcha + piloto a bordo**, en kilogramos. Dato declarado por
el usuario (y verificable en báscula por el comisario técnico en parque cerrado).

### 2. `cilindrada_cc`

Cilindrada real del motor, en centímetros cúbicos. Dato declarado por el usuario (verificable
con la ficha de homologación del motor).

### 3. `multiplicador_admisión`

Depende del tipo de admisión del motor. Para motores turbo/compresor, el multiplicador no es
un valor fijo: se **atenúa en motores de cilindrada pequeña**, para que un turbo no dispare el
FTR de un motor pequeño por encima de motores atmosféricos de mayor cilindrada (ver
`03-simulacion.md`, hallazgo del Hyundai Getz Copa, que motivó este ajuste).

```
multiplicador_admisión = 1                                                    si es atmosférico (NA)
multiplicador_admisión = 1 + incremento_tramo × min(1, cilindrada_cc / 2000)   si es turbo/compresor de GASOLINA
multiplicador_admisión = 1 + 0.2 × min(1, cilindrada_cc / 2000)               si es turbo de DIÉSEL
```

| Diámetro inductor carcasa compresor (gasolina) | `incremento_tramo` |
|---|---|
| ≤ 32 mm | 0.5 |
| 32–38 mm | 0.7 |
| 38–45 mm | 0.9 |
| > 45 mm | 1.1 |

**Por qué el turbodiésel va aparte**: en un motor diésel el turbo es equipamiento de serie
orientado a eficiencia y par motor a bajas vueltas, no una preparación de competición como en
un motor de gasolina de carreras — aplicarle la misma tabla sobrevalora su rendimiento real.
Por eso usa un incremento fijo reducido (0.2) en vez de la tabla por diámetro. Esto añade un
campo nuevo a la ficha: **tipo de combustible** (Gasolina / Diésel), solo relevante si la
admisión es Turbo o Compresor.

El **diámetro del inductor de la carcasa del compresor** es el mismo parámetro que usa la
ficha técnica de la FIA (campo `compressor_housing_inducer_diameter`). Se eligió porque es
una medida física simple, que el comisario técnico puede verificar con un pie de rey sin
desmontar el motor, y que correlaciona directamente con el caudal de aire que puede mover el
turbo (y por tanto con la potencia potencial del motor).

El factor `min(1, cilindrada_cc / 2000)` hace que el mismo tramo de turbo tenga **menos
impacto en un motor pequeño** (p. ej. 1.3–1.5L) que en uno de 2.0L o más, donde el factor
llega a 1 y el incremento se aplica completo. Por debajo de 2000cc el incremento se reduce
proporcionalmente a la cilindrada.

> Estos tramos y el factor de atenuación son un **punto de partida calibrado con la
> simulación** de `03-simulacion.md` (15 coches). Quedan pendientes de más validación con
> datos reales de comisarios técnicos, especialmente para motores sobrealimentados mecánicamente
> (compresor volumétrico) y para tracción 4WD, de los que no había ningún caso en la muestra.

### 4. `factor_tracción`

| Tracción | Factor |
|---|---|
| 2WD (FWD o RWD) | ×1.0 |
| 4WD | ×1.15 |

Un coche con tracción total aprovecha mejor la potencia disponible en la salida de curva, por
lo que su FTR se reduce (aparece como más rápido) respecto a un equivalente 2WD.

### 5. `factor_caja`

| Caja de cambios | Factor |
|---|---|
| Manual | ×1.0 |
| Automática | ×1.03 |
| Secuencial | ×1.08 |

Una caja secuencial corta el tiempo de cambio de marcha frente a una manual con embrague
(sin levantar el pie del acelerador en muchos casos), lo que mejora el tiempo de vuelta real
aunque la cilindrada, el peso y la potencia sean idénticos. Una automática de calle (DSG,
convertidor de par…) mejora algo menos que una secuencial de competición.

> **Pendiente de calibrar**: este parámetro se añadió después de la simulación inicial de
> `03-simulacion.md`. Los 15 coches de esa simulación no tienen dato de caja registrado y se
> han asumido con factor ×1.0 (Manual) por defecto — varios de ellos (p. ej. los "Cup" de
> Renault) podrían llevar en realidad una secuencial, lo que subiría ligeramente su FTR
> calculado. Revisar en la próxima iteración de la simulación.

### 6. `factor_motor`

| Motor de origen de fábrica | Factor |
|---|---|
| Sí | ×1.0 |
| No (motor distinto al homologado para ese modelo) | ×1.15 |

Este factor existe para no premiar los coches "injerto": un vehículo que monta un motor
distinto del que le corresponde de fábrica (más potente, más ligero o de otra cilindrada de la
que figura en su ficha) puede declarar una cilindrada y un peso que, por sí solos, lo situarían
en una clase más lenta de la que realmente le corresponde por rendimiento. El factor ×1.15
corrige ese rendimiento oculto empujando el FTR hacia abajo (coche más rápido sobre el papel),
de modo que compita en la clase que su preparación real merece, en vez de esconderse en una
inferior. Es la misma lógica que el factor de tracción 4WD o la caja secuencial: equipamiento
que da una ventaja real se refleja en el índice, no se oculta en él.

### 7. `factor_carrocería`

| Tipo de carrocería | Factor |
|---|---|
| Turismo | ×1.0 |
| GT | ×1.0 |
| Silueta | ×1.2 |

Un coche "silueta" es un chasis tubular de competición puro, cuya carrocería solo imita
visualmente a un modelo de calle sin ninguna relación mecánica real con él (el caso clásico son
los turismos "silueta" de los años 80-90 o los stock cars tipo NASCAR/Supercars). Declarar la
cilindrada y el peso de ese chasis sin más penalización equivaldría a tratarlo como un turismo
normal, cuando en realidad es el vehículo más alejado posible de un coche de calle preparado.
Turismo y GT no se diferencian en la fórmula porque ambos conservan una relación mecánica
real (aunque parcial, en el caso del GT) con un modelo de producción.

### 8. `factor_posición_motor`

| Posición del motor | Factor |
|---|---|
| Delantero | ×1.0 |
| Trasero | ×1.0 |
| Central | ×1.06 |

Un motor central mejora el reparto de pesos entre ejes y, con ello, la motricidad y el
comportamiento en curva, respecto a un motor delantero o trasero con el mismo peso y
cilindrada. La penalización es menor que la del resto de factores porque es una ventaja de
diseño del chasis, no una ventaja de preparación tan directa como un turbo más grande o una
caja secuencial.

## Ficha técnica mínima (campos a rellenar por el usuario)

| # | Campo | Tipo | Notas |
|---|---|---|---|
| 1 | Identificador único (FTR-ID) | generado automáticamente | ver formato más abajo |
| 2 | Fecha de creación | generado automáticamente | no cambia tras la primera vez que se guarda la ficha |
| 3 | Fecha de última modificación | generado automáticamente | se actualiza cada vez que se edita la ficha; igual a la de creación si no se ha editado |
| 4 | Fabricante | texto | ej. "Renault" |
| 5 | Modelo | texto | ej. "Clio Cup IV" |
| 6 | Cilindrada (cc) | número | |
| 7 | Peso en orden de marcha + piloto (kg) | número | |
| 8 | Tracción | FWD / RWD / 4WD | FWD y RWD cuentan igual a efectos de fórmula (2WD) |
| 9 | Caja de cambios | Manual / Automática / Secuencial | afecta al `factor_caja` |
| 10 | Tipo de admisión | Atmosférico / Turbo / Compresor | |
| 11 | Tipo de combustible | Gasolina / Diésel | solo si admisión = Turbo (afecta al multiplicador, ver fórmula) |
| 12 | Diámetro inductor carcasa del compresor (mm) | número | solo si admisión = Turbo o Compresor, y combustible = Gasolina |
| 13 | Motor de origen de fábrica | Sí / No | si es "No" (motor distinto al homologado para ese modelo), penaliza vía `factor_motor` |
| 14 | Tipo de carrocería | Turismo / GT / Silueta | "Silueta" penaliza vía `factor_carrocería` |
| 15 | Posición del motor | Delantero / Trasero / Central | "Central" penaliza vía `factor_posición_motor` |
| 16 | Descripción (opcional) | texto libre | notas sobre el vehículo o la preparación; no afecta al cálculo del FTR |
| 17 | FTR calculado | generado automáticamente | resultado de la fórmula |
| 18 | Clase asignada | generada automáticamente | según el FTR calculado, ver `04-clases.json` |

No se piden datos de potencia ni de aerodinámica en esta primera versión — se mantienen fuera
de alcance para no complicar la validación inicial con usuarios y comisarios (ver decisión
"Nivel de detalle" en `01-concepto.md`). El tipo de carrocería sí se pide, pero de forma
simplificada (3 categorías), no como un dato aerodinámico detallado.

Cuando la admisión es Atmosférico, los campos de combustible y diámetro de turbo se ocultan
del formulario en vez de mostrarse deshabilitados — no aplican y no aportan nada que verificar
en ese caso. Cada campo lleva además un icono de ayuda (ⓘ) con una explicación breve al pasar
el cursor por encima, pensado para que un comisario técnico sin contexto previo entienda qué
dato se le pide y por qué.

## Identificador único (FTR-ID)

Formato: **prefijo + año + sufijo tipo hash**, para que no sea trivial adivinar o enumerar los
FTR-ID de otros participantes. Se prescinde de un correlativo visible — no aporta nada al no
haber backend compartido en el PoC, y un número secuencial solo facilita enumerar fichas ajenas
probando valores consecutivos.

```
FTR-2026-7K2P
└───┬──┘ └┬─┘ └─┬─┘
    │     │     └─ sufijo de 4 caracteres alfanuméricos, derivado de un hash
    │     │        (p.ej. de fabricante+modelo+peso+cilindrada+timestamp) para
    │     │        que no sea adivinable ni secuencial
    │     └─ año de creación
    └─ prefijo fijo del sistema
```

El sufijo hash es sobre todo una medida de "seguridad por oscuridad" para que un FTR-ID no sea
fácilmente adivinable ni enumerable, incluso si en el futuro se centraliza en un backend
compartido entre todos los participantes.

## Multi-ficha por usuario

Un mismo usuario puede dar de alta **varias fichas FTR**, para cubrir dos casos de uso:

1. **Varios coches distintos** (p. ej. si compite con más de un vehículo).
2. **Varias simulaciones sobre el mismo vehículo**, variando parámetros (peso, cilindrada,
   tamaño de turbo…) para ver cómo cambia su FTR y su clase antes de inscribirse o de decidir
   una preparación.

Todas las fichas de un usuario se listan en una pantalla de "Mis fichas FTR", con opción de
duplicar una ficha existente como punto de partida para una nueva simulación.
