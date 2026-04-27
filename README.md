# EU Agriculture Policy Toolbox

Internal browser-based tool for comparing EU member states on:

- agricultural derogations
- agricultural policy posture
- price signals
- climate commitments
- risk
- trade
- consumer market signals
- support and subsidies

## What is in the toolbox

- all 27 EU member states
- country profiles with tabs for policy, prices, trade, consumer market, derogations, support, risk, news, and briefing
- compare mode for selected countries
- local refresh manifest and maintenance panel
- local server routes for live-style features on localhost

## Run locally

1. Open the project folder.
2. Start the local server:

```powershell
node server.mjs
```

3. Open:

`http://localhost:8000`

If Node is not installed on the machine path, use the included launcher:

`start-toolbox.bat`

## Deploy for colleagues

The simplest first production route is to host this as a small internal Node app.

Fastest shareable-link route:

[DEPLOY-RENDER.md](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/DEPLOY-RENDER.md)

Recommended path:

1. Put the folder in GitHub.
2. Deploy it to Azure App Service or another managed Node host.
3. Use `npm start` as the startup command.
4. Add authentication before wider internal rollout.

This project now includes a minimal [package.json](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/package.json) so deployment platforms can detect and run it as a Node app.

For the cleanest first hosted setup, use the Azure handoff guide:

[DEPLOY-AZURE.md](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/DEPLOY-AZURE.md)

## Recommended next hardening steps

- add sign-in for internal users
- move more country data into structured JSON files
- add automated refresh jobs for Eurostat, DG AGRI, and legal monitoring
- add clearer per-card freshness and confidence labels
- add deployment secrets and environment handling if private APIs are introduced

## Core source families

- CAP Strategic Plans
- national agriculture ministry pages
- Eurostat
- DG AGRI market observatories
- National Energy and Climate Plans
