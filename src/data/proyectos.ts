import type { Bilingue, Idioma } from '../i18n/ui';

export type IdProyecto = 'farmacia' | 'agenda' | 'infra' | 'mirna' | 'codigopostal' | 'transcriptor' | 'spc' | 'colposcopia' | 'servicio';

export type Paso = { etiqueta?: string; titulo: string; detalle: string };

export type Proyecto = {
  id: IdProyecto;
  slug: Bilingue;
  anio: string;
  tipo: Bilingue;
  estado: Bilingue;
  /** Color del indicador de estado. */
  tono: 'produccion' | 'piloto' | 'concluido' | 'propio';
  titulo: Bilingue;
  resumen: Bilingue;
  rol: Bilingue;
  /** Una lista sola si son nombres propios; una por idioma si hay frases. */
  stack: string[] | Bilingue<string[]>;
  cifras: { valor: string; etiqueta: Bilingue }[];
  flujo: { titulo: Bilingue; pasos: Bilingue<Paso[]>; nota: Bilingue };
  /** Solo repositorios públicos: los de clientes son privados y no se enlazan. */
  repo?: string;
};

export const proyectos: Proyecto[] = [
  {
    id: 'farmacia',
    slug: { es: 'plataforma-datos-farmacia', en: 'pharmacy-data-platform' },
    anio: '2026',
    tipo: { es: 'Cliente | Farmacia independiente', en: 'Client | Independent pharmacy' },
    estado: { es: 'En producción', en: 'In production' },
    tono: 'produccion',
    titulo: {
      es: 'Plataforma de datos para una farmacia independiente',
      en: 'Data platform for an independent pharmacy',
    },
    resumen: {
      es: 'Del punto de venta a un modelo dimensional que responde qué se vende, cuánto deja y qué está por caducar — sin tocar jamás la caja en operación.',
      en: 'From the point of sale to a dimensional model that answers what sells, what it earns and what is about to expire — without ever touching the live register.',
    },
    rol: {
      es: 'Diseño, ingeniería de datos, análisis y operación',
      en: 'Design, data engineering, analysis and operations',
    },
    stack: ['Python', 'dbt', 'PostgreSQL', 'MySQL', 'Metabase', 'Docker', 'systemd', 'rclone'],
    cifras: [
      { valor: '19', etiqueta: { es: 'modelos dbt', en: 'dbt models' } },
      { valor: '120+', etiqueta: { es: 'pruebas de datos', en: 'data tests' } },
      { valor: '7', etiqueta: { es: 'decisiones documentadas', en: 'documented decisions' } },
    ],
    flujo: {
      titulo: { es: 'Cómo viaja un dato, cada noche', en: 'How a sale travels, every night' },
      pasos: {
        es: [
          { titulo: 'Punto de venta', detalle: 'SICAR en caja. Nunca se consulta en vivo.' },
          { titulo: 'Respaldo diario', detalle: 'SICAR lo sube a Drive; rclone lo baja por ID y lo archiva con fecha.' },
          { titulo: 'Réplica', detalle: 'MySQL en contenedor, restaurada cada noche, con usuario de solo lectura.' },
          { titulo: 'Capa raw', detalle: 'Ingesta en Python de una lista explícita de tablas, con upsert por llave.' },
          { titulo: 'dbt', detalle: 'Staging tipa y limpia; marts arma hechos y dimensiones, con pruebas.' },
          { titulo: 'Metabase', detalle: 'Tres tableros conectados solo a marts, detrás de Cloudflare Access.' },
        ],
        en: [
          { titulo: 'Point of sale', detalle: 'SICAR at the register. Never queried live.' },
          { titulo: 'Daily backup', detalle: 'SICAR uploads it to Drive; rclone fetches it by ID and archives it by date.' },
          { titulo: 'Replica', detalle: 'Containerized MySQL, restored nightly, read through a read-only account.' },
          { titulo: 'Raw layer', detalle: 'Python ingests an explicit list of tables, upserting by key.' },
          { titulo: 'dbt', detalle: 'Staging casts and cleans; marts build facts and dimensions, with tests.' },
          { titulo: 'Metabase', detalle: 'Three dashboards reading only from marts, behind Cloudflare Access.' },
        ],
      },
      nota: {
        es: 'La cadena corre sola de lunes a viernes a las 20:30 con un timer de systemd, y al terminar envía un latido a Uptime Kuma: si un día hábil no llega, la alerta cae en Discord.',
        en: 'The pipeline runs unattended Monday through Friday at 20:30 on a systemd timer and sends a heartbeat to Uptime Kuma when it finishes: if a business day goes by without one, an alert lands in Discord.',
      },
    },
  },
  {
    id: 'agenda',
    slug: { es: 'agenda-consultorios', en: 'clinic-scheduling-system' },
    anio: '2026',
    tipo: { es: 'Cliente | Centro de especialidades médicas', en: 'Client | Specialty medical center' },
    estado: { es: 'En producción diaria', en: 'In daily use' },
    tono: 'produccion',
    titulo: {
      es: 'Agenda de consultorios para un centro de especialidades',
      en: 'Scheduling system for a specialty medical center',
    },
    resumen: {
      es: 'Una sola pantalla para que recepción coordine a ~20 médicos independientes y sus consultorios, con recordatorios por WhatsApp y llegada por QR.',
      en: 'One screen for the front desk to coordinate ~20 independent physicians and their rooms, with WhatsApp reminders and QR check-in.',
    },
    rol: {
      es: 'Requisitos, diseño, desarrollo full-stack y despliegue',
      en: 'Requirements, design, full-stack development and deployment',
    },
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'WhatsApp Cloud API', 'Docker', 'Cloudflare Tunnel'],
    cifras: [
      { valor: '~20', etiqueta: { es: 'médicos en una pantalla', en: 'physicians on one screen' } },
      { valor: '8', etiqueta: { es: 'estados por cita', en: 'appointment statuses' } },
      { valor: '0', etiqueta: { es: 'empalmes posibles', en: 'possible double bookings' } },
    ],
    flujo: {
      titulo: { es: 'Las piezas del sistema', en: 'The pieces of the system' },
      pasos: {
        es: [
          { titulo: 'Recepción', detalle: 'Tablero del día en tabletas: agenda, llegadas, cobros y lista de espera.' },
          { titulo: 'Next.js', detalle: 'El estado de cada cita se deriva igual en el servidor y en el navegador.' },
          { titulo: 'PostgreSQL', detalle: 'Restricciones de exclusión impiden empalmar doctor o consultorio.' },
          { titulo: 'WhatsApp', detalle: 'Recordatorio 48 horas hábiles antes, con botón para confirmar.' },
          { titulo: 'Médicos', detalle: 'Link firmado sin contraseña y suscripción iCal a su calendario.' },
          { titulo: 'Respaldo', detalle: 'pg_dump nocturno: 30 días en local y copia en Google Drive.' },
        ],
        en: [
          { titulo: 'Front desk', detalle: 'The day board on tablets: appointments, arrivals, payments and wait list.' },
          { titulo: 'Next.js', detalle: 'Each appointment’s status is derived identically on server and browser.' },
          { titulo: 'PostgreSQL', detalle: 'Exclusion constraints make double-booking a physician or room impossible.' },
          { titulo: 'WhatsApp', detalle: 'Reminder 48 business hours in advance, with a one-tap confirmation button.' },
          { titulo: 'Physicians', detalle: 'Signed passwordless URL plus an iCal feed for their own calendar.' },
          { titulo: 'Backups', detalle: 'Nightly pg_dump: 30-day local retention and a copy in Google Drive.' },
        ],
      },
      nota: {
        es: 'Todo corre con Docker Compose en un equipo dentro de la clínica y se publica por Cloudflare Tunnel: ningún puerto abierto en el router.',
        en: 'Everything runs on Docker Compose on a machine inside the clinic and is published through Cloudflare Tunnel: no inbound ports open on the router.',
      },
    },
  },
  {
    id: 'colposcopia',
    slug: { es: 'documentacion-de-colposcopia', en: 'colposcopy-documentation' },
    anio: '2026',
    tipo: { es: 'Producto propio | Consultorio de ginecología', en: 'Our own product | Gynecology practice' },
    estado: { es: 'En piloto', en: 'In pilot' },
    tono: 'piloto',
    titulo: {
      es: 'Cajal: captura y reporte de colposcopía',
      en: 'Cajal: colposcopy capture and reporting',
    },
    resumen: {
      es: 'El médico captura las imágenes durante el estudio, las anota sin alterar el original y entrega el reporte en PDF. Los datos viven en su computadora y el programa documenta: no diagnostica.',
      en: 'The physician captures images during the exam, annotates them without altering the original and hands over a PDF report. The data lives on their own computer, and the software documents: it does not diagnose.',
    },
    rol: {
      es: 'Producto, diseño, desarrollo de escritorio y distribución',
      en: 'Product, design, desktop development and distribution',
    },
    stack: ['Electron', 'React', 'TypeScript', 'SQLite', 'Vitest', 'Cloudflare R2', 'WhatsApp Cloud API'],
    cifras: [
      { valor: '1,800+', etiqueta: { es: 'pruebas automáticas', en: 'automated tests' } },
      { valor: '14', etiqueta: { es: 'decisiones documentadas', en: 'documented decisions' } },
      { valor: '0', etiqueta: { es: 'cambios a la imagen original', en: 'changes to the original image' } },
    ],
    flujo: {
      titulo: { es: 'Del lente al reporte', en: 'From the lens to the report' },
      pasos: {
        es: [
          { titulo: 'Cámara', detalle: 'La del colposcopio, por capturadora o USB: basta con que el sistema la reconozca.' },
          { titulo: 'Captura', detalle: 'Clic, tecla o pedal. Cada imagen queda con su fase y su hora.' },
          { titulo: 'Original', detalle: 'PNG sin pérdida en disco, con una huella que delata cualquier cambio.' },
          { titulo: 'Anotaciones', detalle: 'Marcas, contornos y guía del reloj, guardados aparte en SQLite.' },
          { titulo: 'Reporte', detalle: 'PDF con las imágenes elegidas, el texto del médico y su firma.' },
          { titulo: 'Respaldo', detalle: 'Cifrado, en USB, con hoja de recuperación impresa.' },
        ],
        en: [
          { titulo: 'Camera', detalle: 'The colposcope’s own, by capture card or USB: the system only has to recognize it.' },
          { titulo: 'Capture', detalle: 'Click, key or foot pedal. Each image keeps its phase and time.' },
          { titulo: 'Original', detalle: 'Lossless PNG on disk, with a fingerprint that reveals any change.' },
          { titulo: 'Annotations', detalle: 'Marks, outlines and the clock guide, stored separately in SQLite.' },
          { titulo: 'Report', detalle: 'A PDF with the chosen images, the physician’s text and signature.' },
          { titulo: 'Backup', detalle: 'Encrypted, on USB, with a printed recovery sheet.' },
        ],
      },
      nota: {
        es: 'Las versiones nuevas se descargan en segundo plano y se instalan al cerrar el programa, nunca a media consulta: actualizar no depende de la visita de un técnico.',
        en: 'New versions download in the background and install when the program closes, never in the middle of a consultation: updating does not depend on a technician’s visit.',
      },
    },
  },
  {
    id: 'servicio',
    slug: { es: 'pipeline-de-servicio-en-campo', en: 'field-service-pipeline' },
    anio: '2026',
    tipo: { es: 'Cliente | Proveedor de seguridad de Grupo Walmart', en: 'Client | Security provider for Grupo Walmart' },
    estado: { es: 'En piloto', en: 'In pilot' },
    tono: 'piloto',
    titulo: {
      es: 'Pipeline de servicio en campo: del aviso a la factura',
      en: 'Field service pipeline: from alert to invoice',
    },
    resumen: {
      es: 'Una falla de alarma se vuelve ticket, visita, orden de trabajo, material descontado y factura en borrador, sin capturar nada dos veces. Unas reglas separan la falla real del ruido.',
      en: 'An alarm fault becomes a ticket, a visit, a work order, deducted parts and a draft invoice, without entering anything twice. A set of rules tells the real fault from the noise.',
    },
    rol: {
      es: 'Análisis del proceso, integración, automatización y operación',
      en: 'Process analysis, integration, automation and operations',
    },
    stack: ['Node-RED', 'Zammad', 'Zoho FSM', 'InvenTree', 'PostgreSQL', 'Node.js', 'Docker Compose', 'Cloudflare Access'],
    cifras: [
      { valor: '6', etiqueta: { es: 'pasos, del aviso a la factura', en: 'steps, from alert to invoice' } },
      { valor: '9 s', etiqueta: { es: 'del ticket a la cita, en prueba', en: 'from ticket to dispatch, in testing' } },
      { valor: '30', etiqueta: { es: 'días de historia para calibrar', en: 'days of history for calibration' } },
    ],
    flujo: {
      titulo: { es: 'El recorrido de una falla', en: 'The path of a fault' },
      pasos: {
        es: [
          { titulo: 'Entrada', detalle: 'Central de monitoreo, correo o teléfono. Las reglas filtran lo que se resuelve solo.' },
          { titulo: 'Ticket', detalle: 'Zammad: sucursal, tipo de falla, prioridad y plazo.' },
          { titulo: 'Agenda', detalle: 'Tablero propio: técnico, fecha y franja, sin visitas encimadas.' },
          { titulo: 'Orden', detalle: 'Zoho FSM: orden y cita despachadas al teléfono del técnico.' },
          { titulo: 'Inventario', detalle: 'InvenTree: lo usado sale del almacén de ese técnico.' },
          { titulo: 'Factura', detalle: 'Borrador ligado a la orden. Una persona lo revisa y lo timbra.' },
        ],
        en: [
          { titulo: 'Intake', detalle: 'Monitoring center, email or phone. Rules filter out what resolves on its own.' },
          { titulo: 'Ticket', detalle: 'Zammad: store, fault type, priority and deadline.' },
          { titulo: 'Schedule', detalle: 'Custom board: technician, date and time slot, with no overlapping visits.' },
          { titulo: 'Work order', detalle: 'Zoho FSM: order and appointment dispatched to the technician’s phone.' },
          { titulo: 'Inventory', detalle: 'InvenTree: parts used leave that technician’s stock.' },
          { titulo: 'Invoice', detalle: 'A draft linked to the order. A person reviews and certifies it.' },
        ],
      },
      nota: {
        es: 'Node-RED une las piezas con avisos firmados. El estado de cada cita vive en el ticket, así que un reinicio no pierde nada ni descuenta el material dos veces.',
        en: 'Node-RED joins the pieces with signed messages. Each appointment’s status lives on the ticket, so a restart loses nothing and never deducts parts twice.',
      },
    },
  },
  {
    id: 'infra',
    slug: { es: 'operacion-del-servidor', en: 'server-operations' },
    anio: '2026',
    tipo: { es: 'Infraestructura propia | Operación', en: 'Self-hosted infrastructure | Operations' },
    estado: { es: 'En producción', en: 'In production' },
    tono: 'produccion',
    titulo: {
      es: 'La sala de máquinas: la operación que sostiene todo',
      en: 'The engine room: the operations that hold everything up',
    },
    resumen: {
      es: 'Los datos de la farmacia corren en un servidor propio y la agenda en un equipo dentro de la clínica; un mismo vigilante cuida a los dos. Construir cada sistema fue la mitad del trabajo; la otra mitad es que amanezcan funcionando todos los días.',
      en: 'The pharmacy’s data runs on a server we administer and the scheduling system on a machine inside the clinic; a single monitor watches both. Building each system was half the work; the other half is having them up and running every single morning.',
    },
    rol: {
      es: 'Administración de los equipos, automatización, respaldos y vigilancia',
      en: 'Systems administration, automation, backups and monitoring',
    },
    stack: ['Debian', 'Docker Compose', 'systemd', 'Cloudflare Tunnel', 'Uptime Kuma', 'rclone', 'pg_dump'],
    cifras: [
      { valor: '6', etiqueta: { es: 'etapas cada noche', en: 'stages every night' } },
      { valor: '30', etiqueta: { es: 'días de respaldo en local', en: 'days of local backup retention' } },
      { valor: '0', etiqueta: { es: 'puertos abiertos al internet', en: 'inbound ports open to the internet' } },
    ],
    flujo: {
      titulo: { es: 'Las capas de la operación', en: 'The layers of the operation' },
      pasos: {
        es: [
          { titulo: 'Dos equipos', detalle: 'Un servidor Debian propio para los datos y un equipo en la clínica para la agenda.' },
          { titulo: 'Docker Compose', detalle: 'Cada sistema en sus propios contenedores, igual en los dos equipos.' },
          { titulo: 'systemd', detalle: 'Timers que disparan la cadena nocturna y los respaldos.' },
          { titulo: 'Cloudflare Tunnel', detalle: 'La salida al internet de los dos, sin abrir un solo puerto del router.' },
          { titulo: 'Uptime Kuma', detalle: 'Espera el latido de cada proceso y vigila que los dos sistemas respondan.' },
          { titulo: 'Respaldos', detalle: 'pg_dump y volcados con retención local y copia fuera del sitio.' },
        ],
        en: [
          { titulo: 'Two machines', detalle: 'A Debian server we administer for the data, and a machine inside the clinic for scheduling.' },
          { titulo: 'Docker Compose', detalle: 'Each system in its own containers, the same way on both machines.' },
          { titulo: 'systemd', detalle: 'Timers that trigger the nightly pipeline and the backups.' },
          { titulo: 'Cloudflare Tunnel', detalle: 'The only route out to the internet for both, with no inbound port opened.' },
          { titulo: 'Uptime Kuma', detalle: 'Waits for each job to check in and watches that both systems respond.' },
          { titulo: 'Backups', detalle: 'pg_dump and database dumps, with local retention and an off-site copy.' },
        ],
      },
      nota: {
        es: 'La diferencia entre un proyecto entregado y un sistema en operación es esta capa: la que se entera sola de que algo no corrió.',
        en: 'The difference between a delivered project and a running system is this layer: the one that notices by itself when something did not run.',
      },
    },
  },
  {
    id: 'mirna',
    slug: { es: 'pipeline-mirna-eii', en: 'mirna-ibd-pipeline' },
    anio: '2025 — 2026',
    tipo: { es: 'Investigación | IBt-UNAM | proyecto terminal', en: 'Research | IBt-UNAM | capstone project' },
    estado: { es: 'Concluido', en: 'Completed' },
    tono: 'concluido',
    titulo: {
      es: 'Meta-análisis de miRNA-seq en enfermedad inflamatoria intestinal',
      en: 'miRNA-seq meta-analysis in inflammatory bowel disease',
    },
    resumen: {
      es: 'Un pipeline reproducible de nueve etapas: de buscar conjuntos públicos en GEO/SRA a un tablero que compara miRNAs entre estudios.',
      en: 'A reproducible nine-stage pipeline: from finding public datasets in GEO/SRA to a dashboard that compares miRNAs across studies.',
    },
    rol: {
      es: 'Diseño del pipeline, análisis estadístico y documentación',
      en: 'Pipeline design, statistical analysis and documentation',
    },
    stack: ['Python', 'R', 'Bash', 'DESeq2', 'miRge3', 'Streamlit', 'Plotly', 'conda'],
    cifras: [
      { valor: '9', etiqueta: { es: 'etapas, de 00 a 08', en: 'stages, 00 to 08' } },
      { valor: '5', etiqueta: { es: 'conjuntos públicos analizados', en: 'public datasets analyzed' } },
      { valor: '2', etiqueta: { es: 'entornos reproducibles', en: 'reproducible environments' } },
    ],
    flujo: {
      titulo: { es: 'Las nueve etapas', en: 'The nine stages' },
      pasos: {
        es: [
          { etiqueta: '00', titulo: 'Búsqueda', detalle: 'Curadores sobre GEO/SRA que alimentan datasets.yaml.' },
          { etiqueta: '01', titulo: 'Descarga', detalle: 'prefetch y fasterq-dump, comprimido a .fastq.gz.' },
          { etiqueta: '02', titulo: 'Calidad', detalle: 'FastQC, MultiQC y miRTrace con el adaptador del kit.' },
          { etiqueta: '03', titulo: 'Cuantificación', detalle: 'miRge3, muestra por muestra.' },
          { etiqueta: '04', titulo: 'Unión', detalle: 'Matriz de conteos filtrada a RPM ≥ 100.' },
          { etiqueta: '05', titulo: 'Expresión', detalle: 'DESeq2 con apeglm y VST, en dos modelos.' },
          { etiqueta: '06', titulo: 'Blancos', detalle: 'multiMiR: interacciones validadas y predichas.' },
          { etiqueta: '07', titulo: 'Redes y clínica', detalle: 'GO/KEGG, redes interactivas, ROC y OpenTargets.' },
          { etiqueta: '08', titulo: 'Reporte', detalle: 'Informe HTML con Plotly y tablero en Streamlit.' },
        ],
        en: [
          { etiqueta: '00', titulo: 'Search', detalle: 'Curation scripts over GEO/SRA that feed datasets.yaml.' },
          { etiqueta: '01', titulo: 'Download', detalle: 'prefetch and fasterq-dump, compressed to .fastq.gz.' },
          { etiqueta: '02', titulo: 'Quality', detalle: 'FastQC, MultiQC and miRTrace against the kit’s adapter sequence.' },
          { etiqueta: '03', titulo: 'Quantification', detalle: 'miRge3, one sample at a time.' },
          { etiqueta: '04', titulo: 'Merge', detalle: 'Count matrix filtered at RPM ≥ 100.' },
          { etiqueta: '05', titulo: 'Expression', detalle: 'DESeq2 with apeglm shrinkage and VST, in two models.' },
          { etiqueta: '06', titulo: 'Targets', detalle: 'multiMiR: validated and predicted interactions.' },
          { etiqueta: '07', titulo: 'Networks and clinical relevance', detalle: 'GO/KEGG, interactive networks, ROC and OpenTargets.' },
          { etiqueta: '08', titulo: 'Report', detalle: 'Plotly HTML report and a Streamlit dashboard.' },
        ],
      },
      nota: {
        es: 'datasets.yaml es la fuente única de verdad: agregar un conjunto al registro lo hace aparecer solo en el reporte maestro y en el tablero.',
        en: 'datasets.yaml is the single source of truth: adding a dataset to the registry propagates on its own to the master report and the dashboard.',
      },
    },
    repo: 'https://github.com/LeFarfane/Proyecto-Terminal',
  },
  {
    id: 'codigopostal',
    slug: { es: 'codigo-postal-desde-coordenadas', en: 'postal-codes-from-coordinates' },
    anio: '2025',
    tipo: { es: 'Herramienta propia | Geodatos', en: 'In-house tool | Geospatial data' },
    estado: { es: 'Concluido', en: 'Completed' },
    tono: 'concluido',
    titulo: {
      es: 'Código postal a partir de coordenadas',
      en: 'Postal codes from coordinates',
    },
    resumen: {
      es: 'Miles de coordenadas sueltas y una pregunta simple: ¿a qué código postal pertenece cada una? Lo difícil no es preguntar, es qué hacer cuando el servicio se equivoca justo en la frontera.',
      en: 'Thousands of loose coordinates and one simple question: which postal code does each belong to? The hard part is not the lookup, it is what to do when the service gets it wrong right at the boundary.',
    },
    rol: { es: 'Diseño y desarrollo', en: 'Design and development' },
    stack: ['Python', 'Census ZCTA', 'OpenStreetMap', 'REST', 'CSV'],
    cifras: [
      { valor: '0', etiqueta: { es: 'dependencias externas', en: 'external dependencies' } },
      { valor: '2', etiqueta: { es: 'fuentes públicas', en: 'public sources' } },
      { valor: '1/s', etiqueta: { es: 'ritmo de peticiones', en: 'request rate limit' } },
    ],
    flujo: {
      titulo: { es: 'De una coordenada a un código postal', en: 'From a coordinate to a postal code' },
      pasos: {
        es: [
          { titulo: 'Entrada', detalle: 'Un CSV con latitud y longitud, sin más requisitos.' },
          { titulo: 'Caché', detalle: 'Lo ya resuelto no se vuelve a preguntar: el archivo se puede reanudar.' },
          { titulo: 'Census', detalle: 'En Estados Unidos, las áreas ZCTA resuelven el caso directamente.' },
          { titulo: 'OpenStreetMap', detalle: 'En el resto, geocodificación inversa a un ritmo que el servicio tolera.' },
          { titulo: 'Votación', detalle: 'Cerca de la frontera, los puntos vecinos votan por la zona.' },
          { titulo: 'Salida', detalle: 'CSV con el código, la fuente y qué tan seguro quedó cada punto.' },
        ],
        en: [
          { titulo: 'Input', detalle: 'A CSV with latitude and longitude, nothing else required.' },
          { titulo: 'Cache', detalle: 'What is already resolved is never asked again: the run can resume.' },
          { titulo: 'Census', detalle: 'In the US, ZIP Code Tabulation Areas settle it directly.' },
          { titulo: 'OpenStreetMap', detalle: 'Elsewhere, reverse geocoding at a rate the service tolerates.' },
          { titulo: 'Voting', detalle: 'Near a boundary, neighboring points vote on the zone.' },
          { titulo: 'Output', detalle: 'A CSV with the code, the source and the confidence of each point.' },
        ],
      },
      nota: {
        es: 'Respetar el límite de peticiones no es cortesía: es la diferencia entre una herramienta que se puede volver a correr mañana y una dirección bloqueada.',
        en: 'Respecting the rate limit is not politeness: it is the difference between a tool you can run again tomorrow and a blocked IP address.',
      },
    },
  },
  {
    id: 'transcriptor',
    slug: { es: 'transcriptor-interpretes', en: 'live-transcription-for-interpreters' },
    anio: '2025',
    tipo: { es: 'Herramienta propia | Interpretación médica y legal', en: 'In-house tool | Medical and legal interpreting' },
    estado: { es: 'En desarrollo', en: 'In development' },
    tono: 'propio',
    titulo: {
      es: 'Transcripción en tiempo real para intérpretes',
      en: 'Real-time transcription for interpreters',
    },
    resumen: {
      es: 'Un apoyo local que pone en pantalla, en segundos, lo que se dice en la llamada: cifras, dosis y nombres que no se pueden perder.',
      en: 'A local assistant that puts what is said on the call on screen within seconds: the figures, doses and names that cannot be missed.',
    },
    rol: { es: 'Diseño y desarrollo', en: 'Design and development' },
    stack: ['Python', 'faster-whisper', 'NumPy', 'sounddevice', 'Voicemeeter'],
    cifras: [
      { valor: '0.5 s', etiqueta: { es: 'por bloque de audio', en: 'per audio block' } },
      { valor: '100 %', etiqueta: { es: 'local, sin nube', en: 'local, no cloud' } },
      { valor: '5,000+', etiqueta: { es: 'horas de interpretación detrás', en: 'interpreting hours behind it' } },
    ],
    flujo: {
      titulo: { es: 'Del audio a la pantalla', en: 'From audio to screen' },
      pasos: {
        es: [
          { titulo: 'Llamada', detalle: 'El audio entra a un cable virtual de Voicemeeter.' },
          { titulo: 'Captura', detalle: 'sounddevice lee bloques de medio segundo a 48 kHz.' },
          { titulo: 'Remuestreo', detalle: 'Interpolación lineal a 16 kHz con NumPy.' },
          { titulo: 'faster-whisper', detalle: 'Modelo cuantizado int8 en CPU, con filtro de voz.' },
          { titulo: 'Pantalla', detalle: 'Cada fragmento se imprime con su hora.' },
        ],
        en: [
          { titulo: 'Call', detalle: 'Audio goes into a Voicemeeter virtual cable.' },
          { titulo: 'Capture', detalle: 'sounddevice reads half-second blocks at 48 kHz.' },
          { titulo: 'Resampling', detalle: 'Linear interpolation down to 16 kHz with NumPy.' },
          { titulo: 'faster-whisper', detalle: 'int8-quantized model on CPU, with voice-activity detection.' },
          { titulo: 'Screen', detalle: 'Each fragment is printed with its timestamp.' },
        ],
      },
      nota: {
        es: 'Todo ocurre en la computadora del intérprete: el audio de la llamada nunca sale de la máquina.',
        en: 'Everything happens on the interpreter’s computer: the call audio never leaves the machine.',
      },
    },
  },
  {
    id: 'spc',
    slug: { es: 'control-estadistico-de-proceso', en: 'statistical-process-control' },
    anio: '2026',
    tipo: { es: 'Demostración técnica | Ingeniería de procesos', en: 'Technical demonstration | Process engineering' },
    estado: { es: 'Demostración', en: 'Demonstration' },
    tono: 'propio',
    titulo: {
      es: 'Control estadístico de una línea de llenado',
      en: 'Statistical process control of a filling line',
    },
    resumen: {
      es: 'No es un proyecto de cliente: es la herramienta con la que se decide si un proceso está bajo control, sobre datos simulados para poder descomponerlo a propósito.',
      en: 'Not a client project: it is the tool you use to decide whether a process is in statistical control, on synthetic data so it can be broken on purpose.',
    },
    rol: { es: 'Demostración de método', en: 'Method demonstration' },
    stack: {
      es: ['Carta X̄-R', 'Cp | Cpk', 'Reglas de Western Electric', 'Lean Six Sigma'],
      en: ['X̄-R chart', 'Cp | Cpk', 'Western Electric rules', 'Lean Six Sigma'],
    },
    cifras: [
      { valor: 'n = 5', etiqueta: { es: 'mediciones por subgrupo', en: 'measurements per subgroup' } },
      { valor: '±3σ', etiqueta: { es: 'límites de control', en: 'control limits' } },
      { valor: '30', etiqueta: { es: 'subgrupos en la carta', en: 'subgroups on the chart' } },
    ],
    flujo: {
      titulo: { es: 'Cómo se lee una carta de control', en: 'How a control chart is read' },
      pasos: {
        es: [
          { titulo: 'Subgrupos', detalle: 'Cinco piezas seguidas, tomadas a intervalos regulares.' },
          { titulo: 'Línea central', detalle: 'El promedio de promedios: lo que el proceso hace de costumbre.' },
          { titulo: 'Límites', detalle: 'A tres sigmas, calculados del propio proceso, no del deseo.' },
          { titulo: 'Reglas', detalle: 'Un punto fuera, o rachas y tendencias que no salen por azar.' },
          { titulo: 'Capacidad', detalle: 'Cp y Cpk comparan la voz del proceso contra la del cliente.' },
          { titulo: 'Decisión', detalle: 'Ajustar un proceso estable lo empeora: primero, distinguir la causa.' },
        ],
        en: [
          { titulo: 'Subgroups', detalle: 'Five consecutive units, sampled at regular intervals.' },
          { titulo: 'Center line', detalle: 'The grand mean: what the process does when left alone.' },
          { titulo: 'Limits', detalle: 'At three sigma, computed from the process itself, never from the specification.' },
          { titulo: 'Rules', detalle: 'A point beyond the limits, or runs and trends that chance does not explain.' },
          { titulo: 'Capability', detalle: 'Cp and Cpk weigh the voice of the process against the voice of the customer.' },
          { titulo: 'Decision', detalle: 'Tampering with a stable process only adds variation: identify the cause first.' },
        ],
      },
      nota: {
        es: 'La demo permite mover la media y abrir la variación para ver cuál de las dos detecta antes la carta, que es la pregunta que importa en piso.',
        en: 'The demo lets you shift the mean and widen the variation to see which of the two the chart catches first, which is the question that matters on the floor.',
      },
    },
    repo: 'https://github.com/LeFarfane/demos',
  },
];

export const proyectoPorId = (id: IdProyecto) => proyectos.find((p) => p.id === id)!;

export const stackDe = (p: Proyecto, lang: Idioma) => (Array.isArray(p.stack) ? p.stack : p.stack[lang]);
