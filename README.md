# API de Vacaciones (atendiendo peticiones)

API en Node + Express que se conecta a tu base de datos Neon (tabla `dias_libres`)
y reemplaza los nodos de Postgres dentro de tu flujo de n8n.

## Instalación

```bash
npm install
cp .env.example .env
```

Edita `.env` y coloca tu cadena de conexión real de Neon en `DATABASE_URL`
(la misma que usas en la credencial de Postgres dentro de n8n).

## Ejecutar

```bash
npm start
```

o en modo desarrollo (reinicia solo al guardar cambios):

```bash
npm run dev
```

## Endpoints

### 1. Agregar empleado
`POST /empleados`

```json
{
  "email": "ingealex.ramirez@gmail.com",
  "vacation_days": 7,
  "sick_days": 5
}
```

Respuesta `201`:
```json
{
  "ok": true,
  "message": "Empleado agregado correctamente",
  "empleado": { "id": 1, "email": "...", "vacation_days": 7, "sick_days": 5 }
}
```

### 2. Consultar días disponibles
`GET /dias/:email`

Ejemplo: `GET /dias/ingealex.ramirez@gmail.com`

Respuesta `200`:
```json
{
  "ok": true,
  "empleado": { "id": 1, "email": "...", "vacation_days": 7, "sick_days": 5 }
}
```

### 3. Actualizar días (una vez autorizadas las vacaciones)
`PUT /dias/actualizar`

```json
{
  "email": "ingealex.ramirez@gmail.com",
  "daysRequested": 7
}
```

Resta `daysRequested` de `vacation_days`. Si no alcanzan los días, responde `400`
sin modificar el registro.

## Cómo quitar el nodo de Postgres en n8n

En tu flujo, donde tenías los nodos de Postgres (`Obtener días libres`,
`Restar días de vacaciones`), reemplázalos por nodos **HTTP Request** apuntando
a esta API:

- `Obtener días libres` → `GET http://localhost:3000/dias/{{ $json.email }}`
- `Restar días de vacaciones` → `PUT http://localhost:3000/dias/actualizar`
  con body `{ "email": "...", "daysRequested": ... }`

Así tu n8n deja de conectarse directo a la base de datos y pasa a consumir
tu propia API, que es justo lo que marcaste en el pizarrón.
