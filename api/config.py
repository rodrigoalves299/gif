"""Configuração da API, carregada de variáveis de ambiente / arquivo .env.

Todas as variáveis usam o prefixo ``IBM_``. Ex.: ``IBM_BASE_URL``, ``IBM_USERNAME``.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="IBM_",
        extra="ignore",
    )

    # --- Conexão com o servidor IBM OMNIbus WebGUI (DASH) ---
    base_url: str = "https://10.129.42.158:16311"
    """Host e porta do servidor DASH, sem barra final. Ex.: https://host:16311"""

    rest_path: str = "/ibm/console/rest"
    """Caminho base da API REST do WebGUI dentro do console."""

    provider: str = "OMNIbusWebGUI"
    datasource: str = "any"
    dataset: str = "eventData"

    # --- Autenticação (HTTP Basic) ---
    username: str = ""
    password: str = ""

    # --- Comportamento do cliente HTTP ---
    verify_ssl: bool = False
    """Appliances OMNIbus normalmente usam certificado self-signed em IP privado.
    Deixe ``False`` para ambientes internos ou aponte para o CA correto."""

    timeout: float = 30.0

    @property
    def items_path(self) -> str:
        """Caminho relativo para a coleção de eventos."""
        return (
            f"{self.rest_path}/providers/{self.provider}"
            f"/datasources/{self.datasource}/datasets/{self.dataset}/items"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
