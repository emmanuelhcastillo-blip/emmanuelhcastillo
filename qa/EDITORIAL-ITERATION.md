# Archivo de luz — segunda iteración, 2026-11-28
## Implementado
- Galería original intacta, tres modos de visualización (editorial, hoja de contacto, negativo reversible). El visor comparte el estado del negativo. No se alteraron los archivos fotográficos.
- Sala de lectura modal: título, subtítulo, sinopsis ya publicada y enlace Amazon del libro seleccionado. No se inventaron fragmentos de libros.
- Mesa de montaje: tres fotogramas reales, navegación anterior/siguiente y scrub manual; original, ámbar y monocromo. Etiquetada como demostración con fotografías, no como vídeo de cliente.
- Cronología biográfica de tres momentos sustentados en los textos ya presentes en la web; ES/PT/EN.
- CASTLE WEB FACTORY: copia exacta de factory/motion.mjs (blob 5c46cae64e471a19aa1e8d624a2eb1c99a190bd5, rama production-engine-v1); importado por escena.js y ejecutado al montar escenas.
## Herramientas y límites
- Figma: inspeccionado el documento existente ByPtA220lmM1ot9LLHezSa, nodo 2:126 y los tokens 2:41. Se respetaron fuentes, colores y composición; no se modificó el archivo Figma.
- Higgsfield: recurso decorativo abstracto de proyección generado con GPT Image 2.6 en modo ilimitado, trabajo de859210-5d81-4d92-bda6-baf95bc657c1, completado. Pendiente de descarga e inspección antes de integrar; no usar URL CDN como dependencia de producción.
- MYTHOS y PRISM: README y STATUS inspeccionados. No se integraron sus motores: MYTHOS aún no tiene una integración web validada y PRISM es middleware experimental de Godot, no un renderizador web. Se conserva la geometría WebGL de Cursor. No se escribieron repos hermanos.
- ElevenLabs: no se generó voz de sustitución; hace falta una grabación autorizada del autor para una muestra profesional genuina.
- Vercel: cuenta Hobby sin proyectos enlazados; intento de despliegue en proyecto separado ehc-darkroom-experimental (dpl_AVKqsBXSp9wQBBcNHyAAQNYWACQz) devolvió ERROR git_info_fail. Aunque se solicitó sin target, Vercel lo clasificó como production en ese proyecto separado; no se publicó un candidato funcional ni se cambió GitHub Pages. No reintentar hasta comprobar conexión Git y destino preview protegido.
## Evidencia
20 comprobaciones anteriores + 15 nuevas de ejecución JS y DOM simulado pasaron sobre archivos recuperados de la rama. Ejecutar node qa/darkroom-regression.cjs y node qa/editorial-regression.cjs. No equivalen a pruebas de navegador/GPU ni auditoría de diseño visual. No se pudo acceder a raw.githubusercontent.com desde el contenedor por DNS. Falta captura de pantalla real, Lighthouse y prueba móvil.
Mantener main y rama de Cursor intactas. Aprobación artística pendiente.
