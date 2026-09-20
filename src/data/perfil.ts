import type { Bilingue } from '../i18n/ui';

/**
 * Datos personales y de contacto. Lo que quede en `null` no se muestra:
 * así el sitio nunca enseña un campo vacío o de relleno.
 */
export const perfil = {
  nombre: 'Eduardo Farfán',
  correo: 'eduardo_bio12@outlook.com',
  github: 'https://github.com/LeFarfane',
  /** URL completa de tu perfil de LinkedIn. */
  linkedin: null as string | null,
  /** Ruta de un PDF dentro de /public (p. ej. '/cv-eduardo-farfan.pdf') para mostrar "Descargar CV". */
  cv: null as string | null,
  ubicacion: {
    es: 'San Juan del Río, Querétaro · trabajo remoto',
    en: 'San Juan del Río, Querétaro, Mexico · remote',
  } satisfies Bilingue,
  rol: {
    es: 'Ingeniero en biotecnología · ingeniería y análisis de datos, automatización, pipelines y desarrollo de software',
    en: 'Biotechnology engineer · data engineering and analytics, automation, pipelines and software development',
  } satisfies Bilingue,
};

/**
 * La trayectoria se cuenta por proyecto, no por puesto: cada bloque es algo
 * que se construyó y sigue —o siguió— funcionando. Si agregas uno, mantén el
 * orden de más reciente a más antiguo.
 */
export type Hito = {
  periodo: Bilingue;
  proyecto: Bilingue;
  contexto: Bilingue;
  puntos: Bilingue<string[]>;
};

export const trayectoria: Hito[] = [
  {
    periodo: { es: '2026 — actual', en: '2026 — present' },
    proyecto: {
      es: 'Plataforma de datos para una farmacia independiente',
      en: 'Data platform for an independent pharmacy',
    },
    contexto: { es: 'Cliente · en producción', en: 'Client · in production' },
    puntos: {
      es: [
        'Diseñé y opero la cadena completa, del punto de venta al tablero: el respaldo diario del sistema de caja se baja con rclone, se restaura cada noche en una réplica MySQL en contenedor y se lee siempre con un usuario de solo lectura. La caja en operación nunca se consulta.',
        'Modelé el negocio en dbt: 19 modelos entre staging y marts, con hechos de venta y dimensiones de producto, categoría y tiempo, y más de 120 pruebas de datos que cuadran el detalle contra el encabezado del ticket al centavo.',
        'Levanté tres tableros en Metabase —venta y utilidad, rotación y caducidades, comportamiento por categoría— conectados solo a la capa de marts y publicados detrás de Cloudflare Access.',
        'La cadena corre sola de lunes a viernes a las 20:30 con un timer de systemd y manda un latido a Uptime Kuma al terminar: si un día hábil no llega, la alerta cae en Discord.',
        'Siete decisiones quedaron escritas como ADR, empezando por la más importante: por qué se trabaja sobre el respaldo y no sobre la base viva.',
      ],
      en: [
        'Designed and run the whole chain, from the register to the dashboard: the point-of-sale daily backup is fetched with rclone, restored nightly into a containerized MySQL replica and always read through a read-only user. The live register is never queried.',
        'Modeled the business in dbt: 19 models across staging and marts, with sales facts and product, category and time dimensions, plus over 120 data tests that reconcile line items against the ticket header to the cent.',
        'Built three Metabase dashboards —sales and margin, turnover and expiry, behavior by category— reading only from the marts layer and published behind Cloudflare Access.',
        'The chain runs unattended Monday to Friday at 20:30 on a systemd timer and sends a heartbeat to Uptime Kuma when it finishes: if a weekday passes without one, the alert lands in Discord.',
        'Seven decisions are written up as ADRs, starting with the one that mattered most: why the work happens on the backup and not on the live database.',
      ],
    },
  },
  {
    periodo: { es: '2026 — actual', en: '2026 — present' },
    proyecto: {
      es: 'Agenda de consultorios para un centro de especialidades',
      en: 'Scheduling system for a specialty medical center',
    },
    contexto: { es: 'Cliente · en uso diario, ~20 médicos', en: 'Client · in daily use, ~20 physicians' },
    puntos: {
      es: [
        'Arranqué con un documento de alcance que dice tanto lo que el centro necesita como lo que no —sin expediente clínico, sin facturación, sin agendamiento en línea—, y ese criterio descartó más de una docena de herramientas comerciales antes de escribir la primera línea de código.',
        'Construí el sistema completo en Next.js y TypeScript: un tablero del día en tabletas para recepción, con agenda, llegadas, cobros y lista de espera en una sola pantalla.',
        'El estado de cada cita se deriva con la misma función en el servidor y en el navegador, y son ocho: de futura y confirmada hasta atendida, no asistió o cancelada.',
        'En PostgreSQL, restricciones de exclusión hacen imposible empalmar a un médico o a un consultorio: el empalme lo rechaza la base de datos, no la interfaz.',
        'Los recordatorios salen por la WhatsApp Cloud API 48 horas hábiles antes, con botón para confirmar; los médicos ven su semana con un link firmado sin contraseña y una suscripción iCal a su propio calendario.',
        'Corre en Docker Compose sobre un servidor propio y se publica por Cloudflare Tunnel, sin puertos abiertos en el router, con pg_dump nocturno: 30 días en local y copia fuera del sitio.',
      ],
      en: [
        'Started with a scope document stating what the center needs and what it does not —no medical records, no invoicing, no online self-booking— and that rule set ruled out more than a dozen commercial tools before the first line of code.',
        'Built the whole system in Next.js and TypeScript: the day’s board on tablets for the front desk, with bookings, arrivals, payments and wait list on a single screen.',
        'Each appointment’s state is derived by the same function on the server and in the browser, and there are eight: from upcoming and confirmed through seen, no-show or cancelled.',
        'In PostgreSQL, exclusion constraints make double-booking a physician or a room impossible: the overlap is rejected by the database, not by the interface.',
        'Reminders go out through the WhatsApp Cloud API 48 business hours ahead, with a one-tap confirm; physicians see their week through a signed, password-less link and an iCal subscription in their own calendar.',
        'It runs on Docker Compose on my own server and is published through Cloudflare Tunnel, with no open ports on the router, and a nightly pg_dump: 30 days kept locally plus an off-site copy.',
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
      es: 'Investigación · Instituto de Biotecnología, UNAM · proyecto terminal',
      en: 'Research · Institute of Biotechnology, UNAM · capstone project',
    },
    puntos: {
      es: [
        'Dirigí un proyecto técnico de nueve etapas, de la 00 a la 08, con alcance, entregables y criterios de aceptación en cada una: ninguna etapa arranca sin que la anterior cuadre.',
        'El registro datasets.yaml es la fuente única de verdad: agregar un conjunto ahí lo hace aparecer solo en el reporte maestro y en el tablero, sin tocar el código.',
        'Analicé cinco conjuntos públicos de GEO y SRA: descarga con prefetch y fasterq-dump, control de calidad con FastQC, MultiQC y miRTrace usando el adaptador de cada kit, y cuantificación con miRge3.',
        'La expresión diferencial corre en DESeq2 con apeglm y VST en dos modelos, sobre una matriz de conteos filtrada a RPM ≥ 100; los blancos salen de multiMiR y se enriquecen con GO y KEGG.',
        'Se entrega como un informe HTML con Plotly y un tablero en Streamlit, con documentación bilingüe, dos entornos reproducibles y todo versionado en Git.',
      ],
      en: [
        'Led a nine-stage technical project, 00 through 08, with scope, deliverables and acceptance criteria at each one: no stage starts until the previous one reconciles.',
        'The datasets.yaml registry is the single source of truth: adding a dataset there makes it appear on its own in the master report and the dashboard, with no code changes.',
        'Analyzed five public datasets from GEO and SRA: download with prefetch and fasterq-dump, quality control with FastQC, MultiQC and miRTrace using each kit’s adapter, and quantification with miRge3.',
        'Differential expression runs in DESeq2 with apeglm and VST across two models, over a count matrix filtered to RPM ≥ 100; targets come from multiMiR and are enriched with GO and KEGG.',
        'It ships as a Plotly HTML report and a Streamlit dashboard, with bilingual documentation, two reproducible environments and everything versioned in Git.',
      ],
    },
  },
  {
    periodo: { es: '2025', en: '2025' },
    proyecto: {
      es: 'Código postal a partir de coordenadas',
      en: 'Postal codes from coordinates',
    },
    contexto: { es: 'Herramienta propia · Geodatos', en: 'In-house tool · Geodata' },
    puntos: {
      es: [
        'Escribí una herramienta de línea de comandos en Python, sin una sola dependencia externa, que resuelve el código postal de miles de coordenadas a partir de dos fuentes públicas: las áreas ZCTA del censo en Estados Unidos y la geocodificación inversa de OpenStreetMap en el resto.',
        'El problema real no era preguntar, sino la frontera: un error de metros en la geocodificación cambia la respuesta. Los puntos vecinos votan dentro de un radio, y lo que no alcanza el umbral de acuerdo sale marcado como incierto en vez de salir inventado.',
        'Un ritmo de una petición por segundo, un caché de lo ya resuelto y la capacidad de reanudar el archivo: sin eso, procesar miles de coordenadas termina en una dirección bloqueada.',
      ],
      en: [
        'Wrote a Python command-line tool, without a single external dependency, that resolves the postal code of thousands of coordinates from two public sources: the census ZCTA areas in the United States and OpenStreetMap reverse geocoding everywhere else.',
        'The real problem was not asking but the boundary: an error of a few meters in the geocoding changes the answer. Neighboring points vote within a radius, and whatever misses the agreement threshold comes out flagged as uncertain rather than invented.',
        'One request per second, a cache of what is already resolved and the ability to resume a file: without that, processing thousands of coordinates ends in a blocked address.',
      ],
    },
  },
  {
    periodo: { es: '2025 — en desarrollo', en: '2025 — in development' },
    proyecto: {
      es: 'Transcripción en tiempo real para intérpretes',
      en: 'Real-time transcription for interpreters',
    },
    contexto: {
      es: 'Herramienta propia · 5,000+ h de interpretación médica y legal',
      en: 'In-house tool · 5,000+ h of medical and legal interpreting',
    },
    puntos: {
      es: [
        'Nació de mi propio trabajo: más de 5,000 horas interpretando entre personal de salud, abogados y pacientes, donde lo que se pierde casi nunca es el vocabulario, son las cifras —una dosis, una fecha de nacimiento, un número de expediente dicho una sola vez.',
        'El audio de la llamada entra por un cable virtual de Voicemeeter y se captura en bloques de medio segundo a 48 kHz con sounddevice.',
        'Se remuestrea a 16 kHz con NumPy y se transcribe con faster-whisper, con el modelo cuantizado a int8 en CPU y filtro de voz, para que corra en la misma computadora donde se está interpretando.',
        'Todo ocurre local: el audio de la llamada nunca sale de la máquina, que es la única condición bajo la cual una herramienta así puede usarse en una consulta clínica.',
      ],
      en: [
        'It came out of my own work: over 5,000 hours interpreting between medical staff, lawyers and patients, where what gets lost is almost never the vocabulary but the figures —a dose, a date of birth, a case number said once.',
        'Call audio comes in through a Voicemeeter virtual cable and is captured in half-second blocks at 48 kHz with sounddevice.',
        'It is resampled to 16 kHz with NumPy and transcribed with faster-whisper, using an int8-quantized model on CPU with voice filtering, so it runs on the same computer the interpreting happens on.',
        'Everything stays local: the call audio never leaves the machine, which is the only condition under which a tool like this can be used in a clinical visit.',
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
    es: 'Intérprete certificado inglés–español (2018) · Certificación médico-legal (2024)',
    en: 'Certified English–Spanish interpreter (2018) · Medical-legal certification (2024)',
  } satisfies Bilingue,
  idiomas: {
    es: 'Español nativo · Inglés C2 (TOEFL ITP) · Japonés, rumbo al JLPT N3',
    en: 'Native Spanish · English C2 (TOEFL ITP) · Japanese, working toward JLPT N3',
  } satisfies Bilingue,
};

export const habilidades: { grupo: Bilingue; items: string[] }[] = [
  {
    grupo: { es: 'Datos', en: 'Data' },
    items: ['Python · pandas · NumPy', 'SQL', 'dbt', 'PostgreSQL', 'MySQL', 'R · tidyverse · DESeq2', 'Metabase', 'Streamlit', 'Plotly'],
  },
  {
    grupo: { es: 'Software e infraestructura', en: 'Software & infrastructure' },
    items: ['TypeScript', 'Next.js', 'Node.js', 'Docker Compose', 'Linux · systemd', 'Git', 'Cloudflare Tunnel', 'WhatsApp Cloud API'],
  },
  {
    grupo: { es: 'Ingeniería de procesos', en: 'Process engineering' },
    items: ['Bioprocesos y escalamiento', 'Control de procesos (PID)', 'Balances de materia y energía', 'Lean Six Sigma · DMAIC'],
  },
  {
    grupo: { es: 'Gestión y comunicación', en: 'Management & communication' },
    items: ['Planeación por fases', 'ADRs y documentación técnica', 'Gantt · RACI', 'Comunicación bilingüe ES · EN'],
  },
];
