# Limitaciones / Limitations

[Español](#español) · [English](#english)

---

## Español

Esta herramienta es un instrumento de arqueología bibliográfica, no un mecanismo infalible.

### 1. Dependencia de los catálogos
El alcance de la herramienta está estrictamente limitado al alcance de sus fuentes (Open Library, Internet Archive, Wikidata, etc.). Si un libro existe pero nunca fue catalogado en línea, la herramienta no puede detectarlo.

### 2. Límites de tasa de las API
Un descubrimiento intensivo dispara respuestas HTTP 429 (*Too Many Requests*) en las API de los catálogos. Se aplican caché y retroceso exponencial (*backoff*) para mitigarlo, pero las operaciones por lotes deben ejecutarse con moderación.

### 3. Falsos positivos en la resolución de entidades
Si un catálogo agrupa a «Juan Smith» y «John Smith» bajo la misma entidad, la herramienta podría suponer erróneamente que existe una traducción. El resultado depende de la calidad de ficheros de autoridad como VIAF y Wikidata.

### 4. Traducciones con título modificado
Una traducción al español de un libro alemán puede no guardar semejanza formal con el título original. Aunque se intentan búsquedas por autor y coincidencia aproximada, un título completamente distinto puede quedar sin detectar.

### 5. Qué significa «nunca traducido»
Consulte la nota correspondiente en el README. Una obra pudo haberse traducido parcialmente en una revista o de manera privada en manuscrito. «No se halló traducción» significa estrictamente: «no se identificó ninguna traducción en los principales catálogos públicos consultados».

---

## English

This is an instrument of bibliographic archaeology, not magic.

### 1. Catalog Dependencies
The tool's vision is strictly limited to the vision of its sources (Open Library, Internet Archive, Wikidata, etc.). If a book exists but was never cataloged online, the tool cannot find it.

### 2. API Rate Limits
Aggressive discovery will trigger HTTP 429 (Too Many Requests) from catalog APIs. We use caching and backoff to mitigate this, but batch operations should be run patiently.

### 3. False Positives in Entity Resolution
If a catalog groups "Juan Smith" and "John Smith" into the same entity, the tool might incorrectly assume a translation exists. We rely on the quality of authority files like VIAF and Wikidata.

### 4. Retitled Translations
A Spanish translation of a German book might bear no resemblance to the original title. While we attempt fuzzy matching and author-based lookups, a wildly different title might slip through the cracks.

### 5. What does "never translated" mean?
See our note in the README. A book might have been partially translated in a journal, or translated privately in a manuscript. "No translation found" strictly means "No translation was identified in the major public catalogs."