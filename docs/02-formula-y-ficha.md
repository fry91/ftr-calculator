# Fórmula del FTR y ficha técnica mínima

> **Versión 0.2.2 — propuesta experimental, no homologada.** Fuente de la fórmula:
> `docs/fuentes/ftr-formula-v2.1.txt` (la v0.2.2 solo añade una sexta clase). La potencia no la declara el usuario (ver apartado 1).

## Fórmula

```
FTR = 1000 × potencia_CV / peso_kg × factor_cambio
```

**FTR más alto = coche más rápido.** Es la relación potencia/peso (CV por tonelada) con un
pequeño factor por tipo de cambio. Se muestra como **entero truncado** (p. ej. `249.6` → `249`); la clase se
decide con el valor sin truncar, que es equivalente porque los límites son enteros. Se trunca (no se
redondea) para que el número visible caiga siempre en la clase asignada: un 176.9 se ve como `176`, Clase 4,
nunca como «177» en Clase 4. Las ayudas «sube N puntos» / «baja N puntos» también son enteras.

### 1. `potencia_CV` — nunca la declara el usuario

No hay banco de potencia que la verifique, y quien la declara tiende a quitársela para clasificar
en una clase más lenta. Por eso la ficha no la pide. Depende del **tipo de modelo** (derivado de calle
o de competición):

**a) Modelo de competición (copa, trofeo, campeonato o BoP) → catálogo (`src/data/ftr-bop.json`).** Esta opción significa que el
coche **cumple las especificaciones técnicas de la copa o campeonato** (motor, centralita o restrictor,
kit y peso mínimo, según su reglamento); si lleva cualquier modificación fuera de reglamento, debe
declararse como derivado de calle / libremente modificado, y el comisario técnico puede comprobarlo. En estos campeonatos la
potencia (y a veces el peso) la limita el reglamento, así que un coche no rinde lo que rendiría el
mismo motor sin limitar (p. ej. un TCR limitado a ~340 CV). El catálogo lo mantiene la organización o un
comisario técnico: el usuario solo elige el modelo y ve los valores en solo lectura. Cada entrada
tiene `potenciaCV`, la caja y, opcionalmente, `pesoMinimoKg`: si el BoP fija un peso mínimo, la ficha
usa **el mayor entre el peso declarado y ese mínimo**. Las potencias del catálogo son de referencia
(fichas de copa, prensa u hojas de BoP), no verificadas.

**b) Derivado de calle o libremente modificado → estimación por datos del motor (`src/ftr/potencia.js`).**
Solo se piden datos que un comisario puede comprobar:

```
CV = (cilindrada_cc / 1000) × CV_por_litro(válvulas) × f_cilindros × mult_admisión
     × margen_preparación × f_motor × ajuste_técnico
```

| Válvulas por cilindro | CV por litro (atmosférico) |
|---|---|
| 2 | 63 |
| 3 | 70 |
| 4 | 76 |
| 5 | 78 |

| Cilindros | `f_cilindros` |
|---|---|
| 3 o 4 | 1.00 |
| 5 | 1.02 |
| 6 | 1.03 |
| 8 | 1.05 |
| 10 o 12 | 1.06 |

`mult_admisión`: atmosférico = 1. Turbo o compresor de gasolina = `1 + incremento × min(1, cc/2000)`,
con `incremento` según el diámetro del inductor del compresor (medible con pie de rey): ≤ 32 mm → 0.5,
32–38 → 0.7, 38–45 → 0.9, > 45 → 1.1. Turbodiésel = `1 + 0.2 × min(1, cc/2000)`.

**Penalizar la modificación para premiar la originalidad.** Los tres últimos factores existen para que
modificar el coche no salga gratis, tanto en un coche de calle como en uno de competición que se sale de
su reglamento:

| Factor | Valor | Por qué |
|---|---|---|
| `margen_preparación` | ×1.10 con turbo o compresor; 1.0 en atmosférico | Con el mismo hardware, presión de soplado o centralita pueden dar +30–60 % sin que se vea. Un atmosférico gana poco preparándolo. Estimación propia, sin datos que la respalden |
| `f_motor` | motor no original (libremente modificado): ×1.05 atmosférico, ×1.15 con turbo o compresor; 1.0 si es el original | Un motor distinto del homologado esconde rendimiento; en un atmosférico es menor que en un turbo |
| `ajuste_técnico` | ×N por modelo, solo lo aplica el administrador | Corrige modelos que el hardware no explica, modelos de competición que rinden menos (o más) que su relación potencia/peso, y recoge resultados de banco. Tabla en `src/data/ftr-ajustes.json`; clave = `fabricante-modelo` normalizado |

**Motor de origen comprobado por cilindrada.** `src/data/ftr-motores-origen.json` lista las cilindradas
de origen de ciertos modelos (p. ej. Hyundai Accent Copa: fase 1 = 1.5, 1495 cc; fase 2 = 1.6, 1599 cc). Si
la cilindrada de la ficha se aleja más de un 3 % de todas ellas (un Accent con motor de 2000 cc), el
motor se considera **no original** y se penaliza (`f_motor`) aunque el usuario marque «Sí»; la ficha
bloquea ese campo y lo explica. Los modelos que no figuran en la tabla se rigen por lo que declare el
usuario. La tabla la mantiene el administrador o el comisario técnico.

Los modelos de competición del catálogo no llevan margen de preparación ni factor de motor: su
potencia ya la fija el reglamento. Sí pueden llevar `ajuste_técnico` cuando su relación potencia/peso
no refleja su rendimiento real (aerodinámica, neumáticos, entrega de potencia). Ejemplo: el Vortex
Scirocco Silhouette GC10 (350 CV, ~1070 kg) lleva ×0.78 para quedar en la Clase 2, justo por debajo de
los TCR.

> **Calibración.** Las constantes base se ajustaron a mano con los 17 coches derivados de calle de los
> seeds (`src/data/ftr-seeds.json`, campo `potenciaCVReferencia`): error medio ≈ 8 %, máximo ≈ 22 %
> (BMW M3 E36 3.2, que rinde más de lo que sugiere su hardware; por eso lleva un ajuste técnico, igual
> que el M3 E36 2.8). El margen de preparación del turbo y los factores de motor no original son
> criterio de diseño, no resultado de ajuste. Es una muestra pequeña y esas potencias de referencia no
> están medidas en banco: pendiente de contrastar con coches reales.

### 2. `peso_kg`

Peso del vehículo **listo para rodar + piloto**, en kilogramos. Como referencia se toman
**90 kg de piloto con toda su indumentaria** (mono, casco, HANS, guantes y botas). Dato
verificable en báscula por el comisario técnico en parque cerrado.

### 3. `factor_cambio`

| Caja de cambios | Subtipo | Factor |
|---|---|---|
| Manual | — | ×1.00 |
| Secuencial | — | ×1.04 |
| Automática | Doble embrague (DSG, PDK…) | ×1.04 |
| Automática | Convencional (convertidor de par) | ×1.00 |

Una caja secuencial o de doble embrague reduce el tiempo de cambio frente a una manual. En un coche
de catálogo la caja la fija el catálogo; en uno derivado de calle, el usuario la indica (y, si es automática, el
subtipo).

### Qué no entra en la fórmula

Tracción, carrocería (GT/silueta) y posición del motor no influyen: la v2.1 los elimina «hasta medir
aero y neumáticos».

## Clases

| Clase | FTR |
|---|---|
| 1 | ≥ 325 |
| 2 | 225 – 325 |
| 3 | 177 – 225 |
| 4 | 150 – 177 |
| 5 | 120 – 150 |
| 6 | < 120 |

Límite inferior incluido, superior excluido. Ver `04-clases.json`.

> **v0.2.2:** la Clase 4 de la v2.1 (120 – 177) se parte en dos (150 – 177 y 120 – 150) y la antigua
> Clase 5 pasa a ser la 6. El texto de `docs/fuentes/ftr-formula-v2.1.txt` conserva las cinco clases
> originales.

## Validaciones

La ficha **no se calcula** si:

- el peso no es un número positivo;
- coche de catálogo: no se ha elegido un modelo;
- derivado de calle: falta la cilindrada, o falta el diámetro del inductor con turbo de gasolina o compresor;
- la caja es Automática y falta el subtipo (la fórmula lanza `RangeError`).

Mientras falten datos, la vista previa muestra «—» y el motivo, y no se puede generar la ficha.

## Ficha técnica mínima (campos a rellenar por el usuario)

| # | Campo | Tipo | Notas |
|---|---|---|---|
| 1 | Identificador único (FTR-ID) | generado automáticamente | ver formato más abajo |
| 2 | Fecha de creación | generado automáticamente | no cambia tras la primera vez que se guarda la ficha |
| 3 | Fecha de última modificación | generado automáticamente | igual a la de creación si no se ha editado |
| 4 | Tipo de modelo | Derivado de calle o libremente modificado / De competición (copa, trofeo o BoP) | decide de dónde sale la potencia |
| 5 | Modelo del catálogo | desplegable | solo si es de copa, trofeo o BoP; rellena fabricante, modelo, potencia y caja |
| 6 | Fabricante y modelo | texto | en coches de catálogo vienen del catálogo y no se editan |
| 7 | Cilindrada (cc) | número | solo derivado de calle |
| 8 | Tipo de admisión | Atmosférico / Turbo / Compresor | solo derivado de calle |
| 9 | Combustible | Gasolina / Diésel | solo derivado de calle con turbo |
| 10 | Diámetro inductor del compresor (mm) | número | solo derivado de calle con turbo de gasolina o compresor |
| 11 | Número de cilindros | 3 / 4 / 5 / 6 / 8 / 10 / 12 | solo derivado de calle |
| 12 | Válvulas por cilindro | 2 / 3 / 4 / 5 | solo derivado de calle |
| 13 | Motor de origen de fábrica | Sí / No | solo derivado de calle |
| 14 | Peso en orden de marcha + piloto (kg) | número > 0 | referencia de piloto: 90 kg con indumentaria |
| 15 | Caja de cambios | Manual / Automática / Secuencial | solo derivado de calle; afecta a `factor_cambio` |
| 16 | Tipo de automática | Doble embrague / Convencional | solo derivado de calle con caja automática |
| 17 | Descripción (opcional) | texto libre | no afecta al cálculo |
| 18 | Potencia usada, FTR calculado y clase | generados automáticamente | la potencia se guarda con su fuente (catálogo o estimada) y, si lo hay, el ajuste técnico |

Las fichas se guardan en `localStorage` bajo la clave `ftr.fichas.v4`. Las de versiones anteriores
(`v1`, `v2`) no se leen ni se borran: no son compatibles con este modelo.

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
