# Multimodal Research Assistant

Ask questions about PDFs, images and WAV recordings on your computer. You can type a question, record it or attach an image. When the app finds a match, you can read the relevant passages alongside the answer.

For example, ask "What do these papers agree on?" and follow up with "Where do they disagree?" The app remembers the conversation until you start a new chat or refresh the page.

## Choose how to run it

- [Run the Windows ZIP](#run-the-windows-zip) on Windows 10 or 11 (64-bit). You don't need to install Python or Git.
- [Clone and run locally](#clone-and-run-locally) if you want to work with the source code.

Both versions use Ollama to run models locally. The first setup needs an internet connection and several gigabytes of free disk space.

## Run the Windows ZIP

### First time

1. [Download RAG_Assistant_Package_share.zip](https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs/releases/latest/download/RAG_Assistant_Package_share.zip). You can also find it under **Assets** on the [Releases page](https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs/releases). The **Source code (zip)** download has no EXE.
2. Right-click the ZIP, choose **Extract All** and open the extracted `RAG_Assistant` folder.
3. Double-click `Setup_Ollama.bat`. It installs Ollama and downloads any missing models. Wait until it says "Ollama and all four models are ready." If Windows blocks the script, [set up Ollama manually](#manual-ollama-setup).
4. Double-click `RAG_Assistant.exe` and leave the console open. Your browser opens automatically. You can check loading progress in **System details**.

### Next time

Double-click `RAG_Assistant.exe`. The app starts Ollama if needed. If the browser doesn't open, visit [http://127.0.0.1:8000](http://127.0.0.1:8000). Press `Ctrl+C` in the console to stop the app.

To update the app, close it and back up the `Data` and `ChromaDB` folders beside the EXE. Replace only the EXE and the two setup scripts. This keeps your files and search index in place.

## Clone and run locally

### 1. Clone the repository and install dependencies

Install [Git](https://git-scm.com/downloads) and [uv](https://docs.astral.sh/uv/getting-started/installation/). The project uses Python 3.13, which uv can install for you. Open a terminal in the folder where you want to keep the project and run these commands.

```sh
git clone https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs.git research-assistant
cd research-assistant
uv sync
```

### 2. Set up Ollama once

On Windows, double-click `Setup_Ollama.bat` in the `research-assistant` folder and wait for it to finish. On other systems, [set up Ollama manually](#manual-ollama-setup) and keep it running.

### 3. Start the app

Run this command from the `research-assistant` folder each time you want to start the app.

```sh
uv run python launcher.py
```

The launcher opens [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser. On Windows it also starts Ollama if needed. Stay online the first time so the speech model can download. Press `Ctrl+C` to stop the server.

### Where your files are stored

You can run the app from a fresh clone without creating or editing an `.env` file. Both the launcher and Uvicorn use the folders next to `launcher.py`. The app creates them if they are missing.

* `Data` holds your documents, images and recordings.
* `ChromaDB` holds the search index. Keep it separate from your documents because rebuilding the index replaces this folder.

To check the paths in use, open **System details** and look under **Local storage**.

If you have an older checkout with an `.env` file, remove the `DATA_FOLDER` and `DB_PATH` lines to use the project folders. If you use custom storage, set those variables in your shell before starting the app.

<details>
<summary>Run Uvicorn directly (optional)</summary>

Start Ollama first. From the project folder, run these commands.

```sh
cd src
uv run python -m uvicorn app:app
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) manually. Press `Ctrl+C` to stop the server.

</details>

## Manual Ollama setup

Skip this section if `Setup_Ollama.bat` finished successfully. Otherwise, install [Ollama](https://ollama.com/download) and open it. If the service isn't running, run `ollama serve` in a separate terminal and leave it open.

Download the four models once in your main terminal.

```sh
ollama pull mistral
ollama pull llama3
ollama pull qwen3:4b
ollama pull qwen2.5vl:3b
```

Run `ollama list` to check that all four models are available. Then double-click `RAG_Assistant.exe` for the Windows ZIP or run `uv run python launcher.py` from your clone.

## Ask your first question

1. Open **Source library** and add a PDF, image, or WAV recording.
2. Wait for indexing to finish, then open **Research chat** and ask a question.
3. Select the passage count beside the answer to read the source text.

Files added through the app are indexed automatically. If you copied files directly into `Data`, choose **Rebuild index** in the library. If the app is still starting, **System details** shows what has loaded and which folders it is using.

## Build the Windows app

If you want to build your own executable, run `build_exe.bat` from the project folder on Windows with uv installed. The first build needs internet access for any missing dependencies and speech model files. It creates `dist\RAG_Assistant.exe` with the interface, text search, and speech models bundled. Ollama runs separately on the computer where you use the app.

## License

This project is licensed under the [Apache License 2.0](LICENSE). The bundled Instrument Sans font uses the [SIL Open Font License](src/static/OFL.txt).
