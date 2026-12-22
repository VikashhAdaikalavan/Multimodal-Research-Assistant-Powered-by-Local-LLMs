"""Start the desktop server and open the research workspace."""

import os
import sys
import threading
import time
import webbrowser
from multiprocessing import freeze_support
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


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
    print(f"Research assistant at {url}. Press Ctrl+C to stop.")
    threading.Thread(target=open_browser, args=(url,), daemon=True).start()
    uvicorn.run("app:app", host=host, port=port, app_dir=str(root / "src"))


if __name__ == "__main__":
    freeze_support()
    main()
