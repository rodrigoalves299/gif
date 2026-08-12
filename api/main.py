"""API FastAPI que atua como proxy para o IBM Netcool/OMNIbus WebGUI (DASH).

Expõe endpoints REST limpos que buscam eventos ao vivo no servidor OMNIbus,
autenticando via HTTP Basic, e devolvem o JSON já normalizado.

Rodar localmente::

    pip install -r api/requirements.txt
    cp api/.env.example api/.env   # e preencha IBM_USERNAME / IBM_PASSWORD
    uvicorn api.main:app --reload

Docs interativas em http://localhost:8000/docs
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware

from .client import OMNIbusError, build_client, get_json
from .config import get_settings
from .models import Event, EventCollection, HealthResponse
from .normalize import normalize_collection, normalize_item


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    app.state.settings = settings
    app.state.client = build_client(settings)
    try:
        yield
    finally:
        await app.state.client.aclose()


app = FastAPI(
    title="OMNIbus WebGUI API",
    description="Proxy para consumir eventos do IBM Netcool/OMNIbus WebGUI (DASH).",
    version="1.0.0",
    lifespan=lifespan,
)

# Permite que o frontend (React/Vite) consuma a API durante o desenvolvimento.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _handle_omnibus_error(exc: OMNIbusError) -> HTTPException:
    status = exc.status_code or 502  # 502 Bad Gateway p/ falhas de upstream
    return HTTPException(status_code=status, detail=str(exc))


@app.get("/health", response_model=HealthResponse, tags=["infra"])
async def health(request: Request) -> HealthResponse:
    """Verifica se a API está no ar e como está configurada."""
    settings = request.app.state.settings
    return HealthResponse(
        status="ok",
        base_url=settings.base_url,
        authenticated=bool(settings.username),
    )


@app.get("/events", response_model=EventCollection, tags=["events"])
async def list_events(
    request: Request,
    filter: str | None = Query(
        default=None,
        description="Filtro SQL-like do OMNIbus (ex.: \"Severity=5\").",
    ),
    orderby: str | None = Query(
        default=None, description="Campo de ordenação (ex.: \"LastOccurrence desc\")."
    ),
    limit: int | None = Query(
        default=None, ge=1, le=10000, description="Número máximo de eventos."
    ),
) -> EventCollection:
    """Lista eventos (alertas) ao vivo do OMNIbus, já normalizados."""
    client = request.app.state.client
    settings = request.app.state.settings

    params: dict[str, str | int] = {}
    if filter:
        params["filter"] = filter
    if orderby:
        params["orderby"] = orderby
    if limit:
        params["maxItems"] = limit

    try:
        raw = await get_json(client, settings.items_path, params=params or None)
    except OMNIbusError as exc:
        raise _handle_omnibus_error(exc)

    return EventCollection(**normalize_collection(raw))


@app.get("/events/{event_id}", response_model=Event, tags=["events"])
async def get_event(request: Request, event_id: str) -> Event:
    """Busca um evento específico pelo id (Serial), normalizado."""
    client = request.app.state.client
    settings = request.app.state.settings
    path = f"{settings.items_path}/{event_id}"

    try:
        raw = await get_json(client, path)
    except OMNIbusError as exc:
        raise _handle_omnibus_error(exc)

    return Event(**normalize_item(raw))


@app.get("/events/{event_id}/raw", tags=["events"])
async def get_event_raw(request: Request, event_id: str) -> dict:
    """Retorna o JSON cru do OMNIbus, sem normalização (para depuração)."""
    client = request.app.state.client
    settings = request.app.state.settings
    path = f"{settings.items_path}/{event_id}"

    try:
        return await get_json(client, path)
    except OMNIbusError as exc:
        raise _handle_omnibus_error(exc)


@app.get("/events/{event_id}/related", response_model=EventCollection, tags=["events"])
async def get_related_events(request: Request, event_id: str) -> EventCollection:
    """Lista os eventos relacionados a um evento (relatedItems)."""
    client = request.app.state.client
    settings = request.app.state.settings
    path = f"{settings.items_path}/{event_id}/relatedItems"

    try:
        raw = await get_json(client, path)
    except OMNIbusError as exc:
        raise _handle_omnibus_error(exc)

    return EventCollection(**normalize_collection(raw))
