# Multimodal Research RAG

A local web application for searching and asking questions about research papers and documents. It lets you type queries, record voice questions, or upload images (like schematics or photos of drones). The system retrieves relevant documentation from a vector database and answers using an ensemble of local models.

FastAPI serves the interface directly from `src/static`. The responsive layout, icons, and Instrument Sans font run locally without a frontend build step.

## Using the workspace

* Open **Source library** to add PDFs, images, or WAV recordings. Use search and file type filters to find files. The filters only change the list. Chat searches the full index.
* In **Research chat**, select a starter to draft a question or press **Ctrl+K** (**⌘K** on Mac) to focus the input. Press **Enter** to send and **Shift+Enter** for a new line. **Attach image** adds an image to one question. The microphone sends a separate voice question.
* Select the passage count beside an answer to inspect the retrieved text and filter by source file. On wide screens the passages open beside the answer. Lower search distances indicate closer matches. Use **Copy** or **Read aloud** to reuse an answer.
* **New chat** and page reloads clear the conversation. The light or dark theme preference stays in the browser.
* **System details** shows startup progress, model configuration, and the server's actual storage paths. The sidebar button opens the menu on narrow screens.

## Key Features

* **LLM Ensemble and Consensus**: Runs your query through three separate models (Mistral, Llama 3, and Qwen) and uses a fourth model (Mistral) as a judge to merge the facts, catch contradictions, and output a clean, single response.
* **Conversational Context**: Remembers previous turns in the chat. If you ask a follow-up question like "how much does it weigh?", the system rephrases it behind the scenes into a standalone query (e.g. "What is the weight of the Hubsan drone?") before searching the database.
* **Image Queries**: You can upload images. The system uses a local vision model (Qwen 2.5-VL or Llava) to generate a text description of the image, then queries the vector index using that description.
* **Voice Transcription**: Record voice queries directly from your browser. The frontend records the audio, converts it to a 16kHz mono WAV file in JavaScript, and sends it to the backend to be transcribed via faster-whisper.
* **Text-to-Speech**: An optional feature on the frontend that reads responses aloud using the browser's native speech synthesis API.
* **Automatic Re-indexing**: Uploading or deleting files through the interface triggers a background index rebuild. After changing files outside the app, use **Source library → Rebuild index**.

## Tech Stack

* **Frontend**: HTML5, CSS, and vanilla JavaScript. The bundled font is distributed under the [SIL Open Font License](src/static/OFL.txt).
* **Backend and Logic**: Langchain, PyPDF/PyMuPDF for reading documents, ChromaDB for vector storage, FastAPI.
* **Models**:
  * Embedding Model: MiniLM-L6 (via sentence-transformers).
  * Chat/Ensemble: Ollama (running Mistral, Llama 3, Qwen).
  * Vision: Ollama (running Qwen 2.5-VL or Llava).
  * Speech-to-Text: faster-whisper.

## Prerequisites

You need the following installed on your machine:

1. **Python 3.10+**
2. **Ollama**: Download and run Ollama locally from [ollama.com](https://ollama.com). You will need to pull these models:
   ```bash
   ollama pull mistral
   ollama pull llama3
   ollama pull qwen3:4b
   ollama pull qwen2.5vl:3b
   ```
   *(If you prefer, you can pull `llava` as a fallback vision model instead of `qwen2.5vl:3b`)*
3. **FFmpeg**: Required on your system path so the whisper library can process audio files.

## Installation and Run Guide

1. **Clone the project repository** and enter the directory:
   ```bash
   git clone <repository_url>
   cd Multimodal-Research-RAG
   ```

2. **Create and activate a virtual environment**:
   ```bash
   # Create environment
   python -m venv .venv

   # Activate on Windows
   .venv\Scripts\Activate.ps1

   # Activate on Linux/macOS
   source .venv/bin/activate
   ```

3. **Install the python packages**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Download the Embedding Model locally**:
   Since the embedding pipeline is configured to run completely offline (using `local_files_only: True`), you must pre-download the sentence-transformers model files to your local system:
   ```bash
   python src/saving_embedding_model.py
   ```
   This will download the `sentence-transformers/all-MiniLM-L6-v2` model from Hugging Face and save it to the local directory `models/all-MiniLM-L6-v2/` in the project root.

5. **Set up environment variables**:
   Create a `.env` file in the root folder:
   ```env
   DB_PATH=<Database Folder Path>     # Ex. D:\DRDO PROJECT\Multimodal Research RAG\ChromaDB
   DATA_FOLDER=<Data Folder Path>     # Ex. D:\DRDO PROJECT\Multimodal Research RAG\Data
   HOST=127.0.0.1
   PORT=8000
   ```
   Make sure the paths match where you want database files and document uploads to live on your machine.

6. **Start the application**:
   * **To run the Web UI**:
     ```bash
     cd src
     python -m uvicorn app:app --host 127.0.0.1 --port 8000
     ```
     Open `http://127.0.0.1:8000` in your browser. You can draft questions while the models start. Sending requires a loaded index.
   * **To run the Terminal Client**:
     ```bash
     cd src
     python main.py
     ```

6. **Stop the application**:
   * **Web UI or Terminal Client**: Go to the terminal window where the process is active and press `Ctrl + C` to stop the running server or script.

## Frontend checks

The browser tests use a simulated API and microphone. They leave local models, source files, and the search index untouched. With Node.js 22 and Chrome installed, run the following from the repository root.

```sh
cd tests/frontend
npm ci
npm test
```

Set `BROWSER_CHANNEL=msedge` to use Edge. The test dependencies are optional when running the application.

## Project Directory Map

```text
├── ChromaDB/                # Persisted ChromaDB Vector store directory
├── Data/                    # Ingested documents (PDFs, wav, images)
├── models/                  # Local Hugging Face models (offline cache)
│   └── all-MiniLM-L6-v2/    # Saved sentence-transformers embedding model
├── requirements.txt         # Required python packages
├── .env                     # Local configuration paths
└── src/
    ├── app.py               # FastAPI backend web app
    ├── main.py              # CLI loop entrypoint
    ├── Retriver.py          # Vector search query and prompt construction
    ├── embedding_pipeline.py# Embedding generation and text splitter
    ├── saving_embedding_model.py # Downloads & saves embedding model locally
    ├── parser.py            # Reads PDFs, WAVs, and images
    ├── Image_Input.py       # Interacts with local vision models
    ├── Image_Parser.py      # Vision parser for library image indexing
    ├── Voice_input.py       # Helper tools for transcription and mic recording
    └── static/              # Web assets
        ├── index.html       # UI layout
        ├── style.css        # Stylesheet
        ├── app.js           # Client logic and voice recorder
        ├── wav.js           # Local WAV encoding
        ├── terrain.js       # Empty chat illustration
        ├── layers.svg       # Workspace icon
        ├── font.css         # Bundled Instrument Sans
        └── OFL.txt          # Font license
```

## Troubleshooting

* **Microphone not working**: Make sure you have allowed microphone permissions for `http://127.0.0.1:8000` in your browser settings.
* **Slow response times**: Since all models run locally, response speed depends on your CPU/GPU hardware. Check if your GPU is running the Ollama processes to verify acceleration.
* **Database lock / Ingestion errors**: If you encounter errors loading the index, delete the `ChromaDB` directory and upload files again via the UI to trigger a clean re-ingest.
