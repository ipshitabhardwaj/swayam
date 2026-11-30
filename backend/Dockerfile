FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# CPU-only PyTorch first (much smaller than the default CUDA build; Silero VAD needs torch)
RUN pip install --no-cache-dir torch torchaudio --index-url https://download.pytorch.org/whl/cpu

# webrtcvad is not used by the app and needs a C compiler, so we use the requirements without it
COPY requirements_nowebrtc.txt .
RUN pip install --no-cache-dir -r requirements_nowebrtc.txt

# Download the speech models at build time so the first start does not wait on a 500 MB download
ENV SWAYAM_MODEL_CACHE_DIR=/app/models_cache
RUN python -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8', download_root='/app/models_cache')"
RUN python -c "import torch; torch.hub.set_dir('/app/models_cache/torch_hub'); torch.hub.load(repo_or_dir='snakers4/silero-vad', model='silero_vad', onnx=True, trust_repo=True)" || echo "Silero VAD not pre-downloaded; the app will use its energy-based fallback or download it on first run"

COPY . .

ENV SWAYAM_HOST=0.0.0.0
ENV SWAYAM_PORT=8000

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/health')"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
