"""Shared paths for the web server, terminal client and Windows build."""

import os
import sys
from pathlib import Path

from dotenv import load_dotenv


FROZEN = getattr(sys, "frozen", False)
ROOT = Path(sys.executable).parent if FROZEN else Path(__file__).resolve().parents[1]
BUNDLE = Path(sys._MEIPASS) if FROZEN else ROOT

# The launcher and shell can supply paths without changing the local .env.
load_dotenv(ROOT / ".env")
DB_PATH = os.getenv("DB_PATH") or str(ROOT / "ChromaDB")
DATA_FOLDER = os.getenv("DATA_FOLDER") or str(ROOT / "Data")
OLLAMA_NUM_CTX = int(os.getenv("OLLAMA_NUM_CTX", "8192"))
STATIC_DIR = BUNDLE / "src" / "static"
MODEL_DIR = BUNDLE / "models"
EMBEDDING_DIR = MODEL_DIR / "all-MiniLM-L6-v2"
WHISPER_DIR = MODEL_DIR / "whisper-base"
WHISPER_FILES = ("model.bin", "config.json", "tokenizer.json", "vocabulary.txt")


def whisper_path():
    """Use local weights, downloading only missing source-install assets."""
    if not all((WHISPER_DIR / name).is_file() for name in WHISPER_FILES):
        if FROZEN:
            raise FileNotFoundError("The Windows build is missing its speech model.")
        from huggingface_hub import snapshot_download

        snapshot_download(
            "Systran/faster-whisper-base",
            local_dir=str(WHISPER_DIR),
            allow_patterns=list(WHISPER_FILES),
        )
        if not all((WHISPER_DIR / name).is_file() for name in WHISPER_FILES):
            raise FileNotFoundError("Speech model download incomplete. Check the connection and retry.")
    return str(WHISPER_DIR)


def is_context_limit(error):
    message = str(error).lower().replace("_", " ")
    return any(term in message for term in ("context size", "context window", "context length"))
