/**
 * CORPUS INEDITUM — Controlador de interfaz estática / Static UI controller
 * v1.1.0
 */

(function () {
    const THEME_STORAGE_KEY = 'corpus-ineditum-theme';
    const LANG_STORAGE_KEY = 'corpus-ineditum-lang';
    const mediaDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    let currentLang = 'es';
    let currentCorpus = [];
    let selectedRawItem = null;
    let selectedAuditedWork = null;
    let activeJurisdiction = 'LIFE_70';

    const I18N = {
        es: {
            pageTitle: 'CORPUS INEDITUM — Repertorio y auditoría bibliográfica de traducciones',
            navAria: 'Navegación y apariencia',
            navCatalog: 'Catálogo',
            navEvaluator: 'Evaluador manual',
            navMethod: 'CLI y método',
            navGithub: 'Repositorio GitHub',
            langLabel: 'Idioma:',
            themeGroupAria: 'Seleccionar tema visual',
            themeLabel: 'Tema:',
            themeSystem: 'Sistema',
            themeDark: 'Oscuro',
            themeLight: 'Claro',
            mastheadSubtitle: 'Repertorio de arqueología bibliográfica y auditoría de obras históricas sin traducción documentada.',
            epistemicStatement: '<strong>Principio metodológico:</strong> la ausencia de registros en catálogos abiertos no constituye prueba absoluta de inexistencia; toda conclusión queda acotada a las fuentes efectivamente consultadas. En criterio editorial («Domicilio indeterminado»), <em>no se traducen traducciones</em>: todo cotejo debe partir de la lengua original.',
            summaryStripAria: 'Resumen del corpus cargado',
            metricTotalLabel: 'Obras en repertorio',
            metricStrongNegLabel: 'Evidencia negativa robusta',
            metricPdLabel: 'Dominio público probable',
            metricAvgCovLabel: 'Cobertura media',
            loadJsonlBtn: 'Cargar JSONL…',
            exportJsonlBtn: 'Exportar JSONL',
            catalogLayoutAria: 'Explorador y ficha de auditoría',
            indexHeading: 'Índice del repertorio',
            filtersLegend: 'Filtros',
            searchLabel: 'Buscar por título o autor',
            searchPlaceholder: 'Ej. Euler, Luther, Bach, Hannover…',
            filterLangLabel: 'Idioma original',
            optAll: 'Todos',
            langDe: 'Alemán (de)',
            langLa: 'Latín (la)',
            langFr: 'Francés (fr)',
            langIt: 'Italiano (it)',
            langEn: 'Inglés (en)',
            langGrc: 'Griego antiguo (grc)',
            langEs: 'Español (es)',
            langPt: 'Portugués (pt)',
            langNl: 'Neerlandés (nl)',
            langRu: 'Ruso (ru)',
            filterCenturyLabel: 'Siglo',
            cent16: 'XVI (1501–1600)',
            cent17: 'XVII (1601–1700)',
            cent18: 'XVIII (1701–1800)',
            cent19: 'XIX (1801–1900)',
            cent20: 'XX (1901–2000)',
            filterStatusLabel: 'Estado epistémico',
            statusStrongNeg: 'Evidencia negativa robusta',
            statusPossible: 'Traducción posible',
            statusNotFound: 'No hallado (baja cobertura)',
            statusInsufficient: 'Evidencia insuficiente',
            filterPdLabel: 'Dominio público',
            pdConfirmed: 'Confirmado',
            pdLikely: 'Probable',
            pdUncertain: 'Incierto',
            pdProtected: 'Protegido',
            resetBtn: 'Restablecer',
            colTitle: 'Título canónico',
            colAuthor: 'Autor',
            colLang: 'Leng.',
            colYear: 'Año',
            colPd: 'Dominio',
            ficheHeading: 'Ficha de auditoría',
            inspectorEmpty: 'Seleccione una obra del índice para consultar su ficha bibliográfica y el registro de fuentes consultadas.',
            dtAuthor: 'Autor',
            dtOrigLang: 'Lengua original',
            dtEstYear: 'Año estimado',
            dtTargetLang: 'Lengua meta',
            dtEpistemicStatus: 'Estado epistémico',
            dtCoverage: 'Cobertura de fuentes',
            verdictHeading: 'Dictamen',
            sourcesHeading: 'Fuentes consultadas',
            evColCatalog: 'Catálogo',
            evColStrategy: 'Estrategia',
            evColResult: 'Resultado registrado',
            ipObscurityHeading: 'Propiedad intelectual y oscuridad bibliográfica',
            jurisdictionInlineLabel: 'Jurisdicción:',
            jurLife70: 'Life + 70 (Berna / Arg. / UE)',
            jurLife80: 'Life + 80 (España / Colombia)',
            jurUs: 'EE.UU. (publicación < 1929)',
            dtPd: 'Dominio público',
            dtRule: 'Regla aplicada',
            dtRationale: 'Fundamentación',
            dtObscurity: 'Oscuridad estimada',
            legalDisclaimer: 'Evaluación heurística orientativa basada en los datos disponibles; no constituye asesoramiento jurídico.',
            cliReproHeading: 'Reproducción por línea de comandos',
            copyDossierBtn: 'Copiar dossier (.md)',
            downloadDossierBtn: 'Descargar dossier (.md)',
            disclosureMd: 'Dossier editorial en Markdown',
            disclosureJson: 'Registro estructurado (JSON)',
            disclosureProtocol: 'Criterio de cotejo editorial (traducción directa)',
            protocolItem1: '<strong>Traducción directa desde el original:</strong> no se admiten traducciones indirectas desde lenguas puente; la versión debe trabajarse sobre el texto en lengua original.',
            protocolItem2: '<strong>Localización de testigo fiable:</strong> recuperar digitalizaciones de edición príncipe o edición crítica en Internet Archive, MDZ, Gallica o fondos universitarios para verificar el aparato textual.',
            protocolItem3: '<strong>Verificación humana complementaria:</strong> contrastar catálogos nacionales no indexados por APIs abiertas (BNE, KVK, WorldCat, bibliotecas universitarias y hemerotecas) antes de declarar inédita una obra.',
            evaluatorAria: 'Evaluador de dominio público y ficha manual',
            evaluatorLegend: 'Evaluador de dominio público y alta manual de ficha',
            evaluatorNote: 'Esta interfaz estática funciona sin servidor y <strong>no consulta APIs de catálogos en vivo</strong>. El formulario calcula el dictamen heurístico de dominio público para la jurisdicción elegida y añade una ficha en sesión marcada explícitamente como <code>INSUFFICIENT_EVIDENCE</code> (cobertura 0&nbsp;%) junto con el comando de la CLI necesario para ejecutar la auditoría bibliográfica real.',
            formTitleLabel: 'Título original de la obra *',
            formTitlePlaceholder: 'Ej. Mechanica sive motus scientia analytice exposita',
            formAuthorLabel: 'Autor',
            formAuthorPlaceholder: 'Ej. Leonhard Euler',
            formDeathYearLabel: 'Año de fallecimiento del autor',
            formDeathYearPlaceholder: 'Ej. 1783',
            formPubYearLabel: 'Año estimado de publicación',
            formPubYearPlaceholder: 'Ej. 1736',
            formOrigLangLabel: 'Idioma original',
            formTargetLangLabel: 'Lengua meta a auditar',
            formJurisdictionLabel: 'Jurisdicción de derechos',
            formSubmitBtn: 'Evaluar dominio público y crear ficha',
            methodAria: 'Uso de la herramienta en línea de comandos',
            methodHeading: 'Auditoría en vivo mediante la CLI en Python',
            methodBody: 'El corpus inicial cargado en esta página (50 registros en <code>initial_corpus.jsonl</code>) se generó consultando Wikidata, Open Library e Internet Archive desde el paquete Python del repositorio. Para ejecutar nuevas búsquedas en catálogos reales e importar el archivo <code>.jsonl</code> resultante en este repertorio:',
            methodLinks: 'Documentación del proyecto: <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/methodology.md" target="_blank" rel="noopener noreferrer">Metodología</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/evidence-model.md" target="_blank" rel="noopener noreferrer">Modelo de evidencia</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/public-domain.md" target="_blank" rel="noopener noreferrer">Dominio público</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/limitations.md" target="_blank" rel="noopener noreferrer">Limitaciones</a>',
            footerTagline: 'Instrumento de investigación y arqueología bibliográfica.',
            footerLicense: '<strong>Dominio público — CC0 1.0 Universal:</strong> el código, la documentación y esta interfaz originales de CORPUS INEDITUM están dedicados al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (ver <a href="LICENSE">LICENSE</a>). Las dependencias externas de Python conservan sus licencias originales; los metadatos bibliográficos fácticos del corpus proceden de Wikidata, Open Library e Internet Archive.',
            // Dynamic strings
            unknown: 'Desconocido',
            untitled: 'Sin título',
            noDate: 's. f.',
            undetermined: 'No determinado',
            noSelection: 'Sin selección',
            sessionRecord: 'Ficha en sesión',
            noVerdict: 'Sin dictamen registrado.',
            unknownSource: 'Desconocida',
            noDetails: 'Sin detalles.',
            insufficientData: 'Datos insuficientes',
            noRationale: 'Sin fundamentación registrada.',
            obscurityUnknown: 'UNKNOWN (sin datos de catálogos)',
            tableEmpty: 'No se encontraron obras con los filtros aplicados.',
            evidenceEmpty: 'No se registran consultas a catálogos para esta ficha. Ejecute la auditoría desde la CLI para incorporar evidencia verificable.',
            copiedOk: 'Dossier copiado al portapapeles.',
            clipboardDenied: 'No se pudo acceder al portapapeles; utilice la descarga .md.',
            clipboardUnavailable: 'Portapapeles no disponible en este contexto; utilice la descarga .md.',
            mdGenerated: 'Archivo .md generado.',
            jsonlInvalid: 'El archivo no contiene registros JSONL válidos.',
            formMissingTitle: 'Ingrese el título original de la obra.',
            showingCount: (f, t) => `Mostrando ${f} de ${t} obras`,
            recordPosition: (i, t) => `Registro ${i} de ${t}`,
            coverageWithSources: (s, ok, total) => `${s} % (${ok} de ${total} fuentes respondieron)`,
            coverageNoSources: (s) => `${s} % (sin consultas a catálogos)`,
            loadError: (msg) => `No se pudo cargar initial_corpus.jsonl (${msg}).`,
            exportedCount: (n) => `Exportadas ${n} obras a corpus_ineditum_export.jsonl.`,
            loadedCount: (n, name) => `Se cargaron ${n} registros desde ${name}.`,
            jsonlReadError: (msg) => `Error al leer el archivo JSONL: ${msg}`,
            manualConclusion: (target) => `Ficha creada en modo estático sin consultas a catálogos externos. Ejecute la CLI (corpus-ineditum audit) para recabar evidencia en Open Library, Internet Archive y Wikidata antes de emitir un dictamen sobre traducciones al ${target.toUpperCase()}.`,
            manualAdded: (pd, st) => `Ficha agregada al inicio del repertorio (${pd}; estado de traducción: ${st}).`,
            defaultNoTransEs: 'No se identificó ninguna traducción al español (es) en los catálogos consultados. Constituye evidencia negativa robusta, aunque no prueba absoluta de que nunca haya existido una traducción.'
        },
        en: {
            pageTitle: 'CORPUS INEDITUM — Bibliographic repertoire and translation audit',
            navAria: 'Navigation and appearance',
            navCatalog: 'Catalog',
            navEvaluator: 'Manual evaluator',
            navMethod: 'CLI & method',
            navGithub: 'GitHub Repository',
            langLabel: 'Language:',
            themeGroupAria: 'Select visual theme',
            themeLabel: 'Theme:',
            themeSystem: 'System',
            themeDark: 'Dark',
            themeLight: 'Light',
            mastheadSubtitle: 'Bibliographic archaeology repertoire and audit of historical works without documented translations.',
            epistemicStatement: '<strong>Methodological principle:</strong> the absence of records in open catalogs does not constitute absolute proof of non-existence; every conclusion is bounded by the sources actually queried. Under editorial policy ("Domicilio indeterminado"), <em>translations are never translated from translations</em>: all collation must start from the original language.',
            summaryStripAria: 'Loaded corpus summary',
            metricTotalLabel: 'Works in repertoire',
            metricStrongNegLabel: 'Strong negative evidence',
            metricPdLabel: 'Likely public domain',
            metricAvgCovLabel: 'Average coverage',
            loadJsonlBtn: 'Load JSONL…',
            exportJsonlBtn: 'Export JSONL',
            catalogLayoutAria: 'Catalog explorer and audit fiche',
            indexHeading: 'Repertoire index',
            filtersLegend: 'Filters',
            searchLabel: 'Search by title or author',
            searchPlaceholder: 'e.g. Euler, Luther, Bach, Hannover…',
            filterLangLabel: 'Original language',
            optAll: 'All',
            langDe: 'German (de)',
            langLa: 'Latin (la)',
            langFr: 'French (fr)',
            langIt: 'Italian (it)',
            langEn: 'English (en)',
            langGrc: 'Ancient Greek (grc)',
            langEs: 'Spanish (es)',
            langPt: 'Portuguese (pt)',
            langNl: 'Dutch (nl)',
            langRu: 'Russian (ru)',
            filterCenturyLabel: 'Century',
            cent16: '16th (1501–1600)',
            cent17: '17th (1601–1700)',
            cent18: '18th (1701–1800)',
            cent19: '19th (1801–1900)',
            cent20: '20th (1901–2000)',
            filterStatusLabel: 'Epistemic status',
            statusStrongNeg: 'Strong negative evidence',
            statusPossible: 'Translation possible',
            statusNotFound: 'Not found (low coverage)',
            statusInsufficient: 'Insufficient evidence',
            filterPdLabel: 'Public domain',
            pdConfirmed: 'Confirmed',
            pdLikely: 'Likely',
            pdUncertain: 'Uncertain',
            pdProtected: 'Protected',
            resetBtn: 'Reset',
            colTitle: 'Canonical title',
            colAuthor: 'Author',
            colLang: 'Lang.',
            colYear: 'Year',
            colPd: 'Domain',
            ficheHeading: 'Audit fiche',
            inspectorEmpty: 'Select a work from the index to inspect its bibliographic fiche and the log of consulted sources.',
            dtAuthor: 'Author',
            dtOrigLang: 'Original language',
            dtEstYear: 'Estimated year',
            dtTargetLang: 'Target language',
            dtEpistemicStatus: 'Epistemic status',
            dtCoverage: 'Source coverage',
            verdictHeading: 'Verdict',
            sourcesHeading: 'Consulted sources',
            evColCatalog: 'Catalog',
            evColStrategy: 'Strategy',
            evColResult: 'Recorded result',
            ipObscurityHeading: 'Intellectual property & bibliographic obscurity',
            jurisdictionInlineLabel: 'Jurisdiction:',
            jurLife70: 'Life + 70 (Berne / Arg. / EU)',
            jurLife80: 'Life + 80 (Spain / Colombia)',
            jurUs: 'US (published < 1929)',
            dtPd: 'Public domain',
            dtRule: 'Rule applied',
            dtRationale: 'Rationale',
            dtObscurity: 'Estimated obscurity',
            legalDisclaimer: 'Indicative heuristic assessment based on available data; does not constitute legal advice.',
            cliReproHeading: 'Command-line reproduction',
            copyDossierBtn: 'Copy dossier (.md)',
            downloadDossierBtn: 'Download dossier (.md)',
            disclosureMd: 'Editorial dossier in Markdown',
            disclosureJson: 'Structured record (JSON)',
            disclosureProtocol: 'Editorial collation criteria (direct translation)',
            protocolItem1: '<strong>Direct translation from the original:</strong> indirect translations through bridge languages are not accepted; work must be collated directly against the original-language text.',
            protocolItem2: '<strong>Locate a reliable witness:</strong> retrieve scans of a first edition or critical edition from Internet Archive, MDZ, Gallica, or university holdings to verify the textual apparatus.',
            protocolItem3: '<strong>Complementary human verification:</strong> cross-check national catalogs not indexed by open APIs (BNE, KVK, WorldCat, university libraries, and periodical archives) before declaring a work untranslated.',
            evaluatorAria: 'Public domain evaluator and manual fiche',
            evaluatorLegend: 'Public domain evaluator and manual fiche entry',
            evaluatorNote: 'This static interface runs without a backend and <strong>does not query live catalog APIs</strong>. The form computes the heuristic public-domain assessment for the chosen jurisdiction and adds an in-session record explicitly flagged as <code>INSUFFICIENT_EVIDENCE</code> (0% coverage) along with the CLI command needed to run a real bibliographic audit.',
            formTitleLabel: 'Original work title *',
            formTitlePlaceholder: 'e.g. Mechanica sive motus scientia analytice exposita',
            formAuthorLabel: 'Author',
            formAuthorPlaceholder: 'e.g. Leonhard Euler',
            formDeathYearLabel: 'Author death year',
            formDeathYearPlaceholder: 'e.g. 1783',
            formPubYearLabel: 'Estimated publication year',
            formPubYearPlaceholder: 'e.g. 1736',
            formOrigLangLabel: 'Original language',
            formTargetLangLabel: 'Target language to audit',
            formJurisdictionLabel: 'Rights jurisdiction',
            formSubmitBtn: 'Evaluate public domain and create fiche',
            methodAria: 'Command-line tool usage',
            methodHeading: 'Live audit via the Python CLI',
            methodBody: 'The initial corpus loaded on this page (50 records in <code>initial_corpus.jsonl</code>) was generated by querying Wikidata, Open Library, and Internet Archive from the repository Python package. To run new live catalog searches and import the resulting <code>.jsonl</code> file into this repertoire:',
            methodLinks: 'Project documentation: <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/methodology.md" target="_blank" rel="noopener noreferrer">Methodology</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/evidence-model.md" target="_blank" rel="noopener noreferrer">Evidence model</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/public-domain.md" target="_blank" rel="noopener noreferrer">Public domain</a> · <a href="https://github.com/lorenhey/corpus-ineditum/blob/master/docs/limitations.md" target="_blank" rel="noopener noreferrer">Limitations</a>',
            footerTagline: 'Bibliographic archaeology and research instrument.',
            footerLicense: '<strong>Public Domain — CC0 1.0 Universal:</strong> the original code, documentation, and interface of CORPUS INEDITUM are dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a> (see <a href="LICENSE">LICENSE</a>). External Python dependencies retain their original licenses; factual bibliographic metadata originates from Wikidata, Open Library, and Internet Archive.',
            // Dynamic strings
            unknown: 'Unknown',
            untitled: 'Untitled',
            noDate: 'n.d.',
            undetermined: 'Undetermined',
            noSelection: 'No selection',
            sessionRecord: 'Session record',
            noVerdict: 'No verdict recorded.',
            unknownSource: 'Unknown',
            noDetails: 'No details.',
            insufficientData: 'Insufficient data',
            noRationale: 'No rationale recorded.',
            obscurityUnknown: 'UNKNOWN (no catalog data)',
            tableEmpty: 'No works matched the applied filters.',
            evidenceEmpty: 'No catalog queries are recorded for this fiche. Run the audit from the CLI to attach verifiable evidence.',
            copiedOk: 'Dossier copied to clipboard.',
            clipboardDenied: 'Could not access clipboard; use the .md download button.',
            clipboardUnavailable: 'Clipboard unavailable in this context; use the .md download button.',
            mdGenerated: '.md file generated.',
            jsonlInvalid: 'The file contains no valid JSONL records.',
            formMissingTitle: 'Enter the original title of the work.',
            showingCount: (f, t) => `Showing ${f} of ${t} works`,
            recordPosition: (i, t) => `Record ${i} of ${t}`,
            coverageWithSources: (s, ok, total) => `${s} % (${ok} of ${total} sources responded)`,
            coverageNoSources: (s) => `${s} % (no catalog queries)`,
            loadError: (msg) => `Could not load initial_corpus.jsonl (${msg}).`,
            exportedCount: (n) => `Exported ${n} works to corpus_ineditum_export.jsonl.`,
            loadedCount: (n, name) => `Loaded ${n} records from ${name}.`,
            jsonlReadError: (msg) => `Error reading JSONL file: ${msg}`,
            manualConclusion: (target) => `Record created in static mode without external catalog queries. Run the CLI (corpus-ineditum audit) to gather evidence from Open Library, Internet Archive, and Wikidata before issuing a verdict on translations into ${target.toUpperCase()}.`,
            manualAdded: (pd, st) => `Record added to top of repertoire (${pd}; translation status: ${st}).`,
            defaultNoTransEs: 'No es translation was identified in the consulted catalogues. This is strong negative evidence but not proof that no translation has ever existed.'
        }
    };

    function t(key) {
        return I18N[currentLang][key];
    }
    let activeFilters = {
        search: '',
        language: 'ALL',
        century: 'ALL',
        status: 'ALL',
        pd_status: 'ALL'
    };

    const elements = {
        themeButtons: document.querySelectorAll('[data-theme-choice]'),
        langButtons: document.querySelectorAll('[data-lang-choice]'),

        // Summary strip
        metricTotalWorks: document.getElementById('metric-total-works'),
        metricStrongNeg: document.getElementById('metric-strong-neg'),
        metricPublicDomain: document.getElementById('metric-pd-ratio'),
        metricAvgCoverage: document.getElementById('metric-avg-coverage'),
        ioStatusMsg: document.getElementById('io-status-msg'),

        // Filters
        searchInput: document.getElementById('search-input'),
        filterLang: document.getElementById('filter-lang'),
        filterCentury: document.getElementById('filter-century'),
        filterStatus: document.getElementById('filter-status'),
        filterPd: document.getElementById('filter-pd'),
        resetFiltersBtn: document.getElementById('reset-filters-btn'),

        // Catalog table
        corpusTableBody: document.getElementById('corpus-table-body'),
        filteredCountLabel: document.getElementById('filtered-count-label'),

        // Fiche
        fichePositionLabel: document.getElementById('fiche-position-label'),
        inspectorEmptyState: document.getElementById('inspector-empty-state'),
        inspectorContent: document.getElementById('inspector-content'),
        workDetailTitle: document.getElementById('work-detail-title'),
        workDetailAuthor: document.getElementById('work-detail-author'),
        workDetailLang: document.getElementById('work-detail-lang'),
        workDetailYear: document.getElementById('work-detail-year'),
        workDetailTargetLang: document.getElementById('work-detail-target-lang'),
        workDetailStatus: document.getElementById('work-detail-status'),
        ficheCoverageVal: document.getElementById('fiche-coverage-val'),
        epistemicCertaintyNote: document.getElementById('epistemic-certainty-note'),
        evidenceTableBody: document.getElementById('evidence-table-body'),
        ficheJurisdictionSelect: document.getElementById('fiche-jurisdiction-select'),
        workDetailPd: document.getElementById('work-detail-pd'),
        pdRuleText: document.getElementById('pd-rule-text'),
        pdJurisdictionText: document.getElementById('pd-jurisdiction-text'),
        obscuritySummary: document.getElementById('obscurity-summary'),
        obscurityDesc: document.getElementById('obscurity-desc'),
        workCliCommand: document.getElementById('work-cli-command'),
        markdownDossierCode: document.getElementById('markdown-dossier-code'),
        jsonDossierCode: document.getElementById('json-dossier-code'),

        // Actions
        copyDossierBtn: document.getElementById('copy-dossier-btn'),
        downloadDossierBtn: document.getElementById('download-dossier-btn'),
        copyStatusMsg: document.getElementById('copy-status-msg'),
        exportJsonlBtn: document.getElementById('export-jsonl-btn'),
        importJsonlInput: document.getElementById('import-jsonl-input'),

        // Manual evaluator form
        customAuditForm: document.getElementById('custom-audit-form'),
        customTitleInput: document.getElementById('custom-title-input'),
        customAuthorInput: document.getElementById('custom-author-input'),
        customDeathYearInput: document.getElementById('custom-death-year-input'),
        customPubYearInput: document.getElementById('custom-pub-year-input'),
        customOriginalLangInput: document.getElementById('custom-original-lang-input'),
        customTargetLangInput: document.getElementById('custom-target-lang-input'),
        customJurisdictionSelect: document.getElementById('custom-jurisdiction-select'),
        formStatusMsg: document.getElementById('form-status-msg')
    };

    /* ------------------------------------------------------------
     * Theme management: Sistema (default) / Oscuro / Claro
     * ------------------------------------------------------------ */
    function readThemePreference() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            if (saved === 'system' || saved === 'dark' || saved === 'light') {
                return saved;
            }
        } catch (e) {}
        return 'system';
    }

    function applyTheme(pref, persist) {
        const validPref = (pref === 'dark' || pref === 'light' || pref === 'system') ? pref : 'system';
        const resolved = validPref === 'system'
            ? (mediaDark && mediaDark.matches ? 'dark' : 'light')
            : validPref;

        document.documentElement.dataset.themePreference = validPref;
        document.documentElement.dataset.theme = resolved;

        if (persist) {
            try {
                localStorage.setItem(THEME_STORAGE_KEY, validPref);
            } catch (e) {}
        }

        elements.themeButtons.forEach(btn => {
            const isCurrent = btn.getAttribute('data-theme-choice') === validPref;
            btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        });
    }

    function initTheme() {
        applyTheme(readThemePreference(), false);

        elements.themeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const choice = btn.getAttribute('data-theme-choice');
                applyTheme(choice, true);
            });
        });

        if (mediaDark) {
            const onMediaChange = () => {
                if (readThemePreference() === 'system') {
                    applyTheme('system', false);
                }
            };
            if (typeof mediaDark.addEventListener === 'function') {
                mediaDark.addEventListener('change', onMediaChange);
            } else if (typeof mediaDark.addListener === 'function') {
                mediaDark.addListener(onMediaChange);
            }
        }
    }

    /* ------------------------------------------------------------
     * Language management: ES (default) / EN
     * ------------------------------------------------------------ */
    function readLangPreference() {
        try {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            if (saved === 'es' || saved === 'en') {
                return saved;
            }
        } catch (e) {}
        return 'es';
    }

    function applyLanguage(lang, persist, rerender) {
        currentLang = lang === 'en' ? 'en' : 'es';
        const dict = I18N[currentLang];

        document.documentElement.lang = currentLang;
        document.documentElement.dataset.lang = currentLang;
        document.title = dict.pageTitle;

        if (persist) {
            try {
                localStorage.setItem(LANG_STORAGE_KEY, currentLang);
            } catch (e) {}
        }

        elements.langButtons.forEach(btn => {
            const isCurrent = btn.getAttribute('data-lang-choice') === currentLang;
            btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        });

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (typeof dict[key] === 'string') {
                el.textContent = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            if (typeof dict[key] === 'string') {
                el.innerHTML = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (typeof dict[key] === 'string') {
                el.setAttribute('placeholder', dict[key]);
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria');
            if (typeof dict[key] === 'string') {
                el.setAttribute('aria-label', dict[key]);
            }
        });

        if (rerender) {
            renderTable();
            if (selectedRawItem) {
                selectWork(selectedRawItem);
                renderTableSelectionOnly(selectedRawItem);
            } else {
                showEmptyInspector();
            }
        }
    }

    function initLanguage() {
        applyLanguage(readLangPreference(), false, false);

        elements.langButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const choice = btn.getAttribute('data-lang-choice');
                applyLanguage(choice, true, true);
            });
        });
    }

    function localizeConclusion(rawItem, auditedWork) {
        if (rawItem && rawItem._manualTargetLang) {
            return t('manualConclusion')(rawItem._manualTargetLang);
        }
        const text = auditedWork.conclusion;
        if (!text) return t('noVerdict');
        if (text === I18N.en.defaultNoTransEs) {
            return t('defaultNoTransEs');
        }
        return text;
    }

    /* ------------------------------------------------------------
     * Initialization & Data Loading
     * ------------------------------------------------------------ */
    function init() {
        initTheme();
        initLanguage();

        if (window.INITIAL_CORPUS_DATA && Array.isArray(window.INITIAL_CORPUS_DATA)) {
            currentCorpus = window.INITIAL_CORPUS_DATA.slice();
            setupApp();
        } else {
            fetch('initial_corpus.jsonl')
                .then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.text();
                })
                .then(text => {
                    currentCorpus = CorpusEngine.parseCorpusJsonl(text);
                    setupApp();
                })
                .catch(err => {
                    setStatus(elements.ioStatusMsg, t('loadError')(err.message));
                    setupApp();
                });
        }
    }

    function setupApp() {
        updateAggregateMetrics();
        bindEvents();
        renderTable();
        if (currentCorpus.length > 0) {
            selectWork(currentCorpus[0]);
        } else {
            showEmptyInspector();
        }
    }

    function updateAggregateMetrics() {
        const stats = CorpusEngine.computeCorpusStats(currentCorpus);
        if (elements.metricTotalWorks) elements.metricTotalWorks.textContent = String(stats.total);
        if (elements.metricStrongNeg) elements.metricStrongNeg.textContent = `${stats.strongNegativeEvidenceRatio} %`;
        if (elements.metricPublicDomain) elements.metricPublicDomain.textContent = `${stats.publicDomainRatio} %`;
        if (elements.metricAvgCoverage) elements.metricAvgCoverage.textContent = `${stats.averageCoverage} %`;
    }

    function formatPdShort(pdStatus) {
        switch (pdStatus) {
            case CorpusEngine.PublicDomainStatus.PUBLIC_DOMAIN_CONFIRMED:
                return t('pdConfirmed');
            case CorpusEngine.PublicDomainStatus.LIKELY_PUBLIC_DOMAIN:
                return t('pdLikely');
            case CorpusEngine.PublicDomainStatus.NOT_PUBLIC_DOMAIN:
                return t('pdProtected');
            default:
                return t('pdUncertain');
        }
    }

    /* ------------------------------------------------------------
     * Catalog Table Rendering
     * ------------------------------------------------------------ */
    function renderTable() {
        const filtered = CorpusEngine.filterCorpus(currentCorpus, activeFilters);
        if (elements.filteredCountLabel) {
            elements.filteredCountLabel.textContent = t('showingCount')(filtered.length, currentCorpus.length);
        }

        elements.corpusTableBody.innerHTML = '';

        if (filtered.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'table-empty-cell';
            td.textContent = t('tableEmpty');
            tr.appendChild(td);
            elements.corpusTableBody.appendChild(tr);
            return;
        }

        filtered.forEach(item => {
            const tr = document.createElement('tr');
            tr.tabIndex = 0;

            const isSelected = selectedRawItem === item;
            if (isSelected) {
                tr.classList.add('active-row');
                tr.setAttribute('aria-selected', 'true');
            } else {
                tr.setAttribute('aria-selected', 'false');
            }

            const rawAuthor = typeof item.author === 'string'
                ? item.author
                : (item.author && item.author.name ? item.author.name : '');
            const author = (!rawAuthor || rawAuthor === 'Desconocido' || rawAuthor === 'Unknown')
                ? t('unknown')
                : rawAuthor;
            const langCode = (item.original_language || 'und').toLowerCase();
            const yearStr = item.estimated_year !== null && item.estimated_year !== undefined && item.estimated_year !== ''
                ? String(item.estimated_year)
                : t('noDate');
            const pdLabel = formatPdShort(item.pd_status);

            tr.innerHTML = `
                <td class="work-title-cell">${escapeHtml(item.title || t('untitled'))}</td>
                <td class="work-author-cell">${escapeHtml(author)}</td>
                <td class="cell-lang">${escapeHtml(langCode)}</td>
                <td class="cell-year">${escapeHtml(yearStr)}</td>
                <td class="cell-pd">${escapeHtml(pdLabel)}</td>
            `;

            const activateRow = () => {
                selectWork(item);
                renderTableSelectionOnly(item);
            };

            tr.addEventListener('click', activateRow);
            tr.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activateRow();
                }
            });

            tr._corpusItem = item;
            elements.corpusTableBody.appendChild(tr);
        });
    }

    function renderTableSelectionOnly(item) {
        const rows = elements.corpusTableBody.querySelectorAll('tr');
        rows.forEach(row => {
            const active = row._corpusItem === item;
            row.classList.toggle('active-row', active);
            row.setAttribute('aria-selected', active ? 'true' : 'false');
        });
    }

    /* ------------------------------------------------------------
     * Bibliographic Audit Fiche
     * ------------------------------------------------------------ */
    function showEmptyInspector() {
        selectedRawItem = null;
        selectedAuditedWork = null;
        if (elements.inspectorEmptyState) elements.inspectorEmptyState.hidden = false;
        if (elements.inspectorContent) elements.inspectorContent.hidden = true;
        if (elements.fichePositionLabel) elements.fichePositionLabel.textContent = t('noSelection');
    }

    function selectWork(rawItem) {
        if (!rawItem) {
            showEmptyInspector();
            return;
        }

        selectedRawItem = rawItem;
        const targetLang = rawItem.target_language || 'es';
        const auditOptions = {
            lang: currentLang,
            ...(rawItem._jurisdiction
                ? { jurisdiction: rawItem._jurisdiction }
                : (activeJurisdiction ? { jurisdiction: activeJurisdiction } : {}))
        };

        if (rawItem._jurisdiction && elements.ficheJurisdictionSelect) {
            activeJurisdiction = rawItem._jurisdiction;
            elements.ficheJurisdictionSelect.value = activeJurisdiction;
        }

        selectedAuditedWork = CorpusEngine.auditWork(rawItem, targetLang, auditOptions);

        if (elements.inspectorEmptyState) elements.inspectorEmptyState.hidden = true;
        if (elements.inspectorContent) elements.inspectorContent.hidden = false;

        const idx = currentCorpus.indexOf(rawItem);
        if (elements.fichePositionLabel) {
            elements.fichePositionLabel.textContent = idx >= 0
                ? t('recordPosition')(idx + 1, currentCorpus.length)
                : t('sessionRecord');
        }

        elements.workDetailTitle.textContent = selectedAuditedWork.title || t('untitled');
        const detailAuthor = (!selectedAuditedWork.author || selectedAuditedWork.author === 'Desconocido' || selectedAuditedWork.author === 'Unknown')
            ? t('unknown')
            : selectedAuditedWork.author;
        elements.workDetailAuthor.textContent = detailAuthor;
        elements.workDetailLang.textContent =
            CorpusEngine.getLanguageName(selectedAuditedWork.original_language, currentLang) ||
            t('unknown');
        elements.workDetailYear.textContent = selectedAuditedWork.estimated_year
            ? String(selectedAuditedWork.estimated_year)
            : t('undetermined');
        elements.workDetailTargetLang.textContent =
            CorpusEngine.getLanguageName(selectedAuditedWork.target_language, currentLang) ||
            'es';

        elements.workDetailStatus.textContent = selectedAuditedWork.status;

        const evCount = Array.isArray(selectedAuditedWork.evidences) ? selectedAuditedWork.evidences.length : 0;
        const covInfo = CorpusEngine.calculateCoverageScore(selectedAuditedWork.evidences || [], Math.max(evCount, 2));
        const coverageScore = selectedAuditedWork.coverage_score !== undefined
            ? selectedAuditedWork.coverage_score
            : covInfo.score;
        elements.ficheCoverageVal.textContent = evCount > 0
            ? t('coverageWithSources')(coverageScore, covInfo.successCount, evCount)
            : t('coverageNoSources')(coverageScore);

        const localizedConclusion = localizeConclusion(rawItem, selectedAuditedWork);
        elements.epistemicCertaintyNote.textContent = localizedConclusion;

        // Evidence table
        elements.evidenceTableBody.innerHTML = '';
        if (evCount > 0) {
            selectedAuditedWork.evidences.forEach(ev => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${escapeHtml(ev.source || t('unknownSource'))}</td>
                    <td class="evidence-strategy">${escapeHtml(ev.query || ev.query_type || '—')}</td>
                    <td>${escapeHtml(ev.result || ev.result_summary || t('noDetails'))}</td>
                `;
                elements.evidenceTableBody.appendChild(tr);
            });
        } else {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="3" class="table-empty-cell">${escapeHtml(t('evidenceEmpty'))}</td>`;
            elements.evidenceTableBody.appendChild(tr);
        }

        // Public domain & obscurity
        elements.workDetailPd.textContent = selectedAuditedWork.pd_status;
        elements.pdRuleText.textContent = selectedAuditedWork.pd_details?.ruleApplied || t('insufficientData');
        elements.pdJurisdictionText.textContent =
            selectedAuditedWork.pd_details?.explanation || t('noRationale');

        const obs = selectedAuditedWork.obscurity;
        if (obs && !obs.insufficientData && obs.score !== null && obs.score !== undefined) {
            elements.obscuritySummary.textContent = `${obs.score} / 100 (${obs.label})`;
            elements.obscurityDesc.textContent = obs.description || '';
        } else {
            elements.obscuritySummary.textContent = t('obscurityUnknown');
            elements.obscurityDesc.textContent = obs && obs.description ? obs.description : '';
        }

        // Reproducible CLI command
        elements.workCliCommand.textContent = buildCliCommand(selectedAuditedWork);

        // Dossier Markdown & JSON
        const dossierWork = { ...selectedAuditedWork, conclusion: localizedConclusion };
        elements.markdownDossierCode.textContent = CorpusEngine.generateEditorialDossier(dossierWork, currentLang);
        elements.jsonDossierCode.textContent = JSON.stringify(selectedAuditedWork, null, 2);

        setStatus(elements.copyStatusMsg, '');
    }

    function buildCliCommand(work) {
        const safeTitle = String(work.title || '').replace(/"/g, '\\"');
        const isUnknown = !work.author || work.author === 'Desconocido' || work.author === 'Unknown';
        const author = !isUnknown ? String(work.author).replace(/"/g, '\\"') : '';
        const target = work.target_language || 'es';
        let cmd = `corpus-ineditum audit "${safeTitle}"`;
        if (author) {
            cmd += ` --author "${author}"`;
        }
        cmd += ` --target-language ${target}`;
        return cmd;
    }

    /* ------------------------------------------------------------
     * UI Event Bindings
     * ------------------------------------------------------------ */
    function bindEvents() {
        elements.searchInput.addEventListener('input', (e) => {
            activeFilters.search = e.target.value;
            renderTable();
        });

        elements.filterLang.addEventListener('change', (e) => {
            activeFilters.language = e.target.value;
            renderTable();
        });

        elements.filterCentury.addEventListener('change', (e) => {
            activeFilters.century = e.target.value;
            renderTable();
        });

        elements.filterStatus.addEventListener('change', (e) => {
            activeFilters.status = e.target.value;
            renderTable();
        });

        elements.filterPd.addEventListener('change', (e) => {
            activeFilters.pd_status = e.target.value;
            renderTable();
        });

        elements.resetFiltersBtn.addEventListener('click', () => {
            activeFilters = { search: '', language: 'ALL', century: 'ALL', status: 'ALL', pd_status: 'ALL' };
            elements.searchInput.value = '';
            elements.filterLang.value = 'ALL';
            elements.filterCentury.value = 'ALL';
            elements.filterStatus.value = 'ALL';
            elements.filterPd.value = 'ALL';
            renderTable();
        });

        // Live jurisdiction re-evaluation on active fiche
        elements.ficheJurisdictionSelect.addEventListener('change', (e) => {
            activeJurisdiction = e.target.value;
            if (selectedRawItem) {
                delete selectedRawItem._jurisdiction;
                selectWork(selectedRawItem);
            }
        });

        // Copy Markdown dossier
        elements.copyDossierBtn.addEventListener('click', () => {
            if (!selectedAuditedWork) return;
            const dossierWork = { ...selectedAuditedWork, conclusion: localizeConclusion(selectedRawItem, selectedAuditedWork) };
            const md = CorpusEngine.generateEditorialDossier(dossierWork, currentLang);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(md)
                    .then(() => {
                        setStatus(elements.copyStatusMsg, t('copiedOk'));
                        setTimeout(() => setStatus(elements.copyStatusMsg, ''), 2500);
                    })
                    .catch(() => {
                        setStatus(elements.copyStatusMsg, t('clipboardDenied'));
                    });
            } else {
                setStatus(elements.copyStatusMsg, t('clipboardUnavailable'));
            }
        });

        // Download Markdown dossier
        elements.downloadDossierBtn.addEventListener('click', () => {
            if (!selectedAuditedWork) return;
            const dossierWork = { ...selectedAuditedWork, conclusion: localizeConclusion(selectedRawItem, selectedAuditedWork) };
            const md = CorpusEngine.generateEditorialDossier(dossierWork, currentLang);
            const safeName = (selectedAuditedWork.title || 'dossier').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
            downloadBlob(md, `dossier_${safeName}.md`, 'text/markdown;charset=utf-8;');
            setStatus(elements.copyStatusMsg, t('mdGenerated'));
            setTimeout(() => setStatus(elements.copyStatusMsg, ''), 2500);
        });

        // Export filtered corpus to JSONL
        elements.exportJsonlBtn.addEventListener('click', () => {
            const filtered = CorpusEngine.filterCorpus(currentCorpus, activeFilters);
            const jsonl = CorpusEngine.serializeCorpusJsonl(filtered);
            downloadBlob(jsonl, 'corpus_ineditum_export.jsonl', 'application/x-ndjson;charset=utf-8;');
            setStatus(elements.ioStatusMsg, t('exportedCount')(filtered.length));
        });

        // Import custom JSONL
        elements.importJsonlInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const parsed = CorpusEngine.parseCorpusJsonl(event.target.result);
                    if (parsed.length > 0) {
                        currentCorpus = parsed;
                        updateAggregateMetrics();
                        renderTable();
                        selectWork(currentCorpus[0]);
                        renderTableSelectionOnly(currentCorpus[0]);
                        setStatus(elements.ioStatusMsg, t('loadedCount')(parsed.length, file.name));
                    } else {
                        setStatus(elements.ioStatusMsg, t('jsonlInvalid'));
                    }
                } catch (err) {
                    setStatus(elements.ioStatusMsg, t('jsonlReadError')(err.message));
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });

        // Honest manual Public Domain evaluator & draft fiche creator
        elements.customAuditForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = elements.customTitleInput.value.trim();
            const author = elements.customAuthorInput.value.trim();
            const deathYearRaw = elements.customDeathYearInput.value.trim();
            const pubYearRaw = elements.customPubYearInput.value.trim();
            const deathYear = deathYearRaw !== '' ? Number(deathYearRaw) : null;
            const pubYear = pubYearRaw !== '' ? Number(pubYearRaw) : null;
            const origLang = elements.customOriginalLangInput.value;
            const targetLang = elements.customTargetLangInput.value;
            const jurisdiction = elements.customJurisdictionSelect.value;

            if (!title) {
                setStatus(elements.formStatusMsg, t('formMissingTitle'));
                elements.customTitleInput.focus();
                return;
            }

            const manualRecord = {
                title: title,
                author: author || t('unknown'),
                original_language: origLang,
                target_language: targetLang,
                estimated_year: Number.isFinite(pubYear) ? pubYear : null,
                author_death_year: Number.isFinite(deathYear) ? deathYear : null,
                evidences: [],
                conclusion: t('manualConclusion')(targetLang),
                _manualTargetLang: targetLang,
                _jurisdiction: jurisdiction
            };

            const audited = CorpusEngine.auditWork(manualRecord, targetLang, { jurisdiction, lang: currentLang });
            manualRecord.status = audited.status;
            manualRecord.coverage_score = audited.coverage_score;
            manualRecord.pd_status = audited.pd_status;

            currentCorpus.unshift(manualRecord);
            updateAggregateMetrics();
            renderTable();
            selectWork(manualRecord);
            renderTableSelectionOnly(manualRecord);

            setStatus(
                elements.formStatusMsg,
                t('manualAdded')(audited.pd_status, audited.status)
            );

            const catalogSection = document.getElementById('catalogo');
            if (catalogSection && typeof catalogSection.scrollIntoView === 'function') {
                catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    function setStatus(el, msg) {
        if (el) el.textContent = msg;
    }

    function downloadBlob(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
