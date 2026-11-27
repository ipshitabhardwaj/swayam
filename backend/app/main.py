import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .api.routes import router

logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Swayam backend...")
    logger.info("Loading ASR model (this may take a moment on first run)...")

    from .speech.asr import get_whisper_model
    from .speech.vad import get_vad_model

    try:
        get_whisper_model()
    except Exception as e:
        logger.warning("ASR model not loaded: %s (will retry on first request)", e)

    try:
        get_vad_model()
    except Exception as e:
        logger.warning("VAD model not loaded: %s (using energy-based fallback)", e)

    logger.info("Swayam backend ready")
    yield
    logger.info("Shutting down Swayam backend")


app = FastAPI(
    title="Swayam API",
    description="Adaptive voice-first digital accessibility platform",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/")
async def root():
    return {
        "name": "Swayam (स्वयं)",
        "tagline": "Technology that listens at your pace",
        "version": "0.1.0",
        "docs": "/docs",
        "health": "/api/health",
    }
