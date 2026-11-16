$nodeWinget = "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\OpenJS.NodeJS.LTS_Microsoft.Winget.Source_8wekyb3d8bbwe\node-v24.20.0-win-x64"
if (Test-Path $nodeWinget) {
    $env:PATH = "$nodeWinget;$env:PATH"
}
if (-not (Test-Path "server\.env")) {
    Write-Host "Creating server/.env from server/.env.example..." -ForegroundColor Green
    Copy-Item "server\.env.example" "server\.env"
}
& npm.cmd run dev
