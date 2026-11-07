# REST API and WebSocket Reference

## 1. Base URL & Protocol
- **Base REST URL:** `http://127.0.0.1:8000`
- **Interactive OpenAPI Documentation:** `http://127.0.0.1:8000/docs`
- **WebSocket Telemetry Stream:** `ws://127.0.0.1:8000/ws/telemetry`

## 2. API Endpoints Catalog

### Dashboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Retrieves top-level mine safety summary, average parameters, and active hazards |

### Zones & 3D Topology
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/zones` | Lists all 6 working zones with live atmospheric measurements |
| `GET` | `/api/zones/{id}` | Detailed zone telemetry including assigned sensors and crew |
| `GET` | `/api/zones/topology/nodes` | 3D coordinates for all shafts, hubs, and stope access points |
| `GET` | `/api/zones/topology/branches` | 3D tunnel connecting vectors, lengths, and resistance |

### Sensors
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/sensors` | Inventory of all virtual sensors across all 10 types |
| `POST` | `/api/sensors/{id}/fault` | Injects fault (`DISCONNECTED`, `STUCK`, `DRIFTING`, `SPIKE`, `FAULT`) |
| `POST` | `/api/sensors/{id}/calibrate`| Sets sensor calibration offset |
| `POST` | `/api/sensors/{id}/restore` | Restores sensor to nominal online state |

### Personnel Tracking
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/workers` | Lists all 16 miners with live coordinates, heart rate, and status |
| `POST` | `/api/workers/{id}/assign` | Reassigns miner to a specific working stope |
| `POST` | `/api/workers/{id}/tracking`| Toggles tracking loss simulation |

### Intelligent Ventilation
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/ventilation/fans` | Retrieves VFD fans status, speed %, airflow, and power kW |
| `GET` | `/api/ventilation/dampers` | Retrieves branch regulator damper opening percentages |
| `POST` | `/api/ventilation/fans/{code}/control` | Modulates fan running state and speed % |
| `POST` | `/api/ventilation/dampers/{code}/control`| Adjusts damper aperture opening |
| `POST` | `/api/ventilation/mode` | Switches mode between `AUTO` and `MANUAL` |
| `GET` | `/api/ventilation/actions` | Audit log of all automatic controller actuations |

### Safety Alerts
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/alerts/active` | Active unacknowledged and acknowledged alarms |
| `GET` | `/api/alerts/history` | Historical alarms log |
| `POST` | `/api/alerts/{id}/acknowledge` | Acknowledges alarm |
| `POST` | `/api/alerts/{id}/resolve` | Marks alert resolved |

### Emergency Scenarios
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/scenarios/catalog` | Catalog of 12 supported industrial disaster scenarios |
| `GET` | `/api/scenarios/active` | Currently active injected scenarios |
| `POST` | `/api/scenarios/trigger` | Triggers a scenario with target zone, severity, and duration |
| `POST` | `/api/scenarios/{id}/stop` | Stops specific scenario |
| `POST` | `/api/scenarios/reset` | Clears all scenarios |

### Evacuation
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/evacuation/plan` | Computes Dijkstra evacuation routes avoiding danger zones |
| `POST` | `/api/evacuation/start` | Initiates complete mine emergency evacuation alarm |
| `POST` | `/api/evacuation/reset` | Resets evacuation and returns personnel to stations |

### Analytics & Reports
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/telemetry` | Fast buffer time-series data for live dashboard charts |
| `GET` | `/api/analytics/export/csv` | Downloads CSV export of sensor readings |
| `GET` | `/api/analytics/export/json`| Downloads JSON export of telemetry data |
| `GET` | `/api/analytics/report` | Downloads comprehensive safety audit simulation report |

### Simulation Control
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/simulation/status` | Current tick velocity and execution state |
| `POST` | `/api/simulation/control` | Starts, pauses, steps, resets, or sets speed multiplier (1x-10x) |
