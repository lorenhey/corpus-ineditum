/**
 * CORPUS INEDITUM — Motor de arqueología bibliográfica y auditoría de traducciones
 * CORPUS INEDITUM — Bibliographic Archaeology & Translation Audit Engine
 * v1.1.0
 *
 * Motor epistémico para localizar, auditar y clasificar obras históricas sin traducción registrada
 * en una lengua meta (en particular español 'es'). / Epistemic engine for discovering, auditing,
 * and ranking historical works that have never crossed into a target language (especially 'es').
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.CorpusEngine = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {

    // Enums matching core/enums.py
    const TranslationStatus = {
        TRANSLATION_CONFIRMED: "TRANSLATION_CONFIRMED",
        TRANSLATION_PROBABLE: "TRANSLATION_PROBABLE",
        TRANSLATION_POSSIBLE: "TRANSLATION_POSSIBLE",
        NO_TRANSLATION_FOUND: "NO_TRANSLATION_FOUND",
        STRONG_NO_TRANSLATION_EVIDENCE: "STRONG_NO_TRANSLATION_EVIDENCE",
        INSUFFICIENT_EVIDENCE: "INSUFFICIENT_EVIDENCE",
        UNRESOLVED: "UNRESOLVED"
    };

    const PublicDomainStatus = {
        PUBLIC_DOMAIN_CONFIRMED: "PUBLIC_DOMAIN_CONFIRMED",
        LIKELY_PUBLIC_DOMAIN: "LIKELY_PUBLIC_DOMAIN",
        UNCERTAIN: "UNCERTAIN",
        NOT_PUBLIC_DOMAIN: "NOT_PUBLIC_DOMAIN"
    };

    const ObscurityLabel = {
        EXTREMELY_OBSCURE: "EXTREMELY_OBSCURE",
        OBSCURE: "OBSCURE",
        MODERATE: "MODERATE",
        WELL_KNOWN: "WELL_KNOWN",
        CANONICAL: "CANONICAL"
    };

    const LanguageNames = {
        de: "Alemán (Deutsch)",
        la: "Latín (Latina)",
        fr: "Francés (Français)",
        it: "Italiano (Italiano)",
        en: "Inglés (English)",
        grc: "Griego Antiguo (Ἑλληνική)",
        es: "Español (Castellano)",
        pt: "Portugués (Português)",
        nl: "Neerlandés (Nederlands)",
        ru: "Ruso (Русский)"
    };

    const LanguageNamesEn = {
        de: "German (Deutsch)",
        la: "Latin (Latina)",
        fr: "French (Français)",
        it: "Italian (Italiano)",
        en: "English (English)",
        grc: "Ancient Greek (Ἑλληνική)",
        es: "Spanish (Español)",
        pt: "Portuguese (Português)",
        nl: "Dutch (Nederlands)",
        ru: "Russian (Русский)"
    };

    function getLanguageName(code, lang = "es") {
        const map = lang === "en" ? LanguageNamesEn : LanguageNames;
        return map[code] || code;
    }

    /**
     * Assesses Public Domain status based on author death year and publication year.
     * 
     * @param {Object} options
     * @param {number|null} options.authorDeathYear
     * @param {number|null} options.publicationYear
     * @param {number} [options.currentYear=new Date().getFullYear()]
     * @param {string} [options.jurisdiction="LIFE_70"] - LIFE_70 (EU/Arg), LIFE_80 (ES/CO), US (pre-1929)
     * @returns {Object} { status, pmaYears, yearsSincePublication, ruleApplied, explanation }
     */
    function assessPublicDomain({ authorDeathYear, publicationYear, currentYear, jurisdiction = "LIFE_70", lang = "es" }) {
        const isEn = lang === "en";
        const yearNow = currentYear || new Date().getFullYear();
        let pma = null;
        let yearsSincePub = null;

        if (authorDeathYear && Number.isFinite(Number(authorDeathYear))) {
            pma = yearNow - Number(authorDeathYear);
        }
        if (publicationYear && Number.isFinite(Number(publicationYear))) {
            yearsSincePub = yearNow - Number(publicationYear);
        }

        // US Rule: published before Jan 1, 1929 is public domain
        if (jurisdiction === "US") {
            if (publicationYear && Number(publicationYear) < 1929) {
                return {
                    status: PublicDomainStatus.LIKELY_PUBLIC_DOMAIN,
                    pmaYears: pma,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: "US Copyright (Published < 1929)",
                    explanation: isEn
                        ? `Published in ${publicationYear} (< 1929); entered the U.S. federal public domain.`
                        : `Publicado en ${publicationYear} (< 1929), ingresó al dominio público federal en EE.UU.`
                };
            }
            if (pma !== null && pma > 70) {
                return {
                    status: PublicDomainStatus.LIKELY_PUBLIC_DOMAIN,
                    pmaYears: pma,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: "US Life + 70",
                    explanation: isEn
                        ? `Author died ${pma} years ago (> 70 years post mortem auctoris).`
                        : `Autor fallecido hace ${pma} años (> 70 años pma).`
                };
            }
        }

        // Spain / Colombia / Extended Life + 80
        if (jurisdiction === "LIFE_80") {
            if (pma !== null) {
                if (pma > 80) {
                    return {
                        status: PublicDomainStatus.LIKELY_PUBLIC_DOMAIN,
                        pmaYears: pma,
                        yearsSincePublication: yearsSincePub,
                        ruleApplied: isEn ? "Life + 80 (Spain / Colombia)" : "Life + 80 (España / Colombia)",
                        explanation: isEn
                            ? `Author died ${pma} years ago (> 80 years post mortem auctoris).`
                            : `Autor fallecido hace ${pma} años (> 80 años post mortem auctoris).`
                    };
                } else if (pma >= 0) {
                    return {
                        status: PublicDomainStatus.NOT_PUBLIC_DOMAIN,
                        pmaYears: pma,
                        yearsSincePublication: yearsSincePub,
                        ruleApplied: "Life + 80",
                        explanation: isEn
                            ? `Author died ${pma} years ago; still protected under the 80-year term.`
                            : `Autor fallecido hace ${pma} años; aún protegido por la regla de 80 años.`
                    };
                }
            }
        }

        // Standard Life + 70 (Argentina Ley 11.723, Unión Europea, Convención de Berna)
        if (pma !== null) {
            if (pma > 70) {
                return {
                    status: PublicDomainStatus.LIKELY_PUBLIC_DOMAIN,
                    pmaYears: pma,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: isEn ? "Life + 70 (Berne / Argentina / EU)" : "Life + 70 (Berna / Argentina / UE)",
                    explanation: isEn
                        ? `Author died ${pma} years ago (> 70 years post mortem). Under standard public domain.`
                        : `Autor fallecido hace ${pma} años (> 70 años post mortem). En dominio público estándar.`
                };
            } else if (pma >= 0) {
                return {
                    status: PublicDomainStatus.NOT_PUBLIC_DOMAIN,
                    pmaYears: pma,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: "Life + 70",
                    explanation: isEn
                        ? `Author died ${pma} years ago. Economic rights expire 70 years post mortem auctoris.`
                        : `Autor fallecido hace ${pma} años. Los derechos patrimoniales expiran a los 70 años p.m.a.`
                };
            }
        }

        // Fallback: publication year heuristics when author death is unknown
        if (yearsSincePub !== null) {
            if (yearsSincePub > 120) {
                return {
                    status: PublicDomainStatus.LIKELY_PUBLIC_DOMAIN,
                    pmaYears: null,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: isEn ? "Publication > 120 years (Heuristic)" : "Publicación > 120 años (Heurística)",
                    explanation: isEn
                        ? `Published ${yearsSincePub} years ago. High certainty of public domain by biological lifespan heuristic.`
                        : `Publicado hace ${yearsSincePub} años. Con alta certidumbre en dominio público por presunción de vida biológica.`
                };
            }
            if (yearsSincePub < 70) {
                return {
                    status: PublicDomainStatus.NOT_PUBLIC_DOMAIN,
                    pmaYears: null,
                    yearsSincePublication: yearsSincePub,
                    ruleApplied: isEn ? "Publication < 70 years" : "Publicación < 70 años",
                    explanation: isEn
                        ? `Published only ${yearsSincePub} years ago. Likely still protected under active copyright.`
                        : `Publicado hace solo ${yearsSincePub} años. Probablemente protegido bajo derechos vigentes.`
                };
            }
        }

        return {
            status: PublicDomainStatus.UNCERTAIN,
            pmaYears: pma,
            yearsSincePublication: yearsSincePub,
            ruleApplied: isEn ? "Insufficient data" : "Datos insuficientes",
            explanation: isEn
                ? "Neither author death year nor a reliable first publication year is available."
                : "No se dispone de año de muerte ni de fecha fehaciente de primera publicación."
        };
    }

    /**
     * Calculates coverage score based on consulted catalog sources and queries.
     * 
     * @param {Array<Object>} evidences - Array of Evidence records
     * @param {number} [totalPotentialSources=2]
     * @returns {Object} { score, successCount, failedCount, qualityLabel }
     */
    function calculateCoverageScore(evidences = [], totalPotentialSources = 2) {
        if (!Array.isArray(evidences) || evidences.length === 0) {
            return {
                score: 0,
                successCount: 0,
                failedCount: 0,
                qualityLabel: "INSUFFICIENT"
            };
        }

        let successCount = 0;
        let failedCount = 0;

        evidences.forEach(ev => {
            const summary = (ev.result_summary || ev.result || "").toLowerCase();
            if (summary.includes("failed") || summary.includes("error") || summary.includes("timeout")) {
                failedCount++;
            } else {
                successCount++;
            }
        });

        const denom = Math.max(totalPotentialSources, evidences.length);
        const score = Math.min(100, Math.round((successCount / denom) * 100));

        let qualityLabel = "LOW";
        if (score >= 80) qualityLabel = "EXHAUSTIVE";
        else if (score >= 50) qualityLabel = "MODERATE";

        return {
            score,
            successCount,
            failedCount,
            qualityLabel
        };
    }

    /**
     * Calculates an obscurity index (0-100) based on surviving editions, digital scans, and visibility.
     * 
     * @param {Object} metrics
     * @param {number} [metrics.editionsCount=0]
     * @param {number} [metrics.digitalizationsCount=0]
     * @param {number} [metrics.sitelinksCount=0]
     * @param {number} [metrics.holdingsCount=0]
     * @returns {Object} { score, label, description }
     */
    function calculateObscurityScore({ editionsCount = 0, digitalizationsCount = 0, sitelinksCount = 0, holdingsCount = 0, lang = "es" }) {
        const isEn = lang === "en";
        // High editions/scans/sitelinks => LOW obscurity (well known).
        // Low editions/scans/sitelinks => HIGH obscurity (hidden gem).
        let visibility = 0;

        // Editions weight (up to 35 pts)
        visibility += Math.min(35, (editionsCount || 0) * 3);

        // Digitalizations weight (up to 30 pts)
        visibility += Math.min(30, (digitalizationsCount || 0) * 4);

        // Wikipedia sitelinks / authority links (up to 25 pts)
        visibility += Math.min(25, (sitelinksCount || 0) * 5);

        // Holdings in major libraries (up to 10 pts)
        visibility += Math.min(10, (holdingsCount || 0) * 2);

        // Obscurity is inverse of visibility
        const score = Math.max(0, Math.min(100, Math.round(100 - visibility)));

        let label = ObscurityLabel.MODERATE;
        let description = isEn
            ? "Work with moderate academic or bibliographic visibility."
            : "Obra con visibilidad académica o bibliográfica media.";

        if (score >= 85) {
            label = ObscurityLabel.EXTREMELY_OBSCURE;
            description = isEn
                ? "Virtually absent from contemporary holdings; singular bibliographic witness."
                : "Prácticamente inhallable en fondos contemporáneos; testigo bibliográfico singular.";
        } else if (score >= 65) {
            label = ObscurityLabel.OBSCURE;
            description = isEn
                ? "Few surviving copies or editions; scarce digital presence."
                : "Pocos ejemplares o ediciones sobrevivientes; escasa presencia digital.";
        } else if (score <= 25) {
            label = ObscurityLabel.CANONICAL;
            description = isEn
                ? "Widely circulated canonical text in its original language; extensively edited."
                : "Texto clásico de amplia circulación en su idioma de origen; profusamente editado.";
        } else if (score <= 45) {
            label = ObscurityLabel.WELL_KNOWN;
            description = isEn
                ? "Well-known work with multiple reference editions."
                : "Obra conocida con múltiples ediciones de referencia.";
        }

        return {
            score,
            label,
            description
        };
    }

    /**
     * Evaluates accumulated evidence to determine translation status.
     * 
     * @param {Object} options
     * @param {string} options.targetLang - e.g. "es"
     * @param {Array<Object>} options.evidences - Catalog query records
     * @param {number} [options.targetEditionsFound=0]
     * @param {number} [options.originalEditionsFound=0]
     * @returns {Object} { status, coverageScore, conclusionNotes, confidence }
     */
    function evaluateAuditEvidence({ targetLang = "es", evidences = [], targetEditionsFound = 0, originalEditionsFound = 0, lang = "es" }) {
        const isEn = lang === "en";
        const coverage = calculateCoverageScore(evidences);

        if (targetEditionsFound > 0) {
            return {
                status: TranslationStatus.TRANSLATION_POSSIBLE,
                coverageScore: coverage.score,
                conclusionNotes: isEn
                    ? `Detected ${targetEditionsFound} potential record(s) in ${targetLang.toUpperCase()}. Manual philological review is required to rule out false positives or partial adaptations.`
                    : `Se detectaron ${targetEditionsFound} posibles registros en ${targetLang.toUpperCase()}. Requiere cotejo filológico manual para descartar falsos positivos o adaptaciones parciales.`,
                confidence: "MODERATE"
            };
        }

        if (coverage.successCount >= 1 && coverage.score >= 50) {
            return {
                status: TranslationStatus.STRONG_NO_TRANSLATION_EVIDENCE,
                coverageScore: coverage.score,
                conclusionNotes: isEn
                    ? `No translation into ${targetLang.toUpperCase()} was identified in the consulted catalogs (${coverage.successCount} successful source(s)). This constitutes strong negative evidence, though not absolute ontological proof of non-existence.`
                    : `No se identificó ninguna traducción al ${targetLang.toUpperCase()} en los catálogos consultados (${coverage.successCount} fuentes exitosas). Constituye evidencia negativa robusta, aunque no prueba absoluta ontológica de inexistencia.`,
                confidence: coverage.score >= 80 ? "HIGH" : "MODERATE"
            };
        }

        if (coverage.successCount > 0) {
            return {
                status: TranslationStatus.NO_TRANSLATION_FOUND,
                coverageScore: coverage.score,
                conclusionNotes: isEn
                    ? `No matches were found, but search coverage (${coverage.score}%) is limited.`
                    : `No se hallaron coincidencias, pero la cobertura de búsqueda (${coverage.score}%) es acotada.`,
                confidence: "LOW"
            };
        }

        return {
            status: TranslationStatus.INSUFFICIENT_EVIDENCE,
            coverageScore: coverage.score,
            conclusionNotes: isEn
                ? "Queries to primary sources failed or were inconclusive due to network errors or API rate limits."
                : "Las consultas a las fuentes principales fallaron o resultaron inconcluyentes por cortes de red o límites de API.",
            confidence: "UNKNOWN"
        };
    }

    /**
     * Extracts edition and digitalization counts from catalog evidence summaries when explicit fields are absent.
     *
     * @param {Array<Object>} evidences
     * @returns {Object} { editionsCount, digitalizationsCount, hasCatalogData }
     */
    function extractCountsFromEvidences(evidences = []) {
        let editionsCount = 0;
        let digitalizationsCount = 0;
        let hasCatalogData = false;

        if (!Array.isArray(evidences)) {
            return { editionsCount, digitalizationsCount, hasCatalogData };
        }

        evidences.forEach(ev => {
            const text = String(ev.result || ev.result_summary || "");
            const match = text.match(/Total\s+(\d+)\s+editions?\s+found/i);
            if (match) {
                hasCatalogData = true;
                const count = Number(match[1]);
                const sourceName = String(ev.source || "").toLowerCase();
                if (sourceName.includes("archive")) {
                    digitalizationsCount += count;
                } else {
                    editionsCount += count;
                }
            }
        });

        return { editionsCount, digitalizationsCount, hasCatalogData };
    }

    /**
     * Full audit of a work object.
     */
    function auditWork(work, targetLang = "es", options = {}) {
        const lang = options.lang === "en" ? "en" : "es";
        const isEn = lang === "en";
        const authorDeathYear = work.authorDeathYear || (work.author && work.author.death_year) || work.author_death_year || null;
        const publicationYear = work.estimated_year || work.estimated_first_publication_year || null;
        const explicitJurisdiction = Boolean(options.jurisdiction);

        const pd = assessPublicDomain({
            authorDeathYear,
            publicationYear,
            currentYear: options.currentYear,
            jurisdiction: options.jurisdiction || "LIFE_70",
            lang
        });

        const evidences = Array.isArray(work.evidences) ? work.evidences : [];
        const targetEditions = work.target_editions_count || 0;
        const parsedCounts = extractCountsFromEvidences(evidences);
        const originalEditions = work.original_editions_count !== undefined
            ? work.original_editions_count
            : parsedCounts.editionsCount;
        const digitalizationsCount = work.digitalizations_count !== undefined
            ? work.digitalizations_count
            : parsedCounts.digitalizationsCount;

        const auditResult = evaluateAuditEvidence({
            targetLang,
            evidences,
            targetEditionsFound: targetEditions,
            originalEditionsFound: originalEditions,
            lang
        });

        const hasObscurityData =
            work.original_editions_count !== undefined ||
            work.digitalizations_count !== undefined ||
            work.sitelinks_count !== undefined ||
            work.holdings_count !== undefined ||
            parsedCounts.hasCatalogData;

        const obscurity = hasObscurityData
            ? calculateObscurityScore({
                editionsCount: originalEditions,
                digitalizationsCount: digitalizationsCount,
                sitelinksCount: work.sitelinks_count || 0,
                holdingsCount: work.holdings_count || 0,
                lang
            })
            : {
                score: null,
                label: "UNKNOWN",
                description: isEn
                    ? "No quantitative catalog data available to estimate bibliographic obscurity."
                    : "Sin datos cuantitativos de catálogos para estimar oscuridad bibliográfica.",
                insufficientData: true
            };

        return {
            title: work.title || work.canonical_title,
            author: typeof work.author === 'string'
                ? work.author
                : (work.author ? work.author.name : (isEn ? "Unknown" : "Desconocido")),
            original_language: work.original_language || "de",
            target_language: targetLang,
            estimated_year: publicationYear,
            author_death_year: authorDeathYear,
            status: work.status || auditResult.status,
            coverage_score: work.coverage_score !== undefined ? work.coverage_score : auditResult.coverageScore,
            pd_status: explicitJurisdiction ? pd.status : (work.pd_status || pd.status),
            pd_details: pd,
            obscurity: obscurity,
            conclusion: work.conclusion || auditResult.conclusionNotes,
            evidences: evidences
        };
    }

    /**
     * Parses a JSON Lines string into an array of work records.
     */
    function parseCorpusJsonl(jsonlString) {
        if (!jsonlString || typeof jsonlString !== 'string') return [];
        const lines = jsonlString.trim().split(/\r?\n/);
        const records = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            try {
                const parsed = JSON.parse(line);
                records.push(parsed);
            } catch (err) {
                console.warn(`Error parsing line ${i + 1}: ${err.message}`);
            }
        }
        return records;
    }

    /**
     * Serializes an array of work records to JSON Lines.
     */
    function serializeCorpusJsonl(records) {
        if (!Array.isArray(records)) return "";
        return records.map(r => JSON.stringify(r)).join("\n");
    }

    /**
     * Filters an array of work items.
     */
    function filterCorpus(corpus = [], filters = {}) {
        if (!Array.isArray(corpus)) return [];

        return corpus.filter(item => {
            // Text search
            if (filters.search) {
                const q = filters.search.toLowerCase().trim();
                const title = (item.title || "").toLowerCase();
                const author = (typeof item.author === 'string' ? item.author : (item.author?.name || "")).toLowerCase();
                if (!title.includes(q) && !author.includes(q)) return false;
            }

            // Language
            if (filters.language && filters.language !== "ALL") {
                if (item.original_language !== filters.language) return false;
            }

            // Century
            if (filters.century && filters.century !== "ALL") {
                const year = Number(item.estimated_year);
                if (Number.isFinite(year)) {
                    const cent = Math.ceil(year / 100);
                    if (Number(filters.century) !== cent) return false;
                } else {
                    return false;
                }
            }

            // Status
            if (filters.status && filters.status !== "ALL") {
                if (item.status !== filters.status) return false;
            }

            // Public Domain
            if (filters.pd_status && filters.pd_status !== "ALL") {
                if (item.pd_status !== filters.pd_status) return false;
            }

            return true;
        });
    }

    /**
     * Computes aggregate statistical metrics over a corpus.
     */
    function computeCorpusStats(corpus = []) {
        const stats = {
            total: corpus.length,
            languages: {},
            centuries: {},
            statusCounts: {},
            pdCounts: {},
            averageCoverage: 0,
            strongNegativeEvidenceRatio: 0,
            publicDomainRatio: 0
        };

        if (corpus.length === 0) return stats;

        let totalCoverage = 0;
        let strongNegCount = 0;
        let pdCount = 0;

        corpus.forEach(item => {
            // Language
            const lang = item.original_language || "unknown";
            stats.languages[lang] = (stats.languages[lang] || 0) + 1;

            // Century
            const yr = Number(item.estimated_year);
            if (Number.isFinite(yr)) {
                const cent = Math.ceil(yr / 100);
                stats.centuries[`Siglo ${cent}`] = (stats.centuries[`Siglo ${cent}`] || 0) + 1;
            }

            // Status
            const st = item.status || "UNRESOLVED";
            stats.statusCounts[st] = (stats.statusCounts[st] || 0) + 1;
            if (st === TranslationStatus.STRONG_NO_TRANSLATION_EVIDENCE) {
                strongNegCount++;
            }

            // Public domain
            const pd = item.pd_status || PublicDomainStatus.UNCERTAIN;
            stats.pdCounts[pd] = (stats.pdCounts[pd] || 0) + 1;
            if (pd === PublicDomainStatus.LIKELY_PUBLIC_DOMAIN || pd === PublicDomainStatus.PUBLIC_DOMAIN_CONFIRMED) {
                pdCount++;
            }

            totalCoverage += (Number(item.coverage_score) || 0);
        });

        stats.averageCoverage = Math.round(totalCoverage / corpus.length);
        stats.strongNegativeEvidenceRatio = Math.round((strongNegCount / corpus.length) * 100);
        stats.publicDomainRatio = Math.round((pdCount / corpus.length) * 100);

        return stats;
    }

    /**
     * Generates a complete Markdown editorial dossier for publishing houses (Domicilio indeterminado).
     */
    function generateEditorialDossier(auditData, lang = "es") {
        const isEn = lang === "en";
        const w = auditData;
        const author = typeof w.author === 'string'
            ? w.author
            : (w.author ? w.author.name : (isEn ? "Anonymous" : "Anónimo"));
        const langName = getLanguageName(w.original_language, lang);
        const targetCode = w.target_language || "es";
        const targetName = getLanguageName(targetCode, lang);

        let evidenceRows = "";
        if (Array.isArray(w.evidences) && w.evidences.length > 0) {
            evidenceRows = w.evidences.map(ev => {
                return `| **${ev.source}** | \`${ev.query || ev.query_type}\` | ${ev.result || ev.result_summary} |`;
            }).join("\n");
        } else {
            evidenceRows = isEn
                ? "| (No detailed sources) | - | - |"
                : "| (Sin fuentes detalladas) | - | - |";
        }

        if (isEn) {
            return `# ARCHAEOLOGICAL EDITORIAL DOSSIER: ${w.title}
**Instrument:** CORPUS INEDITUM (v1.1.0)  
**Issue Date:** ${new Date().toISOString().split('T')[0]}  
**Editorial Destination:** Domicilio indeterminado / Historical Translation Scouting

---

## 1. Bibliographic Identification (FRBR Work)
- **Canonical Title:** *${w.title}*
- **Author / Responsibility:** ${author}
- **Original Language:** ${langName} (\`${w.original_language}\`)
- **Audited Target Language:** ${targetName} (\`${targetCode}\`)
- **Estimated Publication Year:** ${w.estimated_year || "N/A"}
- **Author Death Year:** ${w.author_death_year ? `${w.author_death_year} CE` : "Unknown / Unrecorded"}

## 2. Epistemic Translation Verdict
- **Audit Status:** \`${w.status}\`
- **Search Coverage Score:** **${w.coverage_score}%**
- **Auditor Conclusion:**
  > ${w.conclusion || "No verdict recorded."}

### Applied Epistemic Principle
> *The absence of records in open catalogs constitutes strong negative evidence regarding commercial or academic editions in the target language, but does not amount to absolute ontological proof that no manuscript or ephemeral version has ever existed.*

## 3. Authority Source Evidence Log
| Consulted Source | Search Strategy | Recorded Result |
| :--- | :--- | :--- |
${evidenceRows}

## 4. Intellectual Property & Public Domain Status
- **Assessment:** \`${w.pd_status}\`
- **Rule:** ${w.pd_details?.ruleApplied || "Life + 70"}
- **Legal Rationale:** ${w.pd_details?.explanation || "Preliminary heuristic assessment subject to legal verification."}

## 5. Editorial Directive (Domicilio Indeterminado Doctrine)
> **Direct Translation Principle:** *Translations are not translated from translations*. If this work is selected for publication in the target language, the source text must be collated directly against the original printed or manuscript witness in \`${w.original_language}\` (first edition or high-resolution scan), excluding any mediation via third-language versions.

---
*Automatically generated by the Corpus Ineditum audit engine.*
`;
        }

        return `# DOSSIER EDITORIAL ARQUEOLÓGICO: ${w.title}
**Instrumento:** CORPUS INEDITUM (v1.1.0)  
**Fecha de Emisión:** ${new Date().toISOString().split('T')[0]}  
**Destino Editorial:** Domicilio indeterminado / Scouting de Traducción Histórica

---

## 1. Identificación Bibliográfica (FRBR Work)
- **Título Canónico:** *${w.title}*
- **Autor / Responsabilidad:** ${author}
- **Idioma Original:** ${langName} (\`${w.original_language}\`)
- **Idioma Destino Auditado:** ${targetName} (\`${w.target_language || "es"}\`)
- **Año de Publicación Estimado:** ${w.estimated_year || "S/D"}
- **Fallecimiento del Autor:** ${w.author_death_year ? `${w.author_death_year} d.C.` : "Desconocido / No registrado"}

## 2. Dictamen Epistémico de Traducción
- **Estado de Auditoría:** \`${w.status}\`
- **Índice de Cobertura de Búsqueda:** **${w.coverage_score}%**
- **Conclusión del Auditor:**
  > ${w.conclusion || "Sin dictamen."}

### Principio Epistémico Aplicado
> *La ausencia de registro en catálogos abiertos constituye una evidencia negativa robusta respecto de la existencia de ediciones comerciales o académicas en la lengua meta, pero no equivale a una prueba ontológica absoluta de que jamás haya existido una versión manuscrita o efímera.*

## 3. Registro de Evidencias en Fuentes de Autoridad
| Fuente Consultada | Estrategia de Búsqueda | Resultado Obtenido |
| :--- | :--- | :--- |
${evidenceRows}

## 4. Estado de Propiedad Intelectual & Dominio Público
- **Dictamen:** \`${w.pd_status}\`
- **Regla:** ${w.pd_details?.ruleApplied || "Life + 70"}
- **Fundamentación Jurídica:** ${w.pd_details?.explanation || "Evaluación heurística preliminar sujeta a verificación jurídica."}

## 5. Directiva Editorial (Doctrina Domicilio Indeterminado)
> **Principio de Traducción Directa:** *No se traducen traducciones*. Si esta obra es seleccionada para su publicación en lengua castellana, el texto fuente debe ser cotejado directamente sobre el original impreso o manuscrito en \`${w.original_language}\` (edición príncipe o digitalización de alta resolución), excluyendo cualquier intermediación mediante versiones terciarias.

---
*Generado automáticamente por el motor de auditoría de Corpus Ineditum.*
`;
    }

    return {
        TranslationStatus,
        PublicDomainStatus,
        ObscurityLabel,
        LanguageNames,
        LanguageNamesEn,
        getLanguageName,
        assessPublicDomain,
        calculateCoverageScore,
        calculateObscurityScore,
        evaluateAuditEvidence,
        auditWork,
        parseCorpusJsonl,
        serializeCorpusJsonl,
        filterCorpus,
        computeCorpusStats,
        generateEditorialDossier
    };
}));
