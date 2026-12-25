# setup-bridge.ps1
# Creates a venv for the Windows bridge, installs the pinned websockets, runs the tests.
# Run from the folder that contains bridge\ and tests\:
#   powershell -ExecutionPolicy Bypass -File .\scripts\setup-bridge.ps1

param(
    [string]$Venv = (Join-Path $env:USERPROFILE "freefall-bridge-venv")
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Get-Command py -ErrorAction SilentlyContinue)) {
    throw "The Python launcher 'py' was not found. Install Python 3.12 from python.org and tick 'tcl/tk and IDLE' (the HUD needs Tkinter)."
}

$Python = Join-Path $Venv "Scripts\python.exe"
if (-not (Test-Path $Python)) {
    py -3.12 -m venv $Venv
}

& $Python -m pip install --upgrade pip
& $Python -m pip install "websockets==15.0.1"

& $Python -m unittest discover -s tests -t . -v
if ($LASTEXITCODE -ne 0) {
    throw "Tests failed. Nothing is ready to run."
}

Write-Host ""
Write-Host "Bridge tests passed."
Write-Host "Start the HUD with:  $Python -m bridge.hud"
