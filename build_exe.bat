@echo off
setlocal
cd /d "%~dp0" || exit /b 1

where uv >nul 2>&1
if errorlevel 1 (
    echo Install uv and retry. See README.md for setup instructions.
    exit /b 1
)

echo Building the Windows application...
uv run --frozen --python 3.13 python -m PyInstaller --noconfirm RAG_Assistant.spec
if errorlevel 1 (
    echo Build failed. Check the messages above.
    exit /b 1
)

echo Built dist\RAG_Assistant.exe
echo Run Setup_Ollama.bat once on a new computer, then double-click the executable.
