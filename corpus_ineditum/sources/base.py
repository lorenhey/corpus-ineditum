"""Interfaz base abstracta para conectores de catálogos bibliográficos. / Abstract base interface for bibliographic catalog connectors."""

from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from corpus_ineditum.core.models import Edition, Work, Author

class BibliographicSource(ABC):
    """Clase base abstracta para conectores bibliográficos. / Abstract base class for bibliographic connectors."""
    
    @property
    @abstractmethod
    def name(self) -> str:
        """Nombre de la fuente (ej., 'Open Library'). / Name of the source (e.g., 'Open Library')."""
        pass

    @abstractmethod
    def search_editions(self, title: str, author: Optional[str] = None, language: Optional[str] = None) -> List[Edition]:
        """Busca ediciones por título y opcionalmente autor/idioma. / Search for editions matching title and optionally author/language."""
        pass

    @abstractmethod
    def search_works_by_author(self, author_name: str) -> List[Work]:
        """Busca obras de un autor específico. / Find works by a specific author."""
        pass
    
    @abstractmethod
    def get_author_authority(self, author_name: str) -> Optional[Author]:
        """Intenta resolver un nombre de autor contra un registro de autoridad. / Try to resolve an author's name to an authority record."""
        pass
