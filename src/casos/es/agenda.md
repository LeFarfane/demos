## El problema

El negocio no es una clínica: renta consultorios con servicios incluidos —luz, agua, mantenimiento y recepción— a unos veinte médicos independientes. Toda cita pasa por recepción, la disponibilidad de los médicos cambia cada semana y la agenda vivía en libretas.

## Lo que no se construyó, a propósito

La mitad del trabajo fue decidir qué **no** hacía falta: expediente clínico, recetas, facturación, cobros en línea, agendamiento por el paciente, app nativa. Al no guardar datos de salud desaparecen las razones regulatorias que normalmente desaconsejan construir a la medida, y ese mismo criterio descartó más de una docena de productos comerciales: unos por limitar el número de calendarios, otros por cobrar por cada médico, otros por traer un expediente que nadie iba a usar.

Del paciente solo se guarda nombre, teléfono y si es primera vez. Nada más.

## Qué construimos

- **El tablero del día.** Todos los médicos en columnas y un riel «Ahora mismo» que responde lo que recepción pregunta cada minuto: quién está en sala, quién va tarde y a quién falta cobrarle. La vista por médico está pensada para contestar el teléfono: se entra por el doctor, no por la hora, y los huecos se leen escritos («Libre | 2 h 30 min»).
- **Ocho estados que se derivan, no se guardan.** En la base solo hay un estado y tres sellos de hora; «va tarde» es una lectura del reloj. La misma función calcula el estado en el servidor y en el navegador, para que el tablero y el panel nunca discrepen.
- **Cero empalmes.** Cada cita ocupa un médico y un consultorio al mismo tiempo. Una restricción de exclusión en PostgreSQL (`EXCLUDE USING gist` sobre rangos de tiempo) impide que dos recepcionistas agenden el mismo hueco en el mismo segundo.
- **WhatsApp oficial.** Recordatorio 48 horas hábiles antes —contadas contra el horario real de la clínica— con un botón para confirmar. Las plantillas nunca mencionan la especialidad: «cita con el Dr. Ramírez, consultorio 3» es aceptable; la especialidad puede revelar información de salud.
- **Llegada por QR.** Un cartel en el mostrador abre una página en el celular del paciente: teclea su teléfono y se reconoce («¿Es usted Rosa M., 10:00 con la Dra. Ortiz?»). Se piden los diez dígitos, no los últimos cuatro, y una cita cancelada responde igual que un número que no existe: nadie puede enumerar quién viene hoy.
- **Médicos sin contraseñas.** Cada uno recibe un link firmado y una suscripción iCal para ver su semana en su propio calendario; si el link se filtra, se regenera y el anterior deja de funcionar.

## Decisiones que salieron del uso real

Recepción migró a tabletas de 12 pulgadas y varias decisiones de interfaz salieron de ahí: quitar todo lo que dependía del *hover*, que el tablero cambie de color solo al pasar el minuto, que el pago sea una insignia encima del estado —se puede pagar antes o después de la consulta— y que la agenda se pueda imprimir cada mañana por si el sistema falla.

## Operación

Docker Compose en un equipo dentro de la clínica, publicado por Cloudflare Tunnel sin abrir puertos; `pg_dump` nocturno desde el primer día, con 30 días en local y copia en Google Drive; y un script de prueba por cada regla crítica: empalmes, ciclo de vida, llegada por QR y bandeja de WhatsApp.
