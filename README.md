# FTR — Ficha Técnica de Rendimiento

**Prueba de concepto (PoC) sin validez oficial.** Clasifica coches de circuito en 6 clases por
rendimiento real — potencia y peso — en vez de por cilindrada.

🔗 **Demo en producción:** https://ftr-calculator.vercel.app

## El problema que resuelve

Hoy, clasificar un coche solo por su cilindrada deja la puerta abierta a quien juega con el peso,
la preparación o el propio motor para colarse en una clase que no le corresponde. Dos coches
"del mismo grupo" sobre el papel pueden rendir de forma muy distinta en pista.

El FTR agrupa cada coche con los rivales a los que **realmente** se enfrenta, con el mismo
criterio para todos: coches de copa o trofeo con reglamento técnico cerrado, y coches derivados
de calle o libremente modificados sin reglamento.

## Cómo funciona

```
FTR = 1000 × potencia_CV / peso_kg × factor_cambio
```

- **FTR más alto = coche más rápido.** Se reparte en 6 clases (Clase 1 la más rápida, Clase 6
  la más lenta).
- **La potencia nunca se declara**, porque sin banco de potencia declararla solo invita a
  "quitársela" para bajar de clase:
  - **Modelos de competición** (copa, trofeo o BoP): la fija un catálogo mantenido por la
    organización (`src/data/ftr-bop.json`), conforme al reglamento técnico de esa competición.
  - **Derivados de calle o libremente modificados**: se estima a partir de datos del motor que
    un comisario técnico puede comprobar sin desmontarlo — cilindrada, tipo de admisión,
    diámetro del inductor del turbo (con pie de rey, el mismo dato que usa la ficha técnica de
    la FIA), cilindros y válvulas. Cuando algo no se puede verificar (motor que no es el de
    origen, turbo sin dato fiable), el sistema **asume más potencia, no menos** — para que a
    nadie le compense esconder una modificación.
- **El peso se declara en orden de marcha + piloto** (90 kg de referencia, con toda su
  indumentaria), para que nadie se beneficie de pesar el coche sin el piloto a bordo.
- La caja de cambios suma un pequeño plus (secuencial o automática de doble embrague) por el
  tiempo de cambio que ahorran frente a una manual o una automática convencional.

Detalle completo de la fórmula, la ficha técnica y las clases en [`docs/`](docs/).

## Por qué esto importa a cada perfil

**Pilotos** — ¿compito contra quien se ha colado en mi clase?
- Ya no vale "soy un 1.6, así que corro en la clase de los 1.6" aunque el coche rinda como uno de
  2.0: te clasifican con quien realmente compites en pista.
- Puedes calcular tu propio FTR antes de inscribirte y ver a cuántos puntos estás de subir o
  bajar de clase.
- Copa, trofeo o preparación libre: todos pasan por la misma fórmula, sin excepciones.

**Comisarios técnicos** — ¿esto es verificable en parque cerrado?
- Solo pide datos que se comprueban sin desmontar el motor: cilindrada, cilindros, válvulas,
  diámetro del inductor del turbo con pie de rey, peso en báscula.
- En coches de copa/trofeo la potencia la fija el reglamento, no se declara — ahí no hay nada
  que falsificar. **Lo único manipulable es el peso (coche + piloto)**, así que es exactamente
  ahí donde hay que poner el foco al verificar.
- En coches de calle o libremente modificados, el sistema no da el beneficio de la duda: si algo
  no se puede verificar, asume más potencia de la calculable por hardware, nunca menos.

**Organizadores** — parrillas competitivas, pocas protestas, escalable
- Permite mezclar copas, trofeos y coches privados modificados en el mismo campeonato sin
  inventar una clase nueva cada vez que aparece un modelo distinto.
- El número sale de una fórmula pública y auditable, no de una decisión de un comité sobre la
  marcha — menos discusiones.
- Fácil de comunicar a público y patrocinadores: 6 clases, más alto = más rápido.

## Las 6 clases

| Clase | Rango FTR |
|---|---|
| 1 (la más rápida) | ≥ 325 |
| 2 | 225 – 325 |
| 3 | 177 – 225 |
| 4 | 150 – 177 |
| 5 | 120 – 150 |
| 6 (la más lenta) | < 120 |

## Qué puede hacer cada usuario

1. Crear una ficha técnica: datos del motor (o modelo de copa/BoP), peso con piloto y tipo de
   cambio.
2. Ver al instante su FTR, su clase, y cuántos puntos le separan de la clase de arriba o de
   abajo.
3. Exportar la ficha en PDF, con identificador único, fecha y FTR — lista para comisarios
   técnicos.
4. Guardar varias fichas (varios coches, o varias simulaciones del mismo coche) en su propio
   navegador.
5. Explorar ejemplos reales de cada clase en `/clases`.

## Estado del proyecto

- **PoC sin backend.** Todo corre en el navegador; las fichas se guardan en `localStorage`, no
  en un servidor — cada usuario solo ve las suyas, en su propio dispositivo.
- **Fórmula experimental, no homologada.** Pensada para validarse con pilotos y comisarios antes
  de construir un backend real (posible integración futura con rallycrono.com).
- Catálogo de modelos de competición y ajustes de calibración mantenidos a mano por la
  organización, no editables por el usuario.

## Desarrollo

```bash
yarn install
yarn dev       # servidor de desarrollo
yarn build     # build de producción (dist/)
yarn preview   # sirve el build de producción en local
```

Stack: React 19 + Vite + React Router. Sin backend ni base de datos.

## Documentación

- [`docs/01-concepto.md`](docs/01-concepto.md) — por qué existe el FTR y qué lo inspira
- [`docs/02-formula-y-ficha.md`](docs/02-formula-y-ficha.md) — fórmula y campos de la ficha en
  detalle
- [`docs/03-simulacion.md`](docs/03-simulacion.md) — simulación y casos de prueba
- [`docs/05-seeds-dudas.md`](docs/05-seeds-dudas.md) — dudas abiertas sobre los coches de
  ejemplo
