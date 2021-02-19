# Índice de oscuridad / Obscurity Score

[Español](#español) · [English](#english)

---

## Español

No todas las obras sin traducción tienen el mismo perfil bibliográfico. Algunas son textos ampliamente conocidos que simplemente no llegaron a una lengua determinada, mientras que otras han quedado casi por completo fuera de circulación.

CORPUS INEDITUM implementa un puntaje `obscurity_score` (0–100) y una etiqueta `ObscurityLabel` para ordenar candidatos.

### Heurísticas

El puntaje es deliberadamente experimental y considera:

1. **Cantidad de ediciones conocidas:** si Open Library registra 50 ediciones, la obra no es oscura.
2. **Presencia en bibliotecas:** (por implementar) existencias en catálogos colectivos como WorldCat.
3. **Cantidad de digitalizaciones:** si un libro fue escaneado 20 veces en Internet Archive, cuenta con interés sostenido.
4. **Enlaces en Wikipedia (*sitelinks*):** las obras sin artículos en Wikipedia suelen ser menos conocidas.

### Interpretación

* `EXTREMELY_OBSCURE`: muy pocas ediciones, sin página en Wikipedia y cero o una digitalización.
* `OBSCURE`: pocas ediciones sobrevivientes; conocida principalmente en un nicho especializado.
* `WELL_KNOWN`: numerosas ediciones, ampliamente disponible en su lengua original.

---

## English

Not all untranslated books are equally interesting. Some are extremely well-known works that happen to have missed a particular language, while others have been entirely forgotten by history.

CORPUS INEDITUM implements an `obscurity_score` (0-100) and an `ObscurityLabel` to help rank candidates.

### Heuristics

The score is deliberately experimental. It takes into account:

1. **Number of known editions:** If Open Library knows about 50 editions, the work is not obscure.
2. **Library holdings:** (To be implemented) Presence in major catalogs like WorldCat.
3. **Number of digitalizations:** If a book has been scanned 20 times on Internet Archive, it is of interest to someone.
4. **Wikipedia Sitelinks:** Works without Wikipedia pages are generally more obscure.

### Interpretation

* `EXTREMELY_OBSCURE`: Very few editions, no Wikipedia page, zero or one digitalizations.
* `OBSCURE`: A few surviving editions, perhaps known in its niche.
* `WELL_KNOWN`: Many editions, widely available in its original language.