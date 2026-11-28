# Dirección experimental — Luz de cuarto oscuro

Punto de restauración de `main`: `fd8a04f2613a6be6ae5053f8dbd92990e707b88d` (Restore original portfolio before immersive redesign). GitHub Pages publica solo `main` en `/`. Esta rama no reemplaza el sitio público.

La aprobación artística de este candidato y la publicación siguen pendientes. Este archivo no es una aprobación.

## Qué se conservó

Textos originales en español, portugués e inglés. Portada asimétrica con el fotograma real. Índice interactivo. Narrativa fotográfica y precios (R$ 80, R$ 130, −10 % en la primera sesión). Biblioteca, estante y sinopsis. Contactos reales (WhatsApp, Instagram, LinkedIn, Amazon). Estudio privado (`#estudio`). Versión sencilla. Datos de apoyo solo en las secciones que ya los mostraban; no se copiaron a las fichas de dirección ni a la locución.

## Qué se corrigió

- La foto de portada era el LCP y competía con el resto de JPEG. Ahora entra con `srcset` y el resto espera a estar cerca de la pantalla.
- El teléfono de reels mostraba 2,4k y 318. Esas cifras no existen en el material del sitio y se quitaron.
- El grano de pantalla ya no usa un filtro SVG de turbulencia a pantalla completa.

## Dirección elegida

**A. Luz de cuarto oscuro.** La fotografía sigue siendo el archivo original, a menor peso de entrega. Un shader dibuja un haz ámbar encima, sin reescribir píxeles. El libro es geometría WebGL (tapa, lomo, canto, pliegos) con la portada como textura. Se abre con un botón y se gira arrastrando. Con movimiento reducido o ahorro de datos vuelve el libro CSS y una luz fija.

**B. Revista de madrugada.** Papel, columna y rojo de imprenta. No se construyó como sitio: aplana la portada y apaga la biblioteca.

**C. Radionovela.** Dial y onda como navegación. No se construyó: no hay audio autorizado. Un control de reproducción vacío habría inventado una pieza.

Las tres fichas están en `laboratorio/index.html`.

## Investigación comprobada

Sitios abiertos desde este entorno (HTTP 200), el 28 de noviembre de 2026:

- Bruno Simon, https://bruno-simon.com/ — mundo 3D navegable. Principio usado: la geometría es real, no un vídeo de un objeto. No se copia la isla ni el código (MIT en el sitio del autor; no se reutilizó).
- Active Theory, https://activetheory.net/ — la experiencia es el sitio. Principio: un solo gesto fuerte, el resto legible.
- Lusion, https://lusion.co/ — 3D al servicio de una frase clara.
- Locomotive, https://locomotive.ca/en — ritmo editorial. No se usa su scroll (hay que no secuestrar la rueda; ver `factory/motion.mjs`).
- Obys, https://obys.agency/ — el índice es la portada. Aquí el índice original se quedó y solo gana un recorte al entrar.
- Cuberto, https://cuberto.com/
- Basement, https://basement.studio/
- Darkroom Engineering (antes Studio Freight), https://darkroom.engineering/
- Arnaud Rocca, https://arnaudrocca.fr/ — ficha de Codrops del 31 de marzo de 2026 (https://tympanus.net/codrops/2026/03/31/arnaud-roccas-portfolio-from-a-gsap-powered-motion-system-to-fluid-webgl/) y mención en Awwwards. Principio: accesibilidad junto al WebGL, y no animar si el sistema pide menos movimiento. No se copió OGL, GSAP ni Lenis.
- CSS Design Awards, https://www.cssdesignawards.com/ (200). Codrops respondió 403 a esta máquina; la ficha de Rocca sí se leyó. Awwwards no respondió desde esta red.

Repositorios citados, licencia leída en la API de GitHub (no se copió código: varias licencias de la fábrica figuran como no verificadas en el README y el manifiesto se contradice; ante la duda, no se redistribuye nada):

- MIT: codrops/ImageExpansionTypography, ScrollBasedLayoutAnimations, OnScrollTypographyAnimations, MengTo/Skills, owenisas/awwwards-web-design, higgsfield-ai/skills, AIwithhassan/lets-scroll, DESIR33/Web-Design-Skills, flash-hero/GOATED-UI-SKILL.
- Sin SPDX en la API: codrops/LiquidDistortion, robbertvanempel/scroll-world-skill.

CASTLE WEB FACTORY, rama `production-engine-v1`, se leyó por la API de GitHub (`AGENTS.md`, `skills/castle-production`, `skills/immersive-web-research`, `factory/WORKFLOW.md`, `factory/STATUS.md`, `factory/motion.mjs`, `factory/design-tokens.css`, `references/immersive/README.md` y `manifest.json`). El clon con las credenciales de esta máquina respondió «repository not found». Los submódulos no se materializaron. El motor de movimiento de la fábrica (progreso nativo, sin bucle eterno) está reescrito en `experiencia/escena.js`.

## Herramientas que no se usaron

Higgsfield, Figma, Canva, ElevenLabs, Hotjar: sin generación de pago y sin audio o analítica autorizados. Las texturas salieron de Pillow (grano y derivados JPEG de las fotos ya publicadas, sin recorte). No hay seguimiento.

## Medición (laboratorio, no campo)

Misma herramienta en los dos lados: Lighthouse 12.2.1, Chrome headless, `--form-factor=mobile`, emulación de móvil y el throttling simulado que trae ese preset. Servidor local. No es CrUX ni un teléfono real.

Original, `http://127.0.0.1:8766/index.html`, 2026-11-28T14:38:10Z, benchmarkIndex 3560:

- Rendimiento 75, accesibilidad 100, buenas prácticas 100
- LCP 7,2 s (7198 ms). En una traza aparte con CPU ×4 y 1,6 Mbps / 150 ms de latencia, el elemento era `fotograma-14a.jpg` a los 7064 ms, porque el navegador bajaba a la vez otras fotos grandes.
- CLS 0,001. TBT 140 ms. FCP 1,4 s.

Candidato, `http://127.0.0.1:8765/index.html`, dos pasadas (14:46:56Z y 14:47:44Z, benchmarkIndex 3838 y 3624):

- Rendimiento 97, accesibilidad 100. La primera pasada también dio buenas prácticas 100 y SEO 100.
- LCP 2,3 s (2252 ms las dos veces). CLS ≈ 0. TBT 0 ms. FCP 2,0 s.
- Traza directa con CPU ×4 y 1,6 Mbps / 150 ms, viewport 412×823 a 1,75×: el LCP es `experiencia/hero-480.jpg` a los 1376 ms.

Pulido posterior, misma herramienta, dos pasadas seguidas en máquina desocupada (2026-11-28T14:57:57Z y 14:58:07Z, benchmarkIndex 3821 y 3867): rendimiento 98 las dos veces, accesibilidad 100, LCP 2,3 s, CLS ≈ 0, TBT 50 ms, FCP 1,7 s. Una pasada hecha mientras Chromium también hacía capturas bajó a 81, y otra en la misma ráfaga a 73: el CSS de Google Fonts, entonces bloqueante, alargaba el primer pintado. Las fuentes pasan a cargarse sin bloquear el primer render, con una métrica de reserva para Fraunces. Las dos pasadas en limpio quedan en 98.

El objetivo de LCP por debajo de 2,5 s y de rendimiento por encima de 90 se cumple en este laboratorio. FCP subió respecto al original: el primer pintado grande es ahora la foto, no un texto que llegaba antes que ella.

## Revisión estética de este pulido

Leída como un jurado distinto del que construyó la primera pasada, con el criterio de un sitio premiado: la foto manda, el movimiento tiene que tener causa, y el móvil no es una reducción.

Hallazgos aplicados en esta misma rama:

- El haz en modo `screen` lavaba el fotograma. Ahora es más estrecho, va en `soft-light`, sigue al scroll y llega al cursor con un poco de retraso. En pantallas estrechas baja de intensidad para no comerse la cara.
- El libro tenía una luz plana y el giro se cortaba al soltar. La luz sale de la normal de cada cara, hay una sombra de contacto, y al soltar el volumen sigue un momento (también con el dedo). Si ya lo giraste, el scroll deja de imponer el ángulo. Las flechas, con el botón enfocado, también lo giran.
- Entre secciones hay un fundido corto del color anterior, no un corte seco.
- El índice marca la sección visible sin cambiar la itálica (eso movería el texto).
- La cabecera no se esconde si el foco del teclado está en ella. El botón de abrir el libro mide al menos 48 px.

## Atmósferas generadas con IA

No son obras del portafolio y no sustituyen ninguna fotografía profesional. El modelo pedido fue Nano Banana Pro (Higgsfield). El registro de cada trabajo nombró el modelo `nano_banana_2`. Sin personas ni rostros. Créditos gastados con autorización: 10. Saldo restante: 0. No se publicaron en Higgsfield.

| Pieza | Trabajo | Dónde está | Qué hace |
|---|---|---|---|
| Cuarto oscuro | `e479ea2c-f1f8-47a6-a678-71659916408b` | Fondo de la portada, detrás del fotograma real. El marco blanco se recortó. | Atmósfera. Entra después de la carga, para no ser el LCP. |
| Bodegón (rollo, micrófono, pluma) | `9f1f240a-e49f-4f50-bfe3-834c9d20b966` | Capa de la sección de reels | Atmósfera, sin texto de encargo. |
| Papel de cuarto oscuro | `03567124-72af-4092-ae46-d1060c9b95b3` | Velo fijo de toda la página, junto al grano | Textura, no una foto de obra. |
| Sombra de tiñosa | `47ba531d-ff92-41b4-a7e7-715f5dc251ea` | Franja entre fotografía y biblioteca | Transición hacia el libro. El título del enlace es el del libro real. |

Derivados en `experiencia/medios/`: AVIF, WebP y JPEG a 480, 960, 1600 y 2400 px. Fuera de la portada se cargan al acercarse.

Lighthouse 12.2.1, móvil, servidor local, 2026-11-28T15:19:23Z, benchmarkIndex 3823: rendimiento 98, accesibilidad 100, LCP 2,3 s (2253 ms), CLS ≈ 0, TBT 63 ms, FCP 1,7 s. El fotograma del usuario sigue siendo la imagen de la portada; el cuarto oscuro entra después.

## Servicios

La sección `#reels` es ahora el estudio: edición, creación de contenido, locución y fotografía. No hay estática de radio al entrar ni al recorrer las tarjetas. El tono de venta no usa la radio; la radio sigue en «Sobre mí» como origen. No hay demo de voz en el repositorio: la onda es visual (sin audio) y el botón pide una demo por WhatsApp. El teléfono es un mockup en perspectiva con fotogramas de sesión, sin cifras de alcance. Donde no hay tarifa publicada, el texto es «A consultar». Los precios de foto siguen siendo R$ 80 y R$ 130. Cada tarjeta inclina un poco con el cursor fino y lleva un halo; con movimiento reducido queda plana y la onda no se anima.

Lighthouse 12.2.1, móvil, servidor local, 2026-11-28T15:41:02Z, benchmarkIndex 3758: rendimiento 95, accesibilidad 100, LCP 2,4 s, CLS 0, TBT 140 ms, FCP 1,8 s.

## Huecos y bio

El bloque negro y la franja azul de aquella captura eran relleno vacío de 176 px. Ese hueco ya no está: la sección de servicios abre con el proceso de trabajo, y el bodegón del micrófono vive dentro de la tarjeta de locución. El puente de la tiñosa es alto, con parallax.

## Referentes (URLs comprobadas el 28 nov 2026, HTTP 200)

No se copió código ni recursos.

- [Awwwards](https://www.awwwards.com/): un solo gesto memorable y el resto legible. De ahí la cortina de papel entre secciones, no un efecto en cada párrafo.
- [FWA](https://thefwa.com/): la interacción como descubrimiento. De ahí el Konami, escribir «tiñosa» y el negativo al mantener la E.
- [CSS Design Awards](https://www.cssdesignawards.com/): tipografía que entra con el scroll. Los títulos de sección y la bio se parten en letras, con peso variable de Fraunces, una sola vez.
- [Bruno Simon](https://bruno-simon.com/): el secreto está en el uso, no en un botón que lo anuncie.
- [Obys](https://obys.agency/): el índice es la navegación grande. El menú a pantalla completa sigue ese ritmo.
- [Lusion](https://lusion.co/): el 3D explica una frase. La cortina es una hoja de papel en la cubeta, no un mundo.
- [Arnaud Rocca](https://arnaudrocca.fr/): movimiento y lectura juntos. Con movimiento reducido no hay cortina, ni cinta, ni onda.
- [Magnum Photos](https://www.magnumphotos.com/): la fotografía manda y el texto no compite. Las sesiones siguen siendo las fotos reales.
- [Resn](https://www.resn.co.nz/) y [Active Theory](https://activetheory.net/): luz que responde al cursor. En tarjetas, galería y portada hay un halación suave; no se reescriben los píxeles.

## Cómo encontrar lo escondido

- Mantén pulsada la E: las fotos pasan a negativo y, al completar la pulsación, se abre el Estudio como antes. Con el teclado, enfoca la E y pulsa N.
- Escribe `tinosa` o `tiñosa`, o el código Konami (arriba, arriba, abajo, abajo, izquierda, derecha, izquierda, derecha, b, a): modo cuarto oscuro rojo y la sombra del ave cruza la página. Otra vez lo apaga.
- En el contacto, el dial MW cambia de frase. Son frases que ya están en el sitio.
- El sonido (obturador al abrir una foto, papel al abrir el libro, un tick en el dial) solo existe si «Sonido» está encendido. Entrar en servicios no dispara audio.

La foto de bio es `experiencia/bio/sombrero.webp`, sacada del archivo personal del commit `a905d2b` (pieza «Sombrero», marcada como retrato de autor, 480×720). Es la misma persona que «Perfil», «Retrato editorial» y «Retrato cálido». Se eligió por la luz, el color y la nitidez. No se recortó ni se alteró el rostro. Las fotos de sesión del sitio público son de otras personas y no se usaron como bio.

## Audio, fichas y tokens

- `experiencia/audio/cuarto-oscuro-ambiente.webm` y `.mp3`: ambiente sintetizado, 22 s, sin licencias de terceros. El botón «Sonido» nace apagado (`aria-pressed=false`). El archivo no se pide hasta activarlo. Con ahorro de datos el botón queda desactivado y no hay petición.
- `laboratorio/fichas/`: imágenes de las tres direcciones. La ficha A incluye la foto de portada sin recorte de rostro.
- `experiencia/tokens.json`: copia de documentación de los valores de `:root`. No los importa la página.
- Sistema de diseño en Figma: https://www.figma.com/design/ByPtA220lmM1ot9LLHezSa
- `experiencia/medios/manifest.json` y `experiencia/medios/entrantes/` quedan listos para piezas nuevas de Figma, Canva u otro audio. No se publican solas.

## Cómo verla

```bash
git fetch origin cursor/creative-webexperience-ec70
git checkout cursor/creative-webexperience-ec70
python3 -m http.server 8080
```

Abrir `http://127.0.0.1:8080/`. La versión sencilla sigue en `simple.html`. Las tres direcciones, en `laboratorio/index.html`.
