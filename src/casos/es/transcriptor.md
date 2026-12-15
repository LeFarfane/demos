## El contexto

Eduardo Farfán, fundador de FarfanLab, ha pasado más de 5,000 horas al teléfono como intérprete médico y legal entre personal de salud, abogados y pacientes. Lo difícil casi nunca es el vocabulario: son las cifras. Una fecha de nacimiento, una dosis o un número de expediente, dichos rápido y una sola vez.

## Qué construimos

Un script en Python que escucha el audio de la llamada y lo pone en pantalla en segundos:

- El audio de la plataforma de llamadas se enruta a un cable virtual de **Voicemeeter**, así que la herramienta escucha lo mismo que el intérprete sin tocar el software del cliente.
- **sounddevice** lee bloques de medio segundo a 48 kHz; una interpolación lineal con NumPy los baja a los 16 kHz que espera Whisper, sin dependencias extra.
- **faster-whisper** (CTranslate2) transcribe cada bloque con un modelo cuantizado a int8 en CPU, con filtro de actividad de voz para no imprimir silencios.
- Cada fragmento se imprime con su hora. Nada más: sin ventanas, sin nube.

## Por qué local

En interpretación médica y legal la confidencialidad no es negociable. Todo corre en la computadora del intérprete: el audio nunca sale de la máquina y no hay cuentas ni servicios de terceros de por medio.

## El compromiso que muestra la demo

El tamaño del bloque lo decide todo. Bloques cortos imprimen casi en tiempo real, pero Whisper ve menos contexto: las frases llegan partidas y la precisión baja. Bloques largos entienden mejor, pero hacen esperar. La demo de arriba reproduce una llamada inventada con distintos tamaños de bloque para que se vea la diferencia en latencia y en frases partidas.

## Siguientes pasos

Ventanas que se traslapen para no cortar palabras en la frontera entre bloques, y resaltar automáticamente cifras, fechas y dosis, que es justo lo que más ayuda a un intérprete.
