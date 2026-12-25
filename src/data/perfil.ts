import type { Bilingue } from '../i18n/ui';

/**
 * Datos de la marca y de contacto. El sitio va a nombre de FarfanLab; el
 * fundador solo firma la trayectoria. Lo que quede en `null` no se muestra:
 * así el sitio nunca enseña un campo vacío o de relleno.
 */
export const perfil = {
  marca: 'FarfanLab',
  /** Sitio principal, al que regresan el encabezado, el contacto y el pie. */
  sitio: 'https://farfanlab.uk/',
  fundador: 'Eduardo Farfán',
  correo: 'eduardo@farfanlab.uk',
  github: 'https://github.com/LeFarfane',
  /** URL completa de tu perfil de LinkedIn. */
  linkedin: null as string | null,
  /** Ruta de un PDF dentro de /public (p. ej. '/cv-eduardo-farfan.pdf') para mostrar "Descargar CV". */
  cv: null as string | null,
  ubicacion: {
    es: 'San Juan del Río, Querétaro | trabajo remoto',
    en: 'San Juan del Río, Querétaro, Mexico | remote',
  } satisfies Bilingue,
  rol: {
    es: 'Ingeniería y análisis de datos, automatización, pipelines y desarrollo de software',
    en: 'Data engineering, analytics, automation, data pipelines and software development',
  } satisfies Bilingue,
};

/**
 * La trayectoria se cuenta por proyecto, no por puesto: cada bloque es algo
 * que se construyó y sigue —o siguió— funcionando. Si agregas uno, mantén el
 * orden de más reciente a más antiguo.
 */
export type Hito = {
  periodo: Bilingue;
  /** El proyecto sigue en marcha: en la línea de tiempo su carril llega hasta «hoy». */
  vigente?: boolean;
  proyecto: Bilingue;
  contexto: Bilingue;
  puntos: Bilingue<string[]>;
};

export const trayectoria: Hito[] = [
  {
    periodo: { es: 'Dic 2026 — actual', en: 'Dec 2026 — present' },
    vigente: true,
    proyecto: {
      es: 'Pipeline de servicio en campo: del aviso a la factura',
      en: 'Field service pipeline: from alert to invoice',
    },
    contexto: {
      es: 'Cliente | proveedor de seguridad de Grupo Walmart | en piloto',
      en: 'Client | security provider for Grupo Walmart | in pilot',
    },
    puntos: {
      es: [
        'Unimos en un solo recorrido lo que vivía en la central de monitoreo, el correo, el teléfono y la libreta del técnico: cada falla se vuelve ticket, visita, orden de trabajo, material descontado y factura en borrador, sin capturar nada dos veces.',
        'Elegimos piezas que ya existen (Zammad para los tickets, Zoho FSM para las órdenes, InvenTree para el inventario) y construimos lo que faltaba: el tablero de visitas, las reglas de alerta y el puente en Node-RED que las mantiene de acuerdo.',
        'Las reglas abren un ticket por tienda y falla, y anotan ahí lo que se repite. Los umbrales se calibraron repitiendo treinta días de historia antes de encenderlos.',
        'El puente consulta cada cita a un ritmo que depende de su estado, de cada seis horas a cada diez minutos, y guarda ese estado en el propio ticket: un reinicio no pierde nada ni descuenta el material dos veces.',
        'Corre en Docker Compose, con acceso por lista cerrada de personas, respaldo diario con copia en otra máquina y una prueba mensual que restaura esos respaldos en una base desechable.',
      ],
      en: [
        'We joined into a single path what used to live in the monitoring center, email, the phone and the technician’s notebook: each fault becomes a ticket, a visit, a work order, deducted parts and a draft invoice, without entering anything twice.',
        'We chose pieces that already exist (Zammad for tickets, Zoho FSM for work orders, InvenTree for inventory) and built what was missing: the visit board, the alert rules and the Node-RED bridge that keeps them in agreement.',
        'The rules open one ticket per store and fault, and log repeats on it. Thresholds were calibrated by replaying thirty days of history before switching them on.',
        'The bridge polls each appointment at a pace set by its status, from every six hours to every ten minutes, and stores that status on the ticket itself: a restart loses nothing and never deducts parts twice.',
        'It runs on Docker Compose, with access limited to a closed list of people, daily backups copied to another machine and a monthly test that restores those backups into a disposable database.',
      ],
    },
  },
  {
    periodo: { es: 'Oct 2026 — actual', en: 'Oct 2026 — present' },
    vigente: true,
    proyecto: {
      es: 'Cajal: captura y reporte de colposcopía',
      en: 'Cajal: colposcopy capture and reporting',
    },
    contexto: { es: 'Producto propio | en piloto', en: 'Our own product | in pilot' },
    puntos: {
      es: [
        'Construimos una aplicación de escritorio en Electron, React y TypeScript con la que el médico captura las imágenes del estudio, las guarda en el expediente y entrega el reporte en PDF.',
        'Definimos primero la frontera: Cajal documenta, no diagnostica. No analiza imágenes ni sugiere hallazgos, y esa decisión quedó escrita como ADR antes que las funciones.',
        'Cada imagen se guarda en PNG con una huella que delata cualquier cambio; las marcas, los contornos y la guía del reloj viven aparte, así que el original nunca se modifica.',
        'Los datos se quedan en la computadora del consultorio, en SQLite, con respaldos cifrados y una hoja de recuperación impresa por si se olvida la contraseña.',
        'El instalador no pide permisos de administrador y las versiones nuevas se instalan al cerrar el programa. Más de 1,800 pruebas automáticas y 14 decisiones documentadas sostienen cada cambio.',
      ],
      en: [
        'We built a desktop application in Electron, React and TypeScript with which the physician captures the exam’s images, files them in the patient’s record and hands over a PDF report.',
        'We set the boundary first: Cajal documents, it does not diagnose. It neither analyzes images nor suggests findings, and that decision was written as an ADR before the features were.',
        'Each image is stored as a PNG with a fingerprint that reveals any change; marks, outlines and the clock guide live separately, so the original is never modified.',
        'The data stays on the practice’s computer, in SQLite, with encrypted backups and a printed recovery sheet in case the password is forgotten.',
        'The installer needs no administrator rights and new versions install when the program closes. More than 1,800 automated tests and 14 documented decisions stand behind every change.',
      ],
    },
  },
  {
    periodo: { es: '2026 — actual', en: '2026 — present' },
    vigente: true,
    proyecto: {
      es: 'Plataforma de datos para una farmacia independiente',
      en: 'Data platform for an independent pharmacy',
    },
    contexto: { es: 'Cliente | en producción', en: 'Client | in production' },
    puntos: {
      es: [
        'Diseñamos y operamos la cadena completa, del punto de venta al tablero: el respaldo diario del sistema de caja se baja con rclone, se restaura cada noche en una réplica MySQL en contenedor y se lee siempre con un usuario de solo lectura. La caja en operación nunca se consulta.',
        'Modelamos el negocio en dbt: 19 modelos entre staging y marts, con hechos de venta y dimensiones de producto, categoría y tiempo, y más de 120 pruebas de datos que cuadran el detalle contra el encabezado del ticket al centavo.',
        'Levantamos tres tableros en Metabase —venta y utilidad, rotación y caducidades, comportamiento por categoría— conectados solo a la capa de marts y publicados detrás de Cloudflare Access.',
        'La cadena corre sola de lunes a viernes a las 20:30 con un timer de systemd y manda un latido a Uptime Kuma al terminar: si un día hábil no llega, la alerta cae en Discord.',
        'Siete decisiones quedaron escritas como ADR, empezando por la más importante: por qué se trabaja sobre el respaldo y no sobre la base viva.',
      ],
      en: [
        'We designed and operate the pipeline end to end, from the register to the dashboard: the point-of-sale daily backup is fetched with rclone, restored each night into a containerized MySQL replica and always read through a read-only account. The live register is never queried.',
        'We modeled the business in dbt: 19 models across staging and marts, with a sales fact table and product, category and date dimensions, plus more than 120 data tests that reconcile line items against the transaction header to the cent.',
        'We built three Metabase dashboards —revenue and gross margin, stock turnover and expiry, behavior by category— reading only from the marts layer and published behind Cloudflare Access.',
        'The pipeline runs unattended Monday through Friday at 20:30 on a systemd timer and sends a heartbeat to Uptime Kuma when it finishes: if a business day goes by without one, the alert lands in Discord.',
        'Seven decisions are documented as architecture decision records, starting with the one that mattered most: why the work runs against the backup and never against the live database.',
      ],
    },
  },
  {
    periodo: { es: '2026 — actual', en: '2026 — present' },
    vigente: true,
    proyecto: {
      es: 'Agenda de consultorios para un centro de especialidades',
      en: 'Scheduling system for a specialty medical center',
    },
    contexto: { es: 'Cliente | en uso diario, ~20 médicos', en: 'Client | in daily use, ~20 physicians' },
    puntos: {
      es: [
        'Arrancamos con un documento de alcance que dice tanto lo que el centro necesita como lo que no —sin expediente clínico, sin facturación, sin agendamiento en línea—, y ese criterio descartó más de una docena de herramientas comerciales antes de escribir la primera línea de código.',
        'Construimos el sistema completo en Next.js y TypeScript: un tablero del día en tabletas para recepción, con agenda, llegadas, cobros y lista de espera en una sola pantalla.',
        'El estado de cada cita se deriva con la misma función en el servidor y en el navegador, y son ocho: de futura y confirmada hasta atendida, no asistió o cancelada.',
        'En PostgreSQL, restricciones de exclusión hacen imposible empalmar a un médico o a un consultorio: el empalme lo rechaza la base de datos, no la interfaz.',
        'Los recordatorios salen por la WhatsApp Cloud API 48 horas hábiles antes, con botón para confirmar; los médicos ven su semana con un link firmado sin contraseña y una suscripción iCal a su propio calendario.',
        'Corre en Docker Compose sobre un equipo dentro de la clínica y se publica por Cloudflare Tunnel, sin puertos abiertos en el router, con pg_dump nocturno: 30 días en local y copia fuera del sitio.',
      ],
      en: [
        'We opened with a scope document stating what the center needs and what it does not —no medical records, no invoicing, no online self-booking— and those constraints eliminated more than a dozen off-the-shelf products before the first line of code.',
        'We built the entire system in Next.js and TypeScript: a day board on tablets for the front desk, with appointments, arrivals, payments and wait list on a single screen.',
        'Each appointment’s status is derived by the same function on the server and in the browser, and there are eight of them: from upcoming and confirmed through completed, no-show or canceled.',
        'In PostgreSQL, exclusion constraints make double-booking a physician or a room impossible: the overlap is rejected by the database, not by the application layer.',
        'Reminders go out through the WhatsApp Cloud API 48 business hours in advance, with one-tap confirmation; physicians see their week through a signed passwordless URL and an iCal subscription in their own calendar.',
        'It runs on Docker Compose on a machine inside the clinic and is published through Cloudflare Tunnel, with no inbound ports open on the router, and a nightly pg_dump: 30-day local retention plus an off-site copy.',
      ],
    },
  },
  {
    periodo: { es: 'Ago 2025 — jun 2026', en: 'Aug 2025 — Jun 2026' },
    proyecto: {
      es: 'Meta-análisis de miRNA-seq en enfermedad inflamatoria intestinal',
      en: 'miRNA-seq meta-analysis in inflammatory bowel disease',
    },
    contexto: {
      es: 'Investigación | Instituto de Biotecnología, UNAM | proyecto terminal',
      en: 'Research | Institute of Biotechnology, UNAM | capstone project',
    },
    puntos: {
      es: [
        'Eduardo Farfán, fundador de FarfanLab, dirigió un proyecto técnico de nueve etapas, de la 00 a la 08, con alcance, entregables y criterios de aceptación en cada una: ninguna etapa arranca sin que la anterior cuadre.',
        'El registro datasets.yaml es la fuente única de verdad: agregar un conjunto ahí lo hace aparecer solo en el reporte maestro y en el tablero, sin tocar el código.',
        'Se analizaron cinco conjuntos públicos de GEO y SRA: descarga con prefetch y fasterq-dump, control de calidad con FastQC, MultiQC y miRTrace usando el adaptador de cada kit, y cuantificación con miRge3.',
        'La expresión diferencial corre en DESeq2 con apeglm y VST en dos modelos, sobre una matriz de conteos filtrada a RPM ≥ 100; los blancos salen de multiMiR y se enriquecen con GO y KEGG.',
        'Se entrega como un informe HTML con Plotly y un tablero en Streamlit, con documentación bilingüe, dos entornos reproducibles y todo versionado en Git.',
      ],
      en: [
        'Eduardo Farfán, FarfanLab’s founder, led a nine-stage technical project, 00 through 08, with scope, deliverables and acceptance criteria defined for each: no stage starts until the previous one reconciles.',
        'The datasets.yaml registry is the single source of truth: adding a dataset there propagates on its own to the master report and the dashboard, with no code changes.',
        'Five public datasets from GEO and SRA were analyzed: retrieval with prefetch and fasterq-dump, quality control with FastQC, MultiQC and miRTrace against each kit’s adapter sequence, and quantification with miRge3.',
        'Differential expression runs in DESeq2 with apeglm shrinkage and VST across two models, over a count matrix filtered at RPM ≥ 100; target genes come from multiMiR and go through GO and KEGG enrichment analysis.',
        'It ships as a Plotly HTML report and a Streamlit dashboard, with bilingual documentation, two reproducible environments and the whole project versioned in Git.',
      ],
    },
  },
  {
    periodo: { es: '2025', en: '2025' },
    proyecto: {
      es: 'Código postal a partir de coordenadas',
      en: 'Postal codes from coordinates',
    },
    contexto: { es: 'Herramienta propia | Geodatos', en: 'In-house tool | Geospatial data' },
    puntos: {
      es: [
        'Escribimos una herramienta de línea de comandos en Python, sin una sola dependencia externa, que resuelve el código postal de miles de coordenadas a partir de dos fuentes públicas: las áreas ZCTA del censo en Estados Unidos y la geocodificación inversa de OpenStreetMap en el resto.',
        'El problema real no era preguntar, sino la frontera: un error de metros en la geocodificación cambia la respuesta. Los puntos vecinos votan dentro de un radio, y lo que no alcanza el umbral de acuerdo sale marcado como incierto en vez de salir inventado.',
        'Un ritmo de una petición por segundo, un caché de lo ya resuelto y la capacidad de reanudar el archivo: sin eso, procesar miles de coordenadas termina en una dirección bloqueada.',
      ],
      en: [
        'We wrote a Python command-line tool, without a single external dependency, that resolves the postal code of thousands of coordinates from two public sources: the Census Bureau’s ZIP Code Tabulation Areas in the United States and OpenStreetMap reverse geocoding everywhere else.',
        'The real problem was not the lookup but the boundary: a few meters of geocoding error change the answer. Neighboring points vote within a radius, and whatever falls short of the agreement threshold comes out flagged as uncertain rather than fabricated.',
        'A self-imposed rate limit of one request per second, a cache of what is already resolved and checkpointing to resume an interrupted run: without those, processing thousands of coordinates ends in a blocked IP address.',
      ],
    },
  },
  {
    periodo: { es: '2025 — en desarrollo', en: '2025 — in development' },
    vigente: true,
    proyecto: {
      es: 'Transcripción en tiempo real para intérpretes',
      en: 'Real-time transcription for interpreters',
    },
    contexto: {
      es: 'Herramienta propia | 5,000+ h de interpretación médica y legal',
      en: 'In-house tool | 5,000+ hours of medical and legal interpreting',
    },
    puntos: {
      es: [
        'Nació del trabajo del fundador como intérprete: más de 5,000 horas interpretando entre personal de salud, abogados y pacientes, donde lo que se pierde casi nunca es el vocabulario, son las cifras —una dosis, una fecha de nacimiento, un número de expediente dicho una sola vez.',
        'El audio de la llamada entra por un cable virtual de Voicemeeter y se captura en bloques de medio segundo a 48 kHz con sounddevice.',
        'Se remuestrea a 16 kHz con NumPy y se transcribe con faster-whisper, con el modelo cuantizado a int8 en CPU y filtro de voz, para que corra en la misma computadora donde se está interpretando.',
        'Todo ocurre local: el audio de la llamada nunca sale de la máquina, que es la única condición bajo la cual una herramienta así puede usarse en una consulta clínica.',
      ],
      en: [
        'It came out of the founder’s own interpreting practice: over 5,000 hours interpreting between providers, attorneys and patients, where what gets lost is almost never the terminology but the figures —a dose, a date of birth, a case number said once and never repeated.',
        'Call audio comes in through a Voicemeeter virtual cable and is captured in half-second blocks at 48 kHz with sounddevice.',
        'It is resampled to 16 kHz with NumPy and transcribed with faster-whisper, using an int8-quantized model on CPU with voice-activity detection, so it runs on the same machine the interpreting happens on.',
        'Everything stays local: the call audio never leaves the machine, which is the only condition under which a tool like this belongs in a clinical encounter.',
      ],
    },
  },
];

export const formacion = {
  titulo: {
    es: 'Ingeniería en Biotecnología — Universidad Abierta y a Distancia de México (UnADM), 2026',
    en: 'B.Eng. in Biotechnology — Universidad Abierta y a Distancia de México (UnADM), 2026',
  } satisfies Bilingue,
  certificaciones: {
    es: 'Intérprete certificado inglés–español (2018) | Certificación médico-legal (2024)',
    en: 'Certified English–Spanish interpreter (2018) | Medical-legal interpreting certification (2024)',
  } satisfies Bilingue,
  idiomas: {
    es: 'Español nativo | Inglés C2 (TOEFL ITP) | Japonés, rumbo al JLPT N3',
    en: 'Native Spanish | English C2 (TOEFL ITP) | Japanese, working toward JLPT N3',
  } satisfies Bilingue,
};

/**
 * `items` acepta una lista sola cuando son nombres propios de herramientas
 * —iguales en los dos idiomas— y una lista por idioma cuando son frases.
 */
export const habilidades: { grupo: Bilingue; items: string[] | Bilingue<string[]> }[] = [
  {
    grupo: { es: 'Datos', en: 'Data' },
    items: ['Python | pandas | NumPy', 'SQL', 'dbt', 'PostgreSQL', 'MySQL', 'R | tidyverse | DESeq2', 'Metabase', 'Streamlit', 'Plotly'],
  },
  {
    grupo: { es: 'Software e infraestructura', en: 'Software & infrastructure' },
    items: ['TypeScript', 'Next.js', 'Node.js', 'Docker Compose', 'Linux | systemd', 'Git', 'Cloudflare Tunnel', 'WhatsApp Cloud API'],
  },
  {
    grupo: { es: 'Ingeniería de procesos', en: 'Process engineering' },
    items: {
      es: ['Bioprocesos y escalamiento', 'Control de procesos (PID)', 'Balances de materia y energía', 'Lean Six Sigma | DMAIC'],
      en: ['Bioprocessing and scale-up', 'Process control (PID)', 'Mass and energy balances', 'Lean Six Sigma | DMAIC'],
    },
  },
  {
    grupo: { es: 'Gestión y comunicación', en: 'Management & communication' },
    items: {
      es: ['Planeación por fases', 'ADRs y documentación técnica', 'Gantt | RACI', 'Comunicación bilingüe ES | EN'],
      en: ['Phased planning', 'ADRs and technical documentation', 'Gantt | RACI', 'Bilingual communication ES | EN'],
    },
  },
];
