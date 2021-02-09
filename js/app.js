/**
 * CORPUS INEDITUM — Controlador de interfaz estática
 * v2.0.0
 */

(function () {
    const THEME_STORAGE_KEY = 'corpus-ineditum-theme';
    const mediaDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    let currentCorpus = [];
    let selectedRawItem = null;
    let selectedAuditedWork = null;
    let activeJurisdiction = 'LIFE_70';
    let activeFilters = {
        search: '',
        language: 'ALL',
        century: 'ALL',
        status: 'ALL',
        pd_status: 'ALL'
    };

    const elements = {
        themeButtons: document.querySelectorAll('[data-theme-choice]'),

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
     * Initialization & Data Loading
     * ------------------------------------------------------------ */
    function init() {
        initTheme();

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
                    setStatus(elements.ioStatusMsg, `No se pudo cargar initial_corpus.jsonl (${err.message}).`);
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
                return 'Confirmado';
            case CorpusEngine.PublicDomainStatus.LIKELY_PUBLIC_DOMAIN:
                return 'Probable';
            case CorpusEngine.PublicDomainStatus.NOT_PUBLIC_DOMAIN:
                return 'Protegido';
            default:
                return 'Incierto';
        }
    }

    /* ------------------------------------------------------------
     * Catalog Table Rendering
     * ------------------------------------------------------------ */
    function renderTable() {
        const filtered = CorpusEngine.filterCorpus(currentCorpus, activeFilters);
        if (elements.filteredCountLabel) {
            elements.filteredCountLabel.textContent = `Mostrando ${filtered.length} de ${currentCorpus.length} obras`;
        }

        elements.corpusTableBody.innerHTML = '';

        if (filtered.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'table-empty-cell';
            td.textContent = 'No se encontraron obras con los filtros aplicados.';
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

            const author = typeof item.author === 'string'
                ? item.author
                : (item.author && item.author.name ? item.author.name : 'Desconocido');
            const langCode = (item.original_language || 'und').toLowerCase();
            const yearStr = item.estimated_year !== null && item.estimated_year !== undefined && item.estimated_year !== ''
                ? String(item.estimated_year)
                : 's. f.';
            const pdLabel = formatPdShort(item.pd_status);

            tr.innerHTML = `
                <td class="work-title-cell">${escapeHtml(item.title || 'Sin título')}</td>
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
        if (elements.fichePositionLabel) elements.fichePositionLabel.textContent = 'Sin selección';
    }

    function selectWork(rawItem) {
        if (!rawItem) {
            showEmptyInspector();
            return;
        }

        selectedRawItem = rawItem;
        const targetLang = rawItem.target_language || 'es';
        const auditOptions = rawItem._jurisdiction
            ? { jurisdiction: rawItem._jurisdiction }
            : (activeJurisdiction ? { jurisdiction: activeJurisdiction } : {});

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
                ? `Registro ${idx + 1} de ${currentCorpus.length}`
                : 'Ficha en sesión';
        }

        elements.workDetailTitle.textContent = selectedAuditedWork.title || 'Sin título';
        elements.workDetailAuthor.textContent = selectedAuditedWork.author || 'Desconocido';
        elements.workDetailLang.textContent =
            CorpusEngine.LanguageNames[selectedAuditedWork.original_language] ||
            selectedAuditedWork.original_language ||
            'Desconocido';
        elements.workDetailYear.textContent = selectedAuditedWork.estimated_year
            ? String(selectedAuditedWork.estimated_year)
            : 'No determinado';
        elements.workDetailTargetLang.textContent =
            CorpusEngine.LanguageNames[selectedAuditedWork.target_language] ||
            selectedAuditedWork.target_language ||
            'es';

        elements.workDetailStatus.textContent = selectedAuditedWork.status;

        const evCount = Array.isArray(selectedAuditedWork.evidences) ? selectedAuditedWork.evidences.length : 0;
        const covInfo = CorpusEngine.calculateCoverageScore(selectedAuditedWork.evidences || [], Math.max(evCount, 2));
        const coverageScore = selectedAuditedWork.coverage_score !== undefined
            ? selectedAuditedWork.coverage_score
            : covInfo.score;
        elements.ficheCoverageVal.textContent = evCount > 0
            ? `${coverageScore} % (${covInfo.successCount} de ${evCount} fuentes respondieron)`
            : `${coverageScore} % (sin consultas a catálogos)`;

        elements.epistemicCertaintyNote.textContent = selectedAuditedWork.conclusion || 'Sin dictamen registrado.';

        // Evidence table
        elements.evidenceTableBody.innerHTML = '';
        if (evCount > 0) {
            selectedAuditedWork.evidences.forEach(ev => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${escapeHtml(ev.source || 'Desconocida')}</td>
                    <td class="evidence-strategy">${escapeHtml(ev.query || ev.query_type || '—')}</td>
                    <td>${escapeHtml(ev.result || ev.result_summary || 'Sin detalles.')}</td>
                `;
                elements.evidenceTableBody.appendChild(tr);
            });
        } else {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="3" class="table-empty-cell">No se registran consultas a catálogos para esta ficha. Ejecute la auditoría desde la CLI para incorporar evidencia verificable.</td>`;
            elements.evidenceTableBody.appendChild(tr);
        }

        // Public domain & obscurity
        elements.workDetailPd.textContent = selectedAuditedWork.pd_status;
        elements.pdRuleText.textContent = selectedAuditedWork.pd_details?.ruleApplied || 'Datos insuficientes';
        elements.pdJurisdictionText.textContent =
            selectedAuditedWork.pd_details?.explanation || 'Sin fundamentación registrada.';

        const obs = selectedAuditedWork.obscurity;
        if (obs && !obs.insufficientData && obs.score !== null && obs.score !== undefined) {
            elements.obscuritySummary.textContent = `${obs.score} / 100 (${obs.label})`;
            elements.obscurityDesc.textContent = obs.description || '';
        } else {
            elements.obscuritySummary.textContent = 'UNKNOWN (sin datos de catálogos)';
            elements.obscurityDesc.textContent = obs && obs.description ? obs.description : '';
        }

        // Reproducible CLI command
        elements.workCliCommand.textContent = buildCliCommand(selectedAuditedWork);

        // Dossier Markdown & JSON
        elements.markdownDossierCode.textContent = CorpusEngine.generateEditorialDossier(selectedAuditedWork);
        elements.jsonDossierCode.textContent = JSON.stringify(selectedAuditedWork, null, 2);

        setStatus(elements.copyStatusMsg, '');
    }

    function buildCliCommand(work) {
        const safeTitle = String(work.title || '').replace(/"/g, '\\"');
        const author = work.author && work.author !== 'Desconocido' ? String(work.author).replace(/"/g, '\\"') : '';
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
            const md = CorpusEngine.generateEditorialDossier(selectedAuditedWork);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(md)
                    .then(() => {
                        setStatus(elements.copyStatusMsg, 'Dossier copiado al portapapeles.');
                        setTimeout(() => setStatus(elements.copyStatusMsg, ''), 2500);
                    })
                    .catch(() => {
                        setStatus(elements.copyStatusMsg, 'No se pudo acceder al portapapeles; utilice la descarga .md.');
                    });
            } else {
                setStatus(elements.copyStatusMsg, 'Portapapeles no disponible en este contexto; utilice la descarga .md.');
            }
        });

        // Download Markdown dossier
        elements.downloadDossierBtn.addEventListener('click', () => {
            if (!selectedAuditedWork) return;
            const md = CorpusEngine.generateEditorialDossier(selectedAuditedWork);
            const safeName = (selectedAuditedWork.title || 'dossier').replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
            downloadBlob(md, `dossier_${safeName}.md`, 'text/markdown;charset=utf-8;');
            setStatus(elements.copyStatusMsg, 'Archivo .md generado.');
            setTimeout(() => setStatus(elements.copyStatusMsg, ''), 2500);
        });

        // Export filtered corpus to JSONL
        elements.exportJsonlBtn.addEventListener('click', () => {
            const filtered = CorpusEngine.filterCorpus(currentCorpus, activeFilters);
            const jsonl = CorpusEngine.serializeCorpusJsonl(filtered);
            downloadBlob(jsonl, 'corpus_ineditum_export.jsonl', 'application/x-ndjson;charset=utf-8;');
            setStatus(elements.ioStatusMsg, `Exportadas ${filtered.length} obras a corpus_ineditum_export.jsonl.`);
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
                        setStatus(elements.ioStatusMsg, `Se cargaron ${parsed.length} registros desde ${file.name}.`);
                    } else {
                        setStatus(elements.ioStatusMsg, 'El archivo no contiene registros JSONL válidos.');
                    }
                } catch (err) {
                    setStatus(elements.ioStatusMsg, `Error al leer el archivo JSONL: ${err.message}`);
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
                setStatus(elements.formStatusMsg, 'Ingrese el título original de la obra.');
                elements.customTitleInput.focus();
                return;
            }

            const manualRecord = {
                title: title,
                author: author || 'Desconocido',
                original_language: origLang,
                target_language: targetLang,
                estimated_year: Number.isFinite(pubYear) ? pubYear : null,
                author_death_year: Number.isFinite(deathYear) ? deathYear : null,
                evidences: [],
                conclusion: `Ficha creada en modo estático sin consultas a catálogos externos. Ejecute la CLI (corpus-ineditum audit) para recabar evidencia en Open Library, Internet Archive y Wikidata antes de emitir un dictamen sobre traducciones al ${targetLang.toUpperCase()}.`,
                _jurisdiction: jurisdiction
            };

            const audited = CorpusEngine.auditWork(manualRecord, targetLang, { jurisdiction });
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
                `Ficha agregada al inicio del repertorio (${audited.pd_status}; estado de traducción: ${audited.status}).`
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
