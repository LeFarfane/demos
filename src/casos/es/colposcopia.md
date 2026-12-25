## El problema

En una colposcopía el médico mira por un lente, decide en el momento y después tiene que documentar lo que vio: qué imagen corresponde a qué fase, dónde estaba cada hallazgo y qué se le entrega a la paciente. El consultorio con el que arrancamos lo hacía con un programa que dependía de un técnico para instalarse, actualizarse o cambiar de computadora. Cuando el técnico no llega, el historial se queda atrapado en una máquina.

**Cajal** es nuestra respuesta: una aplicación de escritorio que captura las imágenes durante el estudio, las guarda en el expediente y arma el reporte en PDF. Se llama así por Santiago Ramón y Cajal: mirar por un lente y documentar lo que se ve.

## Lo que no hace, a propósito

Cajal **no interpreta imágenes**. No detecta lesiones, no clasifica hallazgos ni sugiere diagnósticos. Es una decisión de producto escrita desde el primer día: un programa que analiza la imagen puede quedar regulado como dispositivo médico, con registro sanitario y tecnovigilancia. Uno que documenta lo que el médico decide es otra cosa, y esa frontera se cuida en cada función nueva.

Tampoco tiene agenda ni facturación. El consultorio ya tenía con qué resolverlas.

## Qué construimos

- **Captura desde cualquier cámara que el sistema reconozca.** Sirve igual una capturadora analógica conectada al colposcopio de siempre que una cámara USB moderna. Se captura con clic, con una tecla o con un pedal, y cada imagen queda etiquetada con su fase: sin preparación, filtro verde, ácido acético o lugol.
- **El original no se toca.** Cada imagen se guarda en PNG, sin pérdida, con una huella que delata si el archivo falta o cambió. Las marcas, los contornos y las flechas viven aparte, como datos con posición relativa; la versión dibujada solo se genera para el reporte.
- **La guía del cérvix.** Un círculo con las horas del reloj que el médico coloca, gira y agranda sobre la foto. A partir de ahí, la hora de cada marca es geometría: se calcula en píxeles reales para que una imagen que no es cuadrada no la deforme.
- **Marcas del estudio, no de la foto.** La marca 2 es la misma en la imagen con ácido acético y en la de lugol, y quitar la 1 no renumera a las demás: el reporte de ayer sigue diciendo lo mismo que el de hoy.
- **Un reporte que cabe.** Si el texto es largo, la letra baja de 10 a 8 puntos; si ni así cabe, el reporte sigue en otra página con la letra en 10. Nunca se corta una línea en silencio. Se imprime o se envía por WhatsApp o correo.

## Los datos viven en el consultorio

Una base SQLite y una carpeta de imágenes, en la computadora del médico. No hace falta internet para trabajar. Los respaldos salen cifrados, y la clave se protege de dos maneras: con la contraseña y con una hoja de recuperación impresa. El riesgo principal no es un atacante, es que el consultorio olvide la contraseña y pierda todo.

Para consultar desde otra computadora hay una copia cifrada en la nube del propio médico. Solo una computadora edita; las demás ven los expedientes y agregan notas, que nunca se sobrescriben. Sin ediciones simultáneas no hay conflictos que resolver.

## Que no dependa de un técnico

El instalador no pide permisos de administrador. Las versiones nuevas se descargan en segundo plano y se instalan **al cerrar**, nunca a media consulta. Una configuración guiada lleva al médico de la primera pantalla a tener todo listo, y el historial del programa anterior se importa tal como está: lo dudoso se marca para que el médico lo revise, no se corrige por él.

## Lo que muestra la demo

Un estudio inventado, con esquemas dibujados en lugar de fotografías clínicas. Captura una imagen en la fase que quieras, coloca marcas, gira la guía y observa cómo cambia la hora de cada una. Después alarga el texto del reporte hasta que ya no quepa en una hoja.
