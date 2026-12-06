@echo off
setlocal EnableExtensions
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0create-desktop-shortcut.ps1" -GamePath "%~dp0index.html" -IconPath "%~dp0moonlander.ico"
if errorlevel 1 (
  echo Could not create the desktop shortcut.
  pause
  exit /b 1
)
echo.
echo A Moonlander icon is now on your desktop. Double-click it to play.
pause
endlocal
