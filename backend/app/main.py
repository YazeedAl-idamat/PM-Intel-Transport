from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.routers.api import router
from app.database import database_lifespan

app = FastAPI(title="Intel Transport API", version="0.1.0", lifespan=database_lifespan)
app.add_middleware(CORSMiddleware, allow_origins=get_settings().frontend_origins,
                   allow_credentials=False, allow_methods=["GET", "POST", "DELETE", "PATCH"],
                   allow_headers=["Authorization", "Content-Type"])
app.include_router(router)


@app.get("/health")
async def health():
    return {"status": "ok"}

# In the Docker deployment the compiled frontend shares the API origin.
import os
from pathlib import Path
from fastapi.staticfiles import StaticFiles

static_dir = os.environ.get("STATIC_DIR")
if static_dir and Path(static_dir).is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")

