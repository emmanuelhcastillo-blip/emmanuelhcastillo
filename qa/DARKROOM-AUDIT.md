# Luz de cuarto oscuro — auditoría incremental, 2026-11-28
Base exacta: 1f38ce72725ff971d5fd5a754aa10fe05d64d174 (Cursor, PR #2). Rama separada; no fusionar ni desplegar sin aprobación del propietario.

## Cambios
- Portada y muestra de reels: temporizadores independientes, activos solo en viewport y pestaña visible; pausa sincronizada en ambos lugares y ES/PT/EN; respuesta dinámica a preferencia de movimiento reducido para las secuencias.
- Galería: nombre de diálogo, etiquetas traducidas, flechas, restauración de foco; navegación no vuelve a enfocar cerrar en cada foto. Menú cerrado inert, Escape por diálogo activo, trampa de Tab y foco inicial/restaurado en el estudio.
- Servicios: los cuatro mensajes de WhatsApp usan el idioma seleccionado y únicamente el número configurado en contenido.js. Sin alterar los precios ni los destinos existentes.
- WebGL: extremos de smoothstep en orden, comprobación de enlace, fallback al libro CSS ante pérdida de contexto o fallo de textura, limpieza de recursos y lostpointercapture; cortina se cancela al perder el contexto.
- Audio: detección de soporte de AudioContext, rechazo de resume manejado. Cursor: un solo controlador.
- Tipografía cinética: palabras con saltos naturales; frase accesible para lector de pantalla y letras decorativas aria-hidden. Metadescripción y URL absoluta de imagen social.

## Evidencia ejecutada
20 comprobaciones aprobadas en ejecución JS con mocks sobre los dos archivos recuperados de la rama (sin navegador). Repetir con `node qa/darkroom-regression.cjs` en Node 18+. Se comprobó sintaxis de ambos scripts; una primera ejecución detectó selectores de colección incorrectos, corregidos antes de las 20 comprobaciones finales. Las pruebas WebGL y tipografía son comprobaciones de fuente, no ejecución en GPU ni medición visual.
No se pudo clonar desde el contenedor (DNS sin acceso a GitHub); el túnel de Cursor tampoco respondió a la herramienta de lectura web. No hay nueva vista previa desplegada. No se realizó Lighthouse nuevo, prueba táctil real ni verificación visual. Los números de Lighthouse de Cursor siguen siendo evidencia histórica, no evidencia de este commit.

## Siguiente revisión antes de publicación
- Probar 360/390/768/1440 px, Safari iOS y Android Chrome, sin WebGL y con pérdida de contexto forzada; comprobar saltos de línea, foco, controles y contraste.
- Medir Lighthouse y peso de imágenes; cotejar fotos originales y geometría con captura de Cursor.
- Revisar si conviene un único gesto protagonista en portada y reducir intensidad del resto. Auditar el libro 3D con una portada remota sin CORS y con conexión lenta.
- El estudio oculto es un editor local con exportación; no es autenticación. No cambiar datos de pago o archivos de contenido sin autorización. Revisar exposición de datos públicos con el propietario.
- No se modificaron fotos, libros, precios ni información de contacto. No se generaron recursos de pago.
