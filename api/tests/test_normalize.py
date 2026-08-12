"""Testes da normalização usando a amostra real do OMNIbus WebGUI."""

import json
from pathlib import Path

from api.normalize import normalize_collection, normalize_item

SAMPLE = json.loads(
    (Path(__file__).resolve().parent.parent / "sample_event.json").read_text(
        encoding="utf-8"
    )
)


def test_metadata_basico():
    ev = normalize_item(SAMPLE)
    assert ev["id"] == "628527502"
    assert ev["serial"] == 628527502
    assert ev["type"] == "eventData"
    assert ev["datasource"] == "OMNIBUS"


def test_atalhos_de_campos():
    ev = normalize_item(SAMPLE)
    assert ev["node"] == "NS01SMSROE2"
    assert ev["incidentId"] == "INC000005737414"
    assert ev["summary"].startswith("Perda de Gerencia")
    assert ev["firstOccurrence"] == 1786508236000
    assert ev["acknowledged"] is False


def test_severity_aninhada_e_extraida():
    ev = normalize_item(SAMPLE)
    assert ev["severity"] == {
        "value": 5,
        "label": "Crítico",
        "id": "Severity5",
        "image": "/ibm/console/webtop/graphicconversions/themes/oneui/severity/5.png",
    }


def test_fields_e_values_completos():
    ev = normalize_item(SAMPLE)
    # Todo id de propriedade vira chave em fields e values.
    assert "Manufacturer" in ev["fields"]
    assert ev["values"]["Manufacturer"] == "Ericsson"
    assert ev["fields"]["Manufacturer"]["label"] == "Manufacturer"
    assert len(ev["fields"]) == len(ev["values"]) == len(SAMPLE["properties"])


def test_colecao():
    col = normalize_collection({"items": [SAMPLE, SAMPLE]})
    assert col["count"] == 2
    assert col["items"][0]["id"] == "628527502"


def test_colecao_tolerante_a_vazio():
    assert normalize_collection({})["count"] == 0
