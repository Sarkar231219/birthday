# Happy Birthday — Gudiya Jii (FastAPI Prototype)

An end-to-end Python FastAPI birthday celebration web application styled as textured cotton stationery with:

- Large, bold, ALL-CAPS **HAPPY BIRTHDAY** editorial serif typography paired with an enlarged, high-resolution pink satin ribbon bow.
- Dynamic birthday wishes streamed live from FastAPI (`/api/wish/stream` via Server-Sent Events, with JSON fallback at `/api/wish`):
  > *"Cheers to the 23rd birthday. Wishing you all the very best wishes for the day Gudiya Jii."*
- A hand-drawn animated infinity-heart accent beneath the wishes.
- High-resolution, sharp pink tulip bouquets symmetrically framing a crisp hand-drawn two-tier birthday cake with glowing interactive candles at the bottom of the page.

## Quick Start

```powershell
# Optional: install dependencies if not already present
py -3.13 -m pip install -r requirements.txt

# Start the FastAPI server
py -3.13 -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Then open **http://127.0.0.1:8000** in your browser.

## Endpoints

- `GET /` — Main interactive birthday page (also accepts optional `?name=...&age=...` query parameters).
- `GET /api/wish` — Returns the dynamic birthday greeting payload as JSON.
- `GET /api/wish/stream` — Streams the birthday greeting word-by-word via Server-Sent Events (SSE).
- `GET /health` — Health check endpoint.
