"""Normalização do JSON cru do OMNIbus WebGUI para um formato limpo.

O WebGUI devolve cada evento com um array ``properties``, onde cada entrada tem
``id``, ``label``, ``value``, ``displayValue`` e ``valueType``. Aqui achatamos
isso em estruturas fáceis de consumir por um cliente de API.
"""

from __future__ import annotations

from typing import Any


def _extract_severity(props_by_id: dict[str, dict]) -> dict | None:
    """A gravidade vem como um objeto aninhado (imagem, tooltip, valor)."""
    sev = props_by_id.get("Severity")
    if not sev:
        return None
    value = sev.get("value")
    if isinstance(value, dict):
        return {
            "value": value.get("value"),
            "label": value.get("label") or value.get("tooltip"),
            "id": value.get("id"),
            "image": value.get("image"),
        }
    return {"value": value, "label": sev.get("displayValue")}


def normalize_item(raw: dict[str, Any]) -> dict[str, Any]:
    """Converte um item cru do OMNIbus em um evento normalizado.

    Retorna metadados do evento, um mapa ``fields`` (id -> detalhes) e um mapa
    ``values`` (id -> valor puro), além de campos de conveniência bastante usados.
    """
    properties = raw.get("properties", []) or []

    fields: dict[str, dict] = {}
    values: dict[str, Any] = {}
    for prop in properties:
        pid = prop.get("id")
        if pid is None:
            continue
        fields[pid] = {
            "label": prop.get("label"),
            "value": prop.get("value"),
            "displayValue": prop.get("displayValue"),
            "type": prop.get("valueType"),
        }
        values[pid] = prop.get("value")

    severity = _extract_severity(fields)

    return {
        "id": raw.get("id"),
        "serial": values.get("Serial"),
        "type": raw.get("type"),
        "uri": raw.get("uri"),
        "relatedItemsUri": raw.get("relatedItemsUri"),
        "datasource": raw.get("datasource"),
        "colors": {
            "background": raw.get("background-color"),
            "foreground": raw.get("foreground-color"),
        },
        # Atalhos para os campos mais consultados de um evento OMNIbus.
        "node": values.get("Node"),
        "summary": values.get("Summary"),
        "severity": severity,
        "firstOccurrence": values.get("FirstOccurrence"),
        "lastOccurrence": values.get("LastOccurrence"),
        "acknowledged": bool(values.get("Acknowledged")),
        "incidentId": values.get("IncidentId"),
        "manager": values.get("Manager"),
        "agent": values.get("Agent"),
        # Estruturas completas para quem precisar de tudo.
        "fields": fields,
        "values": values,
    }


def normalize_collection(raw: dict[str, Any]) -> dict[str, Any]:
    """Normaliza uma resposta de coleção (lista de ``items``)."""
    items = raw.get("items")
    if items is None:
        # Algumas respostas podem trazer os itens em outra chave; seja tolerante.
        items = raw.get("rowset") or raw.get("data") or []
    normalized = [normalize_item(item) for item in items]
    return {"count": len(normalized), "items": normalized}
