# CheckingBreak

Aplicacion para decidir de forma compartida quien paga el cafe del dia.

## Stack

- Frontend: React + Vite
- Backend: Node.js HTTP server
- Persistencia en produccion: Postgres mediante `DATABASE_URL`
- Respaldo local sin base de datos: `data/store.json`

## Desarrollo local

1. `npm install`
2. En una terminal: `npm run dev:api`
3. En otra terminal: `npm run dev`

Frontend en `http://localhost:5173`
API en `http://localhost:3001`

## Produccion local

1. `npm run build`
2. `npm run start`

La app queda servida desde el backend en el puerto definido por `PORT` o `3001`.

## Deploy en Render

El proyecto ya incluye [render.yaml](/c:/Users/7991j/Desktop/CheckingBreak/render.yaml), asi que puedes usar `Blueprint` o crear un `Web Service` apuntando al repo.

Configuracion equivalente:

- Build Command: `npm install && npm run build`
- Start Command: `npm run start`
- Health Check Path: `/api/health`
- Base de datos: Postgres enlazada por `DATABASE_URL`

## Persistencia

En Render la app debe usar Postgres. El servidor detecta `DATABASE_URL` y crea las tablas necesarias automaticamente al arrancar.

Si ejecutas la app sin `DATABASE_URL`, cae al almacenamiento local en `data/store.json` para desarrollo.

## Reset de datos

- Local sin base de datos: `npm run reset:data`
- Con Postgres y `DATABASE_URL`: `npm run reset:data`

El script vacia pausas, historial y asistentes, dejando la app completamente limpia.

## Reset administrativo

La aplicacion soporta un reseteo administrativo protegido por una clave configurada mediante variable de entorno.
