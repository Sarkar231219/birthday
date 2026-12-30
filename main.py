from __future__ import annotations

import asyncio
import json
from datetime import datetime
from pathlib import Path
from typing import AsyncGenerator

import uvicorn
from fastapi import FastAPI, Query, Request
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

BASE_DIR = Path(__file__).resolve().parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"

DEFAULT_RECIPIENT = "Gudiya Jii"
DEFAULT_AGE_LABEL = "23rd"

app = FastAPI(
    title="Happy Birthday — Gudiya Jii",
    description="Dynamic Python FastAPI birthday celebration prototype.",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


def build_wish_payload(recipient: str = DEFAULT_RECIPIENT, age: str = DEFAULT_AGE_LABEL) -> dict:
    """Build the dynamic birthday greeting payload served by FastAPI."""
    clean_recipient = recipient.strip() or DEFAULT_RECIPIENT
    clean_age = age.strip() or DEFAULT_AGE_LABEL

    line_one = f"Cheers to the {clean_age} birthday."
    line_two = f"Wishing you all the very best wishes for the day {clean_recipient}."
    full_message = f"{line_one} {line_two}"

    return {
        "heading_top": "HAPPY",
        "heading_bottom": "BIRTHDAY",
        "recipient": clean_recipient,
        "age": clean_age,
        "lines": [line_one, line_two],
        "full_message": full_message,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
    }


@app.get("/", response_class=HTMLResponse)
async def home(
    request: Request,
    name: str = Query(default=DEFAULT_RECIPIENT, max_length=60),
    age: str = Query(default=DEFAULT_AGE_LABEL, max_length=20),
) -> HTMLResponse:
    """Serve the main dynamically-rendered birthday card page."""
    payload = build_wish_payload(recipient=name, age=age)
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "wish": payload,
            "query_name": payload["recipient"],
            "query_age": payload["age"],
        },
    )


@app.get("/api/wish", response_class=JSONResponse)
async def get_wish(
    name: str = Query(default=DEFAULT_RECIPIENT, max_length=60),
    age: str = Query(default=DEFAULT_AGE_LABEL, max_length=20),
) -> JSONResponse:
    """Return the dynamic birthday message payload as JSON."""
    return JSONResponse(content=build_wish_payload(recipient=name, age=age))


@app.get("/api/wish/stream")
async def stream_wish(
    name: str = Query(default=DEFAULT_RECIPIENT, max_length=60),
    age: str = Query(default=DEFAULT_AGE_LABEL, max_length=20),
) -> StreamingResponse:
    """Stream the birthday wish word-by-word via Server-Sent Events (SSE)."""
    payload = build_wish_payload(recipient=name, age=age)

    async def event_generator() -> AsyncGenerator[str, None]:
        # Initial pause so the bold HAPPY BIRTHDAY header lands first
        await asyncio.sleep(0.55)

        for line_idx, line in enumerate(payload["lines"]):
            words = line.split(" ")
            for word_idx, word in enumerate(words):
                event_data = {
                    "type": "word",
                    "line": line_idx,
                    "index": word_idx,
                    "text": word,
                    "highlight": (
                        word.rstrip(".") == payload["age"]
                        or word.rstrip(".") in payload["recipient"].split()
                    ),
                }
                yield f"data: {json.dumps(event_data)}\n\n"
                await asyncio.sleep(0.11)

            if line_idx < len(payload["lines"]) - 1:
                await asyncio.sleep(0.28)

        done_data = {
            "type": "complete",
            "full_message": payload["full_message"],
            "generated_at": payload["generated_at"],
        }
        yield f"data: {json.dumps(done_data)}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/health", response_class=JSONResponse)
async def health() -> JSONResponse:
    return JSONResponse(content={"status": "ok"})


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
