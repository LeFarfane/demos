## El contexto

Proyecto terminal de Eduardo Farfán, fundador de FarfanLab, para Ingeniería en Biotecnología, desarrollado como becario en el Instituto de Biotecnología de la UNAM. La pregunta: ¿qué microRNAs cambian de forma consistente en la enfermedad inflamatoria intestinal —colitis ulcerosa y enfermedad de Crohn— cuando se comparan varios estudios públicos, y no solo uno?

## El reto no era el análisis, era la reproducibilidad

Cada estudio en GEO/SRA usa su propio kit, su propio adaptador y su propia forma de nombrar las muestras. Hacer el análisis una vez es fácil; hacerlo igual para cinco conjuntos, y poder repetirlo meses después, no. Por eso el proyecto se organizó como un pipeline de nueve etapas numeradas (00–08), cada una con entradas y salidas definidas, y un registro maestro —`datasets.yaml`— como fuente única de verdad.

## Qué se construyó

- **Curadores de datos públicos.** Scripts que buscan en GEO/SRA pivotando sobre BioProject, extraen metadatos, generan una ficha por estudio y sincronizan el registro sin sobrescribir lo que ya se capturó a mano.
- **Calidad y cuantificación según el kit.** El kit de preparación es una propiedad del estudio, no algo que se detecte en las lecturas: se asigna en una tabla y de ahí salen el adaptador y el protocolo para miRTrace y miRge3.
- **Expresión diferencial con dos modelos.** DESeq2 con apeglm y VST, en una versión por omisión y otra estricta, con PCA, UMAP, mapas de calor y volcanes.
- **De miRNA a biología.** Blancos validados y predichos con multiMiR, enriquecimiento GO/KEGG, redes interactivas miRNA → gen → vía, evaluación clínica con curvas ROC y cruce contra genes conocidos de EII mediante la API de OpenTargets.
- **Un tablero que compara estudios.** Streamlit multipágina alimentado por el registro: explorador por conjunto, análisis cruzado (Venn/UpSet, matriz de dirección, meta-análisis de Stouffer, concordancia del tamaño de efecto) y ficha por miRNA.

## Dos entornos, cero sorpresas

miRge3 obliga a usar Python 3.8; el análisis en R necesita un Bioconductor moderno. Se resolvió con dos entornos conda —uno para las etapas 00–04 y otro para 05–08— y scripts que ubican sus propias herramientas a partir del entorno activo. La documentación está en inglés y en español.

## Sobre la demo

La gráfica de arriba reproduce la lógica del explorador con **valores simulados**: sirve para mostrar cómo se leen los resultados —umbrales, dirección, concordancia entre estudios—, no los hallazgos de la tesis. El código del pipeline es público en GitHub.
