Write-Host "========================================"
Write-Host "  Trustellar Local Development Setup"
Write-Host "========================================"
Write-Host ""

function Test-Command {
    param([Parameter(Mandatory = $true)][string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

if (Test-Command "docker") {
    Write-Host "[1/4] Starting PostgreSQL with Docker..."
    docker compose up -d postgres
    Write-Host "Waiting for database to initialize..."
    Start-Sleep -Seconds 8
} else {
    Write-Warning "Docker not found. Install Docker Desktop to auto-start PostgreSQL."
    Write-Warning "Or create the database manually and run database/schema.sql + database/seed.sql."
}

Write-Host ""
Write-Host "[2/4] Backend setup"
if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "Created backend\.env from example."
}

if (Test-Command "cargo") {
    Write-Host "Building backend..."
    Push-Location "backend"
    cargo build
    Pop-Location
} else {
    Write-Warning "Rust/Cargo not installed. Install from https://rustup.rs"
}

Write-Host ""
Write-Host "[3/4] Frontend setup"
if (-not (Test-Path "frontend\.env.local")) {
    Copy-Item "frontend\.env.local.example" "frontend\.env.local"
    Write-Host "Created frontend\.env.local from example."
}

if (Test-Command "npm") {
    Push-Location "frontend"
    npm install --no-audit --no-fund
    Pop-Location
} else {
    Write-Warning "npm not found. Install Node.js 18+."
}

Write-Host ""
Write-Host "[4/4] Done"
Write-Host ""
Write-Host "Start services in separate terminals:"
Write-Host "  Backend:  cd backend; cargo run"
Write-Host "  Frontend: cd frontend; npm run dev"
Write-Host ""
Write-Host "URLs:"
Write-Host "  Frontend: http://localhost:3000"
Write-Host "  API:      http://localhost:8080/health"
