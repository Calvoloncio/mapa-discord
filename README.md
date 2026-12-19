# Mapa de la comunidad de Discord (para Render)
Servicio web Node sin dependencias. Al arrancar, y cada 30 min, lee miembros y roles con la API de Discord y actualiza `public/data.json`.

## Local
`cp .env.example .env`, pega el token y ejecuta `npm start` -> http://localhost:3000

## Render
1. Sube la carpeta a un repositorio de GitHub (el `.env` no se sube).
2. En Render: New + > Web Service > tu repositorio. Build Command: `echo ok`. Start Command: `npm start`.
3. En Environment añade `DISCORD_TOKEN` (token del bot) y `GUILD_ID`.
4. Para leer miembros hay que crear el bot en el Developer Portal, activar Server Members Intent e invitarlo al servidor (solo se usa su token; no queda ningún bot en ejecución).
