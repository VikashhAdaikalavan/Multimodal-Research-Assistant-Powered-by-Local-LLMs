# Multimodal Research Assistant

The Multimodal Research Assistant lets you ask questions across a collection of PDFs, images, and WAV recordings. It searches your files for relevant material and uses language models running on your computer to write an answer.

You can type a question, ask it out loud, or attach an image. When the assistant finds a match, you can read the original passages alongside the answer and check the context for yourself.

For example, start with *“What do these papers agree on?”* Then ask *“Where do their conclusions differ?”* The assistant keeps track of the conversation until you start a new chat or refresh the page.

## Choose how to run it

- **[Download the Windows ZIP](#run-the-windows-zip)** to use the app on Windows 10 or 11 (64-bit). You don't need Python, Git or a terminal.
- **[Clone and run locally](#clone-and-run-locally)** to work with the source code. You'll need Git and uv.

Choose one method. Both use Ollama to run models on your computer. Allow several gigabytes of free disk space and an internet connection for the initial downloads.

## Run the Windows ZIP

### First time

1. [Download RAG_Assistant_Package_share.zip](https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs/releases/latest/download/RAG_Assistant_Package_share.zip). On the [Releases page](https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs/releases), choose this file under **Assets**. GitHub's **Source code (zip)** contains the project files and has no executable.
2. Right-click the ZIP, choose **Extract All**, and open the extracted `RAG_Assistant` folder. Keep the files together in a folder you can write to.
3. Double-click **`Setup_Ollama.bat`**. It installs Ollama if needed and downloads any missing models. Wait for the message **Ollama and all four models are ready**. If Windows blocks the setup script, follow [Manual Ollama setup](#manual-ollama-setup).
4. Double-click **`RAG_Assistant.exe`**. Leave the console window open while you work. Your browser opens automatically. Check **System details** for loading progress, then [ask your first question](#ask-your-first-question).

### Every time after that

Double-click **`RAG_Assistant.exe`**. The app starts local Ollama if needed. If the browser doesn't open, visit [http://127.0.0.1:8000](http://127.0.0.1:8000). Press `Ctrl+C` in the console to stop the app.

**Updating an existing installation?** Close the app and back up the `Data` and `ChromaDB` folders beside the old EXE. Replace the executable and setup scripts in that folder. Keep both library folders so you can continue using your files and index.

## Clone and run locally

### 1. Clone the repository and install dependencies

Install [Git](https://git-scm.com/downloads) and [uv](https://docs.astral.sh/uv/getting-started/installation/). Open a terminal in the folder where you want to keep the project and run these commands.

```sh
git clone https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs.git research-assistant
cd research-assistant
uv sync --frozen --python 3.13
```

### 2. Set up Ollama once

On Windows, double-click **`Setup_Ollama.bat`** in the cloned `research-assistant` folder. Wait for it to finish. On other systems, follow [Manual Ollama setup](#manual-ollama-setup) and keep Ollama running.

### 3. Start the app

Run this command from the `research-assistant` folder, where `launcher.py` lives.

```sh
uv run --frozen python launcher.py
```

The launcher opens [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser. On Windows it also starts local Ollama if needed. Stay online during the first startup so the speech model can download. The launcher uses `Data` and `ChromaDB` in the project folder by default. No `.env` edits are needed for this command.

**Next time**, open a terminal in `research-assistant` and run the same command. Press `Ctrl+C` to stop the server.

<details>
<summary>Optional developer setup — run Uvicorn directly</summary>

Start Ollama first. Direct server startup reads the paths in the project's `.env` file. Replace any machine-specific paths with these values before running from `src`.

```dotenv
DATA_FOLDER=../Data
DB_PATH=../ChromaDB
```

These paths are relative to the `src` folder. Keep `DB_PATH` separate from your original files because rebuilding the index replaces that folder.

From the project folder, run these commands.

```sh
cd src
uv run --frozen python -m uvicorn app:app --host 127.0.0.1 --port 8000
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

Run `ollama list` to check that all four models are available. Then double-click `RAG_Assistant.exe` for the Windows ZIP or run `uv run --frozen python launcher.py` from your clone.

## Ask your first question

1. Open **Source library** and add a PDF, image, or WAV recording.
2. Wait for indexing to finish, then open **Research chat** and ask a question.
3. Select the passage count beside the answer to read the source text.

Files added through the app are indexed automatically. If you copied files directly into `Data`, choose **Rebuild index** in the library. If the app is still starting, **System details** shows what has loaded and which folders it is using.

## Build the Windows app

If you want to build your own executable, run `build_exe.bat` from the project folder on Windows with uv installed. The first build needs internet access for any missing dependencies and speech model files. It creates `dist\RAG_Assistant.exe` with the interface, text search, and speech models bundled. Ollama runs separately on the computer where you use the app.

## License

This project is licensed under the [Apache License 2.0](LICENSE). The bundled Instrument Sans font uses the [SIL Open Font License](src/static/OFL.txt).
