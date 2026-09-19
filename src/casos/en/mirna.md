## The context

My capstone project for the Biotechnology Engineering degree, carried out as a research intern at UNAM's Institute of Biotechnology. The question: which microRNAs change consistently in inflammatory bowel disease —ulcerative colitis and Crohn's disease— when several public studies are compared, not just one?

## The challenge wasn't the analysis, it was reproducibility

Every study in GEO/SRA uses its own kit, its own adapter and its own way of naming samples. Running the analysis once is easy; running it the same way for five datasets, and being able to repeat it months later, is not. So the project was organized as a pipeline of nine numbered stages (00–08), each with defined inputs and outputs, and a master registry —`datasets.yaml`— as the single source of truth.

## What I built

- **Public-data curators.** Scripts that search GEO/SRA by pivoting on BioProject, extract metadata, write one card per study and sync the registry without overwriting anything entered by hand.
- **Quality control and quantification by kit.** The library-prep kit is a property of the study, not something detectable from the reads: it is assigned in a table, and the adapter and protocol for miRTrace and miRge3 come from there.
- **Differential expression with two models.** DESeq2 with apeglm and VST, in a default and a strict version, with PCA, UMAP, heatmaps and volcano plots.
- **From miRNA to biology.** Validated and predicted targets with multiMiR, GO/KEGG enrichment, interactive miRNA → gene → pathway networks, clinical evaluation with ROC curves and a cross-check against known IBD genes through the OpenTargets API.
- **A dashboard that compares studies.** A multipage Streamlit app driven by the registry: per-dataset explorer, cross-dataset analysis (Venn/UpSet, direction matrix, Stouffer meta-analysis, effect-size concordance) and a per-miRNA profile.

## Two environments, zero surprises

miRge3 requires Python 3.8; the R analysis needs a modern Bioconductor. The answer was two conda environments —one for stages 00–04 and one for 05–08— and scripts that locate their own tools from the active environment. The documentation is in English and Spanish.

## About the demo

The chart above reproduces the explorer's logic with **simulated values**: it shows how the results are read —thresholds, direction, concordance across studies— not the thesis findings. The pipeline code is public on GitHub.
