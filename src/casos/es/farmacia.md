## El problema

Una farmacia independiente con años de ventas en su punto de venta (SICAR) y ninguna forma de preguntarle nada a esos datos. El dueño quería saber qué se vende, cuánto deja cada cosa y qué está por caducar; el sistema solo le daba cortes de caja.

La restricción más importante no era técnica: **la caja no se puede tocar**. Una consulta pesada a media tarde que ralentice el punto de venta termina con el proyecto ese mismo día.

## Qué construimos

- **Una fuente que nadie tiene que acordarse de correr.** SICAR ya subía un respaldo diario a Google Drive, pero sobreescribía el mismo archivo. Una tarea con rclone lo baja por ID, lo archiva con fecha y dispara el resto de la cadena. La carpeta local es el único histórico que existe.
- **Una réplica, nunca producción.** El respaldo se restaura cada noche en un MySQL en contenedor; la ingesta en Python copia una lista explícita de tablas —nunca `SELECT *`— a una capa `raw` en Postgres, con upsert por llave.
- **Un modelo dimensional en dbt.** Staging tipa y limpia; marts arma `fct_ventas` (grano ticket × artículo, nunca agregado), compras, merma, caducidad y sus dimensiones. Las pruebas cuadran el detalle contra el encabezado al centavo y vigilan que los totales conocidos nunca bajen.
- **Tres tableros, no uno de cuarenta tarjetas.** Ejecutivo para el dueño, operativo para el encargado y análisis puntual para nosotros, con unas sesenta preguntas de negocio ordenadas por quién las usa y cada cuándo.
- **Operación desatendida.** Timer de systemd de lunes a viernes, idempotente de punta a punta, con un latido a Uptime Kuma: el modo de falla real es el silencio, y el silencio también alerta.

## Decisiones que quedaron por escrito

| Decisión | Por qué |
|---|---|
| Postgres, no un lago de datos | Decenas de miles de líneas de venta al año caben en una instancia y se consultan en milisegundos. Spark aquí sería falta de criterio. |
| El respaldo de Drive como fuente principal | La fuente que nadie puede olvidar le gana a la más quirúrgica. |
| `dim_producto` tipo 1, por ahora | Versionar una historia que todavía no existe es complejidad sin beneficio; se revisa al acumular 90 días de fotos. |
| La fecha de la foto sale del respaldo, no del reloj | Correr la cadena un lunes con el respaldo del viernes nunca debe estampar precios con la fecha equivocada. |
| Un servidor Debian dedicado | La torre de Windows se apagaba al cerrar sesión; un CPU viejo sin AVX obligó a usar numpy de `apt` en vez de PyPI. |

## Lo que encontramos antes de dibujar un solo tablero

Antes de ordenar las preguntas del negocio medimos qué se podía responder con los datos existentes. Dos hallazgos cambiaron el alcance, y ninguno era de código:

- **La venta es anónima.** Sin cliente identificado en los tickets, métricas como retención o resurtido de medicamentos crónicos no se pueden calcular. La solución es capturar algo en el mostrador, no escribir más SQL.
- **Ordenar por venta engaña.** Una categoría puede vender más y dejar la mitad. La demo de arriba reproduce ese patrón con datos simulados: compara genéricos contra patente en venta y en utilidad.

## Privacidad

El respaldo completo del punto de venta incluye datos personales de clientes y hasta columnas biométricas. La ingesta nunca toca esas tablas, el `.env` y los volcados jamás se versionan, y esas carpetas están bloqueadas incluso para lectura por herramientas de IA. Para mostrar el trabajo —como en esta página— usamos datos sintéticos.

## Estado y siguientes fases

Los cimientos y la fase de ventas están en producción. Siguen inventario y merma con conteo físico, compras con scrapers de portales de proveedor y, la más interesante técnicamente, la comparación de precios contra cadenas: un problema de **resolución de entidades** —emparejar «Paracetamol 500 mg, 10 tabletas» con una descripción escrita a mano— antes que de scraping.
