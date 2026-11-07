# Database Design & Entity Relationship Specifications

## 1. Relational Database Overview

The platform uses **SQLite** managed via **SQLAlchemy 2.0 ORM** for persistent local data retention.

```mermaid
erDiagram
    ZONES ||--o{ SENSORS : contains
    ZONES ||--o{ WORKERS : employs
    ZONES ||--o{ FANS : houses
    ZONES ||--o{ ALERTS : experiences
    SENSORS ||--o{ SENSOR_READINGS : records
    SENSORS ||--o{ ALERTS : triggers
    WORKERS ||--o{ WORKER_LOCATION_EVENTS : moves

    ZONES {
        int id PK
        string code
        string name
        float depth_m
        float base_volume_m3
        float center_x
        float center_y
        float center_z
        string color
        boolean is_active
    }

    SENSORS {
        int id PK
        string code
        string name
        string sensor_type
        string unit
        int zone_id FK
        float min_range
        float max_range
        float accuracy
        string status
        string communication_status
        float calibration_offset
    }

    SENSOR_READINGS {
        int id PK
        int sensor_id FK
        int zone_id FK
        datetime timestamp
        float raw_value
        float calibrated_value
        string status
        string alert_level
    }

    WORKERS {
        int id PK
        string code
        string name
        string role
        int assigned_zone_id FK
        int current_zone_id FK
        float pos_x
        float pos_y
        float pos_z
        string movement_status
        string safety_status
        int heart_rate
    }

    FANS {
        int id PK
        string code
        string name
        string fan_type
        int zone_id FK
        boolean is_running
        float speed_percent
        float power_kw
        float current_airflow_m3s
        string status
    }

    ALERTS {
        int id PK
        string alert_code
        datetime timestamp
        int zone_id FK
        int sensor_id FK
        string parameter
        float current_value
        float threshold_value
        string severity
        string description
        boolean is_acknowledged
        boolean is_resolved
    }
```

## 2. Retention and Reset Guarantees
- The simulation session resets runtime states without dropping historical records from `sensor_readings` and `alerts`.
- Seed data automatically populates default zones, sensors, fans, and miners on first launch.
