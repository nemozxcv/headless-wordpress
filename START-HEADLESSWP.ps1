$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot
$WebRoot = Join-Path $ProjectRoot "apps\web"

Write-Host ""
Write-Host "  HEADLESSWP - Local Development" -ForegroundColor Cyan
Write-Host "  WordPress + Next.js + React" -ForegroundColor DarkGray
Write-Host ""

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker CLI not found. Start Docker Desktop, then reopen VS Code."
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "npm not found. Install Node.js and reopen VS Code."
}

if (-not (Test-Path (Join-Path $ProjectRoot ".env"))) {
    Copy-Item (Join-Path $ProjectRoot ".env.example") (Join-Path $ProjectRoot ".env")
    Write-Host "Created .env from .env.example. Set database passwords, then run this script again." -ForegroundColor Yellow
    exit 1
}

$FrontendEnv = Join-Path $WebRoot ".env.local"
if (-not (Test-Path $FrontendEnv)) {
    Copy-Item (Join-Path $WebRoot ".env.example") $FrontendEnv
    Write-Host "Created apps/web/.env.local from its example." -ForegroundColor Yellow
}

Write-Host "Checking Docker engine..." -ForegroundColor Cyan
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    throw "Docker engine is not running. Open Docker Desktop and wait for Engine running."
}

Write-Host "Starting WordPress and MariaDB..." -ForegroundColor Cyan
Push-Location $ProjectRoot
try {
    docker compose up -d
    if ($LASTEXITCODE -ne 0) { throw "docker compose up failed." }
}
finally {
    Pop-Location
}

$NextCache = Join-Path $WebRoot ".next"
if (Test-Path $NextCache) {
    Write-Host "Clearing stale Next.js build cache..." -ForegroundColor Cyan
    Remove-Item $NextCache -Recurse -Force
}

if (-not (Test-Path (Join-Path $WebRoot "node_modules"))) {
    Write-Host "Installing Next.js dependencies..." -ForegroundColor Cyan
    Push-Location $WebRoot
    try {
        npm ci
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }
    }
    finally {
        Pop-Location
    }
}

Write-Host ""
Write-Host "WordPress:       http://localhost:8080" -ForegroundColor Green
Write-Host "WordPress Admin: http://localhost:8080/wp-admin" -ForegroundColor Green
Write-Host "Next.js Preview: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Starting Next.js. Keep this terminal open; press Ctrl+C to stop it." -ForegroundColor Cyan

Push-Location $WebRoot
try {
    npm run dev
}
finally {
    Pop-Location
}
