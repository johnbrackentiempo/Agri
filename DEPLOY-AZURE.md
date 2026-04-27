# Deploy To Azure App Service

This toolbox is ready to be deployed as a small internal Node app.

## Recommended target

- `Azure App Service`
- `Node 20 LTS`
- `Linux`

This is the cleanest fit for the current setup because the project already runs from:

- [server.mjs](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/server.mjs)
- [package.json](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/package.json)

## Before deployment

Make sure the repo includes:

- [index.html](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/index.html)
- [app.js](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/app.js)
- [styles.css](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/styles.css)
- [server.mjs](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/server.mjs)
- [refresh-manifest.json](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/refresh-manifest.json)
- map assets such as [world.svg](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/world.svg)

## Azure App Service setup

Use these settings:

- Runtime stack: `Node 20 LTS`
- Operating system: `Linux`
- Startup command: `npm start`

The app already reads `PORT` automatically through the server file, so Azure can assign the port.

## Health check

After deployment, use this path for a simple app health check:

- `/health`

It returns a small JSON response confirming the app is running.

## Suggested first internal rollout

1. Publish the app behind your organisation login if possible.
2. Share a test URL with a small colleague group first.
3. Use that round to check:
   - country profile loading
   - compare mode
   - briefing export
   - refresh panel
   - map rendering
4. After that, widen access.

## Recommended next improvements after deployment

- Add Microsoft sign-in or another internal access layer.
- Move more data into structured JSON files or a database.
- Add scheduled refresh jobs for source updates.
- Add a clearer admin-only maintenance area later if the team starts using it heavily.

## Simple deployment handoff note

If a colleague or IT admin is deploying this, the short version is:

1. Connect the GitHub repo to Azure App Service.
2. Choose Node 20 on Linux.
3. Set startup to `npm start`.
4. Open the deployed URL.
5. Confirm the app health check at `/health`.
