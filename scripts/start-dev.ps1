param(
    [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

function Test-Command {
    param([Parameter(Mandatory = $true)][string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

Write-Host "Starting Trustellar development services..." -ForegroundColor Cyan

if (-not (Test-Path "$root\backend\.env")) {
    Copy-Item "$root\backend\.env.example" "$root\backend\.env"
    Write-Host "Created backend/.env"
}

if (-not (Test-Path "$root\frontend\.env.local")) {
    Copy-Item "$root\frontend\.env.local.example" "$root\frontend\.env.local"
    Write-Host "Created frontend/.env.local"
}

if (-not $SkipInstall -and (Test-Command "npm")) {
    if (-not (Test-Path "$root\frontend\node_modules\.bin\next.cmd")) {
        Write-Host "Installing frontend dependencies..."
        Push-Location "$root\frontend"
        npm install --no-audit --no-fund
        Pop-Location
    }
}

if (-not (Test-Command "cargo")) {
    Write-Warning "Rust/Cargo not installed. Backend cannot start. Install from https://rustup.rs"
}

if (-not (Test-Command "npm")) {
    Write-Warning "npm not found. Frontend cannot start."
}

Write-Host ""
Write-Host "Launching services in new terminals..." -ForegroundColor Green

if (Test-Command "cargo") {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; cargo run"
}

if (Test-Command "npm") {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
}

Write-Host ""
Write-Host "Frontend: http://localhost:3000"
Write-Host "API:      http://localhost:8080/health"
Write-Host ""
Write-Host "Prerequisites still required on this machine:"
Write-Host "  - PostgreSQL running at postgres://trustellar:trustellar@localhost:5432/trustellar"
Write-Host "  - Freighter browser extension for wallet login"
