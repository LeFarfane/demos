## El problema

Miles de coordenadas sueltas en un archivo y una pregunta que suena trivial: ¿a qué código postal pertenece cada una? Trivial hasta que se intenta. No existe una fórmula que convierta una latitud y una longitud en un código postal: hay que preguntarle a alguien que tenga los polígonos, y ese alguien es un servicio público con sus propias reglas.

## Dos fuentes, según dónde caiga el punto

En Estados Unidos el censo publica las áreas **ZCTA**, que son la aproximación oficial a los códigos postales como territorio. Cuando la coordenada cae ahí, la respuesta sale directo y es confiable.

Fuera de ese territorio la herramienta usa la **geocodificación inversa de OpenStreetMap**. Es un servicio comunitario y gratuito, así que la regla no es qué tan rápido se puede consultar, sino qué tan despacio se debe hacer.

## El caso difícil: la frontera

Un punto en medio de una zona no tiene misterio. El problema son los que caen pegados al límite entre dos códigos: ahí un error de unos metros en la geocodificación cambia la respuesta, y el mismo domicilio puede resolver distinto de una corrida a otra.

La solución no fue pedirle más precisión al servicio, sino dejar de tratar cada punto como si estuviera solo. Los puntos vecinos, dentro de un radio, votan por la zona. Si la mayoría alcanza el umbral de acuerdo, esa es la respuesta; si no lo alcanza, el punto sale marcado como incierto en lugar de salir con una respuesta inventada.

Esa última parte es la que importa. Un dato marcado como dudoso cuesta cinco minutos de revisión; un dato equivocado con cara de certeza cuesta mucho más, y se descubre tarde.

## Respetar al servicio

Tres decisiones que no se ven pero sostienen todo lo demás: un ritmo de una petición por segundo, un caché que evita volver a preguntar lo ya resuelto, y la posibilidad de reanudar el archivo donde se quedó. Sin ellas, procesar miles de coordenadas termina en una dirección bloqueada y un trabajo a medias que hay que empezar de cero.

Todo en Python de la biblioteca estándar, sin dependencias externas: se copia a una máquina y corre.

## Lo que muestra la demo

Seis zonas ficticias y 540 coordenadas simuladas. El servicio de geocodificación se equivoca en el 11 % de los casos, casi todos junto a una frontera —igual que en la vida real. Mueve el radio y el umbral y mira el intercambio: subir el umbral lleva el error casi a cero, pero manda cada vez más puntos a revisión manual. No hay un valor correcto; hay una decisión, y depende de qué cueste más en tu caso.
