# OMNIbus WebGUI API

API em **Python + FastAPI** que atua como **proxy** para o servidor
**IBM Netcool/OMNIbus WebGUI (DASH)**. Ela busca os eventos (alertas) ao vivo,
autentica via **HTTP Basic** e devolve o JSON já **normalizado** — sem o array
`properties` cru, com atalhos para os campos mais usados.

## Por que normalizar?

O WebGUI devolve cada evento com um array `properties`, onde cada item tem
`id`, `label`, `value`, `displayValue` e `valueType`. A API achata isso em:

- **atalhos** de conveniência (`node`, `summary`, `severity`, `incidentId`, …);
- `values` — mapa `id → valor` de todas as propriedades;
- `fields` — mapa `id → {label, value, displayValue, type}` completo.

## Como rodar

```bash
pip install -r api/requirements.txt

cp api/.env.example api/.env      # preencha IBM_USERNAME e IBM_PASSWORD
uvicorn api.main:app --reload     # sobe em http://localhost:8000
```

Docs interativas (Swagger): <http://localhost:8000/docs>

## Configuração (`api/.env`)

Todas as variáveis usam o prefixo `IBM_`:

| Variável         | Padrão                          | Descrição                              |
| ---------------- | ------------------------------- | -------------------------------------- |
| `IBM_BASE_URL`   | `https://10.129.42.158:16311`   | Host e porta do servidor DASH          |
| `IBM_REST_PATH`  | `/ibm/console/rest`             | Caminho base da API REST do WebGUI     |
| `IBM_PROVIDER`   | `OMNIbusWebGUI`                 | Provider                               |
| `IBM_DATASOURCE` | `any`                           | Datasource                             |
| `IBM_DATASET`    | `eventData`                     | Dataset                                |
| `IBM_USERNAME`   | —                               | Usuário (HTTP Basic)                   |
| `IBM_PASSWORD`   | —                               | Senha (HTTP Basic)                     |
| `IBM_VERIFY_SSL` | `false`                         | Validação de TLS (self-signed = false) |
| `IBM_TIMEOUT`    | `30`                            | Timeout das requisições (s)            |

## Endpoints

| Método | Rota                          | Descrição                                    |
| ------ | ----------------------------- | -------------------------------------------- |
| `GET`  | `/health`                     | Status e configuração da API                 |
| `GET`  | `/events`                     | Lista eventos ao vivo (normalizados)         |
| `GET`  | `/events/{id}`                | Um evento pelo id/Serial (normalizado)       |
| `GET`  | `/events/{id}/raw`            | JSON cru do OMNIbus (depuração)              |
| `GET`  | `/events/{id}/related`        | Eventos relacionados (`relatedItems`)        |

### Parâmetros de `/events`

- `filter` — filtro SQL-like do OMNIbus. Ex.: `Severity=5`
- `orderby` — ordenação. Ex.: `LastOccurrence desc`
- `limit` — número máximo de eventos (1–10000)

### Exemplo de resposta (`GET /events/628527502`)

```json
{
  "id": "628527502",
  "serial": 628527502,
  "type": "eventData",
  "node": "NS01SMSROE2",
  "summary": "Perda de Gerencia - Site:[NodeB NS01SMSROE2] (AFAELBTS)(SOOS)",
  "severity": { "value": 5, "label": "Crítico", "id": "Severity5", "image": "…" },
  "incidentId": "INC000005737414",
  "firstOccurrence": 1786508236000,
  "acknowledged": false,
  "values": { "Manufacturer": "Ericsson", "...": "..." },
  "fields": { "Manufacturer": { "label": "Manufacturer", "value": "Ericsson", "...": "..." } }
}
```

## Testes

```bash
python -m pytest api/tests -q
```

Os testes usam `api/sample_event.json` (a amostra real do servidor) para validar
a normalização sem precisar de conexão com o OMNIbus.
