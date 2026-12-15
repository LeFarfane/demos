## Por qué está aquí

Con claridad, porque importa: **esto no es un proyecto de cliente.** Es una demostración de método. Los otros casos de este sitio son sistemas que construimos y que alguien usa; este es la herramienta con la que se decide si un proceso está bajo control, montada sobre datos simulados para poder descomponerla a propósito.

Está aquí porque la formación de Eduardo Farfán, fundador de FarfanLab, es ingeniería en biotecnología, y el control estadístico de proceso es el puente entre esa formación y el trabajo de datos que hacemos hoy. Es la misma idea, aplicada a una línea de llenado en lugar de a una base de datos: distinguir la variación que es normal de la que significa algo.

## Las dos preguntas, que no son la misma

Frente a un proceso hay dos preguntas distintas, y confundirlas es el error más común:

**¿Está bajo control?** Es decir, ¿se comporta hoy como se comportaba ayer? Eso lo responde la carta de control, y no tiene nada que ver con lo que el cliente pida. Un proceso puede ser estable y aun así estar produciendo basura de manera perfectamente predecible.

**¿Es capaz?** Es decir, ¿lo que produce cabe dentro de la tolerancia? Eso lo responden Cp y Cpk. Y solo tiene sentido preguntarlo después de la primera: medir la capacidad de un proceso inestable es medir algo que ya cambió.

## De dónde salen los límites

Los límites de control **no** son la especificación. No los pone el cliente ni el deseo: se calculan del propio proceso cuando estaba estable, a tres sigmas de su centro. Son la voz del proceso, no la del que compra.

Por eso en la demo los límites no se mueven cuando mueves el proceso. Si se recalcularan con los datos ya desplazados, se acomodarían alrededor del nuevo comportamiento y nunca detectarían nada: la carta diría que todo está bien mientras el proceso se va de lado.

## Las reglas

Un punto fuera de los límites es la señal obvia, pero es la menos interesante. Las otras detectan corrimientos pequeños que ningún punto individual delata: dos de cada tres puntos más allá de dos sigmas, u ocho seguidos del mismo lado de la línea central. Ocho puntos seguidos arriba del centro no es mala suerte —es una probabilidad de menos de uno en cien— es un proceso que ya se movió.

Y una advertencia que en piso cuesta dinero: ajustar un proceso que está bajo control lo empeora. Si la variación es la de siempre y alguien mueve la máquina para corregir un punto alto, lo único que agregó fue variación nueva. Primero hay que saber qué clase de causa se está viendo.

## Lo que muestra la demo

Treinta subgrupos de cinco piezas. Mueve la media y abre la variación, y observa cuál de las dos detecta antes la carta. Con un corrimiento pequeño —0.4 mL— la carta ya está llena de señales mientras Cpk todavía se ve decente: la carta se entera antes que los índices. Y fíjate en el orden correcto de lectura: si la carta de rangos se disparó, la de medias ya no es de fiar, porque sus límites se calcularon con una variación que ya no existe.
