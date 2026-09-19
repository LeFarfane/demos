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
    es: 'Ingeniero en biotecnología · datos, procesos y software',
    en: 'Biotechnology engineer · data, processes & software',
  } satisfies Bilingue,
};

export type Experiencia = {
  periodo: Bilingue;
  rol: Bilingue;
  lugar: Bilingue;
  puntos: Bilingue<string[]>;
};

export const experiencia: Experiencia[] = [
  {
    periodo: { es: '2026 — actual', en: '2026 — present' },
    rol: { es: 'Proyectos independientes de datos y software', en: 'Independent data & software projects' },
    lugar: { es: 'Farfan Lab · Querétaro', en: 'Farfan Lab · Querétaro' },
    puntos: {
      es: [
        'Diseñé y opero la plataforma de datos de una farmacia independiente: réplica nocturna del punto de venta, modelo dimensional en dbt y tableros en Metabase.',
        'Construí y mantengo el sistema de agenda de un centro de especialidades con ~20 médicos: tablero de recepción, recordatorios por WhatsApp y respaldo automático.',
        'Ambos corren en un servidor Debian propio con Docker, systemd y Cloudflare Tunnel.',
      ],
      en: [
        'Designed and run the data platform of an independent pharmacy: nightly replica of the point of sale, a dimensional model in dbt and Metabase dashboards.',
        'Built and maintain the scheduling system of a specialty medical center with ~20 physicians: front-desk board, WhatsApp reminders and automatic backups.',
        'Both run on my own Debian server with Docker, systemd and Cloudflare Tunnel.',
      ],
    },
  },
  {
    periodo: { es: 'Ago 2025 — jun 2026', en: 'Aug 2025 — Jun 2026' },
    rol: { es: 'Becario de investigación', en: 'Research intern' },
    lugar: { es: 'Instituto de Biotecnología, UNAM', en: 'Institute of Biotechnology, UNAM' },
    puntos: {
      es: [
        'Lideré un proyecto técnico de 9 fases con alcance, entregables y criterios de aceptación por etapa, y un registro maestro como fuente única de verdad.',
        'Construí un pipeline reproducible de miRNA-seq —de GEO/SRA a un tablero en Streamlit— con documentación bilingüe y control de versiones en Git.',
      ],
      en: [
        'Led a 9-phase technical project with per-stage scope, deliverables and acceptance criteria, and a master registry as the single source of truth.',
        'Built a reproducible miRNA-seq pipeline —from GEO/SRA to a Streamlit dashboard— with bilingual documentation and Git version control.',
      ],
    },
  },
  {
    periodo: { es: 'Mar 2024 — actual', en: 'Mar 2024 — present' },
    rol: { es: 'Intérprete médico y legal inglés ↔ español', en: 'Medical & legal interpreter, English ↔ Spanish' },
    lugar: { es: 'Propio Language Services', en: 'Propio Language Services' },
    puntos: {
      es: [
        'Más de 5,000 horas interpretando en tiempo real entre personal médico, legal y pacientes, bajo protocolos estrictos.',
        'Satisfacción del cliente superior al 98 %. Desarrollé una herramienta local de transcripción en tiempo real como apoyo.',
      ],
      en: [
        'Over 5,000 hours interpreting in real time between medical staff, legal staff and patients under strict protocols.',
        'Client satisfaction above 98%. Built a local real-time transcription tool to support the work.',
      ],
    },
  },
  {
    periodo: { es: 'Ago 2022 — ene 2024', en: 'Aug 2022 — Jan 2024' },
    rol: { es: 'Asistente general', en: 'General assistant' },
    lugar: { es: 'Ferretería de tamaño mediano', en: 'Mid-sized hardware store' },
    puntos: {
      es: ['Concilié la facturación en los cierres de mes, coordiné el inventario de proveedores y di soporte de TI al negocio.'],
      en: ['Reconciled invoicing at month-end close, coordinated supplier inventory and handled the business’s IT support.'],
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
