"""Modelos Pydantic usados na documentação (OpenAPI/Swagger) das respostas."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class Colors(BaseModel):
    background: str | None = None
    foreground: str | None = None


class Severity(BaseModel):
    value: int | None = None
    label: str | None = None
    id: str | None = None
    image: str | None = None


class FieldDetail(BaseModel):
    label: str | None = None
    value: Any | None = None
    displayValue: str | None = None
    type: str | None = None


class Event(BaseModel):
    id: str | None = None
    serial: int | None = None
    type: str | None = None
    uri: str | None = None
    relatedItemsUri: str | None = None
    datasource: str | None = None
    colors: Colors | None = None
    node: str | None = None
    summary: str | None = None
    severity: Severity | None = None
    firstOccurrence: int | None = None
    lastOccurrence: int | None = None
    acknowledged: bool = False
    incidentId: str | None = None
    manager: str | None = None
    agent: str | None = None
    fields: dict[str, FieldDetail] = Field(default_factory=dict)
    values: dict[str, Any] = Field(default_factory=dict)


class EventCollection(BaseModel):
    count: int
    items: list[Event]


class HealthResponse(BaseModel):
    status: str
    base_url: str
    authenticated: bool
