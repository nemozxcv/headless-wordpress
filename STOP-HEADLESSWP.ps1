$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

docker compose stop

Write-Host "HeadlessWP WordPress containers stopped. Database volumes were preserved." -ForegroundColor Green
Write-Host "Stop the Next.js terminal separately with Ctrl+C." -ForegroundColor DarkGray
