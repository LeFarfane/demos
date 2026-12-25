#!/usr/bin/env node
/**
 * Genera los datos simulados de todas las demos del portafolio.
 *
 *   npm run datos
 *
 * Cada demo tiene su propio flujo pseudoaleatorio con semilla fija, así que:
 *   - correrlo dos veces produce exactamente los mismos archivos, y
 *   - cambiar el generador de una demo no mueve los números de las demás.
 *
 * Nada de aquí proviene de clientes reales: catálogos, marcas, nombres,
 * teléfonos y cifras son inventados para que cada demo se vea y se comporte
 * como el sistema original sin exponer un solo dato de los negocios.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'src', 'data', 'demo');
const SEMILLA = 20260918;
// La semilla de cada demo. Se escriben también en semillas.json: el sitio las
// enseña en la secuencia de arranque de cada demo.
const SEMILLAS = {
  farmacia: SEMILLA + 1,
  agenda: SEMILLA + 2,
  mirna: SEMILLA + 3,
  codigopostal: SEMILLA + 401,
  infra: SEMILLA + 501,
  calidad: SEMILLA + 601,
  spc: SEMILLA + 701,
  colposcopia: SEMILLA + 801,
  servicio: SEMILLA + 901,
};

// =================================================================== azar

function crearAzar(semilla) {
  let a = semilla >>> 0;
  // mulberry32: pequeño, rápido y suficiente para datos de demostración.
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const az = {
    r,
    entre: (min, max) => min + (max - min) * r(),
    entero: (min, max) => Math.floor(min + (max - min + 1) * r()),
    elegir: (lista) => lista[Math.floor(r() * lista.length)],
    normal(media = 0, desv = 1) {
      let u = 0;
      while (u === 0) u = r();
      return media + desv * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
    },
    poisson(lambda) {
      if (lambda > 30) return Math.max(0, Math.round(az.normal(lambda, Math.sqrt(lambda))));
      const limite = Math.exp(-lambda);
      let k = 0;
      let p = 1;
      do {
        k++;
        p *= r();
      } while (p > limite);
      return k - 1;
    },
    barajar(lista) {
      const copia = lista.slice();
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    },
  };
  return az;
}

/** Muestreo ponderado en O(log n): recibe u ∈ [0, 1) y devuelve un índice. */
function muestreador(pesos) {
  const acumulado = new Float64Array(pesos.length);
  let suma = 0;
  pesos.forEach((p, i) => {
    suma += p;
    acumulado[i] = suma;
  });
  return (u) => {
    const x = u * suma;
    let lo = 0;
    let hi = acumulado.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (acumulado[m] < x) lo = m + 1;
      else hi = m;
    }
    return lo;
  };
}

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

// ================================================================= fechas

const aFecha = (iso) => new Date(`${iso}T12:00:00Z`);
const aIso = (d) => d.toISOString().slice(0, 10);
function sumarDias(fecha, n) {
  const d = aFecha(fecha);
  d.setUTCDate(d.getUTCDate() + n);
  return aIso(d);
}
const diasEntre = (desde, hasta) => Math.round((aFecha(hasta) - aFecha(desde)) / 86_400_000);
function* rango(desde, hasta) {
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) yield f;
}
/** 0 = lunes … 6 = domingo. */
const diaSemana = (fecha) => (aFecha(fecha).getUTCDay() + 6) % 7;

// ============================================================== farmacia
//
// Réplica del caso "plataforma de datos para una farmacia independiente":
// dos años de tickets de mostrador con estacionalidad respiratoria, efecto
// quincena y doble pico diario, más una foto de inventario con lotes por
// caducar. Todas las marcas y laboratorios son inventados.

const INICIO = '2024-09-01';
const CORTE = '2026-08-31';
const TOPE_COBERTURA = 540;

const CATEGORIAS = [
  { id: 'GEN', es: 'Genéricos', en: 'Generics', n: 220, margen: [0.5, 0.68], peso: 1.0 },
  { id: 'PAT', es: 'Patente', en: 'Brand-name', n: 80, margen: [0.2, 0.32], peso: 0.2 },
  { id: 'ANT', es: 'Antibióticos', en: 'Antibiotics', n: 70, margen: [0.34, 0.5], peso: 0.42 },
  { id: 'CUR', es: 'Material de curación', en: 'Medical supplies', n: 70, margen: [0.4, 0.58], peso: 0.3 },
  { id: 'VIT', es: 'Vitaminas y suplementos', en: 'Vitamins & supplements', n: 36, margen: [0.3, 0.45], peso: 0.22 },
  { id: 'DER', es: 'Dermocosmética', en: 'Skin care', n: 30, margen: [0.26, 0.38], peso: 0.14 },
  { id: 'BEB', es: 'Bebé', en: 'Baby care', n: 27, margen: [0.16, 0.28], peso: 0.18 },
  { id: 'HIG', es: 'Higiene personal', en: 'Personal care', n: 33, margen: [0.2, 0.32], peso: 0.26 },
  { id: 'ABA', es: 'Abarrotes y bebidas', en: 'Snacks & drinks', n: 36, margen: [0.14, 0.24], peso: 0.3 },
];

// forma 'tab' | 'cap' se vende en cajas de 10, 20 o 30; 'pza' es pieza única.
// Estacionalidad: 'resp' sube en temporada de frío, 'calor' en primavera.
const BASES = {
  GEN: [
    ['Paracetamol 500 mg', 'tab', 16, 'resp'],
    ['Ibuprofeno 400 mg', 'tab', 26],
    ['Naproxeno 250 mg', 'tab', 28],
    ['Diclofenaco 100 mg', 'tab', 30],
    ['Ketorolaco 10 mg', 'tab', 36],
    ['Metamizol 500 mg', 'tab', 24],
    ['Omeprazol 20 mg', 'cap', 38],
    ['Pantoprazol 40 mg', 'tab', 62],
    ['Loratadina 10 mg', 'tab', 28, 'resp'],
    ['Cetirizina 10 mg', 'tab', 32, 'resp'],
    ['Clorfenamina 4 mg', 'tab', 18, 'resp'],
    ['Bromhexina 8 mg', 'tab', 34, 'resp'],
    ['Ambroxol jarabe 30 mg/5 ml, 120 ml', 'pza', 48, 'resp'],
    ['Dextrometorfano jarabe, 120 ml', 'pza', 56, 'resp'],
    ['Butilhioscina 10 mg', 'tab', 40],
    ['Loperamida 2 mg', 'tab', 26],
    ['Metoclopramida 10 mg', 'tab', 26],
    ['Metformina 850 mg', 'tab', 42],
    ['Glibenclamida 5 mg', 'tab', 28],
    ['Losartán 50 mg', 'tab', 52],
    ['Enalapril 10 mg', 'tab', 32],
    ['Amlodipino 5 mg', 'tab', 46],
    ['Atorvastatina 20 mg', 'tab', 82],
    ['Levotiroxina 100 mcg', 'tab', 68],
    ['Prednisona 5 mg', 'tab', 28],
    ['Meloxicam 15 mg', 'tab', 38],
    ['Ciclobenzaprina 10 mg', 'tab', 52],
    ['Clonixinato de lisina 125 mg', 'tab', 44],
    ['Aciclovir 400 mg', 'tab', 58],
    ['Montelukast 10 mg', 'tab', 105, 'resp'],
    ['Tamsulosina 0.4 mg', 'cap', 140],
    ['Sildenafil 50 mg', 'tab', 85],
    ['Ácido fólico 5 mg', 'tab', 20],
    ['Sulfato ferroso 200 mg', 'tab', 24],
    ['Fluconazol 150 mg, 1 cápsula', 'pza', 34],
    ['Dexametasona 8 mg/2 ml, ampolleta', 'pza', 42],
    ['Complejo B inyectable, 3 ampolletas', 'pza', 58],
    ['Salbutamol inhalador 100 mcg', 'pza', 92, 'resp'],
    ['Suero oral 500 ml', 'pza', 17, 'calor'],
    ['Paracetamol infantil 120 mg/5 ml, 120 ml', 'pza', 32, 'resp'],
  ],
  // [marca inventada, sustancia, forma, precio, estacionalidad]
  PAT: [
    ['Dolvex', 'paracetamol 500 mg', 'tab', 62, 'resp'],
    ['Inflamid', 'ibuprofeno 600 mg', 'cap', 118],
    ['Naprovil', 'naproxeno 550 mg', 'tab', 145],
    ['Artrisol', 'diclofenaco 100 mg', 'tab', 160],
    ['Ketodol', 'ketorolaco 10 mg', 'tab', 120],
    ['Gastrazol', 'esomeprazol 40 mg', 'tab', 390],
    ['Pantozel', 'pantoprazol 40 mg', 'tab', 310],
    ['Alerfin', 'desloratadina 5 mg', 'tab', 230, 'resp'],
    ['Rinoclar', 'levocetirizina 5 mg', 'tab', 210, 'resp'],
    ['Tosiver', 'ambroxol jarabe, 120 ml', 'pza', 150, 'resp'],
    ['Espasdol', 'butilhioscina/metamizol', 'tab', 130],
    ['Glucavan', 'metformina 850 mg', 'tab', 180],
    ['Cardiovex', 'losartán 50 mg', 'tab', 420],
    ['Presivas', 'amlodipino 5 mg', 'tab', 380],
    ['Lipovant', 'rosuvastatina 10 mg', 'tab', 520],
    ['Tiroval', 'levotiroxina 100 mcg', 'tab', 260],
    ['Neurazin', 'pregabalina 75 mg', 'cap', 610],
    ['Coxidol', 'celecoxib 200 mg', 'cap', 480],
    ['Migrafen', 'sumatriptán 50 mg', 'tab', 350],
    ['Relaxil', 'ciclobenzaprina 10 mg', 'tab', 210],
    ['Uroflux', 'tamsulosina 0.4 mg', 'cap', 590],
    ['Vigoral', 'sildenafil 50 mg', 'tab', 460],
    ['Broncal', 'salbutamol inhalador', 'pza', 240, 'resp'],
    ['Asmaclar', 'montelukast 10 mg', 'tab', 520, 'resp'],
    ['Vertinol', 'betahistina 16 mg', 'tab', 330],
    ['Colitrán', 'trimebutina 200 mg', 'tab', 280],
    ['Gripaxin', 'paracetamol/fenilefrina/clorfenamina', 'tab', 115, 'resp'],
    ['Venatón', 'diosmina/hesperidina 450/50 mg', 'tab', 350],
  ],
  ANT: [
    ['Amoxicilina 500 mg', 'cap', 52, 'resp'],
    ['Amoxicilina/ácido clavulánico 875/125 mg', 'tab', 135, 'resp'],
    ['Amoxicilina suspensión 250 mg/5 ml, 75 ml', 'pza', 58, 'resp'],
    ['Azitromicina 500 mg, 3 tabletas', 'pza', 88, 'resp'],
    ['Claritromicina 500 mg', 'tab', 145, 'resp'],
    ['Cefalexina 500 mg', 'cap', 66, 'resp'],
    ['Ciprofloxacino 500 mg', 'tab', 58],
    ['Levofloxacino 500 mg', 'tab', 125, 'resp'],
    ['Clindamicina 300 mg', 'cap', 105],
    ['Trimetoprima/sulfametoxazol 160/800 mg', 'tab', 42],
    ['Nitrofurantoína 100 mg', 'cap', 82],
    ['Doxiciclina 100 mg', 'cap', 72],
    ['Ceftriaxona 1 g, ampolleta', 'pza', 88, 'resp'],
    ['Metronidazol 500 mg', 'tab', 38],
  ],
  CUR: [
    ['Gasa estéril 10 × 10 cm, 10 piezas', 'pza', 22],
    ['Venda elástica 10 cm', 'pza', 26],
    ['Venda elástica 15 cm', 'pza', 34],
    ['Jeringa desechable 5 ml', 'pza', 6],
    ['Jeringa desechable 10 ml', 'pza', 8],
    ['Guantes de nitrilo, caja de 100', 'pza', 230],
    ['Cubrebocas tricapa, caja de 50', 'pza', 85, 'resp'],
    ['Alcohol etílico 70 %, 500 ml', 'pza', 42],
    ['Agua oxigenada, 250 ml', 'pza', 24],
    ['Yodopovidona solución, 120 ml', 'pza', 52],
    ['Cinta microporosa 2.5 cm', 'pza', 28],
    ['Algodón, 100 g', 'pza', 30],
    ['Apósitos adhesivos, 20 piezas', 'pza', 34],
    ['Sonda Foley 16 Fr', 'pza', 62],
    ['Equipo de venoclisis', 'pza', 38],
    ['Catéter intravenoso 22G', 'pza', 18],
    ['Solución salina 0.9 %, 500 ml', 'pza', 44],
    ['Termómetro digital', 'pza', 115],
    ['Tiras reactivas para glucosa, 50 piezas', 'pza', 360],
    ['Lancetas, 100 piezas', 'pza', 140],
    ['Baumanómetro digital de brazo', 'pza', 620],
    ['Férula de muñeca', 'pza', 310],
    ['Abatelenguas, 25 piezas', 'pza', 18],
    ['Bolsa para agua caliente', 'pza', 145, 'resp'],
  ],
  VIT: [
    ['Vitamina C 1 g efervescente, 10 tabletas', 'pza', 68, 'resp'],
    ['Complejo B, 30 tabletas', 'pza', 95],
    ['Omega 3, 60 cápsulas', 'pza', 240],
    ['Calcio + vitamina D, 60 tabletas', 'pza', 210],
    ['Multivitamínico, 30 tabletas', 'pza', 185],
    ['Zinc 50 mg, 30 tabletas', 'pza', 120, 'resp'],
    ['Magnesio 400 mg, 60 cápsulas', 'pza', 230],
    ['Colágeno hidrolizado, 300 g', 'pza', 390],
    ['Biotina, 60 cápsulas', 'pza', 260],
    ['Hierro + ácido fólico, 30 tabletas', 'pza', 110],
    ['Vitamina D3 2,000 UI, 60 cápsulas', 'pza', 220],
    ['Probiótico, 10 sobres', 'pza', 180],
  ],
  DER: [
    ['Protector solar FPS 50, 100 ml', 'pza', 340, 'calor'],
    ['Protector solar facial FPS 50, 50 ml', 'pza', 420, 'calor'],
    ['Crema hidratante corporal, 400 ml', 'pza', 210],
    ['Gel limpiador facial, 200 ml', 'pza', 260],
    ['Crema de urea 10 %, 120 g', 'pza', 180],
    ['Sérum de ácido hialurónico, 30 ml', 'pza', 480],
    ['Shampoo anticaspa, 300 ml', 'pza', 190],
    ['Crema para manos, 75 ml', 'pza', 95],
    ['Bálsamo labial FPS 15', 'pza', 65, 'calor'],
    ['Repelente de insectos, 120 ml', 'pza', 150, 'calor'],
  ],
  BEB: [
    ['Pañales etapa 3, 40 piezas', 'pza', 245],
    ['Pañales etapa 4, 36 piezas', 'pza', 255],
    ['Toallitas húmedas, 80 piezas', 'pza', 58],
    ['Fórmula infantil etapa 1, 800 g', 'pza', 410],
    ['Crema para rozaduras, 60 g', 'pza', 85],
    ['Suero oral pediátrico, 500 ml', 'pza', 28, 'calor'],
    ['Biberón 250 ml', 'pza', 120],
    ['Shampoo para bebé, 400 ml', 'pza', 95],
    ['Talco para bebé, 200 g', 'pza', 60],
  ],
  HIG: [
    ['Pasta dental, 100 ml', 'pza', 38],
    ['Cepillo dental', 'pza', 32],
    ['Enjuague bucal, 500 ml', 'pza', 95],
    ['Desodorante en barra', 'pza', 68, 'calor'],
    ['Jabón antibacterial, 3 piezas', 'pza', 55],
    ['Gel antibacterial, 500 ml', 'pza', 75, 'resp'],
    ['Toallas femeninas, 10 piezas', 'pza', 42],
    ['Rastrillo desechable, 3 piezas', 'pza', 48],
    ['Shampoo, 400 ml', 'pza', 72],
    ['Hilo dental, 50 m', 'pza', 45],
    ['Pañuelos desechables, 90 piezas', 'pza', 34, 'resp'],
  ],
  ABA: [
    ['Agua natural, 1 L', 'pza', 14, 'calor'],
    ['Agua natural, 600 ml', 'pza', 11, 'calor'],
    ['Bebida hidratante, 600 ml', 'pza', 24, 'calor'],
    ['Refresco de cola, 600 ml', 'pza', 20, 'calor'],
    ['Té helado, 500 ml', 'pza', 22, 'calor'],
    ['Galletas de avena, 6 piezas', 'pza', 26],
    ['Papas fritas, 45 g', 'pza', 19],
    ['Barra de chocolate, 40 g', 'pza', 22],
    ['Chicles de menta, 10 piezas', 'pza', 15],
    ['Café frío, 280 ml', 'pza', 32],
    ['Cacahuates japoneses, 100 g', 'pza', 24],
    ['Paleta de caramelo', 'pza', 6],
  ],
};

// El catálogo también viaja en inglés: la demo se lee en los dos idiomas y una
// tabla mitad en español se ve a medias. Las marcas inventadas no se traducen.
const NOMBRES_EN = {
  // genéricos
  'Paracetamol 500 mg': 'Acetaminophen 500 mg',
  'Ibuprofeno 400 mg': 'Ibuprofen 400 mg',
  'Naproxeno 250 mg': 'Naproxen 250 mg',
  'Diclofenaco 100 mg': 'Diclofenac 100 mg',
  'Ketorolaco 10 mg': 'Ketorolac 10 mg',
  'Metamizol 500 mg': 'Metamizole 500 mg',
  'Omeprazol 20 mg': 'Omeprazole 20 mg',
  'Pantoprazol 40 mg': 'Pantoprazole 40 mg',
  'Loratadina 10 mg': 'Loratadine 10 mg',
  'Cetirizina 10 mg': 'Cetirizine 10 mg',
  'Clorfenamina 4 mg': 'Chlorphenamine 4 mg',
  'Bromhexina 8 mg': 'Bromhexine 8 mg',
  'Ambroxol jarabe 30 mg/5 ml, 120 ml': 'Ambroxol syrup 30 mg/5 ml, 120 ml',
  'Dextrometorfano jarabe, 120 ml': 'Dextromethorphan syrup, 120 ml',
  'Butilhioscina 10 mg': 'Hyoscine butylbromide 10 mg',
  'Loperamida 2 mg': 'Loperamide 2 mg',
  'Metoclopramida 10 mg': 'Metoclopramide 10 mg',
  'Metformina 850 mg': 'Metformin 850 mg',
  'Glibenclamida 5 mg': 'Glibenclamide 5 mg',
  'Losartán 50 mg': 'Losartan 50 mg',
  'Enalapril 10 mg': 'Enalapril 10 mg',
  'Amlodipino 5 mg': 'Amlodipine 5 mg',
  'Atorvastatina 20 mg': 'Atorvastatin 20 mg',
  'Levotiroxina 100 mcg': 'Levothyroxine 100 mcg',
  'Prednisona 5 mg': 'Prednisone 5 mg',
  'Meloxicam 15 mg': 'Meloxicam 15 mg',
  'Ciclobenzaprina 10 mg': 'Cyclobenzaprine 10 mg',
  'Clonixinato de lisina 125 mg': 'Lysine clonixinate 125 mg',
  'Aciclovir 400 mg': 'Aciclovir 400 mg',
  'Montelukast 10 mg': 'Montelukast 10 mg',
  'Tamsulosina 0.4 mg': 'Tamsulosin 0.4 mg',
  'Sildenafil 50 mg': 'Sildenafil 50 mg',
  'Ácido fólico 5 mg': 'Folic acid 5 mg',
  'Sulfato ferroso 200 mg': 'Ferrous sulfate 200 mg',
  'Fluconazol 150 mg, 1 cápsula': 'Fluconazole 150 mg, 1 capsule',
  'Dexametasona 8 mg/2 ml, ampolleta': 'Dexamethasone 8 mg/2 ml, ampoule',
  'Complejo B inyectable, 3 ampolletas': 'B-complex injection, 3 ampoules',
  'Salbutamol inhalador 100 mcg': 'Salbutamol inhaler 100 mcg',
  'Suero oral 500 ml': 'Oral rehydration solution, 500 ml',
  'Paracetamol infantil 120 mg/5 ml, 120 ml': "Children's acetaminophen 120 mg/5 ml, 120 ml",
  // sustancias de las marcas de patente
  'paracetamol 500 mg': 'acetaminophen 500 mg',
  'ibuprofeno 600 mg': 'ibuprofen 600 mg',
  'naproxeno 550 mg': 'naproxen 550 mg',
  'diclofenaco 100 mg': 'diclofenac 100 mg',
  'ketorolaco 10 mg': 'ketorolac 10 mg',
  'esomeprazol 40 mg': 'esomeprazole 40 mg',
  'pantoprazol 40 mg': 'pantoprazole 40 mg',
  'desloratadina 5 mg': 'desloratadine 5 mg',
  'levocetirizina 5 mg': 'levocetirizine 5 mg',
  'ambroxol jarabe, 120 ml': 'ambroxol syrup, 120 ml',
  'butilhioscina/metamizol': 'hyoscine butylbromide/metamizole',
  'metformina 850 mg': 'metformin 850 mg',
  'losartán 50 mg': 'losartan 50 mg',
  'amlodipino 5 mg': 'amlodipine 5 mg',
  'rosuvastatina 10 mg': 'rosuvastatin 10 mg',
  'levotiroxina 100 mcg': 'levothyroxine 100 mcg',
  'pregabalina 75 mg': 'pregabalin 75 mg',
  'celecoxib 200 mg': 'celecoxib 200 mg',
  'sumatriptán 50 mg': 'sumatriptan 50 mg',
  'ciclobenzaprina 10 mg': 'cyclobenzaprine 10 mg',
  'tamsulosina 0.4 mg': 'tamsulosin 0.4 mg',
  'sildenafil 50 mg': 'sildenafil 50 mg',
  'salbutamol inhalador': 'salbutamol inhaler',
  'montelukast 10 mg': 'montelukast 10 mg',
  'betahistina 16 mg': 'betahistine 16 mg',
  'trimebutina 200 mg': 'trimebutine 200 mg',
  'paracetamol/fenilefrina/clorfenamina': 'acetaminophen/phenylephrine/chlorphenamine',
  'diosmina/hesperidina 450/50 mg': 'diosmin/hesperidin 450/50 mg',
  // antibióticos
  'Amoxicilina 500 mg': 'Amoxicillin 500 mg',
  'Amoxicilina/ácido clavulánico 875/125 mg': 'Amoxicillin/clavulanic acid 875/125 mg',
  'Amoxicilina suspensión 250 mg/5 ml, 75 ml': 'Amoxicillin suspension 250 mg/5 ml, 75 ml',
  'Azitromicina 500 mg, 3 tabletas': 'Azithromycin 500 mg, 3 tablets',
  'Claritromicina 500 mg': 'Clarithromycin 500 mg',
  'Cefalexina 500 mg': 'Cephalexin 500 mg',
  'Ciprofloxacino 500 mg': 'Ciprofloxacin 500 mg',
  'Levofloxacino 500 mg': 'Levofloxacin 500 mg',
  'Clindamicina 300 mg': 'Clindamycin 300 mg',
  'Trimetoprima/sulfametoxazol 160/800 mg': 'Trimethoprim/sulfamethoxazole 160/800 mg',
  'Nitrofurantoína 100 mg': 'Nitrofurantoin 100 mg',
  'Doxiciclina 100 mg': 'Doxycycline 100 mg',
  'Ceftriaxona 1 g, ampolleta': 'Ceftriaxone 1 g, ampoule',
  'Metronidazol 500 mg': 'Metronidazole 500 mg',
  // material de curación
  'Gasa estéril 10 × 10 cm, 10 piezas': 'Sterile gauze 10 × 10 cm, 10 units',
  'Venda elástica 10 cm': 'Elastic bandage 10 cm',
  'Venda elástica 15 cm': 'Elastic bandage 15 cm',
  'Jeringa desechable 5 ml': 'Disposable syringe 5 ml',
  'Jeringa desechable 10 ml': 'Disposable syringe 10 ml',
  'Guantes de nitrilo, caja de 100': 'Nitrile gloves, box of 100',
  'Cubrebocas tricapa, caja de 50': 'Three-ply face masks, box of 50',
  'Alcohol etílico 70 %, 500 ml': 'Ethyl alcohol 70 %, 500 ml',
  'Agua oxigenada, 250 ml': 'Hydrogen peroxide, 250 ml',
  'Yodopovidona solución, 120 ml': 'Povidone-iodine solution, 120 ml',
  'Cinta microporosa 2.5 cm': 'Micropore tape 2.5 cm',
  'Algodón, 100 g': 'Cotton wool, 100 g',
  'Apósitos adhesivos, 20 piezas': 'Adhesive bandages, 20 units',
  'Sonda Foley 16 Fr': 'Foley catheter 16 Fr',
  'Equipo de venoclisis': 'IV administration set',
  'Catéter intravenoso 22G': 'Intravenous catheter 22G',
  'Solución salina 0.9 %, 500 ml': 'Saline solution 0.9 %, 500 ml',
  'Termómetro digital': 'Digital thermometer',
  'Tiras reactivas para glucosa, 50 piezas': 'Glucose test strips, 50 units',
  'Lancetas, 100 piezas': 'Lancets, 100 units',
  'Baumanómetro digital de brazo': 'Digital upper-arm blood pressure monitor',
  'Férula de muñeca': 'Wrist splint',
  'Abatelenguas, 25 piezas': 'Tongue depressors, 25 units',
  'Bolsa para agua caliente': 'Hot water bottle',
  // vitaminas y suplementos
  'Vitamina C 1 g efervescente, 10 tabletas': 'Vitamin C 1 g effervescent, 10 tablets',
  'Complejo B, 30 tabletas': 'B-complex, 30 tablets',
  'Omega 3, 60 cápsulas': 'Omega 3, 60 capsules',
  'Calcio + vitamina D, 60 tabletas': 'Calcium + vitamin D, 60 tablets',
  'Multivitamínico, 30 tabletas': 'Multivitamin, 30 tablets',
  'Zinc 50 mg, 30 tabletas': 'Zinc 50 mg, 30 tablets',
  'Magnesio 400 mg, 60 cápsulas': 'Magnesium 400 mg, 60 capsules',
  'Colágeno hidrolizado, 300 g': 'Hydrolyzed collagen, 300 g',
  'Biotina, 60 cápsulas': 'Biotin, 60 capsules',
  'Hierro + ácido fólico, 30 tabletas': 'Iron + folic acid, 30 tablets',
  'Vitamina D3 2,000 UI, 60 cápsulas': 'Vitamin D3 2,000 IU, 60 capsules',
  'Probiótico, 10 sobres': 'Probiotic, 10 sachets',
  // dermocosmética
  'Protector solar FPS 50, 100 ml': 'Sunscreen SPF 50, 100 ml',
  'Protector solar facial FPS 50, 50 ml': 'Facial sunscreen SPF 50, 50 ml',
  'Crema hidratante corporal, 400 ml': 'Body moisturizer, 400 ml',
  'Gel limpiador facial, 200 ml': 'Facial cleansing gel, 200 ml',
  'Crema de urea 10 %, 120 g': 'Urea cream 10 %, 120 g',
  'Sérum de ácido hialurónico, 30 ml': 'Hyaluronic acid serum, 30 ml',
  'Shampoo anticaspa, 300 ml': 'Anti-dandruff shampoo, 300 ml',
  'Crema para manos, 75 ml': 'Hand cream, 75 ml',
  'Bálsamo labial FPS 15': 'Lip balm SPF 15',
  'Repelente de insectos, 120 ml': 'Insect repellent, 120 ml',
  // bebé
  'Pañales etapa 3, 40 piezas': 'Diapers size 3, 40 units',
  'Pañales etapa 4, 36 piezas': 'Diapers size 4, 36 units',
  'Toallitas húmedas, 80 piezas': 'Baby wipes, 80 units',
  'Fórmula infantil etapa 1, 800 g': 'Infant formula stage 1, 800 g',
  'Crema para rozaduras, 60 g': 'Diaper rash cream, 60 g',
  'Suero oral pediátrico, 500 ml': 'Pediatric oral rehydration solution, 500 ml',
  'Biberón 250 ml': 'Baby bottle 250 ml',
  'Shampoo para bebé, 400 ml': 'Baby shampoo, 400 ml',
  'Talco para bebé, 200 g': 'Baby powder, 200 g',
  // higiene personal
  'Pasta dental, 100 ml': 'Toothpaste, 100 ml',
  'Cepillo dental': 'Toothbrush',
  'Enjuague bucal, 500 ml': 'Mouthwash, 500 ml',
  'Desodorante en barra': 'Stick deodorant',
  'Jabón antibacterial, 3 piezas': 'Antibacterial soap, 3 bars',
  'Gel antibacterial, 500 ml': 'Hand sanitizer gel, 500 ml',
  'Toallas femeninas, 10 piezas': 'Sanitary pads, 10 units',
  'Rastrillo desechable, 3 piezas': 'Disposable razors, 3 units',
  'Shampoo, 400 ml': 'Shampoo, 400 ml',
  'Hilo dental, 50 m': 'Dental floss, 50 m',
  'Pañuelos desechables, 90 piezas': 'Facial tissues, 90 units',
  // abarrotes y bebidas
  'Agua natural, 1 L': 'Bottled water, 1 L',
  'Agua natural, 600 ml': 'Bottled water, 600 ml',
  'Bebida hidratante, 600 ml': 'Sports drink, 600 ml',
  'Refresco de cola, 600 ml': 'Cola soda, 600 ml',
  'Té helado, 500 ml': 'Iced tea, 500 ml',
  'Galletas de avena, 6 piezas': 'Oat cookies, 6 units',
  'Papas fritas, 45 g': 'Potato chips, 45 g',
  'Barra de chocolate, 40 g': 'Chocolate bar, 40 g',
  'Chicles de menta, 10 piezas': 'Mint gum, 10 pieces',
  'Café frío, 280 ml': 'Iced coffee, 280 ml',
  'Cacahuates japoneses, 100 g': 'Japanese peanuts, 100 g',
  'Paleta de caramelo': 'Hard candy lollipop',
};

const UNIDAD_EN = { tabletas: 'tablets', 'cápsulas': 'capsules' };
const enNombre = (es) => NOMBRES_EN[es] ?? es;

// Laboratorios y marcas inventados.
const MARCAS = {
  GEN: ['Colibrí', 'Mezquite', 'Nopal', 'Ámbar', 'Quimia'],
  ANT: ['Colibrí', 'Mezquite', 'Quimia', 'Orión'],
  CUR: ['Curasol', 'Médica Norte', 'Protekt'],
  VIT: ['Raíz', 'Semilla', 'Cenit'],
  DER: ['Dermalia', 'Pielsana', 'Aguaclara'],
  BEB: ['Arrullo', 'Nido', 'Cunita'],
  HIG: ['Frescor', 'Brisa Clara', 'Lavanda Real'],
  ABA: ['Manantial Azul', 'Crujis', 'Tentempié'],
};

const EMPAQUES = [
  [10, 1],
  [20, 1.75],
  [30, 2.4],
];

const ESTACIONAL = {
  //      ene   feb   mar   abr   may   jun   jul   ago   sep   oct   nov   dic
  resp: [1.45, 1.3, 1.05, 0.88, 0.78, 0.78, 0.85, 0.9, 0.95, 1.05, 1.25, 1.5],
  calor: [0.75, 0.82, 1.0, 1.3, 1.45, 1.3, 1.05, 1.0, 0.95, 0.88, 0.78, 0.75],
};

const BASE_DIA = [40, 38, 39, 40, 43, 47, 24]; // lunes … domingo
const FACTOR_MES = [1.12, 1.06, 1.0, 0.97, 0.97, 0.95, 0.94, 0.96, 0.98, 1.0, 1.05, 1.1];
const QUINCENA = new Set([1, 14, 15, 16, 29, 30, 31]);
const FESTIVOS = { '01-01': 0.3, '09-16': 0.6, '11-02': 0.85, '12-12': 0.85, '12-24': 0.7, '12-25': 0.3, '12-31': 0.7 };

// Doble pico con valle de comida; el domingo se abre medio día.
const HORAS = {
  semana: { 8: 0.35, 9: 0.7, 10: 0.95, 11: 1.25, 12: 1.3, 13: 1.15, 14: 0.85, 15: 0.72, 16: 1.0, 17: 1.35, 18: 1.4, 19: 1.15, 20: 0.7 },
  sabado: { 8: 0.3, 9: 0.8, 10: 1.2, 11: 1.45, 12: 1.45, 13: 1.2, 14: 0.9, 15: 0.75, 16: 0.85, 17: 1.0, 18: 0.95, 19: 0.8, 20: 0.5 },
  domingo: { 9: 0.8, 10: 1.15, 11: 1.35, 12: 1.3, 13: 1.05, 14: 0.75 },
};
const HORAS_TABLERO = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const PERIODOS = {
  mes: {
    desde: '2026-08-01', hasta: '2026-08-31', previo: ['2026-07-01', '2026-07-31'], gran: 'dia',
    es: 'Agosto 2026', en: 'August 2026', previoEs: 'julio 2026', previoEn: 'July 2026',
  },
  trimestre: {
    desde: '2026-06-01', hasta: '2026-08-31', previo: ['2026-03-01', '2026-05-31'], gran: 'dia',
    es: 'Jun – ago 2026', en: 'Jun – Aug 2026', previoEs: 'mar – may 2026', previoEn: 'Mar – May 2026',
  },
  anio: {
    desde: '2025-09-01', hasta: '2026-08-31', previo: ['2024-09-01', '2025-08-31'], gran: 'semana',
    es: 'Sep 2025 – ago 2026', en: 'Sep 2025 – Aug 2026', previoEs: 'los 12 meses anteriores', previoEn: 'the prior 12 months',
  },
};

const ACCIONES = {
  critico: { es: 'Devolver al proveedor o liquidar', en: 'Return to supplier or clear out' },
  alto: { es: 'Exhibir al frente y ofrecer en mostrador', en: 'Move to the front and suggest at the counter' },
  vigilar: { es: 'No resurtir hasta que baje la existencia', en: 'Hold reorders until stock drops' },
};

const redondearPrecio = (p) => (p < 50 ? Math.round(p * 2) / 2 : Math.round(p / 5) * 5);

function construirCatalogo(az) {
  const productos = [];
  for (const cat of CATEGORIAS) {
    const combos = [];
    for (const base of BASES[cat.id]) {
      const esPatente = cat.id === 'PAT';
      const [nombre, forma, precio, est] = esPatente ? [`${base[0]} (${base[1]})`, base[2], base[3], base[4]] : base;
      const nombreEn = esPatente ? `${base[0]} (${enNombre(base[1])})` : enNombre(base[0]);
      const marcas = MARCAS[cat.id] ?? [null];
      const empaques = forma === 'pza' ? [[null, 1]] : EMPAQUES;
      for (const marca of marcas) {
        for (const [n, mult] of empaques) {
          combos.push({ nombre, nombreEn, forma, precio: precio * mult, est: est ?? null, marca, n });
        }
      }
    }
    const elegidos = az.barajar(combos).slice(0, cat.n);
    // Popularidad log-normal: unos cuantos productos concentran la venta.
    const pesos = elegidos.map(() => Math.exp(az.normal(0, 1.1)));
    const suma = pesos.reduce((a, b) => a + b, 0);
    elegidos.forEach((c, i) => {
      const precio = redondearPrecio(c.precio * az.entre(0.85, 1.18));
      const margen = az.entre(...cat.margen);
      const unidad = c.forma === 'cap' ? 'cápsulas' : 'tabletas';
      const marca = c.marca ? ` | ${c.marca}` : '';
      const nombre = (c.n ? `${c.nombre}, ${c.n} ${unidad}` : c.nombre) + marca;
      const nombreEn = (c.n ? `${c.nombreEn}, ${c.n} ${UNIDAD_EN[unidad]}` : c.nombreEn) + marca;
      productos.push({
        id: productos.length,
        nombre,
        nombreEn,
        cat: cat.id,
        precio,
        costo: r2(precio * (1 - margen)),
        peso: (cat.peso * pesos[i]) / suma,
        est: c.est,
      });
    });
  }
  return productos;
}

function muestreadorHoras(tabla) {
  const horas = Object.keys(tabla).map(Number);
  const elegir = muestreador(horas.map((h) => tabla[h]));
  return (u) => horas[elegir(u)];
}

function nuevoAcumulador(desde, hasta) {
  return {
    desde,
    hasta,
    venta: 0,
    utilidad: 0,
    tickets: 0,
    piezas: 0,
    cat: {},
    prod: new Map(),
    calor: Array.from({ length: 7 }, () => new Array(24).fill(0)),
    diasPorDow: new Array(7).fill(0),
  };
}

const kpis = (a) => ({
  venta: r2(a.venta),
  utilidad: r2(a.utilidad),
  margen: a.venta ? Math.round((a.utilidad / a.venta) * 10000) / 10000 : 0,
  tickets: a.tickets,
  ticketPromedio: a.tickets ? r2(a.venta / a.tickets) : 0,
  piezas: a.piezas,
});

function serie(def, diario) {
  const dias = [...rango(def.desde, def.hasta)].map((f) => ({ f, ...diario.get(f) }));
  if (def.gran === 'dia') {
    return { gran: 'dia', puntos: dias.map((d) => ({ f: d.f, v: Math.round(d.v), u: Math.round(d.u), t: d.t })) };
  }
  // Promedio diario por semana: una semana incompleta no se ve como caída.
  const semanas = new Map();
  for (const d of dias) {
    const lunes = sumarDias(d.f, -diaSemana(d.f));
    const s = semanas.get(lunes) ?? { f: lunes, v: 0, u: 0, t: 0, n: 0 };
    s.v += d.v;
    s.u += d.u;
    s.t += d.t;
    s.n++;
    semanas.set(lunes, s);
  }
  return {
    gran: 'semana',
    puntos: [...semanas.values()].map((s) => ({ f: s.f, v: Math.round(s.v / s.n), u: Math.round(s.u / s.n), t: r1(s.t / s.n), dias: s.n })),
  };
}

function calor(a) {
  return {
    horas: HORAS_TABLERO,
    filas: a.calor.map((fila, dow) =>
      HORAS_TABLERO.map((h) => {
        const abierto = dow === 6 ? h >= 9 && h <= 14 : true;
        return abierto && a.diasPorDow[dow] ? r1(fila[h] / a.diasPorDow[dow]) : null;
      }),
    ),
  };
}

function generarFarmacia() {
  const az = crearAzar(SEMILLAS.farmacia);
  const productos = construirCatalogo(az);

  // Un muestreador por mes: la estacionalidad cambia qué se vende, no solo cuánto.
  const porMes = Array.from({ length: 12 }, (_, m) =>
    muestreador(productos.map((p) => p.peso * (p.est ? ESTACIONAL[p.est][m] : 1))),
  );
  const horaSemana = muestreadorHoras(HORAS.semana);
  const horaSabado = muestreadorHoras(HORAS.sabado);
  const horaDomingo = muestreadorHoras(HORAS.domingo);

  const acumuladores = [];
  const porClave = {};
  for (const [clave, def] of Object.entries(PERIODOS)) {
    porClave[clave] = nuevoAcumulador(def.desde, def.hasta);
    porClave[`${clave}Previo`] = nuevoAcumulador(...def.previo);
    acumuladores.push(porClave[clave], porClave[`${clave}Previo`]);
  }

  const diario = new Map();
  const ventas90 = new Map();
  const inicio90 = sumarDias(CORTE, -89);

  for (const fecha of rango(INICIO, CORTE)) {
    const dow = diaSemana(fecha);
    const mes = aFecha(fecha).getUTCMonth();
    const dia = aFecha(fecha).getUTCDate();
    const lambda =
      BASE_DIA[dow] *
      FACTOR_MES[mes] *
      (FESTIVOS[fecha.slice(5)] ?? 1) *
      (QUINCENA.has(dia) ? 1.12 : 1) *
      (1 + (0.08 * diasEntre(INICIO, fecha)) / 365);
    const tickets = az.poisson(lambda);
    const elegirHora = dow === 6 ? horaDomingo : dow === 5 ? horaSabado : horaSemana;
    const elegirProducto = porMes[mes];
    const activos = acumuladores.filter((a) => fecha >= a.desde && fecha <= a.hasta);
    for (const a of activos) a.diasPorDow[dow]++;

    const hoy = { t: tickets, v: 0, u: 0, p: 0 };
    for (let k = 0; k < tickets; k++) {
      const hora = elegirHora(az.r());
      const lineas = Math.min(6, 1 + az.poisson(0.55));
      // El grano es ticket × artículo: un producto no se repite en el mismo ticket.
      const enTicket = new Map();
      for (let l = 0; l < lineas; l++) {
        const prod = productos[elegirProducto(az.r())];
        if (enTicket.has(prod.id)) continue;
        const u = az.r();
        const cantidad =
          prod.cat === 'ABA' ? (u < 0.6 ? 1 : u < 0.85 ? 2 : u < 0.95 ? 3 : 4) : u < 0.8 ? 1 : u < 0.95 ? 2 : 3;
        enTicket.set(prod.id, cantidad);
      }

      let vT = 0;
      let uT = 0;
      let pT = 0;
      for (const [id, cantidad] of enTicket) {
        const prod = productos[id];
        const v = prod.precio * cantidad;
        const ut = (prod.precio - prod.costo) * cantidad;
        vT += v;
        uT += ut;
        pT += cantidad;
        for (const a of activos) {
          const c = (a.cat[prod.cat] ??= { v: 0, u: 0, p: 0 });
          c.v += v;
          c.u += ut;
          c.p += cantidad;
          const pr = a.prod.get(id) ?? { p: 0, v: 0 };
          pr.p += cantidad;
          pr.v += v;
          a.prod.set(id, pr);
        }
        if (fecha >= inicio90) ventas90.set(id, (ventas90.get(id) ?? 0) + cantidad);
      }
      hoy.v += vT;
      hoy.u += uT;
      hoy.p += pT;
      for (const a of activos) {
        a.venta += vT;
        a.utilidad += uT;
        a.tickets++;
        a.piezas += pT;
        a.calor[dow][hora]++;
      }
    }
    diario.set(fecha, hoy);
  }

  const periodos = {};
  for (const [clave, def] of Object.entries(PERIODOS)) {
    const a = porClave[clave];
    periodos[clave] = {
      desde: def.desde,
      hasta: def.hasta,
      es: def.es,
      en: def.en,
      previoEs: def.previoEs,
      previoEn: def.previoEn,
      kpis: kpis(a),
      kpisPrevio: kpis(porClave[`${clave}Previo`]),
      serie: serie(def, diario),
      calor: calor(a),
      categorias: CATEGORIAS.map(({ id }) => ({
        id,
        v: r2(a.cat[id]?.v ?? 0),
        u: r2(a.cat[id]?.u ?? 0),
        p: a.cat[id]?.p ?? 0,
      })),
      top: [...a.prod.entries()]
        .sort((x, y) => y[1].p - x[1].p || y[1].v - x[1].v)
        .slice(0, 10)
        .map(([id, pr]) => ({ nombre: productos[id].nombre, nombreEn: productos[id].nombreEn, cat: productos[id].cat, p: pr.p, v: r2(pr.v) })),
    };
  }

  return {
    meta: {
      semilla: SEMILLAS.farmacia,
      desde: INICIO,
      corte: CORTE,
      productos: productos.length,
      categorias: CATEGORIAS.map(({ id, es, en }) => ({ id, es, en })),
    },
    periodos,
    operativo: operativo(az, productos, ventas90),
  };
}

/**
 * Foto del inventario al corte. Supone salida FEFO (primero lo que caduca
 * primero), así que las piezas en riesgo de un lote son las que no alcanzan a
 * venderse al ritmo actual antes de su fecha: existencia − venta diaria × días.
 */
function operativo(az, productos, ventas90) {
  const lotes = [];
  let sinMovimiento = 0;
  let valorInmovilizado = 0;

  for (const prod of productos) {
    const vd = (ventas90.get(prod.id) ?? 0) / 90;
    let existencia;
    if (vd === 0) existencia = az.r() < 0.65 ? az.entero(1, 8) : 0;
    else existencia = Math.max(1, Math.round(vd * (az.r() < 0.14 ? az.entre(120, 420) : az.entre(12, 80))));
    if (existencia === 0) continue;
    if (vd === 0) {
      sinMovimiento++;
      valorInmovilizado += existencia * prod.costo;
    }
    if (prod.cat === 'HIG') continue; // sin control de lotes en esta demo

    const cercano = az.r() < (prod.cat === 'ABA' ? 0.6 : 0.3);
    const diasCad = cercano ? az.entero(prod.cat === 'ABA' ? 5 : 10, 365) : az.entero(366, 1100);
    if (diasCad > 365) continue;

    const lote = Math.max(1, Math.round(existencia * az.entre(0.4, 1)));
    const cobertura = vd > 0 ? lote / vd : Infinity;
    const piezasRiesgo = Math.max(0, Math.round(lote - vd * diasCad));
    const nivel = piezasRiesgo === 0 ? 'ok' : diasCad <= 45 ? 'critico' : diasCad <= 120 ? 'alto' : 'vigilar';
    lotes.push({
      n: prod.nombre,
      nEn: prod.nombreEn,
      cat: prod.cat,
      x: diasCad,
      y: Math.min(TOPE_COBERTURA, Math.round(cobertura)),
      fuera: cobertura > TOPE_COBERTURA,
      lote,
      vd: r2(vd),
      pr: piezasRiesgo,
      vr: r2(piezasRiesgo * prod.costo),
      nv: nivel,
    });
  }

  const enRiesgo = lotes.filter((l) => l.pr > 0);
  return {
    corte: CORTE,
    tope: TOPE_COBERTURA,
    kpis: {
      valorRiesgo: r2(enRiesgo.reduce((s, l) => s + l.vr, 0)),
      lotesRiesgo: enRiesgo.length,
      lotesRevisados: lotes.length,
      sinMovimiento,
      valorInmovilizado: r2(valorInmovilizado),
    },
    lotes,
    tabla: enRiesgo
      .slice()
      .sort((a, b) => b.vr - a.vr)
      .slice(0, 12)
      .map((l) => ({ ...l, accion: ACCIONES[l.nv] })),
  };
}

// ================================================================ agenda
//
// Un día de recepción en un centro de especialidades. Cada cita trae un
// "guion": a qué hora llega el paciente, cuándo entra, cuándo sale y cuándo
// paga. La demo reproduce el día moviendo el reloj y deriva el estado visible
// de esos sellos, igual que el sistema original.

const DOCTORES = [
  { nombre: 'Dra. Valeria Ortiz', esp: 'Medicina interna', consultorio: 1, turnos: [[480, 780]], dur: [40, 25] },
  { nombre: 'Dr. Tomás Aguirre', esp: 'Cardiología', consultorio: 2, turnos: [[540, 840]], dur: [45, 30] },
  { nombre: 'Dra. Inés Carrillo', esp: 'Pediatría', consultorio: 3, turnos: [[510, 750], [960, 1140]], dur: [30, 20] },
  { nombre: 'Dr. Martín Solís', esp: 'Dermatología', consultorio: 4, turnos: [[600, 840]], dur: [30, 20] },
  { nombre: 'Dra. Renata Galván', esp: 'Ginecología', consultorio: 5, turnos: [[660, 900]], dur: [45, 30] },
  // Comparte el consultorio 1 con la Dra. Ortiz, en otro horario.
  { nombre: 'Dr. Hugo Ibarra', esp: 'Ortopedia', consultorio: 1, turnos: [[840, 1140]], dur: [40, 25] },
  { nombre: 'Dra. Paula Ríos', esp: 'Nutrición', consultorio: 6, turnos: [[480, 660], [1020, 1200]], dur: [60, 40] },
  // Comparte el consultorio 2 con el Dr. Aguirre.
  { nombre: 'Dr. Andrés Mejía', esp: 'Otorrinolaringología', consultorio: 2, turnos: [[900, 1200]], dur: [30, 20] },
];

const NOMBRES = [
  'Rosa', 'María', 'Guadalupe', 'Lucía', 'Fernanda', 'Carmen', 'Andrea', 'Sofía', 'Elena', 'Patricia',
  'Mónica', 'Daniela', 'Ximena', 'Teresa', 'Alejandra', 'Beatriz', 'Julia', 'Silvia', 'Adriana', 'Paola',
  'Karla', 'Martha', 'Isabel', 'Regina', 'Norma', 'Claudia', 'Leticia', 'Gabriela', 'Rocío', 'Susana',
  'José', 'Juan', 'Luis', 'Carlos', 'Miguel', 'Jorge', 'Francisco', 'Alejandro', 'Ricardo', 'Fernando',
  'Raúl', 'Arturo', 'Sergio', 'Javier', 'Roberto', 'Diego', 'Emilio', 'Rodrigo', 'Óscar', 'Manuel',
  'Pedro', 'Héctor', 'Gerardo', 'Iván', 'Mauricio', 'Alberto', 'Enrique', 'Samuel', 'Santiago', 'Tomás',
];
const INICIALES = 'ABCDEFGHLMNOPRSTVZ'.split('');

function generarAgenda() {
  const az = crearAzar(SEMILLAS.agenda);
  const nombres = az.barajar(NOMBRES);
  let turnoNombre = 0;
  const paciente = () => `${nombres[turnoNombre++ % nombres.length]} ${az.elegir(INICIALES)}.`;
  // Teléfonos con la serie 442 000 xxxx: formato real de Querétaro, serie sin asignar.
  const usados = new Set();
  const telefono = () => {
    let t;
    do t = `442000${String(az.entero(0, 9999)).padStart(4, '0')}`;
    while (usados.has(t));
    usados.add(t);
    return t;
  };

  const citas = [];
  DOCTORES.forEach((doc, indice) => {
    let libreDesde = 0; // cuándo se desocupa el doctor
    for (const [inicioTurno, finTurno] of doc.turnos) {
      let t = inicioTurno;
      for (;;) {
        if (az.r() < 0.18) t += 5 * az.entero(2, 6); // hueco libre en la agenda
        const primeraVez = az.r() < 0.3;
        const dur = primeraVez ? doc.dur[0] : doc.dur[1];
        if (t + dur > finTurno) break;
        const u = az.r();
        const est = u < 0.05 ? 'cancelada' : u < 0.7 ? 'confirmada' : 'programada';
        const cita = { id: citas.length + 1, doc: indice, pac: paciente(), tel: telefono(), pv: primeraVez, ini: t, fin: t + dur, est, g: null };
        if (est !== 'cancelada') {
          if (az.r() < 0.07) cita.g = { noAsiste: true };
          else {
            const llega = t + Math.max(-25, Math.min(30, Math.round(az.normal(-6, 9))));
            const entra = Math.max(llega + az.entero(1, 6), libreDesde, t - 5);
            const sale = entra + Math.round(dur * az.entre(0.8, 1.25));
            const up = az.r();
            const paga = up < 0.25 ? llega + az.entero(0, 3) : up < 0.85 ? sale + az.entero(0, 4) : null;
            libreDesde = sale;
            cita.g = { llega, entra, sale, paga };
          }
        }
        citas.push(cita);
        t += dur;
      }
    }
  });

  const espera = [
    { pac: paciente(), doc: 3, desde: 555, pv: true },
    { pac: paciente(), doc: null, desde: 610, pv: false },
    { pac: paciente(), doc: 5, desde: 700, pv: false },
  ];

  return {
    semilla: SEMILLAS.agenda,
    apertura: 480,
    cierre: 1200,
    consultorios: Array.from({ length: 6 }, (_, i) => `Consultorio ${i + 1}`),
    doctores: DOCTORES.map(({ nombre, esp, consultorio, turnos }, id) => ({ id, nombre, esp, consultorio, turnos })),
    citas,
    espera,
  };
}

// ================================================================= miRNA
//
// Tres conjuntos de expresión diferencial simulados con la forma de una
// salida de DESeq2 (log2FC, p ajustada por Benjamini-Hochberg, baseMean),
// más un grupo de miRNAs concordantes entre conjuntos para la vista de
// meta-análisis. Los valores NO son resultados de la tesis.

const MIRNAS_CONOCIDOS = [
  'let-7a-5p', 'let-7b-5p', 'let-7f-5p', 'miR-21-5p', 'miR-31-5p', 'miR-146a-5p', 'miR-155-5p', 'miR-192-5p',
  'miR-194-5p', 'miR-200b-3p', 'miR-200c-3p', 'miR-215-5p', 'miR-223-3p', 'miR-375-3p', 'miR-429', 'miR-141-3p',
  'miR-143-3p', 'miR-145-5p', 'miR-150-5p', 'miR-196a-5p', 'miR-203a-3p', 'miR-92a-3p', 'miR-122-5p', 'miR-126-3p',
  'miR-16-5p', 'miR-19a-3p', 'miR-20a-5p', 'miR-24-3p', 'miR-26a-5p', 'miR-27a-3p', 'miR-29a-3p', 'miR-30a-5p',
  'miR-34a-5p', 'miR-101-3p', 'miR-106a-5p', 'miR-125b-5p', 'miR-132-3p', 'miR-142-3p', 'miR-181a-5p', 'miR-199a-3p',
  'miR-210-3p', 'miR-221-3p', 'miR-222-3p', 'miR-320a-3p', 'miR-342-3p', 'miR-423-5p', 'miR-451a', 'miR-486-5p',
];

const CONJUNTOS = [
  {
    id: 'A', muestras: [18, 12],
    es: { nombre: 'Conjunto A', comparacion: 'Colitis ulcerosa vs. control | biopsia de colon' },
    en: { nombre: 'Dataset A', comparacion: 'Ulcerative colitis vs. control | colon biopsy' },
  },
  {
    id: 'B', muestras: [24, 16],
    es: { nombre: 'Conjunto B', comparacion: 'Enfermedad de Crohn vs. control | suero' },
    en: { nombre: 'Dataset B', comparacion: "Crohn's disease vs. control | serum" },
  },
  {
    id: 'C', muestras: [10, 9],
    es: { nombre: 'Conjunto C', comparacion: 'Respondedores vs. no respondedores a glucocorticoides' },
    en: { nombre: 'Dataset C', comparacion: 'Glucocorticoid responders vs. non-responders' },
  },
];

/** Cola de dos lados de la normal estándar (Abramowitz y Stegun 7.1.26). */
function pDosColas(z) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const poli = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return Math.max(1e-300, poli * Math.exp(-x * x));
}

function benjaminiHochberg(p) {
  const n = p.length;
  const orden = p.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const ajustada = new Array(n);
  let minimo = 1;
  for (let k = n - 1; k >= 0; k--) {
    const [v, i] = orden[k];
    minimo = Math.min(minimo, (v * n) / (k + 1));
    ajustada[i] = minimo;
  }
  return ajustada;
}

function generarMirna() {
  const az = crearAzar(SEMILLAS.mirna);
  const universo = new Set(MIRNAS_CONOCIDOS.map((m) => `hsa-${m}`));
  while (universo.size < 420) universo.add(`hsa-miR-${az.entero(100, 1300)}-${az.r() < 0.5 ? '5p' : '3p'}`);
  const ids = [...universo];

  // Núcleo concordante: cambia en el mismo sentido en A y B, y a veces en C.
  const concordantes = new Map(az.barajar(ids).slice(0, 14).map((id) => [id, az.r() < 0.5 ? 1 : -1]));
  const enC = new Set([...concordantes.keys()].slice(0, 6));
  const zPorConjunto = {};

  const conjuntos = CONJUNTOS.map((def) => {
    const detectados = ids.filter((id) => concordantes.has(id) || az.r() < 0.72);
    const propios = new Map(
      az.barajar(detectados.filter((id) => !concordantes.has(id))).slice(0, 16).map((id) => [id, az.r() < 0.5 ? 1 : -1]),
    );
    const filas = detectados.map((id) => {
      const dir = concordantes.has(id) && (def.id !== 'C' || enC.has(id)) ? concordantes.get(id) : propios.get(id);
      const se = dir ? az.entre(0.35, 0.75) : az.entre(0.2, 0.6);
      const lfc = dir ? dir * az.entre(0.9, 3.2) + az.normal(0, 0.2) : az.normal(0, 0.35);
      return { id, lfc, z: lfc / se, baseMean: Math.round(Math.exp(az.normal(6, 1.6))) };
    });
    const padj = benjaminiHochberg(filas.map((f) => pDosColas(f.z)));
    zPorConjunto[def.id] = new Map(filas.map((f, i) => [f.id, { z: f.z, lfc: f.lfc, padj: padj[i] }]));
    return {
      id: def.id,
      muestras: def.muestras,
      es: def.es,
      en: def.en,
      // [id, log2FC, padj, baseMean]
      puntos: filas.map((f, i) => [f.id, Math.round(f.lfc * 1000) / 1000, Number(padj[i].toPrecision(3)), f.baseMean]),
    };
  });

  // Meta-análisis de Stouffer sobre los miRNAs significativos en ≥ 2 conjuntos.
  const concordancia = [];
  for (const id of ids) {
    const presentes = CONJUNTOS.map((c) => [c.id, zPorConjunto[c.id].get(id)]).filter(([, v]) => v);
    const signif = presentes.filter(([, v]) => v.padj < 0.05 && Math.abs(v.lfc) >= 1);
    if (signif.length < 2) continue;
    const signos = new Set(signif.map(([, v]) => Math.sign(v.lfc)));
    if (signos.size !== 1) continue;
    const zComb = presentes.reduce((s, [, v]) => s + v.z, 0) / Math.sqrt(presentes.length);
    concordancia.push({
      id,
      dir: [...signos][0],
      en: signif.map(([c]) => c),
      z: Math.round(zComb * 100) / 100,
    });
  }
  concordancia.sort((a, b) => Math.abs(b.z) - Math.abs(a.z));

  return { semilla: SEMILLAS.mirna, conjuntos, concordancia: concordancia.slice(0, 12) };
}

// ========================================================= transcripción
//
// Diálogo inventado de una llamada de triaje telefónico en inglés, con
// tiempos en segundos. La demo lo "escucha" en bloques de audio de distinto
// tamaño para mostrar el compromiso entre latencia y contexto.

const TRANSCRIPCION = {
  dialogo: [
    { quien: 'nurse', ini: 0.0, fin: 4.6, texto: 'Good morning, this is the nurse line. Can I have your date of birth, please?' },
    { quien: 'patient', ini: 5.2, fin: 8.8, texto: "Sure, it's March fourteenth, nineteen eighty-seven." },
    { quien: 'nurse', ini: 9.4, fin: 11.6, texto: "Thank you. What's going on today?" },
    { quien: 'patient', ini: 12.2, fin: 19.8, texto: "I've had a fever since Sunday, around a hundred and one, and a cough that gets worse at night." },
    { quien: 'nurse', ini: 20.4, fin: 23.9, texto: 'Are you taking anything for the fever right now?' },
    { quien: 'patient', ini: 24.5, fin: 32.4, texto: 'Acetaminophen, five hundred milligrams, every six hours. And my albuterol inhaler, twice a day.' },
    { quien: 'nurse', ini: 33.0, fin: 38.2, texto: 'Any shortness of breath, chest pain, or trouble speaking in full sentences?' },
    { quien: 'patient', ini: 38.8, fin: 42.6, texto: 'A little short of breath on the stairs. No chest pain.' },
    { quien: 'nurse', ini: 43.3, fin: 51.0, texto: "Okay. I'd like the doctor to see you today. We have an opening at two fifteen. Does that work?" },
    { quien: 'patient', ini: 51.6, fin: 53.8, texto: 'Yes, two fifteen is fine.' },
    { quien: 'nurse', ini: 54.4, fin: 62.6, texto: 'Great. Please bring your inhaler and a list of your medications, and arrive fifteen minutes early.' },
    { quien: 'patient', ini: 63.2, fin: 65.0, texto: 'Will do. Thank you.' },
  ],
};

// ========================================================== código postal

// Mosaico de seis zonas postales ficticias sobre una retícula de 0 a 100.
// Cada punto trae la zona que le toca por geometría y la que devolvió el
// servicio de geocodificación, que se equivoca más seguido pegado a la
// frontera: ese es justamente el problema que resuelve la votación.

const CP_ZONAS = [
  { cp: 'CP 01', x: 26, y: 24 },
  { cp: 'CP 02', x: 68, y: 20 },
  { cp: 'CP 03', x: 18, y: 63 },
  { cp: 'CP 04', x: 50, y: 50 },
  { cp: 'CP 05', x: 84, y: 58 },
  { cp: 'CP 06', x: 46, y: 88 },
];

function generarCodigoPostal() {
  const az = crearAzar(SEMILLAS.codigopostal);
  const orden = (x, y) => CP_ZONAS.map((z, i) => ({ i, d: Math.hypot(z.x - x, z.y - y) })).sort((a, b) => a.d - b.d);
  const puntos = [];
  for (let n = 0; n < 540; n++) {
    const x = az.entre(3, 97);
    const y = az.entre(3, 97);
    const [primera, segunda] = orden(x, y);
    const margen = (segunda.d - primera.d) / 2; // distancia a la frontera
    const pError = 0.62 * Math.exp(-margen / 2.4); // el servicio falla junto al borde
    puntos.push([r1(x), r1(y), primera.i, az.r() < pError ? segunda.i : primera.i]);
  }
  return { zonas: CP_ZONAS, puntos, servicio: { limitePorSegundo: 1, lote: 10000 } };
}

// ========================================================== infraestructura

// Noventa noches hábiles del proceso que alimenta la plataforma de la
// farmacia: cada etapa con su duración, unas cuantas noches lentas y tres
// caídas con causas distintas. Una noche que falla se detiene ahí: las
// etapas siguientes no corren, y el latido nunca sale.

const INFRA_ETAPAS = [
  { id: 'respaldo', es: 'Descarga del respaldo', en: 'Backup download', base: 96, desv: 18 },
  { id: 'replica', es: 'Restauración de la réplica', en: 'Replica restore', base: 258, desv: 42 },
  { id: 'ingesta', es: 'Ingesta a la capa raw', en: 'Ingest into the raw layer', base: 141, desv: 26 },
  { id: 'dbt', es: 'dbt run', en: 'dbt run', base: 182, desv: 31 },
  { id: 'pruebas', es: 'dbt test', en: 'dbt test', base: 77, desv: 12 },
  { id: 'latido', es: 'Latido a Uptime Kuma', en: 'Heartbeat to Uptime Kuma', base: 3, desv: 1 },
];

const INFRA_CAUSAS = {
  respaldo: {
    es: 'El respaldo del día nunca apareció en Drive: el punto de venta no lo subió.',
    en: 'The day’s backup never showed up in Drive: the point of sale did not upload it.',
  },
  replica: {
    es: 'La restauración se quedó sin espacio en disco a la mitad.',
    en: 'The restore ran out of disk space halfway through.',
  },
  pruebas: {
    es: 'Una prueba de dbt encontró un ticket cuyo detalle no cuadra con su encabezado.',
    en: 'A dbt test found a transaction whose line items do not match its header.',
  },
};

function generarInfra() {
  const az = crearAzar(SEMILLAS.infra);
  const fechas = [];
  for (let f = CORTE; fechas.length < 90; f = sumarDias(f, -1)) if (diaSemana(f) < 5) fechas.push(f);
  fechas.reverse();

  // Noches marcadas a mano: así la historia que cuenta la demo es la misma
  // en cada corrida, aunque las duraciones sí se sorteen.
  const FALLOS = { 12: 'respaldo', 47: 'replica', 73: 'pruebas' };
  const LENTAS = new Set([8, 21, 33, 44, 58, 66, 81]);

  const noches = fechas.map((fecha, i) => {
    const lenta = LENTAS.has(i);
    const etapas = INFRA_ETAPAS.map((e) => Math.max(1, Math.round(az.normal(e.base * (lenta ? az.entre(1.9, 3.3) : 1), e.desv))));
    const causa = FALLOS[i];
    if (causa) {
      const corte = INFRA_ETAPAS.findIndex((e) => e.id === causa);
      const truncadas = etapas.map((s, j) => (j < corte ? s : j === corte ? Math.round(s * az.entre(0.3, 0.8)) : 0));
      return [fecha, 'fallo', truncadas.reduce((a, b) => a + b, 0), corte, truncadas];
    }
    return [fecha, lenta ? 'tarde' : 'ok', etapas.reduce((a, b) => a + b, 0), -1, etapas];
  });

  return { etapas: INFRA_ETAPAS, causas: INFRA_CAUSAS, noches, umbralTarde: 900, deteccion: 1800 };
}

// ================================================================ calidad

// Seis tickets de mostrador con su detalle, para poder romperlos a
// propósito y ver cuáles pruebas los atrapan. Catálogo inventado.

const CAL_PRODUCTOS = [
  { sku: 'GEN-1042', nombre: 'Paracetamol 500 mg | 20 tab', en: 'Acetaminophen 500 mg | 20 tab', categoria: 'Genéricos', catEn: 'Generics', precio: 38.5 },
  { sku: 'GEN-1078', nombre: 'Ibuprofeno 400 mg | 10 tab', en: 'Ibuprofen 400 mg | 10 tab', categoria: 'Genéricos', catEn: 'Generics', precio: 44.0 },
  { sku: 'PAT-2210', nombre: 'Termirel 650 mg | 12 tab', en: 'Termirel 650 mg | 12 tab', categoria: 'Patente', catEn: 'Brand-name', precio: 132.0 },
  { sku: 'PAT-2264', nombre: 'Bronkavit jarabe 120 ml', en: 'Bronkavit syrup 120 ml', categoria: 'Patente', catEn: 'Brand-name', precio: 189.5 },
  { sku: 'ANT-3301', nombre: 'Amoxicilina 500 mg | 12 cap', en: 'Amoxicillin 500 mg | 12 cap', categoria: 'Antibióticos', catEn: 'Antibiotics', precio: 96.0 },
  { sku: 'CUR-4410', nombre: 'Gasas estériles 10×10 | 10 pz', en: 'Sterile gauze 10×10 | 10 units', categoria: 'Curación', catEn: 'Medical supplies', precio: 52.0 },
  { sku: 'CUR-4432', nombre: 'Venda elástica 10 cm', en: 'Elastic bandage 10 cm', categoria: 'Curación', catEn: 'Medical supplies', precio: 61.5 },
  { sku: 'VIT-5520', nombre: 'Vitamina C 1 g | 10 tab efer.', en: 'Vitamin C 1 g | 10 effervescent tab', categoria: 'Vitaminas', catEn: 'Vitamins', precio: 74.0 },
  { sku: 'HIG-6604', nombre: 'Alcohol gel 250 ml', en: 'Hand sanitizer gel 250 ml', categoria: 'Higiene', catEn: 'Personal care', precio: 45.0 },
  { sku: 'BEB-7702', nombre: 'Suero oral 625 ml', en: 'Oral rehydration solution 625 ml', categoria: 'Bebidas', catEn: 'Drinks', precio: 28.0 },
];

function generarCalidad() {
  const az = crearAzar(SEMILLAS.calidad);
  const tickets = [];
  for (let i = 0; i < 6; i++) {
    const elegidos = az.barajar(CAL_PRODUCTOS).slice(0, az.entero(2, 4));
    const lineas = elegidos.map((p, j) => {
      const cantidad = az.entero(1, 3);
      return {
        linea: j + 1,
        sku: p.sku,
        producto: p.nombre,
        productoEn: p.en,
        categoria: p.categoria,
        categoriaEn: p.catEn,
        cantidad,
        precio: p.precio,
        importe: r2(cantidad * p.precio),
      };
    });
    tickets.push({
      folio: `A-${4800 + i * 7 + az.entero(0, 4)}`,
      fecha: sumarDias(CORTE, -az.entero(0, 12)),
      lineas,
      total: r2(lineas.reduce((a, l) => a + l.importe, 0)),
    });
  }
  return { tickets };
}

// ==================================================== control de proceso

// Treinta subgrupos de cinco mediciones estandarizadas. La demo les aplica
// el desplazamiento y la variación que elija quien la usa, así que los
// números se mueven sin dejar de ser los mismos datos de siempre.

function generarSpc() {
  const az = crearAzar(SEMILLAS.spc);
  const subgrupos = [];
  for (let i = 0; i < 30; i++) subgrupos.push(Array.from({ length: 5 }, () => r2(az.normal(0, 1))));
  return {
    especificacion: { objetivo: 250, lie: 247.5, lse: 252.5, unidad: 'mL', sigma: 0.62 },
    subgrupos,
    // Constantes de la carta X̄-R para subgrupos de n = 5.
    constantes: { n: 5, a2: 0.577, d2: 2.326, d3: 0, d4: 2.114 },
  };
}

// =========================================================== colposcopia

// Esquema dibujado, no una imagen clínica: vasos y textura sorteados sobre un
// círculo, más el pequeño movimiento de mano entre una toma y otra.

function generarColposcopia() {
  const az = crearAzar(SEMILLAS.colposcopia);
  const vasos = Array.from({ length: 22 }, () => {
    const a = az.entre(0, Math.PI * 2);
    const r0 = az.entre(62, 95);
    const largo = az.entre(40, 92);
    const giro = az.entre(-0.35, 0.35);
    const p = (r, t) => [Math.round(360 + r * Math.cos(t)), Math.round(240 + r * Math.sin(t))];
    return [p(r0, a), p(r0 + largo / 2, a + giro), p(r0 + largo, a + giro / 3)];
  });
  const textura = Array.from({ length: 70 }, () => {
    const a = az.entre(0, Math.PI * 2);
    const r = 195 * Math.sqrt(az.entre(0.08, 1));
    return [Math.round(360 + r * Math.cos(a)), Math.round(240 + r * Math.sin(a)), r2(az.entre(4, 17)), r2(az.entre(0.03, 0.1))];
  });
  const tomas = Array.from({ length: 8 }, () => [az.entero(-16, 16), az.entero(-10, 10), r2(az.entre(-4, 4))]);
  return { vasos, textura, tomas };
}

// ============================================================== servicio

// Dos semanas de avisos de doce sucursales inventadas. Cada episodio es una
// falla que empieza, insiste y termina; las reglas de la demo deciden cuáles
// merecen un ticket. Ni las tiendas ni los umbrales son los reales.

const SERVICIO_TIPOS = [
  { id: 'enlace', es: 'Enlace inestable', en: 'Unstable link', porDia: 7, dur: [2, 50], cada: 9, larga: 0.07 },
  { id: 'corriente', es: 'Corte de corriente', en: 'Power outage', porDia: 2.2, dur: [4, 110], cada: 30, larga: 0.16 },
  { id: 'bateria', es: 'Batería baja', en: 'Low battery', porDia: 1.2, dur: [20, 260], cada: 60, larga: 0.4 },
  { id: 'sensor', es: 'Cable o sensor', en: 'Wiring or sensor', porDia: 1.6, dur: [3, 90], cada: 25, larga: 0.25 },
];

function generarServicio() {
  const az = crearAzar(SEMILLAS.servicio);
  const dias = Array.from({ length: 14 }, (_, i) => sumarDias(CORTE, i - 13));
  const episodios = [];
  dias.forEach((_, d) => {
    SERVICIO_TIPOS.forEach((tipo, k) => {
      const cuantos = az.poisson(tipo.porDia);
      for (let i = 0; i < cuantos; i++) {
        const larga = az.r() < tipo.larga;
        const dura = Math.round(larga ? az.entre(400, 1500) : az.entre(...tipo.dur));
        const avisos = Math.min(14, 1 + Math.floor(dura / (tipo.cada * (larga ? 4 : 1))));
        // Unas pocas sucursales concentran las fallas, como pasa siempre.
        const sucursal = az.r() < 0.5 ? az.entero(1, 3) : az.entero(4, 12);
        episodios.push([d * 1440 + az.entero(0, 1439), sucursal, k, dura, avisos]);
      }
    });
  });
  episodios.sort((a, b) => a[0] - b[0]);
  return { dias, tipos: SERVICIO_TIPOS.map(({ id, es, en }) => ({ id, es, en })), episodios };
}

// ============================================================== escritura

mkdirSync(SALIDA, { recursive: true });
const salidas = {
  farmacia: generarFarmacia(),
  agenda: generarAgenda(),
  mirna: generarMirna(),
  transcripcion: TRANSCRIPCION,
  codigopostal: generarCodigoPostal(),
  infra: generarInfra(),
  calidad: generarCalidad(),
  spc: generarSpc(),
  colposcopia: generarColposcopia(),
  servicio: generarServicio(),
  semillas: SEMILLAS,
};
for (const [nombre, datos] of Object.entries(salidas)) {
  const texto = JSON.stringify(datos);
  writeFileSync(path.join(SALIDA, `${nombre}.json`), `${texto}\n`);
  console.log(`${`${nombre}.json`.padEnd(20)} ${(texto.length / 1024).toFixed(1).padStart(6)} KB`);
}

const { anio } = salidas.farmacia.periodos;
console.log('\nFarmacia | 12 meses:', anio.kpis);
console.log('Farmacia | operativo:', salidas.farmacia.operativo.kpis);
console.log(`Agenda: ${salidas.agenda.citas.length} citas | miRNA: ${salidas.mirna.concordancia.length} concordantes`);
