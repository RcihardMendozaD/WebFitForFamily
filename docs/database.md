# Base de datos

PostgreSQL 16. El esquema fuente es [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma)
y el SQL generado está en [`apps/api/prisma/migrations`](../apps/api/prisma/migrations).
Tablas en `snake_case`, ids `uuid`, fechas `timestamptz`.

```mermaid
erDiagram
  users ||--o{ refresh_tokens : "tiene"
  users ||--o{ plans : "tiene"
  users ||--o{ supplements : "toma"
  plans ||--|{ mesocycles : "3 meses"
  plans ||--|{ workout_days : "7 días"
  workout_days ||--o{ blocks : "bloques"
  blocks ||--o{ exercises : "si es WEIGHTS"
  exercises ||--o{ exercise_prescriptions : "series x reps"
  mesocycles ||--o{ exercise_prescriptions : "por mes"
  mesocycles ||--o{ nutrition_targets : "por tipo de día"

  users {
    uuid id PK
    varchar email UK
    varchar password_hash
    varchar name
    varchar timezone "America/Lima"
  }
  refresh_tokens {
    uuid id PK
    uuid user_id FK
    char token_hash UK "SHA-256"
    uuid family
    timestamptz expires_at
    timestamptz revoked_at
  }
  plans {
    uuid id PK
    uuid user_id FK
    varchar name
    date start_date
    smallint weeks "12"
    boolean is_active
  }
  mesocycles {
    uuid id PK
    uuid plan_id FK
    smallint order "UK con plan_id"
    varchar name "Arranque / Quema / Definición"
    smallint start_week
    smallint end_week
  }
  workout_days {
    uuid id PK
    uuid plan_id FK
    smallint weekday "1=lun..7=dom, UK con plan_id"
    varchar title
    varchar variant "A / B"
    DayType day_type "WEIGHTS / REST / REFEED"
  }
  blocks {
    uuid id PK
    uuid workout_day_id FK
    smallint order
    BlockType type "WALK / WEIGHTS / HIIT"
    smallint duration_min "caminata"
    decimal speed_kmh "caminata"
    smallint target_heart_rate "caminata"
    smallint rounds "HIIT"
    smallint work_seconds "HIIT"
    smallint rest_seconds "HIIT"
  }
  exercises {
    uuid id PK
    uuid block_id FK
    smallint order
    varchar name
    smallint rest_seconds
    varchar alternative
  }
  exercise_prescriptions {
    uuid id PK
    uuid exercise_id FK
    uuid mesocycle_id FK
    smallint sets
    varchar reps "10-12"
  }
  nutrition_targets {
    uuid id PK
    uuid mesocycle_id FK
    DayType day_type "UK con mesocycle_id"
    smallint calories
    smallint protein_g
    smallint carbs_g
    smallint fat_g
  }
  supplements {
    uuid id PK
    uuid user_id FK
    varchar name
    varchar dose
    varchar time_of_day "HH:mm Lima"
    boolean is_active
  }
```

Todas las claves foráneas usan `ON DELETE CASCADE` (borrar un usuario borra sus datos).

## Seed (`pnpm db:seed`)

Crea el usuario demo y su plan: 3 mesociclos, 7 días (Lun pecho/tríceps A, Mar espalda/bíceps/antebrazo A,
Mié pierna, Jue hombros/abdomen + HIIT, Vie pecho/tríceps B, Sáb espalda/bíceps B, Dom descanso o fútbol),
18 bloques, 30 ejercicios con 90 prescripciones (series × reps por mes), 9 objetivos de nutrición
(3 meses × pesas/descanso/recarga) y 4 suplementos.

> Los ejercicios, calorías, macros y suplementos del seed son **valores de ejemplo**.
> Reemplázalos por los de tu plan real (en una fase siguiente habrá pantallas para editarlos).
