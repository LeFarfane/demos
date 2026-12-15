## The context

The capstone project of Eduardo Farfán, FarfanLab's founder, for the Biotechnology Engineering degree, carried out as a research intern at UNAM's Institute of Biotechnology. The question: which microRNAs change consistently in inflammatory bowel disease —ulcerative colitis and Crohn's disease— when several public studies are compared rather than just one?

## The challenge was not the analysis, it was reproducibility

Every study in GEO/SRA uses its own library-prep kit, its own adapter and its own sample-naming convention. Running the analysis once is easy; running it identically across five datasets, and being able to repeat it months later, is not. So the project was organized as a pipeline of nine numbered stages (00–08), each with defined inputs and outputs, and a master registry —`datasets.yaml`— as the single source of truth.

## What was built

- **Curation scripts for public data.** They query GEO/SRA by cross-referencing through BioProject, extract the metadata, generate one record per study and sync the registry without overwriting anything entered by hand.
- **Quality control and quantification by kit.** The library-prep kit is a property of the study, not something detectable from the reads: it is assigned in a table, and the adapter sequence and the protocol for miRTrace and miRge3 follow from it.
- **Differential expression with two models.** DESeq2 with apeglm shrinkage and VST, in a default and a stringent variant, with PCA, UMAP, heatmaps and volcano plots.
- **From miRNA to biology.** Validated and predicted targets with multiMiR, GO/KEGG enrichment analysis, interactive miRNA → gene → pathway networks, biomarker evaluation with ROC curves, and a cross-check against known IBD genes through the OpenTargets API.
- **A dashboard that compares studies.** A multipage Streamlit app driven by the registry: per-dataset explorer, cross-dataset analysis (Venn/UpSet, direction matrix, Stouffer meta-analysis, effect-size concordance) and a per-miRNA profile.

## Two environments, no surprises

miRge3 requires Python 3.8; the R analysis needs a current Bioconductor release. The answer was two conda environments —one for stages 00–04 and one for 05–08— and scripts that resolve their own tools from the active environment. The documentation is written in English and Spanish.

## About the demo

The chart above reproduces the explorer's logic on **simulated values**: it is there to show how the results are read —thresholds, direction, concordance across studies— not the findings of the thesis itself. The pipeline code is public on GitHub.
