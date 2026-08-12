"""Cliente HTTP assíncrono para o IBM OMNIbus WebGUI."""

from __future__ import annotations

import httpx

from .config import Settings


class OMNIbusError(Exception):
    """Erro ao comunicar com o servidor OMNIbus."""

    def __init__(self, message: str, status_code: int | None = None):
        super().__init__(message)
        self.status_code = status_code


def build_client(settings: Settings) -> httpx.AsyncClient:
    """Cria um AsyncClient configurado com base_url, auth e verificação de TLS."""
    auth = (
        httpx.BasicAuth(settings.username, settings.password)
        if settings.username
        else None
    )
    return httpx.AsyncClient(
        base_url=settings.base_url,
        auth=auth,
        verify=settings.verify_ssl,
        timeout=settings.timeout,
        headers={"Accept": "application/json"},
    )


async def get_json(
    client: httpx.AsyncClient, path: str, params: dict | None = None
) -> dict:
    """Faz um GET e devolve o JSON, traduzindo falhas em ``OMNIbusError``."""
    try:
        resp = await client.get(path, params=params)
    except httpx.HTTPError as exc:  # timeout, conexão, TLS, etc.
        raise OMNIbusError(f"Falha ao conectar no servidor OMNIbus: {exc}") from exc

    if resp.status_code == 401:
        raise OMNIbusError("Credenciais inválidas para o servidor OMNIbus.", 401)
    if resp.status_code == 404:
        raise OMNIbusError("Recurso não encontrado no servidor OMNIbus.", 404)
    if resp.status_code >= 400:
        raise OMNIbusError(
            f"Servidor OMNIbus respondeu {resp.status_code}: {resp.text[:200]}",
            resp.status_code,
        )

    try:
        return resp.json()
    except ValueError as exc:
        raise OMNIbusError("Resposta do servidor não é um JSON válido.") from exc
