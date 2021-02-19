# Ejemplo de auditoría de traducción / Translation Audit Example

[Español](#español) · [English](#english)

---

## Español

Para comprender el funcionamiento de CORPUS INEDITUM resulta útil recorrer una auditoría completa paso a paso.

### La obra candidata
**Título:** *Die Johannis-Freimaurerloge zum schwarzen Bär im Orient von Hannover 1774 bis 1874*  
**Autor:** Wilhelm Nöldeke  
**Año:** 1875  
**Idioma original:** alemán (`de`)  
**Idioma meta:** español (`es`)

#### 1. Registro bibliográfico original
El sistema descubre esta obra a través de Wikidata (un identificador Q asociado a una entidad de libro). El título puede traducirse aproximadamente como «La logia masónica de San Juan del Oso Negro en el Oriente de Hannover, 1774 a 1874». Se trata de un texto de historia local muy acotado, representativo del tipo de obra poco difundida que suele permanecer sin traducción.

#### 2. Resolución de autoridad
Antes de lanzar las consultas, el sistema intenta resolver la identidad del autor:
* Wikidata confirma a «Wilhelm Nöldeke», autor del siglo XIX.

#### 3. Búsquedas en lengua meta
Se consultan las fuentes configuradas en busca de una traducción al español.

**Estrategia A: búsqueda por título exacto y autor (Internet Archive)**  
Se consulta Internet Archive buscando textos con creador `"Wilhelm Nöldeke"` y coincidencia con el título original (cuando los metadatos lo preservan) o variantes.
* Resultado: `0 editions found` (0 ediciones encontradas)

**Estrategia B: búsqueda por autor (Open Library)**  
Se consulta Open Library para localizar obras de `"Wilhelm Nöldeke"` con ediciones en español.
* Resultado: `0 editions found` (0 ediciones encontradas)

#### 4. Evaluación de derechos
* Fecha de publicación: 1875.
* Fallecimiento del autor: si no consta, se aplica el criterio supletorio por fecha de publicación (`2022 - 1875 = 147 años`).
* Conclusión: `LIKELY_PUBLIC_DOMAIN`.

#### 5. Formulación de la conclusión
El auditor compila la evidencia reunida:

* **Estado:** `STRONG_NO_TRANSLATION_EVIDENCE`
* **Cobertura de búsqueda:** 100/100 (sobre las fuentes configuradas: IA y OL).
* **Notas:** `"No es translation was identified in the consulted catalogues. This is strong negative evidence but not proof that no translation has ever existed."` (No se identificó ninguna traducción al `es` en los catálogos consultados; evidencia negativa robusta, no prueba absoluta de inexistencia).

#### El veredicto humano
Al revisar esta ficha, un editor puede concluir que se trata de una monografía histórica sumamente acotada sobre una logia de Hannover cuya probabilidad de haber sido traducida al español en los siglos XIX o XX es muy baja. Si decide editarla, cuenta con un sustento bibliográfico claro para verificar si constituye una primera edición en español.

---

## English

To understand how CORPUS INEDITUM works, it is helpful to walk through a complete, narrated audit.

### The Candidate
**Title:** *Die Johannis-Freimaurerloge zum schwarzen Bär im Orient von Hannover 1774 bis 1874*  
**Author:** Wilhelm Nöldeke  
**Year:** 1875  
**Original Language:** German (`de`)  
**Target Language:** Spanish (`es`)

#### 1. Original Bibliographic Record
The system discovers this work through Wikidata (Q-ID mapping to a book entity). The title translates roughly to "The Masonic Lodge of St. John of the Black Bear in the Orient of Hanover 1774 to 1874". It is a highly specific, local history text—exactly the kind of obscure work that might have escaped translation.

#### 2. Authority Resolution
Before searching, the system attempts to resolve the author.
* Wikidata confirms "Wilhelm Nöldeke", a 19th-century author.

#### 3. Target-Language Searches
We query our configured sources for a Spanish translation.

**Strategy A: Exact Title & Author Search (Internet Archive)**  
We query the Internet Archive for texts with creator "Wilhelm Nöldeke" and title matching the original (in case the original title is preserved in metadata) or translated variants.
* Result: `0 editions found`

**Strategy B: Author Search (Open Library)**  
We query Open Library for any works by "Wilhelm Nöldeke", looking for Spanish editions.
* Result: `0 editions found`

#### 4. Rights Assessment
* Publication Date: 1875.
* Author Death: (If unknown, we fall back to publication date). 2022 - 1875 = 147 years.
* Conclusion: `LIKELY_PUBLIC_DOMAIN`.

#### 5. Conclusion Formulation
The auditor compiles the evidence.

* **Status:** `STRONG_NO_TRANSLATION_EVIDENCE`
* **Search Coverage:** 100/100 (based on configured sources: IA, OL).
* **Notes:** "No es translation was identified in the consulted catalogues. This is strong negative evidence but not proof that no translation has ever existed."

#### The Human Verdict
An editor reviewing this fiche can conclude: this is an incredibly obscure piece of Masonic history. It is highly probable that it was never translated into Spanish, as the demand for Hanoverian lodge history in the Spanish-speaking world during the late 19th and 20th centuries was presumably minimal. If an editor wishes to publish it, they can proceed with high confidence that they are producing a first edition in that language.