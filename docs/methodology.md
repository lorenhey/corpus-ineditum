# Metodología / Methodology

[Español](#español) · [English](#english)

---

## Español

### Epistemología de lo no hallado

El desafío metodológico central de CORPUS INEDITUM es que «la ausencia de evidencia no constituye evidencia de ausencia». Un resultado negativo en un catálogo solo indica que *esa cadena específica* no fue hallada en *ese índice específico* en *ese momento específico*.

Este problema se aborda produciendo **auditorías** en lugar de respuestas booleanas.

#### El proceso de auditoría

1. **Resolución de entidades:** el primer paso consiste en resolver al autor contra un fichero de autoridad (habitualmente Wikidata o VIAF). Conocer la identidad exacta del autor permite reducir falsos positivos debidos a homonimias.
2. **Normalización del título:** se registra el título original junto con sus variantes conocidas.
3. **Búsquedas en lengua meta:** se consultan catálogos filtrando por la lengua meta. Como no se conoce de antemano el eventual título traducido, se busca habitualmente por:
   - Título original (algunas ediciones traducidas lo conservan en los metadatos).
   - Nombre del autor + restricción de lengua meta.
   - Identificador exacto de autoridad del autor (cuando el catálogo lo admite).
4. **Puntuación:** los resultados se evalúan según cuántas fuentes respondieron correctamente y qué coincidencias se encontraron.

### Limitaciones

* **Traducciones intermedias:** una obra traducida del latín al francés en 1700 y luego del francés al español en 1850 puede no figurar vinculada al original latino en ningún catálogo.
* **Traducciones parciales:** las antologías suelen incluir traducciones parciales que no se catalogan a nivel de obra.
* **Ediciones poco frecuentes:** muchas ediciones provinciales del siglo XIX nunca fueron digitalizadas y solo existen en ficheros físicos.

---

## English

### Epistemology of the Unfound

The core methodological challenge of CORPUS INEDITUM is that "absence of evidence is not evidence of absence." A negative search result in a catalog only indicates that *that specific string* was not found in *that specific index* at *that specific time*.

We address this by producing **audits** rather than boolean answers.

#### The Audit Process

1. **Entity Resolution:** The first step is resolving the author against an authority file (usually Wikidata or VIAF). If we know the author's exact identity, we can avoid false positives caused by name collisions.
2. **Title Normalization:** The original title is recorded, along with known variants.
3. **Target Language Searches:** We query catalogs in the target language. Since we don't know what the translated title would be, we usually search by:
   - Original Title (some translated editions include it in the metadata).
   - Author Name + Target Language constraint.
   - Exact Author Authority ID (if the catalog supports it).
4. **Scoring:** The results are scored based on how many sources were successfully queried and what was found.

### Limitations

* **Intermediate Translations:** A work translated from Latin to French in 1700, and then from French to Spanish in 1850, may not be linked to the Latin original in any catalog.
* **Partial Translations:** Anthologies often contain partial translations that are not cataloged at the work level.
* **Obscure Editions:** Many 19th-century provincial editions were never digitized and exist only in physical card catalogs.