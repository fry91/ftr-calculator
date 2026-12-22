# Fórmula del FTR y ficha técnica mínima

> **Versión 0.2.1 — propuesta experimental, no homologada.** Sustituye a la fórmula anterior
> (cilindrada × multiplicador de admisión × factores de tracción, motor, carrocería, posición,
> cilindros y válvulas), que ya no se usa. Fuente: `docs/fuentes/ftr-formula-v2.1.txt`.

## Fórmula

```
FTR = 1000 × potencia_CV / peso_kg × factor_cambio
```

**FTR más alto = coche más rápido.** Es la relación potencia/peso (CV por tonelada) con un
pequeño factor por tipo de cambio. Se muestra con **un decimal** (p. ej. `249.6`); la clase se
decide con el valor sin redondear.

### 1. `potencia_CV`

Potencia máxima en **CV métricos**, medida con un protocolo común a todos los participantes.
Dato obligatorio y positivo. La fórmula exige que sea **comparable**: una cifra de catálogo, de
copa o de BoP no verifica la potencia real de la unidad (los seeds usan estas referencias, ver
`src/data/ftr-seeds.json`, campos `potenciaCVReferencia` y `potenciaEstadoReferencia`).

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

Una caja secuencial o de doble embrague reduce el tiempo de cambio frente a una manual. Si la
caja es automática hay que indicar el subtipo; sin él la ficha no se calcula.

### Qué se ha retirado respecto a la versión anterior

Cilindrada, tipo de admisión, diámetro del turbo, BoP, combustible, tracción, motor de origen,
carrocería, posición del motor, cilindros y válvulas **ya no entran en la fórmula ni se piden en
la ficha**: la potencia declarada los absorbe. El multiplicador por carrocería GT/silueta se
elimina «hasta medir aero y neumáticos». Los seeds conservan esos datos como información.

## Clases

| Clase | FTR |
|---|---|
| 1 | ≥ 325 |
| 2 | 225 – 325 |
| 3 | 177 – 225 |
| 4 | 120 – 177 |
| 5 | < 120 |

Límite inferior incluido, superior excluido. Ver `04-clases.json`.

## Validaciones

La ficha **no se calcula** (la fórmula lanza `RangeError`) si:

- peso o potencia no son números positivos;
- la caja no es Manual, Secuencial o Automática;
- la caja es Automática y falta el subtipo (Doble embrague o Convencional).

En el formulario, mientras falten datos la vista previa muestra «—» y no se puede generar la ficha.

## Ficha técnica mínima (campos a rellenar por el usuario)

| # | Campo | Tipo | Notas |
|---|---|---|---|
| 1 | Identificador único (FTR-ID) | generado automáticamente | ver formato más abajo |
| 2 | Fecha de creación | generado automáticamente | no cambia tras la primera vez que se guarda la ficha |
| 3 | Fecha de última modificación | generado automáticamente | igual a la de creación si no se ha editado |
| 4 | Fabricante | texto | ej. "Renault" |
| 5 | Modelo | texto | ej. "Clio Cup IV" |
| 6 | Potencia (CV) | número > 0 | CV métricos |
| 7 | Peso en orden de marcha + piloto (kg) | número > 0 | referencia de piloto: 90 kg con indumentaria |
| 8 | Caja de cambios | Manual / Automática / Secuencial | afecta a `factor_cambio` |
| 9 | Tipo de automática | Doble embrague / Convencional | solo si la caja es Automática |
| 10 | Descripción (opcional) | texto libre | no afecta al cálculo |
| 11 | FTR calculado | generado automáticamente | resultado de la fórmula, 1 decimal |
| 12 | Clase asignada | generada automáticamente | según el FTR, ver `04-clases.json` |

Las fichas se guardan en `localStorage` bajo la clave `ftr.fichas.v2`. Las fichas de la fórmula
anterior (`ftr.fichas.v1`) **no se leen ni se borran**: no tienen potencia y no se pueden
recalcular.

## Identificador único (FTR-ID)

Formato: **prefijo + año + sufijo tipo hash**, para que no sea trivial adivinar o enumerar los
FTR-ID de otros participantes. Se prescinde de un correlativo visible — no aporta nada al no
haber backend compartido en el PoC, y un número secuencial solo facilita enumerar fichas ajenas
probando valores consecutivos.

```
FTR-2026-7K2P
└───┬──┘ └┬─┘ └─┬─┘
    │     │     └─ sufijo de 4 caracteres alfanuméricos, derivado de un hash
    │     │        (p.ej. de fabricante+modelo+peso+potencia+timestamp) para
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
