## El contexto

Los dos sistemas que usamos de ejemplo en este sitio —la plataforma de datos de una farmacia y la agenda de un centro de especialidades— no viven en la nube de nadie: los datos de la farmacia corren en un servidor que administramos nosotros, y la agenda en un equipo dentro de la propia clínica. Construirlos fue la mitad del trabajo. La otra mitad es la pregunta que casi nunca se hace en la junta inicial: si algo no corre una noche, ¿quién se entera, y cuándo?

## Qué hay debajo

Un servidor Debian para los datos y un equipo en la clínica para la agenda. En los dos, las mismas piezas repartidas en capas, cada una con un solo trabajo:

- **Docker Compose** para que cada sistema viva en sus propios contenedores, con su base de datos y sus variables, sin depender de lo que tenga instalado el equipo.
- **Timers de systemd** en lugar de cron: quedan registrados como cualquier otro servicio, se consultan con `systemctl` y dejan su rastro en el diario del sistema.
- **Cloudflare Tunnel** como única salida al internet. No hay un solo puerto abierto en ninguno de los dos routers: cada túnel sale desde adentro, y lo que se publica se publica por nombre, no por dirección IP.
- **Uptime Kuma** vigilando a los dos desde el servidor, y **rclone** y **pg_dump** moviendo respaldos.

## El latido

Vigilar que algo pase es fácil. Lo difícil es enterarse de que algo **no** pasó.

Por eso la cadena nocturna no avisa cuando falla: avisa cuando termina bien. Al cerrar la última etapa manda un latido a Uptime Kuma, que lo está esperando dentro de una ventana de tiempo. Si el latido no llega —porque el proceso murió, porque el servidor se apagó, porque alguien desconectó algo sin querer— el silencio es la alarma, y la alerta cae en Discord. Un proceso caído no puede mandar su propio reporte de error; un proceso caído solo puede callarse.

## Cuando algo falla

La cadena se detiene en la etapa que falló y las siguientes no corren. Es deliberado: preferimos que los tableros se queden con los datos de ayer, con un aviso visible, a que se llenen con una carga a medias que nadie sabe interpretar. Un número viejo y marcado como viejo es honesto; un número incompleto que parece fresco es una trampa.

## Respaldos

`pg_dump` cada noche, treinta días de retención en el disco local y una copia fuera del sitio. La retención local sirve para el accidente ordinario —alguien borró algo el martes—; la copia remota, para el accidente que se lleva la máquina entera.

## Lo que muestra la demo

Noventa noches hábiles simuladas, con la misma forma que tienen las reales: casi todas limpias, unas cuantas lentas y tres caídas con causas distintas. Elige un cuadro para ver las seis etapas de esa noche con su duración, y elige una caída para ver el rastro completo: dónde se detuvo, a qué hora se notó el silencio y cuándo llegó la alerta.
