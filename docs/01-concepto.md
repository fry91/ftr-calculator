# FTR — Ficha Técnica de Rendimiento

## Por qué no se llama "PF"

La FIA ya usa el nombre **Performance Factor (Pf)** para su propio sistema de clasificación de
coches en **Hill Climb** (Art. 258 del Anexo J al Código Deportivo Internacional). Además, en
las inscripciones actuales del campeonato ya existe una columna llamada `PF` con otro
significado (un coeficiente/multiplicador propio, no relacionado con la FIA). Para no generar
confusión con ninguno de los dos, este sistema se llama **FTR — Ficha Técnica de Rendimiento**.

## Qué es el Pf de la FIA (referencia, no se copia tal cual)

El Performance Factor de la FIA es el sistema que usa Hill Climb para clasificar coches de
producción muy diversos sin un reglamento técnico cerrado por categoría. Ideas clave que
inspiran el FTR:

- Combina el **peso en orden de marcha + piloto** con parámetros técnicos del vehículo (motor,
  transmisión, aerodinámica, chasis) en un único índice numérico.
- **Cuanto más bajo es el Pf, más rendimiento tiene el coche** (mejor relación peso/rendimiento).
- Los coches se agrupan en grupos/clases según rangos de Pf.
- Cada coche recibe una **ficha técnica individual** con un identificador único, que sirve tanto
  de base para el cálculo como de documento de referencia para los comisarios técnicos en
  parque cerrado.
- La fórmula exacta y los coeficientes internos de la FIA no son públicos; el FTR es una
  **versión propia, simplificada y adaptada** a las necesidades de este campeonato de
  velocidad, no una réplica del sistema oficial.

Fuentes consultadas: [FIA – Performance Factor explained](https://www.fia.com/news/performance-factor-pf-explained),
[FIA – Hill Climb notes on Pf 2024](https://www.fia.com/news/fia-hill-climb-notes-performance-factor-2024),
[FIA – Levelling the playing field](https://www.fia.com/news/levelling-playing-field-how-performance-factor-has-revolutionised-hill-climb-making-it-more).

## Objetivo del FTR en este campeonato

Hoy la clasificación en clases se hace solo por cilindrada, lo que permite "entrampar" el
reglamento aligerando peso o añadiendo preparaciones que no se reflejan en ese único dato.
El FTR busca:

1. Clasificar los vehículos de forma más justa combinando **cilindrada, tipo de admisión
   (atmosférico/turbo), tamaño del turbo, tracción y peso real**.
2. Dar a cada coche una **ficha técnica individual** (datos + identificador único + fecha +
   FTR calculado) que facilite el trabajo de los comisarios técnicos en verificación.
3. Permitir que cualquier usuario simule su propio vehículo, pruebe distintos parámetros y
   compare en qué clase caería antes de competir.

## Decisiones de diseño ya cerradas

| Decisión | Resultado |
|---|---|
| Nombre | **FTR** = Ficha Técnica de Rendimiento |
| Sentido del índice | **FTR más alto = coche más rápido** (v0.2.1: relación potencia/peso). Antes era al revés, como el Pf de la FIA |
| Numeración de clases | **Clase 1 = la más rápida** (FTR más alto), Clase 6 = la más lenta (v0.2.2; antes había cinco). Invertido respecto a la primera decisión: Clase 1 es ahora la cúspide, como el "Grupo 1"/categoría reina en muchos campeonatos |
| Número de clases | 6 clases desde la v0.2.2 (la Clase 4 de la v0.2.1 se partió en 150–177 y 120–150), definidas desde cero con el nuevo índice (no atadas a la distribución actual por cilindrada) |
| Potencia | **No se declara.** Modelos de competición (copa, trofeo o BoP): la fija un catálogo mantenido por la organización (potencia y, si procede, peso mínimo). Derivados de calle o libremente modificados: se estima con datos verificables del motor (cilindrada, admisión, inductor del turbo, cilindros, válvulas) y se penaliza la modificación (margen con turbo, motor no original) para premiar la originalidad. Sin banco de potencia, declararla invita a quitársela |
| Peso | En orden de marcha + piloto (como la FIA) |
| Tracción | Se incluye como parámetro (2WD vs 4WD) |
| Nivel de detalle de la ficha | Mínimo: solo los parámetros imprescindibles para la fórmula (ver `02-formula-y-ficha.md`) |
| Backend | Ninguno en esta fase. PoC 100% cliente, desplegado en Vercel, para validar con usuarios/comisarios antes de construir backend (posible integración futura con rallycrono.com) |
| Persistencia de datos | `localStorage` del navegador — cada usuario puede guardar, recuperar y editar sus fichas en su propio dispositivo |
| Fichas por usuario | **Múltiples.** Un usuario puede dar de alta más de una ficha: varios coches distintos, o varias simulaciones sobre el mismo vehículo variando parámetros |
| Exportación | Ficha en PDF con todos los valores, identificador único, FTR calculado y fecha |
| Identificador único | Prefijo + año + sufijo tipo hash de 4 caracteres (sin correlativo visible), para dificultar que alguien intente adivinar/enumerar los FTR de otros participantes |
| Idioma | Español + inglés |
