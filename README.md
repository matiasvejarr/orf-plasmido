# ORF‑Plasmido

Proyecto de análisis de plasmidos de *open reading frame* (ORF) con soporte para la generación de reportes, filtros y visualizaciones.

## Descripción

ORF‑Plasmido es una librería Python que facilita la extracción y clasificación de ORF en secuencias de ADN plasmidales. Incluye:

- Parsers de archivos FASTA/GenBank.
- Detectores de ORF basados en reglas de longitud y contexto.
- Generación de reportes PDF y gráficos de distribución.
- API REST sencilla para integrar en pipelines.

## Requisitos

- Python 3.12
- Dependencias listadas en `requirements.txt`.

## Instalación

```bash
pip install -e .
```

## Uso rápido

```python
from orf_plasmido import OrfFinder

finder = OrfFinder()
orf_list = finder.find("D:/datos/seq.fasta")
print(orf_list)
```

## Desarrollo

```bash
# Instalar dependencias de desarrollo
pip install -e .[dev]

# Ejecutar pruebas unitarias
pytest
```

## Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue antes de hacer cambios importantes.

## Licencia

MIT © [Tu Nombre]

## ¿Cuántos genes recupera un buscador de ORF?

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
