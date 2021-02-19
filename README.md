# corpus-ineditum

[Español](#español) · [English](#english)

---

## Español

CLI y biblioteca en Python para consultar catálogos bibliográficos abiertos (Open Library, Internet Archive, Wikidata) con el fin de verificar si existen ediciones registradas de obras históricas en una lengua meta, junto con heurísticas básicas de dominio público.

### Componentes

- `corpus_ineditum/sources/` — Conectores de API para Wikidata (SPARQL), Open Library e Internet Archive.
- `corpus_ineditum/audit/` — Búsqueda de traducciones en múltiples fuentes (`TranslationAuditor`) y descubrimiento de candidatos en Wikidata (`DiscoveryEngine`).
- `corpus_ineditum/core/` — Esquemas SQLModel para obras, autores, ediciones, registros de auditoría y bitácoras de evidencia.
- `corpus_ineditum/cli/` — Interfaz de línea de comandos con Typer (`audit`, `discover`).
- `corpus_ineditum/web/` — Interfaz web local mínima con FastAPI.
- `js/corpus-engine.js` — Módulo JavaScript independiente para filtrar lotes de auditoría en JSONL, evaluar reglas de dominio público (`LIFE_70`, `LIFE_80`, `US`) y exportar informes en Markdown.
- `initial_corpus.jsonl` — Lote de salida con 50 obras en alemán verificadas en Open Library e Internet Archive en busca de registros en español (`es`).

### Instalación

Requiere Python 3.10+.

```bash
git clone https://github.com/lorenhey/corpus-ineditum.git
cd corpus-ineditum
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux / macOS:
source venv/bin/activate

pip install -e .
```

### Uso

Auditar una obra individual en Open Library e Internet Archive:

```bash
corpus-ineditum audit "De rerum natura" --author "Lucretius" --target-language es
```

Consultar Wikidata para obtener candidatos en una lengua de origen y ejecutar auditorías:

```bash
corpus-ineditum discover --source-language de --target-language es --limit 5
```

La salida de la CLI se muestra en español por defecto; puede cambiarse a inglés con `--lang en`.

### Pruebas

```bash
pytest -v tests/
node tests/test_corpus_engine.js
```

### Limitaciones

- Los resultados reflejan únicamente lo indexado por las API consultadas (Open Library, Internet Archive, Wikidata) al momento de la consulta.
- La ausencia de coincidencias en estos catálogos no demuestra que una traducción no exista; títulos alternativos, traducciones indirectas, traducciones parciales y catálogos no indexados quedan fuera de alcance.
- Los dictámenes de dominio público son heurísticas básicas fundadas en el año de fallecimiento del autor o el año de publicación y no constituyen asesoramiento jurídico.

### Licencia

Dedicado al dominio público bajo [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (ver [`LICENSE`](LICENSE)).

Las dependencias externas de Python listadas en `pyproject.toml` conservan sus propias licencias. Los registros bibliográficos en `initial_corpus.jsonl` y `data/corpus-dataset.js` provienen de consultas a Wikidata, Open Library e Internet Archive.

---

## English

Python CLI and library for querying open bibliographic catalogs (Open Library, Internet Archive, Wikidata) to check whether historical works have recorded editions in a target language, along with basic public-domain heuristics.

### Components

- `corpus_ineditum/sources/` — API connectors for Wikidata (SPARQL), Open Library, and Internet Archive.
- `corpus_ineditum/audit/` — Multi-source translation lookup (`TranslationAuditor`) and Wikidata candidate discovery (`DiscoveryEngine`).
- `corpus_ineditum/core/` — SQLModel schemas for works, authors, editions, audit records, and evidence logs.
- `corpus_ineditum/cli/` — Typer CLI (`audit`, `discover`).
- `corpus_ineditum/web/` — Minimal local FastAPI interface.
- `js/corpus-engine.js` — Standalone JavaScript module for filtering JSONL audit batches, evaluating public-domain rules (`LIFE_70`, `LIFE_80`, `US`), and exporting Markdown reports.
- `initial_corpus.jsonl` — Batch output of 50 German-language works checked against Open Library and Internet Archive for Spanish (`es`) records.

### Installation

Requires Python 3.10+.

```bash
git clone https://github.com/lorenhey/corpus-ineditum.git
cd corpus-ineditum
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux / macOS:
source venv/bin/activate

pip install -e .
```

### Usage

Audit a single work against Open Library and Internet Archive:

```bash
corpus-ineditum audit "De rerum natura" --author "Lucretius" --target-language es
```

Query Wikidata for candidates in a source language and run audits:

```bash
corpus-ineditum discover --source-language de --target-language es --limit 5
```

CLI output defaults to Spanish (`--lang es`); pass `--lang en` for English output.

### Tests

```bash
pytest -v tests/
node tests/test_corpus_engine.js
```

### Limitations

- Results only reflect what is indexed by the queried APIs (Open Library, Internet Archive, Wikidata) at query time.
- No match in these catalogs does not prove that a translation does not exist; alternate titles, indirect translations, partial translations, and unindexed catalogs are not captured.
- Public-domain outputs are basic heuristics based on author death year or publication year and are not legal advice.

### License

Dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (see [`LICENSE`](LICENSE)).

External Python dependencies listed in `pyproject.toml` retain their own licenses. Bibliographic records in `initial_corpus.jsonl` and `data/corpus-dataset.js` originate from Wikidata, Open Library, and Internet Archive queries.