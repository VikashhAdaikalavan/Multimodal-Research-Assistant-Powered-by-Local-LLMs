# Install Ollama if needed and prepare the local research models.
$ErrorActionPreference = 'Stop'

function Find-Ollama {
    $command = Get-Command ollama.exe -CommandType Application -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }

    $localInstall = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
    if (Test-Path -LiteralPath $localInstall -PathType Leaf) { return $localInstall }
}

function Install-Ollama {
    $installer = Join-Path ([IO.Path]::GetTempPath()) ("OllamaSetup-" + [guid]::NewGuid() + ".exe")
    try {
        Write-Host "Downloading the Ollama installer..."
        Invoke-WebRequest -Uri 'https://ollama.com/download/OllamaSetup.exe' -OutFile $installer -UseBasicParsing
        $signature = Get-AuthenticodeSignature -LiteralPath $installer
        if ($signature.Status -ne 'Valid') {
            throw "Installer signature could not be verified. Install Ollama from https://ollama.com/download and retry."
        }
        $setup = Start-Process -FilePath $installer -Wait -PassThru
        if ($setup.ExitCode -ne 0) { throw "Ollama setup exited with code $($setup.ExitCode)." }
    } finally {
        if (Test-Path -LiteralPath $installer) { Remove-Item -LiteralPath $installer -Force }
    }
}

function Test-OllamaServer {
    try {
        $result = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/version' -TimeoutSec 2
        return [bool]$result.version
    } catch {
        return $false
    }
}

$ollama = Find-Ollama
if (-not $ollama) {
    Install-Ollama
    $ollama = Find-Ollama
    if (-not $ollama) { throw 'Ollama was not found. Restart your terminal and try again.' }
}

$env:OLLAMA_HOST = '127.0.0.1:11434'
if (-not (Test-OllamaServer)) {
    Write-Host "Starting the local Ollama server..."
    Start-Process -FilePath $ollama -ArgumentList 'serve' -WindowStyle Hidden
    for ($i = 0; $i -lt 20; $i++) {
        Start-Sleep -Seconds 1
        if (Test-OllamaServer) { break }
    }
    if (-not (Test-OllamaServer)) { throw 'Start Ollama manually, then run setup again.' }
}

$installed = & $ollama list
if ($LASTEXITCODE -ne 0) { throw 'Could not list local models.' }
$names = @($installed | ForEach-Object { ($_ -split '\s+')[0] -replace ':latest$', '' })
$failed = @()
foreach ($model in 'mistral', 'llama3', 'qwen3:4b', 'qwen2.5vl:3b') {
    if ($names -contains $model) {
        Write-Host "$model is installed."
        continue
    }
    & $ollama pull $model
    if ($LASTEXITCODE -ne 0) { $failed += $model }
}
if ($failed.Count) { throw "Failed to download $($failed -join ', '). Run setup again to retry." }
Write-Host 'Ollama and all four models are ready.'
