# ota-campaign-api

> **Fictional service.** This repository is part of a security remediation demo. The company, vehicles, VINs (WMI `ZZZ`), people and secrets in it are all synthetic.

Manages over-the-air (OTA) software campaigns: create a campaign for an ECU, enroll vehicles, and serve the OTA agent and ECU flash logs per vehicle.

Owner: Vehicle Software Delivery (`#vehicle-software-delivery`). TypeScript, Node 20, Express, Jest, in-memory store.

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/healthz` | | Liveness |
| GET | `/v1/campaigns` | | All campaigns |
| GET | `/v1/campaigns/:id` | | One campaign |
| POST | `/v1/campaigns` | `campaigns:write` | Create `{name, targetEcu, softwareVersion}` |
| POST | `/v1/campaigns/:id/vehicles` | `campaigns:write` | Enroll `{vins: [...]}` |
| GET | `/v1/vehicles/:vin/campaigns` | | Campaigns for a vehicle |
| GET | `/v1/vehicles/:vin/logs` | | Diagnostic log files for a vehicle |
| GET | `/v1/vehicles/:vin/logs/:name` | | Download one diagnostic log |

Write endpoints take `Authorization: Bearer <HS256 JWT>` signed with `OTA_JWT_SECRET` (read from the environment or `config/service.env`).

## Development

```sh
make run      # serves on :8084 (PORT, LOG_DIR override)
make test
make lint
make docker
make sec-evidence   # security fix evidence, see security-remediation
```

```sh
curl http://localhost:8084/v1/vehicles/ZZZEV1A27RA000101/logs/ota-agent.log
```
