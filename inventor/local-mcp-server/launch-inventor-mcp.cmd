@echo off
setlocal EnableExtensions
rem Starts the Inventor MCP proxy (InvMcpStdio.exe) that ships with Autodesk Inventor 2027.2 or later.
rem This script only locates and starts that executable. It downloads, installs and changes nothing.
rem stdout carries the MCP stream, so every message from this script goes to stderr.
rem
rem Lookup order:
rem   1. INVENTOR_MCP_STDIO, the full path to InvMcpStdio.exe (for a non-default install).
rem   2. The InventorLocation value Inventor 2027 registers at install time.
rem   3. C:\Program Files\Autodesk\Inventor 2027\Bin\
rem Exit codes are the proxy's own, except 10, which means the proxy was not found.

set "EXE=%INVENTOR_MCP_STDIO%"
if defined EXE goto check

set "BIN="
for /f "tokens=2,*" %%A in ('reg query "HKLM\SOFTWARE\Autodesk\Inventor\RegistryVersion31.0" /v InventorLocation 2^>nul') do set "BIN=%%B"
if not defined BIN set "BIN=%ProgramFiles%\Autodesk\Inventor 2027\Bin\"
if not "%BIN:~-1%"=="\" set "BIN=%BIN%\"
set "EXE=%BIN%AutodeskAssistant\InvMcpStdio.exe"

:check
if exist "%EXE%" goto run
>&2 echo Inventor MCP proxy not found at "%EXE%". Install Autodesk Inventor 2027.2 or later, or set INVENTOR_MCP_STDIO to the full path of InvMcpStdio.exe.
exit /b 10

:run
"%EXE%" /Inventor
exit /b %ERRORLEVEL%
