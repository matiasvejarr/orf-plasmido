# ¿Cuántos genes recupera un buscador de ORF?

Comparación de un buscador de ORF escrito en Python (sin dependencias) con la anotación del plásmido pPCP1 de *Yersinia pestis* (NC_005816, 9.609 pb).

**Informe:** https://matiasvejarr.github.io/orf-plasmido/

## Resultados
| Codones mínimos | ORF | Genes recuperados (de 10) | Precisión |
|---|---|---|---|
| 30 | 101 | 10 | 10 % |
| 60 | 32 | 10 | 31 % |
| 90 | 15 | 9 | 60 % |
| 120 | 7 | 7 | 100 % |
| 150 | 4 | 4 | 100 % |

Al subir el largo mínimo disminuyen los ORF sin anotación, pero se pierden genes cortos.

## Reproducir
    python -m unittest discover tests
    python src/orf.py

## Método
Seis marcos; inicios ATG, GTG y TTG; se considera recuperado un gen si coinciden hebra y codón de término.

## Limitaciones
Un solo plásmido, tratado como lineal; la referencia es en parte computacional.

## Datos
NC_005816 (NCBI), copia tomada de los archivos de prueba de Biopython.

## Autoría
Código desarrollado con ayuda de un asistente de IA.
