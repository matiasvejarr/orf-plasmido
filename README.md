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
