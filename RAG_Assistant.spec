# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller spec file for Multimodal Research RAG Assistant.

Build with:
    pyinstaller RAG_Assistant.spec
"""

import os
import sys
from PyInstaller.utils.hooks import collect_all

# ── Project root (where this spec file lives) ─────────────────────────────────
PROJECT_ROOT = os.path.abspath(os.path.dirname(SPEC))

# ── Collect all source files from src/ ────────────────────────────────────────
src_dir = os.path.join(PROJECT_ROOT, 'src')

# ── Collect ALL chromadb files (incl. Rust .pyd extension & data) ─────────────
# PyInstaller misses chromadb.api.rust and other compiled extensions when using
# manual hidden_imports. collect_all() discovers everything automatically.
chromadb_datas, chromadb_binaries, chromadb_hiddenimports = collect_all('chromadb')

# ── Data files to bundle ──────────────────────────────────────────────────────
sys.path.insert(0, src_dir)
from runtime_config import EMBEDDING_DIR, WHISPER_DIR, WHISPER_FILES, whisper_path

# A clean checkout includes the text model. Fetch missing speech weights once.
whisper_path()
datas = [(os.path.join(src_dir, "static"), "src/static")] + chromadb_datas
for model_dir, files in (
    (EMBEDDING_DIR, (
        "config.json", "config_sentence_transformers.json", "model.safetensors",
        "modules.json", "sentence_bert_config.json", "tokenizer.json",
        "tokenizer_config.json", "1_Pooling/config.json",
    )),
    (WHISPER_DIR, WHISPER_FILES),
):
    for filename in files:
        source = model_dir / filename
        datas.append((str(source), str(source.parent.relative_to(PROJECT_ROOT))))

hidden_imports = [
    # ── FastAPI / Uvicorn ──────────────────────────────────────────────────────
    'uvicorn',
    'uvicorn.main',
    'uvicorn.config',
    'uvicorn.loops',
    'uvicorn.loops.asyncio',
    'uvicorn.loops.auto',
    'uvicorn.protocols',
    'uvicorn.protocols.http',
    'uvicorn.protocols.http.auto',
    'uvicorn.protocols.http.h11_impl',
    'uvicorn.protocols.http.httptools_impl',
    'uvicorn.protocols.websockets',
    'uvicorn.protocols.websockets.auto',
    'uvicorn.protocols.websockets.websockets_impl',
    'uvicorn.lifespan',
    'uvicorn.lifespan.on',
    'fastapi',
    'fastapi.staticfiles',
    'fastapi.middleware.cors',
    'starlette',
    'starlette.staticfiles',
    'starlette.routing',
    'starlette.middleware',
    'starlette.middleware.cors',
    'anyio',
    'anyio._backends._asyncio',
    'h11',

    # ── LangChain core ────────────────────────────────────────────────────────
    'langchain',
    'langchain_community',
    'langchain_community.document_loaders',
    'langchain_community.document_loaders.pdf',
    'langchain_community.document_loaders.pypdf',
    'langchain_chroma',
    'langchain_huggingface',
    'langchain_huggingface.embeddings',
    'langchain_huggingface.embeddings.huggingface',
    'langchain_ollama',
    'langchain_ollama.chat_models',
    'langchain_text_splitters',
    'langchain_text_splitters.character',

    # ── Sentence Transformers / Transformers ──────────────────────────────────
    'sentence_transformers',
    'sentence_transformers.models',
    'transformers',
    'transformers.models',
    'tokenizers',

    # ── ChromaDB ──────────────────────────────────────────────────────────────
    # Core modules (collect_all handles the rest incl. Rust extension)
    'chromadb',
    'chromadb.api',
    'chromadb.api.client',
    'chromadb.api.models',
    'chromadb.api.rust',
    'chromadb.config',
    'chromadb.db',
    'chromadb.db.base',
    'chromadb.db.impl',
    'chromadb.db.impl.sqlite',
    'chromadb.segment',
    'chromadb.segment.impl',
    'chromadb.segment.impl.manager',
    'chromadb.segment.impl.manager.local',
    'chromadb.segment.impl.metadata',
    'chromadb.segment.impl.metadata.sqlite',
    'chromadb.segment.impl.vector',
    'chromadb.segment.impl.vector.local_hnsw',
    'chromadb.telemetry',
    'chromadb.telemetry.product',
    'chromadb.telemetry.product.posthog',

    # ── PDF loader ────────────────────────────────────────────────────────────
    'pypdf',

    # ── Audio / Whisper ───────────────────────────────────────────────────────
    'faster_whisper',
    'faster_whisper.transcribe',
    'sounddevice',
    'scipy',
    'scipy.io',
    'scipy.io.wavfile',

    # ── Image ─────────────────────────────────────────────────────────────────
    'PIL',
    'PIL.Image',
    'PIL.ImageOps',

    # ── Misc ─────────────────────────────────────────────────────────────────
    'dotenv',
    'pydantic',
    'pydantic.v1',
    'numpy',
    'torch',
    'tqdm',

    # ── Application modules ───────────────────────────────────────────────────
    'runtime_config',
    'app',
    'main',
    'embedding_pipeline',
    'Retriver',
    'vectordb',
    'parser',
    'Audio_Parser',
    'Image_Parser',
    'Image_Input',
    'Voice_input',
    'Speech_Output',
]

# ── Analysis ──────────────────────────────────────────────────────────────────
a = Analysis(
    [os.path.join(PROJECT_ROOT, 'launcher.py')],
    pathex=[PROJECT_ROOT, src_dir],
    binaries=chromadb_binaries,
    datas=datas,
    hiddenimports=hidden_imports + chromadb_hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        # PyPDFLoader uses pypdf. Skip the optional MuPDF backend.
        'pymupdf',
        'fitz',
        # Exclude things we definitely don't need to keep size down
        'matplotlib',
        'tkinter',
        '_tkinter',
        'wx',
        'PyQt5',
        'PyQt6',
        'PySide2',
        'PySide6',
        'IPython',
        'jupyter',
        'notebook',
        'pytest',
        'sphinx',
    ],
    noarchive=False,
    optimize=0,
)

# ── PYZ archive ───────────────────────────────────────────────────────────────
# Windows accepts WAV recordings. Use SciPy instead of shipping PyAV's video
# codecs. Filter the final collection because optional hooks can also add PyAV.
wav_reader = os.path.join(PROJECT_ROOT, 'windows', 'wav_audio.py')
if not {'faster_whisper.audio', 'scipy.io.wavfile', 'scipy.signal'} <= {item[0] for item in a.pure}:
    raise RuntimeError("Check WAV reader dependencies before packaging")
a.pure = [
    (name, wav_reader if name == 'faster_whisper.audio' else path, kind)
    for name, path, kind in a.pure
    if name != 'av' and not name.startswith('av.')
]

def without_pyav(entries):
    return [item for item in entries if not item[0].replace('\\', '/').lower().startswith(
        ('av/', 'av.libs/', 'av-', 'avcodec-', 'avformat-', 'avutil-')
    )]

a.binaries = without_pyav(a.binaries)
a.datas = without_pyav(a.datas)
pyz = PYZ(a.pure)

# ── Single-file EXE ───────────────────────────────────────────────────────────
exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name='RAG_Assistant',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,          # Try UPX compression (reduces file size if UPX is available)
    upx_exclude=[],
    runtime_tmpdir=None,
    console=True,      # Keep console window so user can see loading progress
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=None,         # Add an .ico path here if you have one
)
