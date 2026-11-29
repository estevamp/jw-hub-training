# JW Hub Training V2

The original game remains available at `index.html`. The standalone isometric journey starts at `v2.html`.

## Run locally

Serve the repository root over HTTP so the browser can load the JavaScript modules. For example, from the repository root:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000/v2.html`.

## Structure

- `v2.html` and `v2.css`: independent V2 page and responsive interface.
- `v2/core.js`: isometric movement, frame updates, and collision checks.
- `v2/scenes.js`: independent phase data and canvas rendering.
- `v2/dialogues.js`: accessible dialogue and modal presentation.
- `v2/journey.js`: simulated account creation, passkey, and MFA learning paths.
- `v2/app.js`: connects the engine, phases, HUD, and journey.

Training credentials are fictional and held only in page memory. Reloading or restarting discards them. The QR pattern and MFA code are illustrative; they do not authenticate with JW Hub.
