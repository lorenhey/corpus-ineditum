# Modelo de evidencia / Evidence Model

[Español](#español) · [English](#english)

---

## Español

CORPUS INEDITUM utiliza un modelo explícito de evidencia en lugar de ocultar sus conclusiones detrás de un puntaje de probabilidad opaco.

Cada auditoría produce una lista de registros `Evidence`.

### Estructura de la evidencia

Un registro de evidencia contiene:

* `query_type`: estrategia utilizada (p. ej., `"Author+Title exact match"`, `"Authority ID search"`).
* `source`: catálogo consultado (p. ej., `"Internet Archive"`, `"Open Library"`).
* `search_parameters`: parámetros JSON exactos enviados a la fuente.
* `result_summary`: resumen devuelto por la fuente (p. ej., `"Found 0 matches"`, `"Query failed with 503"`).
* `found_candidates`: cantidad de elementos devueltos.

### Estado de traducción

En función de la evidencia acumulada, una auditoría alcanza alguna de las siguientes conclusiones:

* `TRANSLATION_CONFIRMED`: existe prueba irrefutable de traducción.
* `TRANSLATION_PROBABLE`: existen candidatos sólidos que requieren verificación manual.
* `TRANSLATION_POSSIBLE`: existen candidatos difusos (p. ej., coincidencia de autor y año, pero título distinto).
* `STRONG_NO_TRANSLATION_EVIDENCE`: se consultaron con éxito varios catálogos robustos y se obtuvieron cero candidatos.
* `NO_TRANSLATION_FOUND`: las consultas básicas no arrojaron resultados, pero la cobertura fue baja.
* `INSUFFICIENT_EVIDENCE`: las consultas fallaron (p. ej., API no disponibles).
* `UNRESOLVED`: estado inicial antes de completar una auditoría.

De este modo, toda conclusión de «sin traducción» queda siempre vinculada a las búsquedas concretas que no lograron hallarla.

---

## English

CORPUS INEDITUM uses an explicit evidence model. It does not hide its conclusions behind a black-box probability score.

Every audit produces a list of `Evidence` records.

### Structure of Evidence

An evidence record contains:

* `query_type`: What strategy was used (e.g., "Author+Title exact match", "Authority ID search").
* `source`: Which catalog was queried (e.g., "Internet Archive", "Open Library").
* `search_parameters`: The exact JSON parameters sent to the source.
* `result_summary`: What the source returned (e.g., "Found 0 matches", "Query failed with 503").
* `found_candidates`: The number of items returned.

### Translation Status

Based on the accumulated evidence, an audit reaches one of the following conclusions:

* `TRANSLATION_CONFIRMED`: Irrefutable proof of translation exists.
* `TRANSLATION_PROBABLE`: Strong candidates exist but need manual verification.
* `TRANSLATION_POSSIBLE`: Vague candidates exist (e.g., matching author and year, but different title).
* `STRONG_NO_TRANSLATION_EVIDENCE`: Multiple robust catalogs were queried successfully, and zero candidates were found.
* `NO_TRANSLATION_FOUND`: Basic queries returned no results, but coverage was low.
* `INSUFFICIENT_EVIDENCE`: The queries failed (e.g., APIs down).
* `UNRESOLVED`: The default state before an audit is complete.

This ensures that an "untranslated" conclusion is always tethered to the specific searches that failed to find it.