@echo off
setlocal
set "NODE_WINGET=%LOCALAPPDATA%\Microsoft\WinGet\Packages\OpenJS.NodeJS.LTS_Microsoft.Winget.Source_8wekyb3d8bbwe\node-v24.20.0-win-x64"
if exist "%NODE_WINGET%" (
    set "PATH=%NODE_WINGET%;%PATH%"
)
if not exist "server\.env" (
    echo Creating server\.env from server\.env.example...
    copy "server\.env.example" "server\.env"
)
call npm.cmd run dev
