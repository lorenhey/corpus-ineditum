# Evaluación de dominio público / Public Domain Assessment

[Español](#español) · [English](#english)

---

## Español

CORPUS INEDITUM ofrece una evaluación básica del estado de dominio público de una obra.

> [!WARNING]
> Las evaluaciones de dominio público generadas por esta herramienta son heurísticas orientativas para la investigación y NO constituyen asesoramiento jurídico.

### Complejidad jurisdiccional

Los plazos de derechos de autor varían según la jurisdicción. La implementación principal en Python asume una regla estándar de «vida del autor + 70 años» (*Life + 70*), vigente en la Unión Europea, Argentina y numerosos países.

Si se conoce el año de fallecimiento del autor y transcurrieron más de 70 años, la obra se marca como `LIKELY_PUBLIC_DOMAIN`.  
Si se desconoce el año de fallecimiento pero la obra fue publicada hace más de 120 años, también se marca como `LIKELY_PUBLIC_DOMAIN`.

### Mejoras futuras

Iteraciones futuras de la CLI pueden evaluar jurisdicciones específicas mediante un argumento explícito:
`--jurisdiction US` (que aplicaría reglas como el umbral de publicación anterior a 1928).

---

## English

CORPUS INEDITUM provides a basic evaluation of a work's public domain status.

> [!WARNING]
> The public domain assessments provided by this tool are heuristics intended to aid research. They do NOT constitute legal advice.

### Jurisdictional Complexity

Copyright terms vary significantly by jurisdiction. The core implementation currently assumes a standard "Life + 70 years" rule, which is common in the EU and many other countries.

If the author's death date is known and occurred more than 70 years ago, the work is flagged as `LIKELY_PUBLIC_DOMAIN`.  
If the author's death date is unknown, but the work was published more than 120 years ago, it is also flagged as `LIKELY_PUBLIC_DOMAIN`.

### Future Improvements

Future iterations could evaluate specific jurisdictions by accepting an argument:
`--jurisdiction US` (which would trigger rules like the 1928 threshold).