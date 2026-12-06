@echo off
setlocal EnableExtensions
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0create-desktop-shortcut.ps1" -GamePath "%~dp0..\index.html" -IconPath "%~dp0..\assets\moonlander.ico"
if errorlevel 1 (
  echo Could not create the desktop shortcut.
  echo Opening the game anyway.
  pause
)
start "" "%~dp0..\index.html"
endlocal
