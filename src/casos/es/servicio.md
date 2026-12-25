## El problema

El cliente es un proveedor de seguridad de Grupo Walmart: instala, opera y monitorea los sistemas de alarma de las tiendas. Cada falla recorre el mismo camino (alguien avisa, alguien agenda, alguien va, alguien cobra) y cada tramo vivía en un lugar distinto: la central de monitoreo, el correo, el teléfono, la libreta del técnico y la facturación. El dato se capturaba varias veces y el seguimiento dependía de la memoria.

El encargo fue unir ese recorrido, **del aviso a la factura, sin capturar nada dos veces**.

## Primero, no construir de más

Ninguna pieza grande se programó desde cero. Los tickets viven en Zammad, el inventario en InvenTree y las órdenes de trabajo en Zoho FSM, que ya trae la aplicación para el técnico, las fotos y la firma. Lo que construimos es lo que no existía: el tablero para agendar visitas, las reglas que separan una falla del ruido y el puente que mantiene a todos de acuerdo.

También hubo marcha atrás. La primera versión usaba formularios de ODK para los técnicos; al comparar contra Zoho FSM se archivó, con su respaldo, porque la segunda opción resolvía además la orden, la cita y la factura.

## Qué construimos

- **Una sola entrada.** El aviso de la central, el correo y la llamada terminan en el mismo ticket, con sucursal, tipo de falla, prioridad y plazo. Quien coordina decide con un botón: agendar la visita, rechazarla o ignorar ese aviso en esa tienda.
- **Reglas contra la saturación.** Un sistema de alarmas habla todo el día y casi todo se resuelve solo. Se abre un ticket por tienda y falla mientras siga abierto; lo que se repite se anota ahí mismo; y si muchas tiendas callan a la vez, sale un solo aviso de falla general. Los umbrales no se adivinaron: se repitieron treinta días de historia antes de encenderlos.
- **De la agenda a la orden, sin teclear.** Al poner técnico y fecha, el puente crea la orden con el material estimado y despacha la cita al teléfono del técnico. En la prueba de punta a punta tardó nueve segundos.
- **Inventario por técnico.** Al terminar la visita, lo que se usó sale del almacén de ese técnico. Si reportó más de lo que traía, se descuenta lo que hay y queda una nota con la diferencia para que la oficina la revise. El sistema no inventa existencias ni esconde el faltante.
- **La factura nace en borrador.** Ligada a su orden, con el servicio y las partes. Nada se envía ni se timbra solo: ese paso es de una persona.

## Preguntar sin insistir

La plataforma de órdenes no avisa hacia afuera en el plan que usa el piloto, así que el puente tiene que preguntar. Preguntar cada cinco minutos gasta cientos de consultas en una visita que todavía no empieza. En su lugar, **cada cita lleva su propio ritmo**: cada seis horas si falta más de un día, cada diez minutos cuando está por empezar, cada quince al inicio del trabajo y ninguna de madrugada. Cualquier cambio en el ticket despierta la revisión al momento.

## Cuando algo falla

El estado de cada cita se guarda en el propio ticket, no en la memoria del puente: un reinicio no pierde nada ni descuenta el material dos veces. Los errores aparecen como nota interna en el ticket, donde ya está mirando quien puede resolverlos. Los avisos entre sistemas van firmados, y solo se da por entregado lo que el otro lado confirma.

Los respaldos son diarios, con copia en otra máquina, y una vez al mes se restauran en una base desechable para comprobar que sirven. Un respaldo que nadie ha restaurado es una suposición.

## Dónde está hoy

En piloto. Mientras dure, ningún mensaje automático llega al cliente final: los reportes y las alertas se quedan dentro del equipo hasta que la operación los confirme.

## Lo que muestra la demo

Tiendas, fallas y umbrales inventados; los reales no se publican, por tratarse de sistemas de seguridad. Sigue un ticket paso a paso, incluido el día que el técnico usa más material del que traía, cambia las reglas para ver cuántos tickets se abrirían y compara las consultas del ritmo adaptativo contra las de un reloj fijo.
