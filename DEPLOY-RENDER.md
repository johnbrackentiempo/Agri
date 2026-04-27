# Publish A Shareable Link With Render

This is the fastest way to turn the toolbox into a real link your colleagues can open.

## Why this route

The app already has:

- a Node server: [server.mjs](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/server.mjs)
- a startup file: [package.json](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/package.json)
- a Render service file: [render.yaml](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/render.yaml)

Render's official docs say web services host dynamic web apps at a public URL and each service gets a unique `onrender.com` subdomain. They also support automatic redeploys from a linked Git branch.

Official references:

- [Render Web Services docs](https://render.com/docs/web-services)
- [Render deploys docs](https://render.com/docs/deploys/)

## What you need to do

1. Put this project in a GitHub repository.
2. Create a Render account.
3. In Render, create a new `Web Service`.
4. Connect the GitHub repository.
5. Let Render read the included [render.yaml](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/render.yaml).
6. Publish.

## Expected result

You will get a live URL that looks something like:

`https://eu-agri-policy-toolbox.onrender.com`

That is the kind of link you can send to colleagues.

## Included settings

The Render setup file already tells Render to:

- treat this as a `web` service
- run it as a `Node` app
- install with `npm install`
- start with `npm start`
- use `/health` as the health check

## Important note

The included plan is currently set to `free` in [render.yaml](/C:/Users/JohnB/Documents/Codex/2026-04-24/yo-so-i-want-to-build-2/render.yaml) because it is the easiest way to get a live link fast.

That is fine for testing and sharing, but for a smoother colleague experience you will probably want to move to a paid plan later so the app feels more responsive and reliable.

## Best first rollout

1. Publish on Render.
2. Open the live URL yourself.
3. Check:
   - country profiles
   - map
   - compare mode
   - briefing tab
   - refresh panel
4. Send the live URL to colleagues.
