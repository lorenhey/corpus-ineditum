"""Interfaz de línea de comandos (Typer) de CORPUS INEDITUM. / Typer command-line interface for CORPUS INEDITUM."""

from typing import Optional

import typer
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from corpus_ineditum.audit.auditor import TranslationAuditor
from corpus_ineditum.core.models import Author, Work, WorkType
from corpus_ineditum.sources.openlibrary import OpenLibrary
from corpus_ineditum.sources.wikidata import Wikidata

app = typer.Typer(
    help="CORPUS INEDITUM: Herramienta de arqueología bibliográfica y auditoría de traducciones. / A bibliographic archaeology and translation audit tool."
)
console = Console()

_CLI_MESSAGES = {
    "es": {
        "auditing": "Auditando '{title}' en busca de traducciones al '{target}'\n",
        "resolving_author": "Resolviendo autoridad para el autor: {author}...",
        "resolved_author": "[green]Autor resuelto:[/green] {name} ({birth}-{death}) [Wikidata: {wd}]",
        "unresolved_author": "[yellow]No se pudo resolver la autoridad del autor. Continuando con el nombre literal.[/yellow]",
        "running_audit": "[bold green]Ejecutando auditoría multifuente...",
        "audit_header": "\n[bold]Auditoría de traducción:[/bold] ",
        "result_label": "\nResultado:\n[{color} bold]{status}[/{color} bold]",
        "coverage_label": "\nCobertura de búsqueda:\n{score:.0f}/100",
        "pd_label": "\nEvaluación de dominio público:\n{pd}",
        "conclusion_label": "\nConclusión:\n{notes}",
        "evidence_header": "\n[bold]Evidencia:[/bold]",
        "col_source": "Fuente",
        "col_query": "Consulta",
        "col_result": "Resultado",
        "discovery_warning": "[bold yellow]El modo de descubrimiento es experimental.[/bold yellow]",
        "discovery_scope": "Buscando obras originalmente en '{src}', sin traducción al '{target}'.\n",
        "discovery_status": "[bold green]Descubriendo hasta {limit} candidatos en Wikidata y auditando...",
        "by": "por",
        "status_line": "Estado: [{color} bold]{status}[/{color} bold]",
        "coverage_pd_line": "Cobertura: {score:.0f}/100 | DP: {pd}",
        "notes_line": "Notas: {notes}",
    },
    "en": {
        "auditing": "Auditing '{title}' for translations into '{target}'\n",
        "resolving_author": "Resolving authority for author: {author}...",
        "resolved_author": "[green]Resolved author:[/green] {name} ({birth}-{death}) [Wikidata: {wd}]",
        "unresolved_author": "[yellow]Could not resolve author authority. Proceeding with raw string.[/yellow]",
        "running_audit": "[bold green]Running multi-source audit...",
        "audit_header": "\n[bold]Translation audit:[/bold] ",
        "result_label": "\nResult:\n[{color} bold]{status}[/{color} bold]",
        "coverage_label": "\nSearch coverage:\n{score:.0f}/100",
        "pd_label": "\nPublic-domain assessment:\n{pd}",
        "conclusion_label": "\nConclusion:\n{notes}",
        "evidence_header": "\n[bold]Evidence:[/bold]",
        "col_source": "Source",
        "col_query": "Query",
        "col_result": "Result",
        "discovery_warning": "[bold yellow]Discovery mode is experimental.[/bold yellow]",
        "discovery_scope": "Looking for works originally in '{src}', untranslated to '{target}'.\n",
        "discovery_status": "[bold green]Discovering up to {limit} candidates via Wikidata and auditing...",
        "by": "by",
        "status_line": "Status: [{color} bold]{status}[/{color} bold]",
        "coverage_pd_line": "Coverage: {score:.0f}/100 | PD: {pd}",
        "notes_line": "Notes: {notes}",
    },
}


def _msgs(lang: str) -> dict[str, str]:
    return _CLI_MESSAGES["en" if lang.lower().startswith("en") else "es"]


@app.command()
def audit(
    title: str = typer.Argument(
        ...,
        help="Título de la obra original / Title of the original work",
    ),
    author: Optional[str] = typer.Option(
        None,
        help="Nombre del autor / Author name",
    ),
    target_language: str = typer.Option(
        "es",
        help="Código de lengua meta (ej. es, en, fr) / Target language code (e.g. es, en, fr)",
    ),
    lang: str = typer.Option(
        "es",
        "--lang",
        help="Idioma de salida de la CLI (es o en) / CLI output language (es or en)",
    ),
):
    """Audita una obra específica en busca de traducciones. / Audit a specific work for translations."""
    m = _msgs(lang)
    console.print("[bold cyan]CORPUS INEDITUM[/bold cyan]")
    console.print(m["auditing"].format(title=title, target=target_language))

    # 1. Try to resolve author
    auth_obj = None
    if author:
        console.print(m["resolving_author"].format(author=author))
        wd = Wikidata()
        auth_obj = wd.get_author_authority(author)
        if auth_obj:
            console.print(
                m["resolved_author"].format(
                    name=auth_obj.name,
                    birth=auth_obj.birth_year,
                    death=auth_obj.death_year,
                    wd=auth_obj.wikidata_id,
                )
            )
        else:
            console.print(m["unresolved_author"])
            auth_obj = Author(name=author)

    work = Work(
        canonical_title=title,
        work_type=WorkType.BOOK,
        author=auth_obj,
    )

    # 2. Run Auditor
    auditor = TranslationAuditor()
    with console.status(m["running_audit"]):
        record = auditor.audit_work(work, target_language)

    # 3. Print Results
    console.print(m["audit_header"] + target_language)

    color = "red" if "NO_TRANSLATION" in record.status.value else "yellow"
    console.print(m["result_label"].format(color=color, status=record.status.value))

    console.print(m["coverage_label"].format(score=record.search_coverage_score))
    console.print(m["pd_label"].format(pd=record.public_domain_status.value))

    console.print(m["conclusion_label"].format(notes=record.conclusion_notes))

    # Print Evidence
    console.print(m["evidence_header"])
    table = Table(show_header=True, header_style="bold magenta")
    table.add_column(m["col_source"])
    table.add_column(m["col_query"])
    table.add_column(m["col_result"])

    for ev in record.evidences:
        table.add_row(ev.source, ev.query_type, ev.result_summary)

    console.print(table)


@app.command()
def discover(
    source_language: str = typer.Option(
        ...,
        help="Código de idioma original (ej. de, fr) / Original language code (e.g. de, fr)",
    ),
    target_language: str = typer.Option(
        "es",
        help="Código de lengua meta / Target language code",
    ),
    limit: int = typer.Option(
        10,
        help="Cantidad de candidatos a evaluar / Number of candidates to evaluate",
    ),
    lang: str = typer.Option(
        "es",
        "--lang",
        help="Idioma de salida de la CLI (es o en) / CLI output language (es or en)",
    ),
):
    """Descubre automáticamente obras candidatas sin traducción. / Discover untranslated candidates automatically."""
    from corpus_ineditum.audit.discovery import DiscoveryEngine

    m = _msgs(lang)
    console.print(m["discovery_warning"])
    console.print(m["discovery_scope"].format(src=source_language, target=target_language))

    engine = DiscoveryEngine()
    with console.status(m["discovery_status"].format(limit=limit)):
        candidates = engine.discover_candidates(source_language, target_language, limit)

    for work in candidates:
        audit_rec = work.audits[0] if work.audits else None
        if not audit_rec:
            continue

        color = "red" if "NO_TRANSLATION" in audit_rec.status.value else "yellow"

        console.print("---")
        console.print(
            f"[bold]{work.canonical_title}[/bold] {m['by']} {work.author.name} ({work.estimated_first_publication_year})"
        )
        console.print(m["status_line"].format(color=color, status=audit_rec.status.value))
        console.print(
            m["coverage_pd_line"].format(
                score=audit_rec.search_coverage_score,
                pd=audit_rec.public_domain_status.value,
            )
        )
        console.print(m["notes_line"].format(notes=audit_rec.conclusion_notes))


if __name__ == "__main__":
    app()