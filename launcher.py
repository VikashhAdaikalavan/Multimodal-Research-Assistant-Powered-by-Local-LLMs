"""Start the desktop server and open the research workspace."""

import os
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from multiprocessing import freeze_support
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


def ollama_ready():
    try:
        with urlopen("http://127.0.0.1:11434/api/version", timeout=0.5) as response:
            return response.status == 200
    except OSError:
        return False


def start_local_ollama():
    """Reuse a running service and leave custom server addresses alone."""
    host = os.getenv("OLLAMA_HOST", "").removeprefix("http://").rstrip("/")
    if host not in ("", "localhost:11434", "127.0.0.1:11434") or ollama_ready():
        return
    local = Path(os.getenv("LOCALAPPDATA") or Path.home() / "AppData" / "Local")
    installed = local / "Programs" / "Ollama" / "ollama.exe"
    binary = str(installed) if installed.is_file() else shutil.which("ollama.exe")
    if not binary:
        print("Run Setup_Ollama.bat to install the local models.")
        return
    print("Starting Ollama...")
    try:
        process = subprocess.Popen(
            [binary, "serve"], cwd=Path(binary).parent,
            stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )
    except OSError as error:
        print(f"Could not start Ollama: {error}")
        return
    for _ in range(40):
        if ollama_ready():
            return
        if process.poll() is not None:
            break
        time.sleep(0.25)
    print("Ollama is unavailable. Check the installation with Setup_Ollama.bat.")


def open_browser(url):
    for _ in range(60):
        try:
            with urlopen(url + "/api/status", timeout=1):
                break
        except (OSError, URLError):
            time.sleep(0.5)
    else:
        print(f"Open {url} when the server is ready.")
        return
    if not webbrowser.open(url):
        print(f"Open {url} in your browser.")


def main():
    import uvicorn

    root = Path(sys.executable if getattr(sys, "frozen", False) else __file__).resolve().parent
    # Keep writable storage outside the temporary bundle, even when started via a shortcut.
    os.environ.setdefault("DB_PATH", str(root / "ChromaDB"))
    os.environ.setdefault("DATA_FOLDER", str(root / "Data"))
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    url = f"http://{host}:{port}"
    if sys.platform == "win32":
        start_local_ollama()
    print(f"Research assistant at {url}. Press Ctrl+C to stop.")
    threading.Thread(target=open_browser, args=(url,), daemon=True).start()
    uvicorn.run("app:app", host=host, port=port, app_dir=str(root / "src"))


if __name__ == "__main__":
    freeze_support()
    main()
