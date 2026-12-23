# Multimodal Research Assistant

The Multimodal Research Assistant lets you ask questions across a collection of PDFs, images, and WAV recordings. It searches your files for relevant material and uses language models running on your computer to write an answer.

You can type a question, ask it out loud, or attach an image. When the assistant finds a match, you can read the original passages alongside the answer and check the context for yourself.

For example, start with *“What do these papers agree on?”* Then ask *“Where do their conclusions differ?”* The assistant keeps track of the conversation until you start a new chat or refresh the page.

## Set up Ollama

Both the Windows app and the source version use [Ollama](https://ollama.com/download). On Windows, run `Setup_Ollama.bat` from the project folder to install Ollama and download any missing models.

For manual setup, install Ollama, open it, and run these commands once in a terminal.

```sh
ollama pull mistral
ollama pull llama3
ollama pull qwen3:4b
ollama pull qwen2.5vl:3b
```

## Run the Windows app

Download `RAG_Assistant_Package_share.zip` from [Releases](https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs/releases) and extract the whole folder. Run `Setup_Ollama.bat` once on a new computer. If you already have a library, keep your existing `Data` and `ChromaDB` folders when you update the app.

Put `RAG_Assistant.exe` in a writable folder. Double-click it and leave its window open while you work. The app starts Ollama if needed, opens your browser and stores your files and index next to the executable. If the browser doesn't open automatically, go to [http://127.0.0.1:8000](http://127.0.0.1:8000).

You can skip the Python setup and [ask your first question](#ask-your-first-question).

## Run from source

Keep Ollama running while you use the assistant. If it isn't already running, start it with `ollama serve` in a separate terminal.

Install [Git](https://git-scm.com/downloads) and [uv](https://docs.astral.sh/uv/getting-started/installation/). Then download the project and install its dependencies with Python 3.13.

```sh
git clone https://github.com/VikashhAdaikalavan/Multimodal-Research-Assistant-Powered-by-Local-LLMs.git research-assistant
cd research-assistant
uv sync --frozen --python 3.13
```

Open the `.env` file in the project folder, or create it if it's missing. Set these two paths so the app uses the folders in your copy of the project.

```dotenv
DATA_FOLDER=../Data
DB_PATH=../ChromaDB
```

These paths are relative to the `src` folder. Keep `DB_PATH` separate from your original files because rebuilding the index replaces that folder.

### Start the server

From the project folder, run the following commands each time you want to start the assistant.

```sh
cd src
uv run --frozen python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Keep the terminal open while you work and press `Ctrl+C` to stop the server. Stay connected to the internet during the first startup and indexing pass so any remaining model files can download.

### Build the Windows app

With uv installed, run `build_exe.bat` from the project folder on Windows. The first build needs internet access for any missing dependencies and speech model files. It creates `dist\RAG_Assistant.exe` with the interface, text search, and speech models bundled. Ollama runs separately on the computer where you use the app.

## Ask your first question

1. Open **Source library** and add a PDF, image, or WAV recording.
2. Wait for indexing to finish, then open **Research chat** and ask a question.
3. Select the passage count beside the answer to read the source text.

Files added through the app are indexed automatically. If you copied files directly into `Data`, choose **Rebuild index** in the library. If the app is still starting, **System details** shows what has loaded and which folders it is using.

## License

This project is licensed under the [Apache License 2.0](LICENSE). The bundled Instrument Sans font uses the [SIL Open Font License](src/static/OFL.txt).
