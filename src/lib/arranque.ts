/**
 * Lo que cada demo dice al arrancar: con qué semilla se generaron sus datos y
 * cuántos registros salieron. Nada se escribe a mano: las semillas vienen de
 * semillas.json (lo escribe scripts/generar-datos.mjs) y las cuentas, de los
 * mismos archivos que usa cada demo.
 */
import type { IdProyecto } from '../data/proyectos';
import type { Bilingue } from '../i18n/ui';
import semillas from '../data/demo/semillas.json';
import farmacia from '../data/demo/farmacia.json';
import agenda from '../data/demo/agenda.json';
import colposcopia from '../data/demo/colposcopia.json';
import servicio from '../data/demo/servicio.json';
import infra from '../data/demo/infra.json';
import mirna from '../data/demo/mirna.json';
import codigopostal from '../data/demo/codigopostal.json';
import transcripcion from '../data/demo/transcripcion.json';
import spc from '../data/demo/spc.json';

export type Arranque = {
  /** null: la demo no sortea nada, sigue un guion fijo. */
  semilla: number | null;
  cuenta: number;
  /** Qué se contó, para completar «N …». */
  registros: Bilingue;
};

export const arranques: Record<IdProyecto, Arranque> = {
  farmacia: {
    semilla: semillas.farmacia,
    cuenta: farmacia.periodos.anio.kpis.tickets,
    registros: { es: 'tickets generados', en: 'transactions generated' },
  },
  agenda: {
    semilla: semillas.agenda,
    cuenta: agenda.citas.length,
    registros: { es: 'citas generadas', en: 'appointments generated' },
  },
  colposcopia: {
    semilla: semillas.colposcopia,
    cuenta: colposcopia.tomas.length,
    registros: { es: 'tomas dibujadas', en: 'captures drawn' },
  },
  servicio: {
    semilla: semillas.servicio,
    cuenta: servicio.episodios.length,
    registros: { es: 'episodios de falla generados', en: 'fault episodes generated' },
  },
  infra: {
    semilla: semillas.infra,
    cuenta: infra.noches.length,
    registros: { es: 'noches generadas', en: 'nights generated' },
  },
  mirna: {
    semilla: semillas.mirna,
    cuenta: mirna.conjuntos.reduce((a, c) => a + c.puntos.length, 0),
    registros: { es: 'mediciones de miRNA generadas', en: 'miRNA measurements generated' },
  },
  codigopostal: {
    semilla: semillas.codigopostal,
    cuenta: codigopostal.puntos.length,
    registros: { es: 'coordenadas generadas', en: 'coordinates generated' },
  },
  transcriptor: {
    semilla: null,
    cuenta: transcripcion.dialogo.length,
    registros: { es: 'turnos de diálogo cargados', en: 'dialogue turns loaded' },
  },
  spc: {
    semilla: semillas.spc,
    cuenta: spc.subgrupos.length * spc.constantes.n,
    registros: { es: 'mediciones generadas', en: 'measurements generated' },
  },
};
